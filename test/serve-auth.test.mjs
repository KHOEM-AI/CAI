import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import http from "node:http";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src/", import.meta.url));
const get = (headers) => new Promise((ok, bad) => {
  http.get({ host: "127.0.0.1", port: 5395, path: "/cai-scan.html", headers }, (s) => { s.resume(); ok(s.statusCode); }).on("error", bad);
});
test("tunnel visitors need the password; this phone does not", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "cai-auth-"));
  const file = path.join(dir, "pass");
  fs.writeFileSync(file, "s3cret\n");
  const srv = spawn("python3", ["serve.py", "5395"], { cwd: root, stdio: "ignore", env: { ...process.env, CAI_PASS_FILE: file } });
  const auth = (p) => "Basic " + Buffer.from("cai:" + p).toString("base64");
  const T = { Host: "a-b.trycloudflare.com" };
  try {
    for (let i = 0; i < 50; i++) { try { await get({}); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
    assert.equal(await get({ Host: "localhost:5395" }), 200);
    assert.equal(await get(T), 401);
    assert.equal(await get({ ...T, Authorization: auth("wrong") }), 401);
    assert.equal(await get({ ...T, Authorization: auth("s3cret") }), 200);
    assert.equal(await get({ "Cf-Connecting-Ip": "203.0.113.9" }), 401);
  } finally { srv.kill(); fs.rmSync(dir, { recursive: true, force: true }); }
});
