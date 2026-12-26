// node --test test/   (no network; same harness style as khoem-gps.test.mjs)
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { makeServer } from "../src/share-server.mjs";

const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-mon-"));
const dbFile = path.join(tmp, "db.json"), pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const verify = async (c) => ({ email: c + "@x.com", name: c });
const app = makeServer({ dbFile, pageFile, clientId: "cid", verify });
await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${app.server.address().port}`;
after(() => { app.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

async function call(p, body, tok) {
  const r = await fetch(base + p, {
    method: body === undefined ? "GET" : "POST",
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(tok ? { Authorization: "Bearer " + tok } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  let j = {}; try { j = JSON.parse(text); } catch {}
  return { s: r.status, j, text };
}
const login = async (u) => (await call("/auth/google", { credential: u })).j.token;

test("device status: needs login, needs a registered device, stores only clean values", async () => {
  const A = await login("mona");
  assert.equal((await call("/device/status", { id: "phone-01" })).s, 401);
  assert.equal((await call("/device/status", { id: "phone-01" }, A)).s, 404, "unknown device");
  await call("/device", { id: "phone-01", name: "My phone", kind: "phone" }, A);
  const ok = await call("/device/status", {
    id: "phone-01",
    battery: { level: 41.6, charging: true },
    net: { online: true, type: "wifi-with-a-very-long-name" },
    perms: { camera: "granted", microphone: "hacked", geolocation: "denied", evil: "granted" },
  }, A);
  assert.equal(ok.s, 200);
  const d = (await call("/devices", undefined, A)).j.devices.find((x) => x.id === "phone-01");
  assert.deepEqual(d.status.battery, { level: 42, charging: true });
  assert.equal(d.status.net.online, true);
  assert.ok(d.status.net.type.length <= 12);
  assert.deepEqual(d.status.perms, { camera: "granted", geolocation: "denied" }, "bad values and unknown keys are dropped");
  await call("/device/status", { id: "phone-01", battery: { level: 500 } }, A);
  const d2 = (await call("/devices", undefined, A)).j.devices.find((x) => x.id === "phone-01");
  assert.equal(d2.status.battery, undefined, "out-of-range battery is ignored");
});

test("device status: another account cannot touch my device, a gadget key cannot use it", async () => {
  const A = await login("mona"), B = await login("bora");
  assert.equal((await call("/device/status", { id: "phone-01", battery: { level: 1 } }, B)).s, 404);
  const k = (await call("/device/key", { id: "phone-01" }, A)).j.key;
  assert.equal((await call("/device/status", { id: "phone-01", battery: { level: 1 } }, k)).s, 403);
});

test("activity: login needed, only known types, private per account, can be cleared", async () => {
  const A = await login("mona"), B = await login("bora");
  await call("/activity/clear", {}, A);
  await call("/activity/clear", {}, B);
  assert.equal((await call("/activity")).s, 401);
  assert.equal((await call("/activity", { type: "nope" }, A)).s, 400);
  assert.equal((await call("/activity", { type: "scan", note: "x".repeat(200) }, A)).s, 200);
  await call("/activity", { type: "app_open" }, A);
  const ev = (await call("/activity", undefined, A)).j.events;
  assert.equal(ev.length, 2);
  assert.equal(ev[0].type, "app_open", "newest first");
  assert.ok(ev.find((e) => e.type === "scan").note.length <= 80);
  assert.equal((await call("/activity", undefined, B)).j.events.length, 0, "other account sees nothing");
  assert.equal((await call("/activity/clear", {}, A)).s, 200);
  assert.equal((await call("/activity", undefined, A)).j.events.length, 0);
});
