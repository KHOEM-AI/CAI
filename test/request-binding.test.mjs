import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const srv = fs.existsSync(path.join(here, "..", "src", "share-server.mjs")) ? "../src/share-server.mjs" : "../share-server.mjs";
const { makeServer } = await import(srv);
const tmpBase = process.env.TMPDIR || path.join(here, "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-bind-"));
const dbFile = path.join(tmp, "db.json"), pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const verify = async (c) => { if (c !== "ivan") throw new Error("bad"); return { email: "ivan@x.com", name: "ivan" }; };
const app = makeServer({ dbFile, pageFile, clientId: "cid", verify });
await new Promise((r) => app.server.listen(0, "127.0.0.1", r));
const base = "http://127.0.0.1:" + app.server.address().port;
after(() => { app.server.close(); fs.rmSync(tmp, { recursive: true, force: true }); });

async function call(p, body, tok) {
  const r = await fetch(base + p, {
    method: body === undefined ? "GET" : "POST",
    headers: Object.assign({}, body !== undefined ? { "Content-Type": "application/json" } : {}, tok ? { Authorization: "Bearer " + tok } : {}),
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { s: r.status, j: await r.json().catch(() => ({})) };
}
const A = "a".repeat(32), B = "b".repeat(32);

test("a link is bound to the first browser that pressed Allow: a second device cannot overwrite the location", async () => {
  const tok = (await call("/auth/google", { credential: "ivan" })).j.token;
  const made = await call("/request", { label: "bind", minutes: 0 }, tok);
  assert.equal(made.s, 200);
  const post = (b) => fetch(base + made.j.path + "/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  const before = await (await fetch(base + made.j.path)).text();
  assert.ok(before.includes('id="kb" hidden>0<'), "not bound before anyone allowed");
  assert.equal((await post({ lat: 11.5, lon: 104.9, acc: 10, sec: A })).status, 200);
  assert.equal((await post({ lat: 1, lon: 1, acc: 10, sec: B })).status, 403);
  assert.equal((await post({ lat: 1, lon: 1, acc: 10 })).status, 403);
  assert.equal((await post({ fault: 2, sec: B })).status, 403);
  assert.equal((await post({ lat: 11.6, lon: 105, acc: 5, sec: A })).status, 200);
  const list = (await call("/requests", undefined, tok)).j.requests;
  assert.equal(list.length, 1);
  assert.equal(list[0].loc.lat, 11.6);
  assert.ok(!("kh" in list[0]), "the owner list never carries the binding value");
  assert.ok(!JSON.stringify(list).includes(A), "the browser key is never returned");
  const html = await (await fetch(base + made.j.path)).text();
  assert.ok(html.includes('id="gr" hidden>1<'), "granted state is told to the page");
  assert.ok(html.includes('id="kb" hidden>1<'), "bound state is told to the page");
  assert.ok(html.includes("rqk:"), "the page keeps its own browser key");
  assert.ok(!html.includes(A), "the page never contains the stored key");
});

test("a page that sends no browser key binds nothing (older pages and the Android app keep working)", async () => {
  const tok = (await call("/auth/google", { credential: "ivan" })).j.token;
  const made = await call("/request", { label: "plain", minutes: 0 }, tok);
  const post = (b) => fetch(base + made.j.path + "/consent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) });
  assert.equal((await post({ lat: 11.5, lon: 104.9, acc: 10 })).status, 200);
  assert.equal((await post({ lat: 11.6, lon: 104.9, acc: 10 })).status, 200);
  const html = await (await fetch(base + made.j.path)).text();
  assert.ok(html.includes('id="kb" hidden>0<'));
});
