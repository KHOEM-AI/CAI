import test, { after } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { makeServer } from "../src/share-server.mjs";

const tmpBase = process.env.TMPDIR || path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".tmp");
fs.mkdirSync(tmpBase, { recursive: true });
const tmp = fs.mkdtempSync(path.join(tmpBase, "cai-linkreq-"));
const dbFile = path.join(tmp, "db.json"), pageFile = path.join(tmp, "page.html");
fs.writeFileSync(pageFile, "<html><head></head><body>page</body></html>");
const verify = async (c) => { if (c !== "ivan") throw new Error("bad"); return { email: "ivan@x.com", name: "ivan" }; };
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

test("link request without a phone number: label only, several stay live together", async () => {
  const tok = (await call("/auth/google", { credential: "ivan" })).j.token;
  const a = await call("/request", { label: "Mom", minutes: 30 }, tok);
  const b = await call("/request", { label: "Friend", minutes: 0 }, tok);
  assert.equal(a.s, 200);
  assert.equal(b.s, 200);
  assert.notEqual(a.j.path, b.j.path);
  assert.equal((await call("/request", { minutes: 30 }, tok)).s, 400, "no phone and no label is refused");
  assert.equal((await call("/request", { phone: "123", minutes: 30 }, tok)).s, 400, "a bad phone is still refused");
  const list = (await call("/requests", undefined, tok)).j.requests;
  assert.equal(list.length, 2);
  assert.deepEqual(list.map((r) => r.label).sort(), ["Friend", "Mom"]);
  assert.ok(list.every((r) => r.phone === "" && !r.loc && r.state === "pending"), "creating one label link must not end the other");
  for (const x of [a, b]) assert.equal((await fetch(base + x.j.path)).status, 200);
});
