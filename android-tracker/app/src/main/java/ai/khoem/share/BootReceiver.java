package ai.khoem.share;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** After the phone restarts (or the app is updated) sharing continues only if the visitor had agreed and had not stopped. */
public class BootReceiver extends BroadcastReceiver {
  @Override
  public void onReceive(Context ctx, Intent intent) {
    if (!Store.active(ctx)) return;
    try {
      ctx.startForegroundService(new Intent(ctx, ShareService.class));
    } catch (Exception e) {
      // The system refused to start it in the background: the visitor opens the app once and it continues.
    }
  }
}
