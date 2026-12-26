import test from "node:test";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
const root = fileURLToPath(new URL("../src/", import.meta.url));
test("serve.py serves boundary files and still hides source files", async () => {
  const srv = spawn("python3", ["serve.py", "5399"], { cwd: root, stdio: "ignore" });
  const get = async (p) => (await fetch("http://127.0.0.1:5399" + p)).status;
  try {
    for (let i = 0; i < 50; i++) { try { await get("/"); break; } catch { await new Promise((r) => setTimeout(r, 200)); } }
    for (const p of ["/geo-lookup.js", "/geo/index.json", "/geo/KH12.json"]) assert.equal(await get(p), 200, p);
    for (const p of ["/serve.py", "/geo-src/khm.zip", "/tools/build-geo.py"]) assert.equal(await get(p), 404, p);
  } finally { srv.kill(); }
});
