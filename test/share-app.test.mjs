import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const rd = (p) => fs.readFileSync(new URL("../" + p, import.meta.url), "utf8");
const A = "android-tracker/app/src/main/";
const manifest = rd(A + "AndroidManifest.xml");
const svc = rd(A + "java/ai/khoem/share/ShareService.java");
const main = rd(A + "java/ai/khoem/share/MainActivity.java");
const boot = rd(A + "java/ai/khoem/share/BootReceiver.java");
const api = rd(A + "java/ai/khoem/share/Api.java");

test("share app: runs as a visible location service and resumes after a restart", () => {
  for (const p of ["INTERNET", "ACCESS_FINE_LOCATION", "ACCESS_BACKGROUND_LOCATION", "FOREGROUND_SERVICE", "FOREGROUND_SERVICE_LOCATION", "POST_NOTIFICATIONS", "RECEIVE_BOOT_COMPLETED"]) {
    assert.ok(manifest.includes(`android.permission.${p}`), p);
  }
  assert.ok(manifest.includes('android:foregroundServiceType="location"'));
  assert.ok(manifest.includes("android.intent.action.BOOT_COMPLETED"));
  assert.ok(svc.includes(".setOngoing(true)") && svc.includes("addAction(stopAction)"), "notification with a Stop button");
  assert.ok(boot.includes("Store.active(ctx)"), "boot resumes only if the visitor had agreed");
});

test("share app: Stop forgets the agreement first and tells the owner (fault 6)", () => {
  const stop = svc.slice(svc.indexOf("private void stopByVisitor"));
  assert.ok(stop.indexOf("Store.clear(this)") > -1 && stop.indexOf("Store.clear(this)") < stop.indexOf("fault\\\":6"));
  assert.ok(main.includes("ACTION_STOP"));
});

test("share app: it only talks to the address in the received link, only the two request calls", () => {
  const all = svc + main + api + boot;
  const urls = all.match(/"https?:\/\/[^"]*"/g) || [];
  assert.deepEqual(urls, [], "no fixed web address in the app code");
  assert.ok(main.includes('"/rq/"') && svc.includes('"/rq/"') && svc.includes('"/consent"'));
  assert.ok(main.includes("\\\"decline\\\":true"));
  assert.ok(/https:\/\//.test(main) && manifest.includes('usesCleartextTraffic="false"'));
  assert.ok(!/implementation\s/.test(rd("android-tracker/app/build.gradle")), "no third-party libraries");
});

test("share app: texts exist in English, Khmer and Chinese with the same keys", () => {
  const keys = (l) => [...rd(A + `res/values${l}/strings.xml`).matchAll(/name="(\w+)"/g)].map((m) => m[1]).sort().join();
  assert.equal(keys("-km"), keys(""));
  assert.equal(keys("-zh"), keys(""));
});

test("share app: its own workflow publishes only the APK and runs only for its folder", () => {
  const w = rd(".github/workflows/share-apk.yml");
  assert.ok(w.includes('paths: ["android-tracker/**"'));
  assert.ok(w.includes("share-apk-latest") && w.includes("khoem-share.apk"));
  assert.ok(!w.includes("secrets."));
});

test("share app: opens the short link CAI sends (go/r.html#code) and the tunnel address only comes from current.json", () => {
  const main = rd(A + "java/ai/khoem/share/MainActivity.java");
  assert.ok(main.includes("/go/r") && main.includes("/go/current.json") && main.includes("trycloudflare"));
  assert.ok(rd(A + "AndroidManifest.xml").includes('android:pathPrefix="/go/"'));
});
