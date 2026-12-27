package ai.khoem.share;

import android.Manifest;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.PowerManager;
import android.provider.Settings;
import android.text.InputType;
import android.view.View;
import android.widget.Button;
import android.widget.EditText;
import android.widget.LinearLayout;
import android.widget.ScrollView;
import android.widget.TextView;
import android.widget.Toast;

import java.util.ArrayList;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Paste or open the link, answer once (yes / no), and from then on sharing runs by itself until the visitor stops it. */
public class MainActivity extends Activity {
  private static final Pattern LINK = Pattern.compile("^(https://[A-Za-z0-9.-]+(?::\\d+)?)/rq/([A-Za-z0-9_-]{32})(?:[/?#].*)?$");
  // Short link sent by CAI (carries only the code); the live tunnel address is read from the same site's current.json.
  private static final Pattern SHORT = Pattern.compile("^(https://[A-Za-z0-9-]+\\.github\\.io)/go/r\\.html#([A-Za-z0-9_-]{32})$");
  private static final Pattern CUR = Pattern.compile("\"url\"\\s*:\\s*\"(https://[A-Za-z0-9.-]+\\.trycloudflare\\.com)\"");
  private static final Pattern WHO = Pattern.compile("id=\"who\" hidden>(.*?)</span>");
  private static final Pattern MIN = Pattern.compile("id=\"min\" hidden>(\\d+)</span>");

  private LinearLayout root;
  private String base = "", token = "", who = "";
  private int minutes = 0;
  private boolean showingActive = false;

  @Override
  protected void onCreate(Bundle b) {
    super.onCreate(b);
    ScrollView sv = new ScrollView(this);
    root = new LinearLayout(this);
    root.setOrientation(LinearLayout.VERTICAL);
    root.setPadding(dp(24), dp(32), dp(24), dp(24));
    sv.addView(root);
    setContentView(sv);
    handle(getIntent());
  }

  @Override
  protected void onNewIntent(Intent i) {
    super.onNewIntent(i);
    setIntent(i);
    handle(i);
  }

  @Override
  protected void onResume() {
    super.onResume();
    if (showingActive && !Store.active(this)) message(R.string.ended);
  }

  private int dp(int v) { return (int) (v * getResources().getDisplayMetrics().density); }

  private void handle(Intent i) {
    Uri d = i == null ? null : i.getData();
    if (d != null) open(d.toString());
    else if (Store.active(this)) showActive();
    else showPaste();
  }

  private TextView text(CharSequence s, int sp, boolean bold) {
    TextView t = new TextView(this);
    t.setText(s);
    t.setTextSize(sp);
    t.setTextColor(0xFF1B1F23);
    if (bold) t.setTypeface(t.getTypeface(), android.graphics.Typeface.BOLD);
    t.setPadding(0, dp(8), 0, dp(8));
    return t;
  }

  private Button button(int res, View.OnClickListener l) {
    Button b = new Button(this);
    b.setText(res);
    b.setOnClickListener(l);
    return b;
  }

  private void reset() {
    root.removeAllViews();
    showingActive = false;
    root.addView(text("KHOEM-AI", 24, true));
  }

  private void message(final int res) {
    reset();
    root.addView(text(getString(res), 18, false));
    root.addView(button(android.R.string.ok, new View.OnClickListener() {
      @Override public void onClick(View v) { handle(new Intent()); }
    }));
  }

  private void showPaste() {
    reset();
    root.addView(text(getString(R.string.paste_hint), 18, false));
    final EditText et = new EditText(this);
    et.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_URI);
    root.addView(et);
    root.addView(button(R.string.next, new View.OnClickListener() {
      @Override public void onClick(View v) { open(et.getText().toString()); }
    }));
  }

  private void open(String link) {
    final String in = link.trim();
    final Matcher sm = SHORT.matcher(in);
    if (sm.find()) {
      reset();
      root.addView(text("…", 18, false));
      final String origin = sm.group(1), code = sm.group(2);
      new Thread(new Runnable() {
        @Override public void run() {
          final Api.Res c = Api.call("GET", origin + "/go/current.json", null);
          final Matcher cm = CUR.matcher(c.body);
          final String addr = c.code == 200 && cm.find() ? cm.group(1) : null;
          runOnUiThread(new Runnable() {
            @Override public void run() {
              if (addr != null) open(addr + "/rq/" + code);
              else message(R.string.no_net);
            }
          });
        }
      }).start();
      return;
    }
    Matcher m = LINK.matcher(in);
    if (!m.find()) {
      Toast.makeText(this, R.string.bad_link, Toast.LENGTH_LONG).show();
      if (Store.active(this)) showActive(); else showPaste();
      return;
    }
    base = m.group(1);
    token = m.group(2);
    if (Store.active(this) && token.equals(Store.token(this))) { showActive(); return; }
    reset();
    root.addView(text("…", 18, false));
    final String url = base + "/rq/" + token;
    new Thread(new Runnable() {
      @Override public void run() {
        final Api.Res r = Api.call("GET", url, null);
        runOnUiThread(new Runnable() {
          @Override public void run() {
            if (r.code == 200) {
              Matcher w = WHO.matcher(r.body), mm = MIN.matcher(r.body);
              who = w.find() ? unescape(w.group(1)) : "KHOEM-AI";
              minutes = mm.find() ? Integer.parseInt(mm.group(1)) : 0;
              showConsent();
            } else if (r.code == 404 || r.code == 410) message(R.string.ended);
            else message(R.string.no_net);
          }
        });
      }
    }).start();
  }

  private static String unescape(String s) {
    return s.replace("&lt;", "<").replace("&gt;", ">").replace("&quot;", "\"").replace("&#39;", "'").replace("&amp;", "&");
  }

  private void showConsent() {
    reset();
    int dur = minutes == 30 ? R.string.dur30 : minutes == 60 ? R.string.dur60 : R.string.dur0;
    root.addView(text(getString(R.string.asks, who, getString(dur)), 18, false));
    root.addView(text(getString(R.string.auto_note), 15, false));
    root.addView(button(R.string.yes, new View.OnClickListener() {
      @Override public void onClick(View v) { askPermissions(); }
    }));
    root.addView(button(R.string.no, new View.OnClickListener() {
      @Override public void onClick(View v) { decline(); }
    }));
  }

  private void decline() {
    final String url = base + "/rq/" + token + "/consent";
    new Thread(new Runnable() {
      @Override public void run() { Api.call("POST", url, "{\"decline\":true}"); }
    }).start();
    message(R.string.declined);
  }

  private boolean hasLocation() {
    return checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION) == PackageManager.PERMISSION_GRANTED
        || checkSelfPermission(Manifest.permission.ACCESS_COARSE_LOCATION) == PackageManager.PERMISSION_GRANTED;
  }

  private void askPermissions() {
    ArrayList<String> need = new ArrayList<String>();
    if (!hasLocation()) {
      need.add(Manifest.permission.ACCESS_FINE_LOCATION);
      need.add(Manifest.permission.ACCESS_COARSE_LOCATION);
    }
    if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
      need.add(Manifest.permission.POST_NOTIFICATIONS);
    }
    if (need.isEmpty()) afterForeground();
    else requestPermissions(need.toArray(new String[0]), 1);
  }

  private void afterForeground() {
    if (Build.VERSION.SDK_INT >= 29 && checkSelfPermission(Manifest.permission.ACCESS_BACKGROUND_LOCATION) != PackageManager.PERMISSION_GRANTED) {
      Toast.makeText(this, R.string.perm_bg, Toast.LENGTH_LONG).show();
      requestPermissions(new String[] { Manifest.permission.ACCESS_BACKGROUND_LOCATION }, 2);
    } else {
      startShare();
    }
  }

  @Override
  public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
    super.onRequestPermissionsResult(code, perms, res);
    if (code == 1) {
      if (!hasLocation()) {
        Toast.makeText(this, R.string.perm_denied, Toast.LENGTH_LONG).show();
        showConsent();
        return;
      }
      afterForeground();
    } else if (code == 2) {
      startShare(); // works either way; "all the time" is what lets it resume after a restart
    }
  }

  private void startShare() {
    Store.save(this, base, token, who);
    startForegroundService(new Intent(this, ShareService.class));
    showActive();
  }

  private void showActive() {
    reset();
    showingActive = true;
    root.addView(text(getString(R.string.sharing_with, Store.name(this)), 20, true));
    root.addView(text(getString(R.string.auto_note), 15, false));
    root.addView(button(R.string.stop, new View.OnClickListener() {
      @Override public void onClick(View v) {
        startService(new Intent(MainActivity.this, ShareService.class).setAction(ShareService.ACTION_STOP));
        new Handler(android.os.Looper.getMainLooper()).postDelayed(new Runnable() {
          @Override public void run() { message(R.string.stopped); }
        }, 300);
      }
    }));
    PowerManager pm = (PowerManager) getSystemService(POWER_SERVICE);
    if (pm != null && !pm.isIgnoringBatteryOptimizations(getPackageName())) {
      root.addView(button(R.string.battery, new View.OnClickListener() {
        @Override public void onClick(View v) {
          try {
            startActivity(new Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + getPackageName())));
          } catch (Exception e) {
            startActivity(new Intent(Settings.ACTION_IGNORE_BATTERY_OPTIMIZATION_SETTINGS));
          }
        }
      }));
    }
  }
}
