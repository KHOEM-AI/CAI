package ai.khoem.share;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.location.Location;
import android.location.LocationListener;
import android.location.LocationManager;
import android.os.Bundle;
import android.os.Handler;
import android.os.IBinder;
import android.os.Looper;
import android.os.SystemClock;

import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

/**
 * Foreground service that sends the location to the one link the visitor agreed to.
 * It keeps a visible notification with a Stop button, keeps trying when the internet is gone,
 * and ends when the visitor stops it or the owner ends the request (404/410).
 */
public class ShareService extends Service {
  static final String ACTION_STOP = "ai.khoem.share.STOP";
  private static final String CHANNEL = "share";

  private final ExecutorService ex = Executors.newSingleThreadExecutor();
  private LocationManager lm;
  private LocationListener ll;
  private volatile boolean running = false;
  private long lastSent = 0;
  private long lastGps = 0;

  @Override
  public IBinder onBind(Intent i) { return null; }

  @Override
  public int onStartCommand(Intent intent, int flags, int startId) {
    if (intent != null && ACTION_STOP.equals(intent.getAction())) {
      stopByVisitor();
      return START_NOT_STICKY;
    }
    try {
      goForeground();
    } catch (Exception e) {
      stopSelf();
      return START_NOT_STICKY;
    }
    if (!Store.active(this)) {
      stopForeground(true);
      stopSelf();
      return START_NOT_STICKY;
    }
    if (!running) startLocation();
    return START_STICKY;
  }

  private void goForeground() {
    NotificationManager nm = getSystemService(NotificationManager.class);
    nm.createNotificationChannel(new NotificationChannel(CHANNEL, getString(R.string.app_name), NotificationManager.IMPORTANCE_LOW));
    PendingIntent stop = PendingIntent.getService(this, 1,
        new Intent(this, ShareService.class).setAction(ACTION_STOP),
        PendingIntent.FLAG_IMMUTABLE | PendingIntent.FLAG_UPDATE_CURRENT);
    PendingIntent open = PendingIntent.getActivity(this, 2, new Intent(this, MainActivity.class), PendingIntent.FLAG_IMMUTABLE);
    Notification.Action stopAction = new Notification.Action.Builder(
        Icon.createWithResource(this, android.R.drawable.ic_menu_close_clear_cancel), getString(R.string.stop), stop).build();
    Notification n = new Notification.Builder(this, CHANNEL)
        .setSmallIcon(android.R.drawable.ic_menu_mylocation)
        .setContentTitle(getString(R.string.app_name))
        .setContentText(getString(R.string.sharing_with, Store.name(this)))
        .setOngoing(true)
        .setContentIntent(open)
        .addAction(stopAction)
        .build();
    if (android.os.Build.VERSION.SDK_INT >= 29) {
      startForeground(1, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_LOCATION);
    } else {
      startForeground(1, n);
    }
  }

  private void startLocation() {
    lm = (LocationManager) getSystemService(LOCATION_SERVICE);
    ll = new LocationListener() {
      @Override public void onLocationChanged(Location l) { onFix(l); }
      @Override public void onStatusChanged(String p, int s, Bundle b) { }
      @Override public void onProviderEnabled(String p) { }
      @Override public void onProviderDisabled(String p) { }
    };
    boolean any = false;
    try {
      // Registered even if a provider is switched off right now, so it works again as soon as it is switched on.
      try { lm.requestLocationUpdates(LocationManager.GPS_PROVIDER, 10000L, 0f, ll, Looper.getMainLooper()); any = true; } catch (IllegalArgumentException e) { }
      try { lm.requestLocationUpdates(LocationManager.NETWORK_PROVIDER, 10000L, 0f, ll, Looper.getMainLooper()); any = true; } catch (IllegalArgumentException e) { }
      running = any;
      if (!any) report(2);
    } catch (SecurityException e) {
      report(1);
    }
  }

  private void onFix(Location l) {
    if (l == null) return;
    long now = SystemClock.elapsedRealtime();
    boolean gps = LocationManager.GPS_PROVIDER.equals(l.getProvider());
    if (gps) lastGps = now;
    else if (now - lastGps < 30000) return; // a recent GPS fix is better than a network guess
    if (now - lastSent < 9000) return;
    lastSent = now;
    final String json = String.format(Locale.US, "{\"lat\":%.6f,\"lon\":%.6f,\"acc\":%.0f,\"dev\":\"Android\"}",
        l.getLatitude(), l.getLongitude(), l.hasAccuracy() ? l.getAccuracy() : 0f);
    ex.execute(new Runnable() { @Override public void run() { post(json); } });
  }

  private void post(String json) {
    String tok = Store.token(this);
    if (tok.isEmpty()) return;
    Api.Res r = Api.call("POST", Store.base(this) + "/rq/" + tok + "/consent", json);
    if (r.code == 404 || r.code == 410) endedByOwner();
    // code 0 (no internet) or anything else: the next fix tries again, nothing is stored or queued
  }

  private void report(final int fault) {
    ex.execute(new Runnable() {
      @Override public void run() {
        String tok = Store.token(ShareService.this);
        if (!tok.isEmpty()) Api.call("POST", Store.base(ShareService.this) + "/rq/" + tok + "/consent", "{\"fault\":" + fault + "}");
      }
    });
  }

  private void endedByOwner() {
    Store.clear(this);
    new Handler(Looper.getMainLooper()).post(new Runnable() {
      @Override public void run() { cleanup(); stopForeground(true); stopSelf(); }
    });
  }

  private void stopByVisitor() {
    final String tok = Store.token(this), base = Store.base(this);
    Store.clear(this); // nothing resumes after this, not even after a restart
    cleanup();
    ex.execute(new Runnable() {
      @Override public void run() {
        if (!tok.isEmpty()) Api.call("POST", base + "/rq/" + tok + "/consent", "{\"fault\":6}");
        new Handler(Looper.getMainLooper()).post(new Runnable() {
          @Override public void run() { stopForeground(true); stopSelf(); }
        });
      }
    });
  }

  private void cleanup() {
    running = false;
    if (lm != null && ll != null) {
      try { lm.removeUpdates(ll); } catch (Exception e) { }
    }
  }

  @Override
  public void onDestroy() {
    cleanup();
    ex.shutdown();
    super.onDestroy();
  }
}
