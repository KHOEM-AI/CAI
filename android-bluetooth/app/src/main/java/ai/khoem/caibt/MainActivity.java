package ai.khoem.caibt;
import android.app.*; import android.bluetooth.*; import android.bluetooth.le.*; import android.content.*;
import android.location.LocationManager; import android.net.Uri; import android.os.*; import android.provider.Settings; import android.widget.*; import java.util.*;

public class MainActivity extends Activity {
  BluetoothAdapter bt; ArrayAdapter<String> rows; TextView status;
  final LinkedHashMap<String, BluetoothDevice> found = new LinkedHashMap<>();
  final HashMap<String, BluetoothGatt> gatts = new HashMap<>(); final HashMap<String, String> info = new HashMap<>();
  final HashMap<String, Integer> rssi = new HashMap<>(); final HashSet<String> up = new HashSet<>(), ble = new HashSet<>();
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
    if (d.getBondState() != BluetoothDevice.BOND_BONDED) m.add("ផ្គូផ្គង (Pair)");
    m.add("ភ្ជាប់/ផ្តាច់ក្នុងការកំណត់");
    new AlertDialog.Builder(this).setItems(m.toArray(new String[0]), (x, n) -> {
      String c = m.get(n); stop();
      if (c.startsWith("ផ្គូផ្គង")) d.createBond();
      else if (c.startsWith("មើល")) show(a);
      else if (c.equals("ផ្តាច់ BLE")) close(a);
      else if (c.equals("ភ្ជាប់ BLE")) connect(d);
      else startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
    }).show();
  }
  void connect(BluetoothDevice d) {
    String a = d.getAddress(); status.setText("កំពុងភ្ជាប់…");
    gatts.put(a, d.connectGatt(this, false, new BluetoothGattCallback() {
      public void onConnectionStateChange(BluetoothGatt g, int s, int state) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          if (s == 0 && state == BluetoothProfile.STATE_CONNECTED) { up.add(a); status.setText("បានភ្ជាប់ · កំពុងអាន Service…"); g.discoverServices(); draw(); }
          else if (state == BluetoothProfile.STATE_DISCONNECTED) { close(a); status.setText(s == 0 ? "បានផ្តាច់" : "ភ្ជាប់ BLE មិនបាន " + s); }
        });
      }
      public void onServicesDiscovered(BluetoothGatt g, int s) {
        runOnUiThread(() -> {
          if (gatts.get(a) != g) return;
          if (s != 0) { status.setText("អាន Service មិនបាន " + s); return; }
          info.put(a, describe(g)); status.setText("រកឃើញ " + g.getServices().size() + " Service"); show(a);
        });
      }
    }, BluetoothDevice.TRANSPORT_LE));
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
  void close(String a) { BluetoothGatt g = gatts.remove(a); if (g != null) { g.disconnect(); g.close(); } up.remove(a); draw(); }
  protected void onDestroy() { stop(); status.removeCallbacks(end); unregisterReceiver(rx); for (BluetoothGatt g : gatts.values()) g.close(); super.onDestroy(); }
}
