import test, { after } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { makeServer } from "../src/share-server.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const tmpBase = process.env.TMPDIR || path.join(here, "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const root = fs.mkdtempSync(path.join(tmpBase, "cai-sec2-"));
const apps = [];
after(() => { for (const a of apps) { try { a.server.close(); } catch {} } fs.rmSync(root, { recursive: true, force: true }); });
const verify = async (c) => { if (c !== "owner") throw new Error("bad"); return { email: "owner@x.com", name: "Owner" }; };
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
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

test("an expired session is refused and removed; a live one works", async () => {
  const p = mk("sexp"), now = Date.now();
  const oldT = "o".repeat(43), liveT = "l".repeat(43);
  fs.writeFileSync(p.dbFile, JSON.stringify({ sessions: { [sha(oldT)]: { email: "owner@x.com", name: "Owner", exp: now - 1000 }, [sha(liveT)]: { email: "owner@x.com", name: "Owner", exp: now + 600000 } } }));
  const app = await start(p);
  assert.equal((await call(app, "/me", undefined, oldT)).s, 401);
  assert.equal((await call(app, "/me", undefined, liveT)).s, 200);
  app.sweep();
  assert.equal(app.flush(), true);
  const saved = fs.readFileSync(p.dbFile, "utf8");
  assert.ok(!saved.includes(sha(oldT)) && saved.includes(sha(liveT)));
});

test("at most 10 sessions per account: the oldest one is dropped", async () => {
  const app = await start(mk("scap"));
  const toks = [];
  for (let i = 0; i < 11; i++) toks.push((await call(app, "/auth/google", { credential: "owner" })).j.token);
  assert.equal((await call(app, "/me", undefined, toks[0])).s, 401);
  assert.equal((await call(app, "/me", undefined, toks[1])).s, 200);
  assert.equal((await call(app, "/me", undefined, toks[10])).s, 200);
});

test("device key: reports only its own location; a new key replaces the old; removing the device kills the key", async () => {
  const app = await start(mk("dkey"));
  const tok = (await call(app, "/auth/google", { credential: "owner" })).j.token;
  assert.equal((await call(app, "/device", { id: "cam-01", name: "Cam", kind: "camera" }, tok)).s, 200);
  const k1 = (await call(app, "/device/key", { id: "cam-01" }, tok)).j.key;
  assert.equal((await call(app, "/device/report", { lat: 11.5, lon: 104.9 }, k1)).s, 200);
  assert.equal((await call(app, "/me", undefined, k1)).s, 403);
  const k2 = (await call(app, "/device/key", { id: "cam-01" }, tok)).j.key;
  assert.equal((await call(app, "/device/report", { lat: 11.5, lon: 104.9 }, k1)).s, 401);
  assert.equal((await call(app, "/device/report", { lat: 11.6, lon: 104.9 }, k2)).s, 200);
  assert.equal((await call(app, "/device/remove", { id: "cam-01" }, tok)).s, 200);
  assert.equal((await call(app, "/device/report", { lat: 11.6, lon: 104.9 }, k2)).s, 401);
});

test("logs never contain tokens or credentials (runtime capture)", async () => {
  const lines = [];
  const orig = { log: console.log, error: console.error, warn: console.warn };
  const grab = (...a) => lines.push(a.map(String).join(" "));
  let tok, rtok;
  try {
    console.log = console.error = console.warn = grab;
    const app = await start(mk("logs"));
    await call(app, "/auth/google", { credential: "SECRET_CRED_123" });
    tok = (await call(app, "/auth/google", { credential: "owner" })).j.token;
    rtok = (await call(app, "/request", { label: "x", minutes: 30 }, tok)).j.token;
    await fetch(app.base + "/rq/" + rtok);
    await fetch(app.base + "/rq/" + rtok + "/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{broken" });
    await call(app, "/me", undefined, "bad-" + tok);
  } finally { Object.assign(console, orig); }
  const text = lines.join("\n");
  assert.ok(text.includes("auth failed"), "the refused login was logged, so the capture works");
  for (const s of ["SECRET_CRED_123", tok, rtok]) assert.ok(s && !text.includes(s));
});

test("logs never contain tokens or credentials (source check: no console call names them)", () => {
  const src = fs.readFileSync(path.join(here, "..", "src", "share-server.mjs"), "utf8");
  const calls = [...src.matchAll(/console\.(?:log|error|warn)\((.*?)\);/g)].map((m) => m[1]);
  assert.ok(calls.length >= 5, "console calls found");
  const bad = calls.filter((c) => /\b(tok|token|credential|authorization|bearer|req\.url|req\.headers)\b/i.test(c));
  assert.deepEqual(bad, []);
});

test("database size limit: new data is refused with 507 when full; reading and logout still work", async () => {
  process.env.CAI_MAX_DB_MB = "0.0001";
  let app;
  try { app = await start(mk("full")); } finally { delete process.env.CAI_MAX_DB_MB; }
  const tok = (await call(app, "/auth/google", { credential: "owner" })).j.token;
  assert.equal(app.flush(), true);
  assert.equal((await call(app, "/link", { minutes: 30 }, tok)).s, 507);
  assert.equal((await call(app, "/request", { label: "x", minutes: 30 }, tok)).s, 507);
  assert.equal((await call(app, "/me", undefined, tok)).s, 200);
  assert.equal((await call(app, "/auth/logout", {}, tok)).s, 200);
});

test("old activity entries and empty lists are cleaned by the sweep; recent ones stay", () => {
  const p = mk("act"), now = Date.now(), D = 86400000;
  const row = (t) => ({ t, type: "login", note: "", src: "server" });
  fs.writeFileSync(p.dbFile, JSON.stringify({ activity: { "old@x.com": [row(now - 40 * D)], "_anon": [row(now - 31 * D)], "keep@x.com": [row(now - 40 * D), row(now - 1000)] } }));
  const app = make(p);
  app.sweep();
  assert.equal(app.flush(), true);
  const a = JSON.parse(fs.readFileSync(p.dbFile, "utf8")).activity;
  assert.ok(!a["old@x.com"] && !a["_anon"]);
  assert.equal(a["keep@x.com"].length, 1);
});

test("API answers cannot be framed; the main page has a safe referrer policy and no object or base tricks", async () => {
  const app = await start(mk("hdr2"));
  const j = await fetch(app.base + "/health");
  assert.equal(j.headers.get("x-frame-options"), "DENY");
  assert.ok(j.headers.get("content-security-policy").includes("default-src 'none'"));
  const m = await fetch(app.base + "/");
  assert.equal(m.headers.get("referrer-policy"), "strict-origin-when-cross-origin");
  const csp = m.headers.get("content-security-policy");
  assert.ok(csp.includes("base-uri 'none'") && csp.includes("object-src 'none'"));
});
