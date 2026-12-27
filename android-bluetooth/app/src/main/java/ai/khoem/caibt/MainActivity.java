package ai.khoem.caibt;
import android.app.*; import android.bluetooth.*; import android.bluetooth.le.*; import android.content.*;
import android.net.Uri; import android.os.*; import android.provider.Settings; import android.widget.*; import java.util.*;

public class MainActivity extends Activity {
  BluetoothAdapter bt; ArrayAdapter<String> rows; TextView status;
  final LinkedHashMap<String, BluetoothDevice> found = new LinkedHashMap<>();
  final HashMap<String, BluetoothGatt> gatts = new HashMap<>(); final HashSet<String> up = new HashSet<>();
  final ScanCallback le = new ScanCallback() { public void onScanResult(int t, ScanResult r) { add(r.getDevice()); } };
  final BroadcastReceiver rx = new BroadcastReceiver() { public void onReceive(Context c, Intent i) {
    BluetoothDevice d = i.getParcelableExtra(BluetoothDevice.EXTRA_DEVICE); if (d != null) add(d); } };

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
    stop(); found.clear(); rows.clear();
    for (BluetoothDevice d : bt.getBondedDevices()) add(d);
    bt.startDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.startScan(le);
    status.setText("កំពុងស្វែងរក… (ចុចលើឧបករណ៍)"); status.removeCallbacks(end); status.postDelayed(end, 12000);
  }
  final Runnable end = () -> { stop(); status.setText("រកចប់ " + found.size()); };
  void stop() { if (bt == null || !bt.isEnabled()) return; bt.cancelDiscovery(); BluetoothLeScanner s = bt.getBluetoothLeScanner(); if (s != null) s.stopScan(le); }
  void add(BluetoothDevice d) { found.put(d.getAddress(), d); draw(); }
  void draw() {
    rows.clear();
    for (BluetoothDevice d : found.values()) {
      String[] type = {"?", "Classic", "BLE", "Classic+BLE"};
      rows.add((d.getName() == null ? d.getAddress() : d.getName()) + "\n" + type[d.getType()]
        + (d.getBondState() == BluetoothDevice.BOND_BONDED ? " · បានផ្គូផ្គង" : "") + (up.contains(d.getAddress()) ? " · BLE បានភ្ជាប់" : ""));
    }
  }
  void menu(BluetoothDevice d) {
    String a = d.getAddress();
    String[] m = {gatts.containsKey(a) ? "ផ្តាច់ BLE" : "ភ្ជាប់ BLE", "ផ្គូផ្គង (Pair)", "ភ្ជាប់/ផ្តាច់ក្នុងការកំណត់"};
    new AlertDialog.Builder(this).setItems(m, (x, n) -> {
      stop();
      if (n == 1) d.createBond();
      else if (n == 2) startActivity(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
      else if (gatts.containsKey(a)) close(a);
      else gatts.put(a, d.connectGatt(this, false, new BluetoothGattCallback() {
        public void onConnectionStateChange(BluetoothGatt g, int s, int state) {
          runOnUiThread(() -> { if (state == BluetoothProfile.STATE_CONNECTED) up.add(a); else { close(a); if (s != 0) status.setText("ភ្ជាប់ BLE មិនបាន " + s); } draw(); });
        }
      }, BluetoothDevice.TRANSPORT_LE));
    }).show();
  }
  void close(String a) { BluetoothGatt g = gatts.remove(a); if (g != null) g.close(); up.remove(a); draw(); }
  protected void onDestroy() { stop(); unregisterReceiver(rx); for (BluetoothGatt g : gatts.values()) g.close(); super.onDestroy(); }
}
