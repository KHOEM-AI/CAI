import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { makeServer } from "../src/share-server.mjs";
const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-st-"));
const pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const app = makeServer({ dbFile: path.join(tmp, "db.json"), pageFile, clientId: "cid", verify: async (c) => ({ email: c + "@x.com", name: c }) });
await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${app.server.address().port}`;
after(() => { app.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });
async function call(p, body, tok) {
  const r = await fetch(base + p, { method: body === undefined ? "GET" : "POST", headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = {}; try { j = await r.json(); } catch {}
  return { s: r.status, j };
}
const login = async (u) => (await call("/auth/google", { credential: u })).j.token;
test("device state: login, known device, known state, private per account", async () => {
  const A = await login("mona"), B = await login("bora");
  assert.equal((await call("/device/state", { id: "phone-01", state: "open" })).s, 401);
  assert.equal((await call("/device/state", { id: "phone-01", state: "open" }, A)).s, 404);
  await call("/device", { id: "phone-01", name: "P", kind: "phone" }, A);
  assert.equal((await call("/device/state", { id: "phone-01", state: "gone" }, A)).s, 400);
  assert.equal((await call("/device/state", { id: "phone-01", state: "closed" }, B)).s, 404);
  assert.equal((await call("/device/state", { id: "phone-01", state: "closed" }, A)).s, 200);
  const d = (await call("/devices", undefined, A)).j.devices[0];
  assert.equal(d.state, "closed"); assert.ok(Date.now() - d.stateT < 5000);
});

test("open time starts when the app becomes visible and is not reset by repeats", async () => {
  const A = await login("nina");
  await call("/device", { id: "phone-09", name: "P", kind: "phone" }, A);
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  const t1 = (await call("/devices", undefined, A)).j.devices[0].openT;
  assert.ok(t1);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.equal((await call("/devices", undefined, A)).j.devices[0].openT, t1);
  await call("/device/state", { id: "phone-09", state: "hidden" }, A);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.ok((await call("/devices", undefined, A)).j.devices[0].openT > t1);
});
