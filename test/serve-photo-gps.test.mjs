import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src/", import.meta.url));
const get = (headers, q = "") => new Promise((ok, bad) => {
  http.get({ host: "127.0.0.1", port: 5396, path: "/photo-gps" + q, headers }, (s) => { s.resume(); ok(s.statusCode); }).on("error", bad);
});
test("/photo-gps answers this phone only", async () => {
  const srv = spawn("python3", ["serve.py", "5396"], { cwd: root, stdio: "ignore" });
  try {
    for (let i = 0; i < 50; i++) { try { await get({}); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
    assert.equal(await get({ "Cf-Connecting-Ip": "203.0.113.9" }), 403);
    assert.equal(await get({ Host: "abc.trycloudflare.com" }), 403);
    assert.equal(await get({ Host: "localhost:5396" }, "?date=bad"), 400);
  } finally { srv.kill(); }
});
