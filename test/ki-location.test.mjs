import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../src/ki-location.js", import.meta.url), "utf8");
const make = () => { const c = {}; vm.runInNewContext(src, c); return c.KILocationAuto; };

function env(over = {}) {
  const e = { sent: 0, says: [], states: [], intervals: [], timeouts: [], locks: 0, unlocks: 0, hid: false, result: "ok" };
  return Object.assign(e, {
    send: async () => { e.sent++; return e.result; },
    lock: async () => { e.locks++; }, unlock: async () => { e.unlocks++; },
    say: (m) => e.says.push(m), time: () => "t", hidden: () => e.hid, onState: (s) => e.states.push(s),
    setInterval: (f, ms) => { e.intervals.push({ f, ms, dead: false }); return e.intervals.length - 1; },
    clearInterval: (i) => { if (e.intervals[i]) e.intervals[i].dead = true; },
    setTimeout: (f, ms) => { e.timeouts.push({ f, ms, dead: false }); return e.timeouts.length - 1; },
    clearTimeout: (i) => { if (e.timeouts[i]) e.timeouts[i].dead = true; },
  }, over);
}

test("start sends once, uses the chosen interval, caps at 60 min, stop cleans up", async () => {
  const e = env(), a = make()(e);
  await a.start(10);
  assert.equal(e.sent, 1); assert.equal(e.intervals[0].ms, 600000); assert.equal(e.timeouts[0].ms, 3600000);
  assert.equal(a.isRunning(), true); assert.equal(e.locks, 1);
  await e.intervals[0].f(); assert.equal(e.sent, 2);
  await a.stop("user");
  assert.equal(a.isRunning(), false); assert.equal(e.intervals[0].dead, true); assert.equal(e.timeouts[0].dead, true); assert.equal(e.unlocks, 1);
  assert.deepEqual(e.states, [true, false]);
});

test("invalid minutes fall back to 5; second start while running does nothing", async () => {
  const e = env(), a = make()(e);
  await a.start(7); assert.equal(e.intervals[0].ms, 300000);
  await a.start(1); assert.equal(e.intervals.length, 1);
});

test("hidden page sends nothing and does not count as a failure", async () => {
  const e = env({ hid: true }), a = make()(e);
  await a.start(1); await e.intervals[0].f(); await e.intervals[0].f();
  assert.equal(e.sent, 0); assert.equal(a.isRunning(), true);
});

test("3 failures in a row stop it; a success resets the count", async () => {
  const e = env({ result: "offline" }), a = make()(e);
  await a.start(1); await e.intervals[0].f(); // 2 fails
  e.result = "ok"; await e.intervals[0].f(); // reset
  e.result = "offline"; await e.intervals[0].f(); await e.intervals[0].f();
  assert.equal(a.isRunning(), true);
  await e.intervals[0].f();
  assert.equal(a.isRunning(), false);
  assert.ok(e.says.at(-1).includes("3 ដង"));
});

test("the 60 minute cap stops it", async () => {
  const e = env(), a = make()(e);
  await a.start(15); await e.timeouts[0].f();
  assert.equal(a.isRunning(), false); assert.ok(e.says.at(-1).includes("60"));
});

test("source: only POSTs to /ki/v1/location, no token, no watchPosition, no auto start", () => {
  assert.equal(src.split('"/v1/location"').length - 1, 1);
  assert.ok(/kiBase\(\)\s*\+\s*"\/v1\/location"/.test(src), "must fetch kiBase() + /v1/location so a configured tunnel is used");
  assert.ok(!/fetch\(\s*"\/ki\/v1\/location"/.test(src), "must not hardcode the local-only path");
  assert.ok(!/x-ki-token|watchPosition|localStorage\.getItem\("cai:auto"/.test(src));
  const c = {}; vm.runInNewContext(src, c); // no document -> must not mount or throw
  assert.equal(typeof c.KILocationAuto, "function");
});

test("mount: adds one panel to #v-gps card, does nothing without it", () => {
  const el = (tag) => ({ tag, style: {}, kids: [], appendChild(k) { this.kids.push(k); return k; }, set textContent(v) { this._t = v; }, get textContent() { return this._t; } });
  const card = el("div"); const doc = (hasCard) => ({
    readyState: "complete", hidden: false, createElement: el,
    querySelector: (s) => (hasCard && s === "#v-gps .card" ? card : null),
    getElementById: () => null, addEventListener() {},
  });
  vm.runInNewContext(src, { document: doc(false), navigator: {}, localStorage: {} });
  assert.equal(card.kids.length, 0);
  vm.runInNewContext(src, { document: doc(true), navigator: {}, localStorage: {} });
  assert.equal(card.kids.length, 1); assert.equal(card.kids[0].id, "ki-auto");
});

// ki-cap2-tests
test("30/45/60 minute choices are honoured; cap is at least two intervals and is named in the message", async () => {
  for (const [m, capMs, capMin] of [[30, 3610000, "60"], [45, 5410000, "90"], [60, 7210000, "120"]]) {
    const e = env(), a = make()(e);
    await a.start(m);
    assert.equal(e.intervals[0].ms, m * 60000); assert.equal(e.timeouts[0].ms, capMs);
    await e.timeouts[0].f();
    assert.ok(e.says.at(-1).includes(capMin), "cap message names " + capMin);
  }
});
