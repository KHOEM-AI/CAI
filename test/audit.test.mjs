import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { makeServer } from "../src/share-server.mjs";
const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-aud-"));
const dbFile = path.join(tmp, "db.json"), pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const verify = async (c) => { if (c === "bad") throw new Error("bad"); return { email: c + "@x.com", name: c }; };
const app = makeServer({ dbFile, pageFile, clientId: "cid", verify });
await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${app.server.address().port}`;
after(() => { app.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });
const tick = () => new Promise((r) => setTimeout(r, 30));
async function call(p, body, tok) {
  const r = await fetch(base + p, { method: body === undefined ? "GET" : "POST", headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: body === undefined ? undefined : JSON.stringify(body) });
  let j = {}; try { j = await r.json(); } catch {}
  return { s: r.status, j };
}
const login = async (u) => (await call("/auth/google", { credential: u })).j.token;
test("server writes its own audit events and a client cannot forge them", async () => {
  const A = await login("mona"); await tick();
  await call("/device", { id: "phone-01", name: "P", kind: "phone" }, A);
  assert.equal((await call("/device/remove", { id: "phone-01" }, A)).s, 200); await tick();
  assert.equal((await call("/activity", { type: "login" }, A)).s, 400, "client cannot write a server event");
  assert.equal((await call("/auth/logout", {}, A)).s, 200); await tick();
  const A2 = await login("mona"); await tick();
  const ev = (await call("/activity", undefined, A2)).j.events;
  assert.deepEqual(ev.map((e) => e.type).reverse(), ["login", "device_remove", "logout", "login"]);
  assert.ok(ev.every((e) => e.src === "server"));
});
test("failed sign-in is recorded with no email and nothing else", async () => {
  assert.equal((await call("/auth/google", { credential: "bad" })).s, 401);
  app.flush();
  const d = JSON.parse(fs.readFileSync(dbFile, "utf8"));
  assert.equal(d.activity._anon.length, 1);
  assert.equal(d.activity._anon[0].type, "login_failed");
  assert.deepEqual(Object.keys(d.activity._anon[0]).sort(), ["note", "src", "t", "type"]);
});
