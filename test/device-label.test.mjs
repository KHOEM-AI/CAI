// node --test test/   (sender's device label: cleaned, short, marked as "self"-reported)
import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { makeServer } from "../share-server.mjs";

const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-devlabel-"));
const dbFile = path.join(tmp, "db.json"), pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const names = ["ivan", "judy"];
const verify = async (c) => { if (!names.includes(c)) throw new Error("bad"); return { email: c + "@x.com", name: c }; };
const app = makeServer({ dbFile, pageFile, clientId: "cid", verify });
await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
const base = `http://127.0.0.1:${app.server.address().port}`;
after(() => { app.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

async function call(p, body, tok) {
  const r = await fetch(base + p, {
    method: body === undefined ? "GET" : "POST",
    headers: { ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...(tok ? { Authorization: "Bearer " + tok } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { s: r.status, j: await r.json().catch(() => ({})) };
}
const login = async (u) => (await call("/auth/google", { credential: u })).j.token;

test("device label: cleaned, capped at 60, marked self-reported, visible to the receiver only after a yes", async () => {
  const ti = await login("ivan"), tj = await login("judy");
  const sh = await call("/share", { to: "judy@x.com", minutes: 30 }, ti);
  assert.equal(sh.s, 200);
  assert.equal((await call("/share/respond", { id: sh.j.id, accept: true }, tj)).s, 200);

  const evil = '<img src=x onerror="alert(1)">Pixel 8 · Chrome' + "x".repeat(200);
  assert.equal((await call("/loc", { lat: 11.5564, lon: 104.9282, dev: evil }, ti)).s, 200);
  let loc = (await call("/shares", undefined, tj)).j.in[0].loc;
  assert.ok(loc, "receiver sees the location");
  assert.equal(loc.devSrc, "self");
  assert.ok(loc.dev.length <= 60);
  assert.ok(!/[<>"'&`]/.test(loc.dev), "no markup characters");

  assert.equal((await call("/loc", { lat: 11.5, lon: 104.9 }, ti)).s, 200);
  loc = (await call("/shares", undefined, tj)).j.in[0].loc;
  assert.equal(loc.dev, undefined);
  assert.equal(loc.devSrc, undefined);

  assert.equal((await call("/loc", { lat: 11.5, lon: 104.9, dev: 123 }, ti)).s, 200);
  loc = (await call("/shares", undefined, tj)).j.in[0].loc;
  assert.equal(loc.dev, undefined, "non-string label is ignored");
});
