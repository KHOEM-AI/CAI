package ai.khoem.share;

import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** One tiny HTTPS helper. Only ever called with the address from the link the visitor received. */
final class Api {
  static final class Res {
    int code = 0; // 0 = no connection
    String body = "";
  }

  static Res call(String method, String url, String json) {
    Res r = new Res();
    HttpURLConnection c = null;
    try {
      c = (HttpURLConnection) new URL(url).openConnection();
      c.setConnectTimeout(15000);
      c.setReadTimeout(20000);
      c.setRequestMethod(method);
      if (json != null) {
        byte[] b = json.getBytes("UTF-8");
        c.setDoOutput(true);
        c.setRequestProperty("Content-Type", "application/json");
        c.setFixedLengthStreamingMode(b.length);
        OutputStream o = c.getOutputStream();
        o.write(b);
        o.close();
      }
      r.code = c.getResponseCode();
      InputStream in = r.code >= 400 ? c.getErrorStream() : c.getInputStream();
      if (in != null) {
        ByteArrayOutputStream bo = new ByteArrayOutputStream();
        byte[] buf = new byte[4096];
        int n;
        while ((n = in.read(buf)) > 0 && bo.size() < 200000) bo.write(buf, 0, n);
        in.close();
        r.body = bo.toString("UTF-8");
      }
    } catch (Exception e) {
      r.code = 0;
    } finally {
      if (c != null) c.disconnect();
    }
    return r;
  }
}
