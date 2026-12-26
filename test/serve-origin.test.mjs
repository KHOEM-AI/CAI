import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src/", import.meta.url));
const req = (method, origin) => new Promise((ok, bad) => {
  const r = http.request({ host: "127.0.0.1", port: 5398, path: "/ki/api/healthz", method, headers: origin ? { Origin: origin } : {} }, (s) => { s.resume(); ok(s); });
  r.on("error", bad); r.end();
});
test("/ki refuses strangers and only grants CORS to CAI pages", async () => {
  const srv = spawn("python3", ["serve.py", "5398"], { cwd: root, stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) { try { await req("GET"); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
    const bad = await req("GET", "https://evil.example");
    assert.equal(bad.statusCode, 403);
    assert.equal(bad.headers["access-control-allow-origin"], undefined);
    const ok = await req("GET", "https://khoem-ai.github.io");
    assert.notEqual(ok.statusCode, 403);
    assert.equal(ok.headers["access-control-allow-origin"], "https://khoem-ai.github.io");
    assert.notEqual((await req("GET")).statusCode, 403);
  } finally { srv.kill(); }
});

test("an unknown Host is refused on every path, even when Origin matches it", async () => {
  const srv = spawn("python3", ["serve.py", "5397"], { cwd: root, stdio: "ignore" });
  const get = (path, headers) => new Promise((ok, bad) => {
    http.get({ host: "127.0.0.1", port: 5397, path, headers }, (s) => { s.resume(); ok(s.statusCode); }).on("error", bad);
  });
  try {
    for (let i = 0; i < 50; i++) { try { await get("/"); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
    for (const p of ["/ki/api/healthz", "/photo?id=x", "/cai-scan.html"]) {
      assert.equal(await get(p, { Host: "evil.example", Origin: "http://evil.example" }), 403, p);
      assert.equal(await get(p, { Host: "evil.example" }), 403, p);
    }
    assert.equal(await get("/cai-scan.html", { Host: "localhost:5397" }), 200);
    assert.equal(await get("/cai-scan.html", { Host: "abc-def.trycloudflare.com" }), 401);
  } finally { srv.kill(); }
});
