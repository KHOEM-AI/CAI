import test, { after } from "node:test";
import assert from "node:assert/strict";
import os from "node:os";
import path from "node:path";
import fs from "node:fs";
import { makeServer } from "../src/share-server.mjs";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "tn-"));
const tunnelFile = path.join(dir, "url");
const { server } = makeServer({ dbFile: path.join(dir, "db.json"), clientId: "cid", tunnelFile, verify: async (t) => ({ email: t + "@x.com", name: t }) });
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + server.address().port;
after(() => { server.close(); server.closeAllConnections?.(); });
const get = async (tok) => { const r = await fetch(base + "/tunnel", { headers: tok ? { Authorization: "Bearer " + tok } : {} }); return { s: r.status, j: await r.json().catch(() => null) }; };
const login = async () => (await (await fetch(base + "/auth/google", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ credential: "alice" }) })).json()).token;

test("tunnel address: login needed, only a https trycloudflare address is returned", async () => {
  assert.equal((await get()).s, 401);
  const t = await login();
  assert.equal((await get(t)).j.url, null);
  fs.writeFileSync(tunnelFile, "https://abc-def.trycloudflare.com\n");
  assert.equal((await get(t)).j.url, "https://abc-def.trycloudflare.com");
  fs.writeFileSync(tunnelFile, "http://evil.example.com");
  assert.equal((await get(t)).j.url, null);
  fs.writeFileSync(tunnelFile, "https://abc.trycloudflare.com.evil.com");
  assert.equal((await get(t)).j.url, null);
});
