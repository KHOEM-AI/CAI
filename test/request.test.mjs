import test, { after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { makeServer } from "../src/share-server.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rq-"));
const { server } = makeServer({ dbFile: path.join(dir, "db.json"), clientId: "cid", verify: async (t) => ({ email: t + "@x.com", name: t === "alice" ? '<b>Al"ice' : t }) });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port;
after(() => { server.close(); server.closeAllConnections?.(); });
async function call(p, body, tok) {
  const r = await fetch(base + p, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(tok ? { Authorization: "Bearer " + tok } : {}) }, body: body ? JSON.stringify(body) : undefined });
  let j = null; try { j = await r.json(); } catch {}
  return { s: r.status, j };
}
const login = async (n) => (await call("/auth/google", { credential: n })).j.token;
const PH = "+855 12345678";
let _n = 0; const ph = () => "+855 " + String(20000000 + ++_n);

test("request: login needed, input checked, link page hides the number and escapes the name", async () => {
  assert.equal((await call("/request", { phone: ph(), minutes: 60 })).s, 401);
  const a = await login("alice");
  assert.equal((await call("/request", { phone: "abc", minutes: 60 }, a)).s, 400);
  assert.equal((await call("/request", { phone: ph(), minutes: 1440 }, a)).s, 400);
  const c = await call("/request", { phone: ph(), minutes: 60 }, a);
  assert.equal(c.s, 200);
  const pg = await fetch(base + c.j.path);
  assert.equal(pg.status, 200);
  const html = await pg.text();
  assert.ok(html.includes("&lt;b&gt;Al&quot;ice") && !html.includes('<b>Al"ice'));
  assert.ok(!html.includes("12345678"));
  new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]);
  assert.equal((await fetch(base + "/rq/" + "x".repeat(32))).status, 404);
});

test("location arrives only after the visitor sends it; others cannot see or stop it", async () => {
  const a = await login("alice"), b = await login("bob");
  const c = await call("/request", { phone: ph(), minutes: 60 }, a);
  let l = (await call("/requests", null, a)).j.requests.find((r) => r.id === c.j.id);
  assert.equal(l.state, "pending"); assert.equal(l.loc, null);
  assert.equal((await call(c.j.path + "/consent", { lat: 200, lon: 0 })).s, 400);
  assert.equal((await call(c.j.path + "/consent", { lat: 11.5564, lon: 104.9282, acc: 12 })).s, 200);
  l = (await call("/requests", null, a)).j.requests.find((r) => r.id === c.j.id);
  assert.equal(l.state, "granted"); assert.equal(l.loc.lat, 11.5564);
  assert.deepEqual((await call("/requests", null, b)).j.requests, []);
  assert.equal((await call("/request/stop", { id: c.j.id }, b)).s, 404);
  assert.equal((await call("/request/remove", { id: c.j.id }, b)).s, 404);
});

test("decline, stop and delete work; nothing is accepted afterwards", async () => {
  const a = await login("alice");
  const d = await call("/request", { phone: ph(), minutes: 30 }, a);
  assert.equal((await call(d.j.path + "/consent", { decline: true })).s, 200);
  assert.equal((await fetch(base + d.j.path)).status, 410);
  assert.equal((await call(d.j.path + "/consent", { lat: 1, lon: 1 })).s, 410);
  const e = await call("/request", { phone: ph(), minutes: 30 }, a);
  await call(e.j.path + "/consent", { lat: 1, lon: 1 });
  assert.equal((await call("/request/stop", { id: e.j.id }, a)).s, 200);
  const r = (await call("/requests", null, a)).j.requests.find((x) => x.id === e.j.id);
  assert.equal(r.state, "ended"); assert.equal(r.loc, null);
  assert.equal((await call(e.j.path + "/consent", { lat: 2, lon: 2 })).s, 410);
  assert.equal((await call("/request/remove", { id: e.j.id }, a)).s, 200);
  assert.ok(!(await call("/requests", null, a)).j.requests.some((x) => x.id === e.j.id));
});

test("24/7 request has no end time until stopped", async () => {
  const a = await login("alice");
  const c = await call("/request", { phone: ph(), minutes: 0 }, a);
  assert.equal(c.s, 200); assert.equal(c.j.until, null);
  assert.equal((await call(c.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  assert.equal((await call(c.j.path + "/consent", { lat: 6, lon: 6 })).s, 200);
  const r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.state, "granted"); assert.equal(r.loc.lat, 6);
});

test("fault report (iOS/Android location blocked): owner sees it, no fake location, cleared by a real position", async () => {
  const a = await login("alice");
  const c = await call("/request", { phone: ph(), minutes: 60 }, a);
  const post = (b) => call(c.j.path + "/consent", b);
  assert.equal((await post({ fault: 9 })).s, 400);
  assert.equal((await post({ fault: "1" })).s, 400);
  assert.equal((await post({ fault: 2 })).s, 200);
  let r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.fault.code, 2); assert.equal(r.loc, null); assert.equal(r.state, "pending");
  assert.equal((await post({ lat: 11.5, lon: 104.9, acc: 10 })).s, 200);
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.fault, null); assert.equal(r.state, "granted");
  // after the owner stops it nothing is accepted any more
  await call("/request/stop", { id: c.j.id }, a);
  assert.equal((await post({ fault: 1 })).s, 410);
});

test("consent page tells the visitor the duration (30 min / 1 hour / 24-7) before anything is sent", async () => {
  const a = await login("alice");
  for (const [m, want] of [[30, "30"], [60, "60"], [0, "0"]]) {
    const c = await call("/request", { phone: ph(), minutes: m }, a);
    const html = await (await fetch(base + c.j.path)).text();
    assert.ok(html.includes(`<span id="min" hidden>${want}</span>`), "minutes " + m);
    assert.ok(!html.includes("__MIN__") && !html.includes("__NAME__"));
  }
});

test("page-close signal (fault 5) is accepted, shown to the owner, cleared by the next location", async () => {
  const a = await login("alice");
  const c = await call("/request", { phone: ph(), minutes: 0 }, a);
  assert.equal((await call(c.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  assert.equal((await call(c.j.path + "/consent", { fault: 5 })).s, 200);
  let r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.fault.code, 5);
  assert.equal((await call(c.j.path + "/consent", { fault: 9 })).s, 400);
  await call(c.j.path + "/consent", { lat: 6, lon: 6 });
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.ok(!r.fault);
});

test("a new request for the same number replaces the live one (the old link stops working)", async () => {
  const a = await login("alice"), n = "+855 99998888";
  const c1 = await call("/request", { phone: n, minutes: 0 }, a);
  assert.equal((await call(c1.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  const c2 = await call("/request", { phone: n, minutes: 0 }, a);
  assert.equal(c2.s, 200);
  const L = (await call("/requests", null, a)).j.requests;
  assert.equal(L.find((q) => q.id === c1.j.id).state, "ended");
  assert.equal(L.find((q) => q.id === c2.j.id).state, "pending");
  assert.notEqual((await call(c1.j.path + "/consent", { lat: 6, lon: 6 })).s, 200);
});

test("owner list carries the consent time, and only after the visitor agreed", async () => {
  const a = await login("alice");
  const c = await call("/request", { phone: ph(), minutes: 0 }, a);
  let r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.granted, null);
  assert.equal((await call(c.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.ok(r.granted > 0);
});

test("consent page carries CSP and frame protection", async () => {
  const a = await login("alice");
  const c = await call("/request", { phone: ph(), minutes: 30 }, a);
  const r = await fetch(base + c.j.path);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-security-policy") || "", /default-src 'none'/);
  assert.equal(r.headers.get("x-frame-options"), "DENY");
});

test("consent page: only its own script may run (hash CSP), geolocation-only permissions", async () => {
  const a = await login("csp-user");
  const c = await call("/request", { phone: ph(), minutes: 30 }, a);
  const r = await fetch(base + c.j.path);
  const html = await r.text(), csp = r.headers.get("content-security-policy") || "";
  const script = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
  const { createHash } = await import("node:crypto");
  assert.ok(csp.includes("'sha256-" + createHash("sha256").update(script).digest("base64") + "'"), "script hash matches the served script");
  const sa = /script-src ([^;]*)/.exec(csp)[1];
  assert.ok(!/unsafe-inline|unsafe-eval|\*/.test(sa), "script-src is hash-only: " + sa);
  assert.match(r.headers.get("permissions-policy") || "", /geolocation=\(self\)/);
  assert.match(r.headers.get("permissions-policy") || "", /camera=\(\)/);
});

test("visitor stop signal (fault 6) is accepted, shown to the owner, keeps the request, cleared by the next location", async () => {
  const a = await login("stopper");
  const c = await call("/request", { phone: ph(), minutes: 0 }, a);
  assert.equal(c.s, 200, "create failed: " + JSON.stringify(c.j));
  assert.equal((await call(c.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  assert.equal((await call(c.j.path + "/consent", { fault: 6 })).s, 200);
  assert.equal((await call(c.j.path + "/consent", { fault: 9 })).s, 400);
  let r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.fault.code, 6);
  assert.equal(r.state, "granted");
  await call(c.j.path + "/consent", { lat: 6, lon: 6 });
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.ok(!r.fault);
});

test("consent page: pressing stop tells the owner (fault 6), script still valid", async () => {
  const a = await login("stopper2");
  const c = await call("/request", { phone: ph(), minutes: 30 }, a);
  assert.equal(c.s, 200, "create failed: " + JSON.stringify(c.j));
  const html = await (await fetch(base + c.j.path)).text();
  const js = /<script>([\s\S]*?)<\/script>/.exec(html)[1];
  assert.doesNotThrow(() => new Function(js));
  assert.ok(js.includes("post({fault:6})"));
});

test("timed request: the minutes start when the visitor says yes, not when the owner made the link", async () => {
  const a = await login("countdown");
  const c = await call("/request", { phone: ph(), minutes: 30 }, a);
  assert.equal(c.s, 200, "create failed: " + JSON.stringify(c.j));
  assert.equal(c.j.until, null, "no end time before the visitor answers");
  let r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.state, "pending"); assert.equal(r.until, null); assert.equal(r.minutes, 30);
  const t0 = Date.now();
  assert.equal((await call(c.j.path + "/consent", { lat: 5, lon: 5 })).s, 200);
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.state, "granted");
  assert.ok(r.until >= t0 + 29 * 60000 && r.until <= Date.now() + 31 * 60000, "30 minutes counted from the yes");
  const until1 = r.until;
  await call(c.j.path + "/consent", { lat: 6, lon: 6 });
  r = (await call("/requests", null, a)).j.requests.find((x) => x.id === c.j.id);
  assert.equal(r.until, until1, "later positions do not extend the end time");
  const html = await (await fetch(base + c.j.path)).text();
  assert.ok(html.includes('<span id="min" hidden>30</span>'));
  const z = await call("/request", { phone: ph(), minutes: 0 }, a);
  await call(z.j.path + "/consent", { lat: 5, lon: 5 });
  const zr = (await call("/requests", null, a)).j.requests.find((x) => x.id === z.j.id);
  assert.equal(zr.until, null, "24/7 never gets an end time");
});
