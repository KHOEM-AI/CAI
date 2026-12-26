// node --test test/link-safety.test.mjs  ·  /s/:token page has a hash-pinned CSP; CORS is an allow-list, not "any origin"
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { makeServer } from "../src/share-server.mjs";

async function boot() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cai-ls-"));
  const verify = async (t) => { const [e, n] = String(t).split("|"); return { email: e.toLowerCase(), name: n || e }; };
  const s = makeServer({ dbFile: path.join(dir, "db.json"), clientId: "test-client", verify, pageFile: path.join(dir, "page.html") });
  await new Promise((ok) => s.server.listen(0, "127.0.0.1", ok));
  const port = s.server.address().port;
  const hreq = (method, p, headers = {}, body) => new Promise((ok, no) => {
    const r = http.request({ host: "127.0.0.1", port, method, path: p, headers }, (res) => { let d = ""; res.on("data", (c) => (d += c)); res.on("end", () => ok({ status: res.statusCode, headers: res.headers, text: d })); });
    r.on("error", no); if (body) r.write(body); r.end();
  });
  const login = async (email) => JSON.parse((await hreq("POST", "/auth/google", { "Content-Type": "application/json" }, JSON.stringify({ credential: email }))).text).token;
  const close = () => new Promise((ok) => { s.server.close(ok); s.server.closeAllConnections?.(); });
  return { port, hreq, login, close };
}
const hashOf = (s) => "'sha256-" + crypto.createHash("sha256").update(s, "utf8").digest("base64") + "'";

test("/s/:token: CSP pins the one inline script and style, only OpenStreetMap may be framed", async () => {
  const { hreq, login, close } = await boot();
  try {
    const A = await login("a@x.com");
    const mk = JSON.parse((await hreq("POST", "/link", { Authorization: "Bearer " + A, "Content-Type": "application/json" }, JSON.stringify({ minutes: 30 }))).text);
    const r = await hreq("GET", mk.path);
    assert.equal(r.status, 200);
    const csp = r.headers["content-security-policy"];
    assert.ok(csp, "CSP header present");
    assert.equal((r.text.match(/<script/g) || []).length, 1, "exactly one inline script");
    assert.equal((r.text.match(/<style/g) || []).length, 1, "exactly one inline style");
    assert.ok(csp.includes("script-src " + hashOf(/<script>([\s\S]*?)<\/script>/.exec(r.text)[1])), "script hash matches the served page");
    assert.ok(csp.includes("style-src " + hashOf(/<style>([\s\S]*?)<\/style>/.exec(r.text)[1])), "style hash matches the served page");
    assert.ok(!/script-src[^;]*unsafe-inline/.test(csp) && !/script-src[^;]*unsafe-eval/.test(csp));
    for (const must of ["default-src 'none'", "frame-src https://www.openstreetmap.org", "connect-src 'self'", "frame-ancestors 'none'", "base-uri 'none'", "form-action 'none'"]) assert.ok(csp.includes(must), must);
    assert.equal(r.headers["referrer-policy"], "no-referrer");
    assert.equal(r.headers["x-content-type-options"], "nosniff");
    assert.equal(r.headers["x-frame-options"], "DENY");
    assert.equal(r.headers["cache-control"], "no-store");
    assert.ok(/geolocation=\(self\)/.test(r.headers["permissions-policy"]));
    const gone = await hreq("GET", "/s/" + "a".repeat(32));
    assert.equal(gone.status, 404);
    assert.equal(gone.headers["x-frame-options"], "DENY", "the expired page is protected too");
  } finally { await close(); }
});

test("CORS: strangers get nothing, state-changing calls from them are refused, localhost app and same host work", async () => {
  const { port, hreq, close } = await boot();
  try {
    const evil = { Origin: "http://evil.example", "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "authorization" };
    const pre = await hreq("OPTIONS", "/me", evil);
    assert.equal(pre.status, 403); assert.equal(pre.headers["access-control-allow-origin"], undefined);
    assert.equal((await hreq("POST", "/auth/google", { Origin: "http://evil.example", "Content-Type": "text/plain" }, "{}")).status, 403);
    assert.equal((await hreq("POST", "/auth/google", { Origin: "null" }, "{}")).status, 403);
    const g = await hreq("GET", "/health", { Origin: "http://evil.example" });
    assert.equal(g.status, 200); assert.equal(g.headers["access-control-allow-origin"], undefined, "no CORS grant for a stranger");
    const ok = await hreq("OPTIONS", "/me", { Origin: "http://localhost:5180", "Access-Control-Request-Method": "GET" });
    assert.equal(ok.status, 204); assert.equal(ok.headers["access-control-allow-origin"], "http://localhost:5180");
    assert.equal(ok.headers["access-control-allow-private-network"], undefined, "private-network only when the browser asks");
    const pn = await hreq("OPTIONS", "/me", { Origin: "http://localhost:5180", "Access-Control-Request-Method": "GET", "Access-Control-Request-Private-Network": "true" });
    assert.equal(pn.headers["access-control-allow-private-network"], "true");
    const same = await hreq("POST", "/auth/google", { Origin: "http://127.0.0.1:" + port, "Content-Type": "application/json" }, JSON.stringify({ credential: "a@x.com" }));
    assert.equal(same.status, 200); assert.equal(same.headers["access-control-allow-origin"], "http://127.0.0.1:" + port);
  } finally { await close(); }
});

test("CORS: extra origins come from CAI_CORS_ORIGINS only", async () => {
  process.env.CAI_CORS_ORIGINS = "https://my-app.example, https://other.example/";
  const { hreq, close } = await boot();
  try {
    assert.equal((await hreq("OPTIONS", "/me", { Origin: "https://my-app.example", "Access-Control-Request-Method": "GET" })).status, 204);
    assert.equal((await hreq("OPTIONS", "/me", { Origin: "https://other.example", "Access-Control-Request-Method": "GET" })).status, 204);
    assert.equal((await hreq("OPTIONS", "/me", { Origin: "https://nope.example", "Access-Control-Request-Method": "GET" })).status, 403);
  } finally { delete process.env.CAI_CORS_ORIGINS; await close(); }
});
