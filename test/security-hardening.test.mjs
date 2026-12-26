import test, { after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeServer, clientIp } from "../src/share-server.mjs";

const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const root = fs.mkdtempSync(path.join(tmpBase, "cai-sec-"));
const apps = [];
after(() => { for (const a of apps) { try { a.server.close(); } catch {} } fs.rmSync(root, { recursive: true, force: true }); });
const verify = async (c) => { if (c !== "owner") throw new Error("bad"); return { email: "owner@x.com", name: "Owner" }; };
const mk = (name) => {
  const dir = path.join(root, name);
  fs.mkdirSync(dir, { recursive: true });
  const pageFile = path.join(dir, "page.html");
  fs.writeFileSync(pageFile, "<html><head></head><body>x</body></html>");
  return { dir, dbFile: path.join(dir, "db.json"), pageFile };
};
const make = (p) => { const app = makeServer({ dbFile: p.dbFile, pageFile: p.pageFile, clientId: "cid", verify }); apps.push(app); return app; };
const start = async (p) => {
  const app = make(p);
  await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
  app.base = "http://127.0.0.1:" + app.server.address().port;
  return app;
};
async function call(app, p, body, tok) {
  const r = await fetch(app.base + p, {
    method: body === undefined ? "GET" : "POST",
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(tok ? { Authorization: "Bearer " + tok } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { s: r.status, j: await r.json().catch(() => ({})) };
}
const marker = (t) => JSON.stringify({ activity: { _anon: [{ t: 1, type: t, note: "", src: "server" }] } });

test("client address: headers are trusted only from our own tunnel (loopback); a faked value never counts", () => {
  assert.equal(clientIp({ "x-forwarded-for": "6.6.6.6", "cf-connecting-ip": "7.7.7.7" }, "203.0.113.5"), "203.0.113.5");
  assert.equal(clientIp({ "cf-connecting-ip": "198.51.100.9" }, "127.0.0.1"), "198.51.100.9");
  assert.equal(clientIp({ "x-forwarded-for": "6.6.6.6, 198.51.100.9" }, "::1"), "198.51.100.9");
  assert.equal(clientIp({ "x-forwarded-for": "<script>" }, "127.0.0.1"), "127.0.0.1");
  assert.equal(clientIp({}, undefined), "unknown");
});

test("a damaged database is never replaced by an empty one: the server refuses to start and the file stays as it was", () => {
  const p = mk("corrupt");
  const bad = '{"sessions": {broken';
  fs.writeFileSync(p.dbFile, bad);
  assert.throws(() => makeServer({ dbFile: p.dbFile, pageFile: p.pageFile, clientId: "cid", verify }), /damaged/);
  assert.equal(fs.readFileSync(p.dbFile, "utf8"), bad);
  assert.ok(fs.readdirSync(p.dir).some((x) => x.startsWith("db.json.corrupt-")), "a copy of the bad file is kept");
});

test("a damaged database is restored from the newest good backup, the bad file is kept", () => {
  const p = mk("restore");
  fs.writeFileSync(p.dbFile, "not json at all");
  const dir = p.dbFile + ".bak.d";
  fs.mkdirSync(dir);
  fs.writeFileSync(path.join(dir, "2026-01-01T00-00-00-000Z.json"), marker("marker-old"));
  fs.writeFileSync(path.join(dir, "2026-02-01T00-00-00-000Z.json"), marker("marker-new"));
  fs.writeFileSync(path.join(dir, "2026-03-01T00-00-00-000Z.json"), "{broken");
  const app = make(p);
  assert.equal(app.flush(), true);
  const saved = fs.readFileSync(p.dbFile, "utf8");
  assert.ok(saved.includes("marker-new") && !saved.includes("marker-old"));
  assert.ok(fs.readdirSync(p.dir).some((x) => x.startsWith("db.json.corrupt-")));
});

test("the database as it was before the first save is kept as .prev (valid JSON)", async () => {
  const p = mk("prev");
  fs.writeFileSync(p.dbFile, marker("marker-orig"));
  const app = await start(p);
  assert.ok((await call(app, "/auth/google", { credential: "owner" })).j.token);
  assert.equal(app.flush(), true);
  const prev = fs.readFileSync(p.dbFile + ".prev", "utf8");
  assert.ok(JSON.parse(prev) && prev.includes("marker-orig"));
  assert.ok(JSON.parse(fs.readFileSync(p.dbFile, "utf8")).sessions);
});

test("a failing backup never stops saving or crashes the server", async () => {
  const p = mk("badbak");
  fs.writeFileSync(p.dbFile + ".bak.d", "i am a file, not a folder");
  const app = await start(p);
  assert.ok((await call(app, "/auth/google", { credential: "owner" })).j.token);
  assert.equal(app.flush(), true);
  assert.ok(JSON.parse(fs.readFileSync(p.dbFile, "utf8")));
  assert.equal(app.flush(), true);
  assert.equal((await fetch(app.base + "/health")).status, 200);
});

test("rate limit cannot be dodged by faking X-Forwarded-For: only the address added by our own tunnel counts", async () => {
  const app = await start(mk("rate"));
  const url = app.base + "/rq/" + "a".repeat(32);
  let limited = 0;
  for (let i = 0; i < 100; i++) {
    const r = await fetch(url, { headers: { "x-forwarded-for": "1.1.1." + (i % 250) + ", 9.9.9.9" } });
    if (r.status === 429) limited++;
  }
  assert.ok(limited > 0, "a faked left-hand address must not give a fresh allowance each time");
  assert.equal((await fetch(url, { headers: { "cf-connecting-ip": "8.8.8.8" } })).status, 404, "another real visitor has their own allowance");
});

test("logout ends the session at once; a made-up token is refused", async () => {
  const app = await start(mk("sess"));
  const tok = (await call(app, "/auth/google", { credential: "owner" })).j.token;
  assert.equal((await call(app, "/me", undefined, tok)).s, 200);
  assert.equal((await call(app, "/auth/logout", {}, tok)).s, 200);
  assert.equal((await call(app, "/me", undefined, tok)).s, 401);
  assert.equal((await call(app, "/me", undefined, "x".repeat(40))).s, 401);
});

test("an expired request answers 410, takes no location and no longer holds one", async () => {
  const p = mk("expire");
  const token = "e".repeat(32), th = crypto.createHash("sha256").update(token).digest("hex"), now = Date.now();
  fs.writeFileSync(p.dbFile, JSON.stringify({ requests: { r1: { id: "r1", from: "owner@x.com", fromName: "Owner", phone: "", label: "old", th, created: now - 7200000, minutes: 30, until: now - 1000, state: "granted", granted: now - 3600000, loc: { lat: 11.5, lon: 104.9, acc: 10, t: now - 4000 } } } }));
  const app = await start(p);
  app.sweep();
  assert.equal((await fetch(app.base + "/rq/" + token)).status, 410);
  const late = await fetch(app.base + "/rq/" + token + "/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: 11.6, lon: 104.8, acc: 5 }) });
  assert.equal(late.status, 410);
  const tok = (await call(app, "/auth/google", { credential: "owner" })).j.token;
  const list = (await call(app, "/requests", undefined, tok)).j.requests;
  assert.equal(list.length, 1);
  assert.equal(list[0].loc, null);
  assert.equal(list[0].state, "ended");
});

test("answers carry nosniff and the server has request time and connection limits", async () => {
  const app = await start(mk("hdr"));
  assert.equal((await fetch(app.base + "/health")).headers.get("x-content-type-options"), "nosniff");
  assert.equal((await fetch(app.base + "/")).headers.get("x-content-type-options"), "nosniff");
  assert.equal(app.server.requestTimeout, 20000);
  assert.equal(app.server.maxConnections, 300);
});
