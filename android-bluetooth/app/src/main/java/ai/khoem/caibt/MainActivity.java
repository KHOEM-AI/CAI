package ai.khoem.caibt;
import android.app.*; import android.bluetooth.*; import android.bluetooth.le.*; import android.content.*;
import android.location.LocationManager; import android.net.Uri; import android.os.*; import android.provider.Settings; import android.widget.*; import java.util.*;

public class MainActivity extends Activity {
  BluetoothAdapter bt; ArrayAdapter<String> rows; TextView status;
  final LinkedHashMap<String, BluetoothDevice> found = new LinkedHashMap<>();
  final HashMap<String, BluetoothGatt> gatts = new HashMap<>(); final HashMap<String, String> info = new HashMap<>();
  final HashMap<String, Integer> rssi = new HashMap<>(); final HashSet<String> up = new HashSet<>(), ble = new HashSet<>();
  final HashMap<String, Runnable> timers = new HashMap<>(); final HashMap<String, Integer> tries = new HashMap<>();
  final Handler h = new Handler(Looper.getMainLooper());
  final List<BluetoothDevice> shown = new ArrayList<>(); final HashMap<Integer, BluetoothProfile> proxies = new HashMap<>();
  final HashMap<String, Long> watched = new HashMap<>(); final HashSet<String> lost = new HashSet<>(); boolean drawing, wasOff; BluetoothSocket serial; boolean failed; String pending; int scanTries; boolean visible;
  final HashMap<BluetoothGatt, ArrayDeque<java.util.function.BooleanSupplier>> ops = new HashMap<>(); final HashMap<BluetoothGatt, Runnable> opTimers = new HashMap<>();
  final ScanCallback le = new ScanCallback() { public void onScanResult(int t, ScanResult r) {
    String a = r.getDevice().getAddress(); ble.add(a); rssi.put(a, r.getRssi()); add(r.getDevice()); } };
  final ScanCallback watcher = new ScanCallback() { public void onScanResult(int t, ScanResult r) {
    String a = r.getDevice().getAddress(); if (!watched.containsKey(a)) return;
    scanTries = 0;
    watched.put(a, SystemClock.elapsedRealtime()); rssi.put(a, r.getRssi());
    if (lost.remove(a)) report("រកឃើញវិញ៖ " + label(r.getDevice())); redraw(); }
    public void onScanFailed(int e) { fail("" + e); } };
  final Runnable rescan = () -> restart();
  final Runnable check = new Runnable() { public void run() {
    long now = SystemClock.elapsedRealtime();
    boolean off = bt == null || !bt.isEnabled(); wasOff |= off; if (wasOff && !off) { wasOff = false; unwatch(); if (!watch()) return; }
    for (String a : watched.keySet()) {
      if (up.contains(a) || bt == null || !bt.isEnabled()) watched.put(a, now);
      else if (now - watched.get(a) > 20000 && lost.add(a)) alarm("បាត់សញ្ញា៖ " + label(bt.getRemoteDevice(a)));
    }
    h.postDelayed(this, 3000); } };
  final BroadcastReceiver rx = new BroadcastReceiver() { public void onReceive(Context c, Intent i) {
    BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d == null) return;
    if (BluetoothDevice.ACTION_ACL_DISCONNECTED.equals(i.getAction())) {
      if (d.getBondState() == BluetoothDevice.BOND_BONDED && d.getType() == BluetoothDevice.DEVICE_TYPE_CLASSIC) alarm("បានដាច់៖ " + label(d));
      redraw(); return; }
    if (BluetoothDevice.ACTION_ACL_CONNECTED.equals(i.getAction())) { h.postDelayed(MainActivity.this::redraw, 1500); return; }
    short v = i.getShortExtra(BluetoothDevice.EXTRA_RSSI, Short.MIN_VALUE); if (v != Short.MIN_VALUE) rssi.put(d.getAddress(), (int) v); add(d); } };

  public void onCreate(Bundle b) {
    super.onCreate(b);
    bt = ((BluetoothManager) getSystemService(BLUETOOTH_SERVICE)).getAdapter();
    LinearLayout v = new LinearLayout(this); v.setOrientation(1); v.setPadding(24, 24, 24, 24); v.setFitsSystemWindows(true);
    button(v, "ស្វែងរកឧបករណ៍", () -> scan());
    button(v, "ការកំណត់ Bluetooth (កាស Speaker Mouse Keyboard)", () -> startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)));
    button(v, "ប្រវត្តិឧបករណ៍", () -> history());
    button(v, "បើក CAI", () -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://khoem-ai.github.io/CAI/cai-scan.html#gps"))));
    status = new TextView(this); v.addView(status);
    ListView list = new ListView(this); rows = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1); list.setAdapter(rows); v.addView(list);
    list.setOnItemClickListener((p, x, n, id) -> menu(shown.get(n)));
    setContentView(v);
    IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND); f.addAction(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
    f.addAction(BluetoothDevice.ACTION_ACL_CONNECTED); f.addAction(BluetoothDevice.ACTION_ACL_DISCONNECTED);
    if (Build.VERSION.SDK_INT >= 33) registerReceiver(rx, f, Context.RECEIVER_EXPORTED); else registerReceiver(rx, f);
  }
  Set<String> saved() { return getSharedPreferences("watch", 0).getStringSet("a", new HashSet<>()); }
  void showWatched() {
    for (String a : watched.keySet()) { found.put(a, bt.getRemoteDevice(a)); ble.add(a); }
    redraw();
  }
  void restart() {
    h.removeCallbacks(check); h.removeCallbacks(rescan); unwatch();
    if (watched.isEmpty() || bt == null || !allowed()) return;
    long now = SystemClock.elapsedRealtime(); for (String a : watched.keySet()) watched.put(a, now);
    lost.clear(); failed = false; wasOff = !bt.isEnabled(); if (!wasOff && !watch()) return;
    getWindow().addFlags(128); h.postDelayed(check, 3000); redraw();
  }
  void resume() {
    if (bt == null || !allowed()) return;
    long now = SystemClock.elapsedRealtime(); for (String a : saved()) watched.put(a, now);
    if (watched.isEmpty()) return;
    scanTries = 0; restart(); showWatched(); if (!failed) status.setText("កំពុងតាមដាន " + watched.size());
  }
  protected void onStart() { super.onStart(); visible = true; trim(); resume(); }
  protected void onStop() { visible = false; h.removeCallbacks(check); h.removeCallbacks(rescan); status.removeCallbacks(end); stop(); unwatch(); getWindow().clearFlags(128); super.onStop(); }
  void profiles() {
    if (bt == null || (Build.VERSION.SDK_INT >= 31 && checkSelfPermission("android.permission.BLUETOOTH_CONNECT") != 0)) return;
    for (int id : new int[]{BluetoothProfile.A2DP, BluetoothProfile.HEADSET}) {
      if (proxies.containsKey(id)) continue;
      bt.getProfileProxy(this, new BluetoothProfile.ServiceListener() {
        public void onServiceConnected(int i, BluetoothProfile x) { proxies.put(i, x); redraw(); }
        public void onServiceDisconnected(int i) { proxies.remove(i); }
      }, id);
    }
  }
  String audio(BluetoothDevice d) {
    String t = "";
    for (Map.Entry<Integer, BluetoothProfile> e : proxies.entrySet())
      if (e.getValue().getConnectionState(d) == BluetoothProfile.STATE_CONNECTED) t += e.getKey() == BluetoothProfile.A2DP ? " · សំឡេង (A2DP)" : " · ហៅទូរសព្ទ (HFP)";
    return t;
  }
  String kind(BluetoothDevice d) {
    BluetoothClass c = d.getBluetoothClass(); if (c == null) return "";
    int m = c.getMajorDeviceClass();
    return m == BluetoothClass.Device.Major.AUDIO_VIDEO ? " · កាស/Speaker" : m == BluetoothClass.Device.Major.PERIPHERAL ? " · Mouse/Keyboard"
      : m == BluetoothClass.Device.Major.PHONE ? " · ទូរសព្ទ" : m == BluetoothClass.Device.Major.COMPUTER ? " · កុំព្យូទ័រ" : m == BluetoothClass.Device.Major.WEARABLE ? " · ឧបករណ៍ពាក់" : "";
  }
  String label(BluetoothDevice d) { return d.getName() == null ? d.getAddress() : d.getName(); }
  void alarm(String t) {
    report(t);
    android.media.ToneGenerator g = new android.media.ToneGenerator(android.media.AudioManager.STREAM_ALARM, 100);
    g.startTone(android.media.ToneGenerator.TONE_CDMA_ALERT_CALL_GUARD, 1500); h.postDelayed(g::release, 2000);
  }
  void monitor(BluetoothDevice d) {
    String a = d.getAddress();
    if (watched.remove(a) == null) watched.put(a, SystemClock.elapsedRealtime());
    getSharedPreferences("watch", 0).edit().putStringSet("a", new HashSet<>(watched.keySet())).apply();
    lost.remove(a); scanTries = 0; restart();
    if (watched.isEmpty()) { getWindow().clearFlags(128); status.setText("បានឈប់តាមដាន"); return; }
    if (!failed) status.setText("កំពុងតាមដាន " + watched.size() + " · ទុក app បើក");
  }
  boolean watch() {
    if (watched.isEmpty() || !allowed()) return false;
    try {
      BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s == null) { fail("គ្មាន Scanner"); return false; }
      List<ScanFilter> f = new ArrayList<>(); for (String x : watched.keySet()) f.add(new ScanFilter.Builder().setDeviceAddress(x).build());
      s.startScan(f, new ScanSettings.Builder().setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build(), watcher);
      failed = false; return true;
    } catch (RuntimeException e) { fail(e.getClass().getSimpleName()); return false; }
  }
  void fail(String why) {
    if (!visible) return;
    failed = true; lost.clear(); h.removeCallbacks(check); h.removeCallbacks(rescan); getWindow().clearFlags(128);
    try { unwatch(); } catch (RuntimeException ignored) { }
    if (scanTries >= 3) report("តាមដានមិនបាន " + why + " · ចុច «ស្វែងរកឧបករណ៍» ដើម្បីសាកម្តងទៀត");
    else { long wait = 10000L << scanTries++; report("Scan បរាជ័យ " + why + " · សាកម្តងទៀត " + scanTries + "/3 ក្នុង " + wait / 1000 + " វិនាទី"); h.postDelayed(rescan, wait); }
    redraw();
  }
  void unwatch() { if (bt == null || !bt.isEnabled() || !allowed()) return; BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.stopScan(watcher); }
  void remember(BluetoothDevice d) {
    Integer r = rssi.get(d.getAddress());
    getSharedPreferences("history", 0).edit().putString(d.getAddress(), System.currentTimeMillis() + "\t" + label(d).replace('\t', ' ') + "\t" + (r == null ? "" : r + " dBm")).apply();
  }
  String[] parts(Object v) {
    String[] x = String.valueOf(v).split("\t", -1); if (x.length < 3) return null;
    try { Long.parseLong(x[0]); } catch (NumberFormatException e) { return null; }
    return x;
  }
  long when(Object v) { String[] x = parts(v); return x == null ? 0 : Long.parseLong(x[0]); }
  void trim() {
    android.content.SharedPreferences p = getSharedPreferences("history", 0);
    List<Map.Entry<String, ?>> all = new ArrayList<>(p.getAll().entrySet()); if (all.size() <= 500) return;
    all.sort((x, y) -> Long.compare(when(y.getValue()), when(x.getValue())));
    android.content.SharedPreferences.Editor e = p.edit();
    for (Map.Entry<String, ?> x : all.subList(500, all.size())) e.remove(x.getKey());
    e.apply();
  }
  void history() {
    trim();
    List<String[]> all = new ArrayList<>();
    for (Map.Entry<String, ?> e : getSharedPreferences("history", 0).getAll().entrySet()) {
      String[] x = parts(e.getValue()); if (x == null) continue; all.add(new String[]{x[0], x[1] + "\n" + e.getKey() + " " + x[2]}); }
    all.sort((x, y) -> Long.compare(Long.parseLong(y[0]), Long.parseLong(x[0])));
    String[] m = new String[all.size()];
    for (int i = 0; i < m.length; i++) m[i] = all.get(i)[1] + "\n" + android.text.format.DateFormat.format("dd/MM HH:mm", Long.parseLong(all.get(i)[0]));
    new AlertDialog.Builder(this).setTitle("ប្រវត្តិ (" + m.length + ")").setItems(m, null).setPositiveButton("OK", null)
      .setNegativeButton("នាំចេញ", (x, n) -> new AlertDialog.Builder(this).setItems(new String[]{"CSV", "JSON"}, (y, i) -> export(i == 1)).show())
      .setNeutralButton("លុបប្រវត្តិ", (x, n) -> getSharedPreferences("history", 0).edit().clear().apply()).show();
  }
  String cell(String v) {
    if (!v.isEmpty() && "=+-@".indexOf(v.charAt(0)) >= 0) v = "'" + v;
    return "\"" + v.replace("\"", "\"\"") + "\"";
  }
  void export(boolean json) {
    StringBuilder csv = new StringBuilder("time,name,address,rssi\n"); org.json.JSONArray list = new org.json.JSONArray();
    for (Map.Entry<String, ?> e : getSharedPreferences("history", 0).getAll().entrySet()) {
      String[] x = parts(e.getValue()); if (x == null) continue;
      String time = android.text.format.DateFormat.format("yyyy-MM-dd HH:mm:ss", Long.parseLong(x[0])).toString();
      csv.append(cell(time)).append(',').append(cell(x[1])).append(',').append(cell(e.getKey())).append(',').append(cell(x[2])).append('\n');
      try { list.put(new org.json.JSONObject().put("time", time).put("name", x[1]).put("address", e.getKey()).put("rssi", x[2])); } catch (org.json.JSONException ignored) { }
    }
    pending = json ? list.toString() : "\uFEFF" + csv;
    startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
      .setType(json ? "application/json" : "text/csv").putExtra(Intent.EXTRA_TITLE, json ? "cai-history.json" : "cai-history.csv"), 2);
  }
  protected void onActivityResult(int q, int r, Intent i) {
    if (q != 2) return;
    if (r != RESULT_OK || i == null || i.getData() == null || pending == null) { pending = null; return; }
    try (java.io.OutputStream o = getContentResolver().openOutputStream(i.getData(), "wt")) {
      o.write(pending.getBytes(java.nio.charset.StandardCharsets.UTF_8)); report("បានរក្សាទុកឯកសារ");
    } catch (Exception e) { report("រក្សាទុកមិនបាន"); }
    pending = null;
  }
  void button(LinearLayout v, String t, Runnable r) { Button x = new Button(this); x.setText(t); x.setAllCaps(false); x.setOnClickListener(y -> r.run()); v.addView(x); }
  String[] perms() { return Build.VERSION.SDK_INT >= 31 ? new String[]{"android.permission.BLUETOOTH_SCAN", "android.permission.BLUETOOTH_CONNECT"} : new String[]{"android.permission.ACCESS_FINE_LOCATION"}; }
  public void onRequestPermissionsResult(int q, String[] p, int[] g) { for (int x : g) if (x != 0) { status.setText("ត្រូវអនុញ្ញាតសិទ្ធិ"); return; } if (g.length > 0) scan(); }
  void scan() {
    for (String p : perms()) if (checkSelfPermission(p) != 0) { requestPermissions(perms(), 1); return; }
    if (bt == null) { status.setText("ទូរសព្ទគ្មាន Bluetooth"); return; }
    if (!bt.isEnabled()) { startActivity(new Intent(BluetoothAdapter.ACTION_REQUEST_ENABLE)); return; }
    if (Build.VERSION.SDK_INT >= 28 && Build.VERSION.SDK_INT < 31 && !((LocationManager) getSystemService(LOCATION_SERVICE)).isLocationEnabled()) {
      status.setText("សូមបើក Location ដើម្បីស្វែងរក"); startActivity(new Intent(Settings.ACTION_LOCATION_SOURCE_SETTINGS)); return; }
    profiles(); stop(); found.clear(); rssi.clear(); ble.clear(); shown.clear(); rows.clear();
    for (BluetoothDevice d : bt.getBondedDevices()) add(d);
    if (watched.isEmpty() || failed) resume(); else showWatched();
    bt.startDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.startScan(le);
    status.setText("កំពុងស្វែងរក… (ចុចលើឧបករណ៍)"); status.removeCallbacks(end); status.postDelayed(end, 12000);
  }
  final Runnable end = () -> { stop(); status.setText("រកចប់ " + found.size()); };
  boolean allowed() { for (String p : perms()) if (checkSelfPermission(p) != 0) return false; return true; }
  void stop() { if (bt == null || !bt.isEnabled() || !allowed()) return; bt.cancelDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.stopScan(le); }
  void add(BluetoothDevice d) { found.put(d.getAddress(), d); remember(d); redraw(); }
  void redraw() { if (drawing) return; drawing = true; h.postDelayed(() -> { drawing = false; draw(); }, 700); }
  int level(BluetoothDevice d) { Integer r = rssi.get(d.getAddress()); return r == null ? -999 : r; }
  boolean canBle(BluetoothDevice d) { return ble.contains(d.getAddress()) || d.getType() == BluetoothDevice.DEVICE_TYPE_LE || d.getType() == BluetoothDevice.DEVICE_TYPE_DUAL; }
  void draw() {
    rows.setNotifyOnChange(false); rows.clear();
    String[] type = {"?", "Classic", "BLE", "Classic+BLE"};
    shown.clear(); shown.addAll(found.values()); shown.sort((x, y) -> level(y) - level(x));
    for (BluetoothDevice d : shown) {
      String a = d.getAddress(); Integer r = rssi.get(a);
      rows.add((d.getName() == null ? a : d.getName()) + "\n" + type[d.getType()] + kind(d) + audio(d) + (watched.containsKey(a) ? failed ? " · តាមដានបរាជ័យ" : lost.contains(a) ? " · បាត់សញ្ញា" : " · កំពុងតាមដាន" : "")
        + (r == null ? "" : " · " + r + " dBm " + (r >= -60 ? "ខ្លាំង" : r >= -80 ? "មធ្យម" : "ខ្សោយ"))
        + (d.getBondState() == BluetoothDevice.BOND_BONDED ? " · បានផ្គូផ្គង" : "") + (up.contains(a) ? " · BLE បានភ្ជាប់" : ""));
    }
    rows.notifyDataSetChanged();
  }
  void menu(BluetoothDevice d) {
    String a = d.getAddress(); List<String> m = new ArrayList<>();
    if (canBle(d)) m.add(gatts.containsKey(a) ? "ផ្តាច់ BLE" : "ភ្ជាប់ BLE");
    if (info.containsKey(a)) m.add("មើល Service / UUID");
    if (up.contains(a) && info.containsKey(a)) m.add("អាន / សរសេរ / ជូនដំណឹង");
    if (d.getBondState() != BluetoothDevice.BOND_BONDED) m.add("ផ្គូផ្គង (Pair)");
    if (canBle(d)) m.add(watched.containsKey(a) ? "ឈប់តាមដាន" : "តាមដានសញ្ញា");
    if (d.getBondState() == BluetoothDevice.BOND_BONDED && d.getType() != BluetoothDevice.DEVICE_TYPE_LE) m.add("SPP (Serial)");
    m.add("ភ្ជាប់/ផ្តាច់ក្នុងការកំណត់");
    new AlertDialog.Builder(this).setItems(m.toArray(new String[0]), (x, n) -> {
      String c = m.get(n);
      if (!allowed()) { requestPermissions(perms(), 1); return; }
      stop();
      if (c.startsWith("ផ្គូផ្គង")) d.createBond();
      else if (c.startsWith("មើល")) show(a);
      else if (c.startsWith("SPP")) spp(d);
      else if (c.endsWith("តាមដាន") || c.equals("តាមដានសញ្ញា")) monitor(d);
      else if (c.startsWith("អាន /")) chars(a);
      else if (c.equals("ផ្តាច់ BLE")) close(a);
      else if (c.equals("ភ្ជាប់ BLE")) { tries.remove(a); cancel(a); if (allowed()) connect(d); else requestPermissions(perms(), 1); }
      else startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
    }).show();
  }
  void connect(BluetoothDevice d) {
    String a = d.getAddress(); status.setText("កំពុងភ្ជាប់…");
    BluetoothGatt gatt = d.connectGatt(this, false, new BluetoothGattCallback() {
      public void onConnectionStateChange(BluetoothGatt g, int s, int state) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          if (s == 0 && state == BluetoothProfile.STATE_CONNECTED) { cancel(a); up.add(a); status.setText("បានភ្ជាប់ · កំពុងអាន Service…"); draw();
            Runnable slow = () -> retry(d, "រក Service យូរពេក"); timers.put(a, slow); h.postDelayed(slow, 10000);
            if (!g.discoverServices()) retry(d, "រក Service មិនបាន"); }
          else if (state == BluetoothProfile.STATE_DISCONNECTED) retry(d, "ដាច់ការភ្ជាប់ " + s);
        });
      }
      public void onServicesDiscovered(BluetoothGatt g, int s) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          cancel(a);
          if (s != 0) { retry(d, "អាន Service មិនបាន " + s); return; }
          tries.remove(a);
          info.put(a, describe(g)); status.setText("រកឃើញ " + g.getServices().size() + " Service"); show(a);
        });
      }
      public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int s) {
        report(s == 0 ? "អានបាន៖ " + hex(c.getValue()) : "អានមិនបាន " + s); done(g); }
      public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int s) {
        report(s == 0 ? "សរសេរបានជោគជ័យ" : "សរសេរមិនបាន " + s); done(g); }
      public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
        report("ជូនដំណឹង៖ " + hex(c.getValue())); }
      public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor x, int s) {
        report(s == 0 ? "បានកំណត់ការជូនដំណឹង" : "កំណត់ការជូនដំណឹងមិនបាន " + s); done(g); }
    }, BluetoothDevice.TRANSPORT_LE);
    if (gatt == null) { status.setText("ភ្ជាប់ BLE មិនបាន"); return; }
    gatts.put(a, gatt);
    Runnable timeout = () -> retry(d, "ភ្ជាប់យូរពេក"); timers.put(a, timeout); h.postDelayed(timeout, 10000);
  }
  void cancel(String a) { Runnable r = timers.remove(a); if (r != null) h.removeCallbacks(r); }
  void retry(BluetoothDevice d, String why) {
    String a = d.getAddress(); close(a);
    int n = tries.containsKey(a) ? tries.get(a) + 1 : 1;
    if (n > 3) { tries.remove(a); status.setText(why + " · បានឈប់ព្យាយាម"); return; }
    tries.put(a, n); status.setText(why + " · ភ្ជាប់ម្តងទៀត " + n + "/3");
    Runnable again = () -> connect(d); timers.put(a, again); h.postDelayed(again, 2000L * n);
  }
  void report(String t) { runOnUiThread(() -> { status.setText(t); Toast.makeText(this, t, Toast.LENGTH_SHORT).show(); }); }
  String hex(byte[] b) {
    if (b == null || b.length == 0) return "(ទទេ)";
    StringBuilder x = new StringBuilder(); for (byte v : b) x.append(String.format("%02X ", v));
    return x + "\n\"" + new String(b, java.nio.charset.StandardCharsets.UTF_8) + "\"";
  }
  void chars(String a) {
    BluetoothGatt g = gatts.get(a); if (g == null) return;
    List<BluetoothGattCharacteristic> list = new ArrayList<>(); List<String> names = new ArrayList<>();
    for (BluetoothGattService s : g.getServices()) for (BluetoothGattCharacteristic c : s.getCharacteristics()) {
      list.add(c); names.add(s.getUuid().toString().substring(4, 8) + " / " + c.getUuid().toString().substring(4, 8)); }
    new AlertDialog.Builder(this).setTitle("Service / Characteristic").setItems(names.toArray(new String[0]), (x, n) -> actions(g, list.get(n))).show();
  }
  void enqueue(BluetoothGatt g, java.util.function.BooleanSupplier op) {
    ArrayDeque<java.util.function.BooleanSupplier> q = ops.get(g);
    if (q == null) ops.put(g, q = new ArrayDeque<>());
    q.add(op); if (q.size() == 1) next(g);
  }
  void next(BluetoothGatt g) {
    ArrayDeque<java.util.function.BooleanSupplier> q = ops.get(g); if (q == null || q.isEmpty()) return;
    if (!q.peek().getAsBoolean()) { report("ប្រតិបត្តិការ BLE មិនបាន"); q.poll(); next(g); return; }
    Runnable t = () -> { String a = g.getDevice().getAddress(); close(a); report("ឧបករណ៍មិនឆ្លើយតប · បានផ្តាច់"); };
    opTimers.put(g, t); h.postDelayed(t, 5000);
  }
  void done(BluetoothGatt g) {
    runOnUiThread(() -> {
      Runnable t = opTimers.remove(g); if (t == null) return; h.removeCallbacks(t);
      ArrayDeque<java.util.function.BooleanSupplier> q = ops.get(g); if (q != null) q.poll(); next(g);
    });
  }
  void actions(BluetoothGatt g, BluetoothGattCharacteristic c) {
    int p = c.getProperties(); List<String> m = new ArrayList<>();
    if ((p & 2) != 0) m.add("អាន");
    if ((p & 12) != 0) m.add("សរសេរ (HEX)");
    if ((p & 48) != 0) { m.add("បើកជូនដំណឹង"); m.add("បិទជូនដំណឹង"); }
    if (m.isEmpty()) { report("គ្មានសកម្មភាព"); return; }
    new AlertDialog.Builder(this).setItems(m.toArray(new String[0]), (x, n) -> {
      String k = m.get(n);
      if (k.equals("អាន")) enqueue(g, () -> g.readCharacteristic(c));
      else if (k.startsWith("សរសេរ")) write(g, c);
      else notify(g, c, k.startsWith("បើក"));
    }).show();
  }
  void write(BluetoothGatt g, BluetoothGattCharacteristic c) {
    EditText e = new EditText(this); e.setHint("ឧ. 01 A0 FF");
    new AlertDialog.Builder(this).setTitle("សរសេរ (HEX)").setView(e).setNegativeButton("បោះបង់", null).setPositiveButton("ផ្ញើ", (x, n) -> {
      String t = e.getText().toString().replaceAll("\\s", "");
      if (!t.matches("([0-9a-fA-F]{2})+")) { report("HEX មិនត្រឹមត្រូវ"); return; }
      byte[] b = new byte[t.length() / 2]; for (int i = 0; i < b.length; i++) b[i] = (byte) Integer.parseInt(t.substring(2 * i, 2 * i + 2), 16);
      c.setWriteType((c.getProperties() & 8) != 0 ? BluetoothGattCharacteristic.WRITE_TYPE_DEFAULT : BluetoothGattCharacteristic.WRITE_TYPE_NO_RESPONSE);
      enqueue(g, () -> { c.setValue(b); return g.writeCharacteristic(c); });
    }).show();
  }
  void notify(BluetoothGatt g, BluetoothGattCharacteristic c, boolean on) {
    BluetoothGattDescriptor x = c.getDescriptor(UUID.fromString("00002902-0000-1000-8000-00805f9b34fb"));
    if (!g.setCharacteristicNotification(c, on) || x == null) { report("កំណត់ការជូនដំណឹងមិនបាន"); return; }
    byte[] value = !on ? BluetoothGattDescriptor.DISABLE_NOTIFICATION_VALUE : (c.getProperties() & 16) != 0 ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE;
    enqueue(g, () -> { x.setValue(value); return g.writeDescriptor(x); });
  }
  void shut(BluetoothSocket k) { try { k.close(); } catch (java.io.IOException ignored) { } }
  void spp(BluetoothDevice d) {
    if (serial != null) shut(serial);
    BluetoothSocket k;
    try { k = d.createRfcommSocketToServiceRecord(UUID.fromString("00001101-0000-1000-8000-00805f9b34fb")); }
    catch (java.io.IOException e) { report("បើក SPP មិនបាន"); return; }
    serial = k;
    LinearLayout v = new LinearLayout(this); v.setOrientation(1); v.setPadding(24, 8, 24, 0);
    EditText in = new EditText(this); in.setHint("អក្សរត្រូវផ្ញើ"); TextView out = new TextView(this); out.setText("កំពុងភ្ជាប់…");
    ScrollView sv = new ScrollView(this); sv.addView(out); v.addView(in); v.addView(sv);
    AlertDialog box = new AlertDialog.Builder(this).setTitle("SPP · " + label(d)).setView(v).setPositiveButton("ផ្ញើ", null).setNegativeButton("បិទ", null).create();
    box.setOnDismissListener(x -> shut(k)); box.show();
    box.getButton(AlertDialog.BUTTON_POSITIVE).setOnClickListener(x -> {
      byte[] b = (in.getText() + "\r\n").getBytes(java.nio.charset.StandardCharsets.UTF_8);
      new Thread(() -> { try { k.getOutputStream().write(b); } catch (java.io.IOException e) { report("ផ្ញើមិនបាន"); } }).start();
    });
    Runnable slow = () -> shut(k); h.postDelayed(slow, 15000);
    new Thread(() -> {
      try {
        k.connect(); h.removeCallbacks(slow); runOnUiThread(() -> out.setText("បានភ្ជាប់\n"));
        java.io.Reader r = new java.io.InputStreamReader(k.getInputStream(), java.nio.charset.StandardCharsets.UTF_8);
        char[] c = new char[512]; int n;
        while ((n = r.read(c)) > 0) { String t = new String(c, 0, n); runOnUiThread(() -> { out.append(t); if (out.length() > 4000) out.setText(out.getText().subSequence(out.length() - 4000, out.length())); }); }
      } catch (java.io.IOException e) { h.removeCallbacks(slow); runOnUiThread(() -> out.append("\nការភ្ជាប់បានបិទ ឬបរាជ័យ")); }
      finally { shut(k); }
    }).start();
  }
  String describe(BluetoothGatt g) {
    Map<String, String> names = new HashMap<>();
    String[] k = {"1800", "Generic Access", "1801", "Generic Attribute", "180a", "Device Information", "180f", "Battery", "180d", "Heart Rate", "1812", "HID (Mouse/Keyboard)", "1809", "Thermometer", "1810", "Blood Pressure", "1805", "Current Time"};
    for (int i = 0; i < k.length; i += 2) names.put("0000" + k[i] + "-0000-1000-8000-00805f9b34fb", k[i + 1]);
    StringBuilder t = new StringBuilder();
    for (BluetoothGattService s : g.getServices()) {
      String u = s.getUuid().toString();
      t.append(names.containsKey(u) ? names.get(u) : "Service").append("\n").append(u).append("\n");
      for (BluetoothGattCharacteristic c : s.getCharacteristics()) {
        int p = c.getProperties();
        t.append("  • ").append(c.getUuid()).append((p & 2) != 0 ? " [អាន]" : "").append((p & 12) != 0 ? " [សរសេរ]" : "").append((p & 48) != 0 ? " [ជូនដំណឹង]" : "").append("\n");
      }
      t.append("\n");
    }
    return t.toString();
  }
  void show(String a) { if (!isFinishing()) new AlertDialog.Builder(this).setTitle("Service / UUID").setMessage(info.get(a)).setPositiveButton("OK", null).show(); }
  void close(String a) { cancel(a); BluetoothGatt g = gatts.remove(a); if (g != null) { Runnable t = opTimers.remove(g); if (t != null) h.removeCallbacks(t); ops.remove(g); g.disconnect(); g.close(); } up.remove(a); draw(); }
  protected void onDestroy() { stop(); unwatch(); for (Map.Entry<Integer, BluetoothProfile> e : proxies.entrySet()) bt.closeProfileProxy(e.getKey(), e.getValue()); status.removeCallbacks(end); h.removeCallbacksAndMessages(null); unregisterReceiver(rx); for (BluetoothGatt g : gatts.values()) g.close(); gatts.clear(); watched.clear(); if (serial != null) shut(serial); super.onDestroy(); }
}
