import test from "node:test";
import assert from "node:assert/strict";
import { rowStore } from "../cloudflare/store.mjs";

// SQL ក្លែងក្នុង memory
function fake() {
  const rows = new Map(), log = { inserts: 0, fail: false };
  const sql = { exec(q, ...a) {
    if (q.startsWith("INSERT")) { if (log.fail) throw new Error("disk"); log.inserts++; rows.set(JSON.stringify([a[0], a[1], a[2]]), { c: a[0], k: a[1], p: a[2], t: a[3] }); }
    if (q.startsWith("DELETE")) for (const [key, r] of rows) if (r.c === a[0] && r.k === a[1]) rows.delete(key);
    return { toArray: () => [...rows.values()].sort((x, y) => x.c.localeCompare(y.c) || x.k.localeCompare(y.k) || x.p - y.p) };
  } };
  return { sql, log, tx: (fn) => { const before = new Map(rows); try { fn(); } catch (e) { rows.clear(); for (const x of before) rows.set(...x); throw e; } } };
}

test("saves only the records that changed and reads them back", () => {
  const f = fake(), s = rowStore(f.sql, f.tx);
  assert.equal(s.load(), "");
  s.save(JSON.stringify({ sessions: { a: { n: 1 }, b: { n: 2 } }, loc: {} }));
  assert.equal(f.log.inserts, 2);
  s.save(JSON.stringify({ sessions: { a: { n: 1 }, b: { n: 3 } } }));
  assert.equal(f.log.inserts, 3);
  s.save(JSON.stringify({ sessions: { b: { n: 3 } } }));
  assert.equal(f.log.inserts, 3);
  assert.deepEqual(JSON.parse(rowStore(f.sql, f.tx).load()), { sessions: { b: { n: 3 } } });
});

test("a large record is split and joined again", () => {
  const f = fake(), s = rowStore(f.sql, f.tx), big = "ក".repeat(900000);
  s.save(JSON.stringify({ hist: { u: [big] } }));
  assert.equal(f.log.inserts, 3);
  assert.equal(JSON.parse(rowStore(f.sql, f.tx).load()).hist.u[0], big);
});

test("a failed write keeps the old data and is retried", () => {
  const f = fake(), s = rowStore(f.sql, f.tx);
  s.save(JSON.stringify({ loc: { a: { lat: 1 } } }));
  f.log.fail = true;
  assert.throws(() => s.save(JSON.stringify({ loc: { a: { lat: 2 } } })));
  assert.equal(JSON.parse(rowStore(f.sql, f.tx).load()).loc.a.lat, 1);
  f.log.fail = false;
  s.save(JSON.stringify({ loc: { a: { lat: 2 } } }));
  assert.equal(JSON.parse(rowStore(f.sql, f.tx).load()).loc.a.lat, 2);
});
