import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const html = readFileSync(new URL("../cai-scan.html", import.meta.url), "utf8");
const block = html.split("/*KI-AUTO-START*/")[1]?.split("/*KI-AUTO-END*/")[0];

function sandbox({ gps = { lat: 1, lon: 2, acc: 5 }, status = 201, hidden = false } = {}) {
  const els = {}; const el = (k) => (els[k] ??= { value: "5", textContent: "" });
  const calls = [], says = [], timers = [];
  const ctx = {
    $: el, ls: { get: (k, d) => d, set() {} }, KI: "/ki/api", say: (m) => says.push(m),
    devGps: async () => gps, Math, Date, JSON,
    fetch: async (u, o) => { calls.push({ u, body: JSON.parse(o.body) }); return { ok: status === 201, status }; },
    document: { hidden, addEventListener() {} }, navigator: {},
    setInterval: (f, ms) => { timers.push({ f, ms }); return timers.length; },
    clearInterval: (id) => { if (timers[id - 1]) timers[id - 1].dead = true; },
  };
  vm.runInNewContext(block, ctx);
  return { els, calls, says, timers, ctx };
}
const flush = () => new Promise((r) => setImmediate(r));

test("auto-send: wired in, never starts by itself, sends to /v1/location only", () => {
  assert.ok(block, "block markers present");
  assert.equal(html.split('id="ga"').length - 1, 1);
  assert.ok(!/ls\.get\('cai:auto'/.test(html));
  const s = sandbox();
  assert.equal(s.timers.length, 0);
  assert.equal(s.calls.length, 0);
});

test("start sends once immediately, then on the chosen interval; stop clears it", async () => {
  const s = sandbox(); s.ctx.$("#gn").value = "10";
  await s.els["#ga"].onclick(); await flush();
  assert.equal(s.timers[0].ms, 600000);
  assert.equal(s.calls.length, 1);
  assert.equal(s.calls[0].u, "/ki/v1/location");
  assert.deepEqual(s.calls[0].body.lat, 1); assert.equal(s.calls[0].body.lng, 2);
  await s.timers[0].f(); await flush();
  assert.equal(s.calls.length, 2);
  await s.els["#ga"].onclick();
  assert.equal(s.timers[0].dead, true);
});

test("hidden page sends nothing; 3 failures in a row stop it", async () => {
  const h = sandbox({ hidden: true });
  await h.els["#ga"].onclick(); await flush();
  assert.equal(h.calls.length, 0);
  const f = sandbox({ status: 500 });
  await f.els["#ga"].onclick(); await flush();
  await f.timers[0].f(); await flush(); await f.timers[0].f(); await flush();
  assert.equal(f.timers[0].dead, true);
  assert.ok(f.says.some((m) => m.includes("3 ដងជាប់គ្នា")));
});
