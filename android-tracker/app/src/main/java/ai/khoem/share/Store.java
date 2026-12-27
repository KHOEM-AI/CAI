package ai.khoem.share;

import android.content.Context;
import android.content.SharedPreferences;

/** What the visitor agreed to. Cleared the moment they stop, so nothing restarts by itself after that. */
final class Store {
  private static SharedPreferences p(Context c) { return c.getSharedPreferences("share", Context.MODE_PRIVATE); }
  static boolean active(Context c) { return p(c).getBoolean("active", false); }
  static String base(Context c) { return p(c).getString("base", ""); }
  static String token(Context c) { return p(c).getString("token", ""); }
  static String name(Context c) { return p(c).getString("name", ""); }
  static void save(Context c, String base, String token, String name) {
    p(c).edit().putString("base", base).putString("token", token).putString("name", name).putBoolean("active", true).commit();
  }
  static void clear(Context c) { p(c).edit().clear().commit(); }
}
