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
  final ScanCallback le = new ScanCallback() { public void onScanResult(int t, ScanResult r) {
    String a = r.getDevice().getAddress(); ble.add(a); rssi.put(a, r.getRssi()); add(r.getDevice()); } };
  final BroadcastReceiver rx = new BroadcastReceiver() { public void onReceive(Context c, Intent i) {
    BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d == null) return;
    short v = i.getShortExtra(BluetoothDevice.EXTRA_RSSI, Short.MIN_VALUE); if (v != Short.MIN_VALUE) rssi.put(d.getAddress(), (int) v); add(d); } };

  public void onCreate(Bundle b) {
    super.onCreate(b);
    bt = ((BluetoothManager) getSystemService(BLUETOOTH_SERVICE)).getAdapter();
    LinearLayout v = new LinearLayout(this); v.setOrientation(1); v.setPadding(24, 24, 24, 24); v.setFitsSystemWindows(true);
    button(v, "ស្វែងរកឧបករណ៍", () -> scan());
    button(v, "ការកំណត់ Bluetooth (កាស Speaker Mouse Keyboard)", () -> startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS)));
    button(v, "បើក CAI", () -> startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://khoem-ai.github.io/CAI/cai-scan.html#gps"))));
    status = new TextView(this); v.addView(status);
    ListView list = new ListView(this); rows = new ArrayAdapter<>(this, android.R.layout.simple_list_item_1); list.setAdapter(rows); v.addView(list);
    list.setOnItemClickListener((p, x, n, id) -> menu(new ArrayList<>(found.values()).get(n)));
    setContentView(v);
    IntentFilter f = new IntentFilter(BluetoothDevice.ACTION_FOUND); f.addAction(BluetoothDevice.ACTION_BOND_STATE_CHANGED);
    if (Build.VERSION.SDK_INT >= 33) registerReceiver(rx, f, Context.RECEIVER_EXPORTED); else registerReceiver(rx, f);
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
    stop(); found.clear(); rssi.clear(); ble.clear(); rows.clear();
    for (BluetoothDevice d : bt.getBondedDevices()) add(d);
    bt.startDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.startScan(le);
    status.setText("កំពុងស្វែងរក… (ចុចលើឧបករណ៍)"); status.removeCallbacks(end); status.postDelayed(end, 12000);
  }
  final Runnable end = () -> { stop(); status.setText("រកចប់ " + found.size()); };
  void stop() { if (bt == null || !bt.isEnabled()) return; bt.cancelDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.stopScan(le); }
  void add(BluetoothDevice d) { found.put(d.getAddress(), d); draw(); }
  boolean canBle(BluetoothDevice d) { return ble.contains(d.getAddress()) || d.getType() == BluetoothDevice.DEVICE_TYPE_LE || d.getType() == BluetoothDevice.DEVICE_TYPE_DUAL; }
  void draw() {
    rows.setNotifyOnChange(false); rows.clear();
    String[] type = {"?", "Classic", "BLE", "Classic+BLE"};
    for (BluetoothDevice d : found.values()) {
      String a = d.getAddress(); Integer r = rssi.get(a);
      rows.add((d.getName() == null ? a : d.getName()) + "\n" + type[d.getType()]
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
    m.add("ភ្ជាប់/ផ្តាច់ក្នុងការកំណត់");
    new AlertDialog.Builder(this).setItems(m.toArray(new String[0]), (x, n) -> {
      String c = m.get(n); stop();
      if (c.startsWith("ផ្គូផ្គង")) d.createBond();
      else if (c.startsWith("មើល")) show(a);
      else if (c.startsWith("អាន /")) chars(a);
      else if (c.equals("ផ្តាច់ BLE")) close(a);
      else if (c.equals("ភ្ជាប់ BLE")) { tries.remove(a); connect(d); }
      else startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
    }).show();
  }
  void connect(BluetoothDevice d) {
    String a = d.getAddress(); status.setText("កំពុងភ្ជាប់…");
    BluetoothGatt gatt = d.connectGatt(this, false, new BluetoothGattCallback() {
      public void onConnectionStateChange(BluetoothGatt g, int s, int state) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          if (s == 0 && state == BluetoothProfile.STATE_CONNECTED) { cancel(a); tries.remove(a); up.add(a); status.setText("បានភ្ជាប់ · កំពុងអាន Service…"); g.discoverServices(); draw(); }
          else if (state == BluetoothProfile.STATE_DISCONNECTED) retry(d, "ដាច់ការភ្ជាប់ " + s);
        });
      }
      public void onServicesDiscovered(BluetoothGatt g, int s) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          if (s != 0) { status.setText("អាន Service មិនបាន " + s); return; }
          info.put(a, describe(g)); status.setText("រកឃើញ " + g.getServices().size() + " Service"); show(a);
        });
      }
      public void onCharacteristicRead(BluetoothGatt g, BluetoothGattCharacteristic c, int s) {
        report(s == 0 ? "អានបាន៖ " + hex(c.getValue()) : "អានមិនបាន " + s); }
      public void onCharacteristicWrite(BluetoothGatt g, BluetoothGattCharacteristic c, int s) {
        report(s == 0 ? "សរសេរបានជោគជ័យ" : "សរសេរមិនបាន " + s); }
      public void onCharacteristicChanged(BluetoothGatt g, BluetoothGattCharacteristic c) {
        report("ជូនដំណឹង៖ " + hex(c.getValue())); }
      public void onDescriptorWrite(BluetoothGatt g, BluetoothGattDescriptor x, int s) {
        report(s == 0 ? "បានកំណត់ការជូនដំណឹង" : "កំណត់ការជូនដំណឹងមិនបាន " + s); }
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
  void actions(BluetoothGatt g, BluetoothGattCharacteristic c) {
    int p = c.getProperties(); List<String> m = new ArrayList<>();
    if ((p & 2) != 0) m.add("អាន");
    if ((p & 12) != 0) m.add("សរសេរ (HEX)");
    if ((p & 48) != 0) { m.add("បើកជូនដំណឹង"); m.add("បិទជូនដំណឹង"); }
    if (m.isEmpty()) { report("គ្មានសកម្មភាព"); return; }
    new AlertDialog.Builder(this).setItems(m.toArray(new String[0]), (x, n) -> {
      String k = m.get(n);
      if (k.equals("អាន")) { if (!g.readCharacteristic(c)) report("ឧបករណ៍រវល់"); }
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
      c.setValue(b); if (!g.writeCharacteristic(c)) report("ឧបករណ៍រវល់");
    }).show();
  }
  void notify(BluetoothGatt g, BluetoothGattCharacteristic c, boolean on) {
    BluetoothGattDescriptor x = c.getDescriptor(UUID.fromString("00002902-0000-1000-8000-00805f9b34fb"));
    if (!g.setCharacteristicNotification(c, on) || x == null) { report("កំណត់ការជូនដំណឹងមិនបាន"); return; }
    x.setValue(!on ? BluetoothGattDescriptor.DISABLE_NOTIFICATION_VALUE : (c.getProperties() & 16) != 0 ? BluetoothGattDescriptor.ENABLE_NOTIFICATION_VALUE : BluetoothGattDescriptor.ENABLE_INDICATION_VALUE);
    if (!g.writeDescriptor(x)) report("ឧបករណ៍រវល់");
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
  void close(String a) { cancel(a); BluetoothGatt g = gatts.remove(a); if (g != null) { g.disconnect(); g.close(); } up.remove(a); draw(); }
  protected void onDestroy() { stop(); status.removeCallbacks(end); h.removeCallbacksAndMessages(null); unregisterReceiver(rx); for (BluetoothGatt g : gatts.values()) g.close(); super.onDestroy(); }
}
