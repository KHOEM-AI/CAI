import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import vm from "node:vm";

const code = readFileSync(new URL("../src/geo-roads.js", import.meta.url), "utf8");

async function listFor(tile) {
  const made = [];
  const el = () => { const e = { style: {}, textContent: "", after() {} }; made.push(e); return e; };
  const gp = el(), gl = el();
  const ctx = {
    document: { getElementById: (id) => ({ gplace: gp, gl })[id] || null, createElement: el },
    anyg: () => ({ lat: 11, lon: 104 }),
    fetch: async () => new Response(gzipSync(JSON.stringify(tile))),
    Response, DecompressionStream,
  };
  vm.runInNewContext(code, ctx);
  const [btn, out] = made.slice(2);
  await btn.onclick();
  return out.textContent;
}

const line = [[11, 103.9995], [11, 104.0005]];
const far = [[11.01, 104], [11.01, 104.001]];
const road = (id, tags, pts = line) => [id, { highway: "primary", ...tags }, [id * 10, id * 10 + 1], pts];

test("rail, water and points within 150 m are listed, far ones are not", async () => {
  const text = await listFor({
    w: [], s: [],
    r: [[1, { railway: "rail", name: "R1" }, line]],
    h: [[2, { waterway: "river", name: "H1" }, line], [3, { waterway: "river", name: "FAR" }, far]],
    p: [["level_crossing", [11, 104]], ["parking", [11.01, 104]]],
  });
  assert.match(text, /ផ្លូវដែក R1 · 0 ម/);
  assert.match(text, /ផ្លូវទឹក H1 · 0 ម/);
  assert.match(text, /ចំណុចឆ្លងផ្លូវដែក៖ 1/);
  assert.doesNotMatch(text, /FAR|ចំណតយានយន្ត/);
});

test("bridges and tunnels near the point are listed", async () => {
  const text = await listFor({
    s: [],
    w: [road(1, { bridge: "yes", name: "B1" }), road(2, { tunnel: "yes", name: "T1" }),
      road(3, { bridge: "no", name: "NO" }), road(4, { tunnel: "building_passage", name: "PASS" }),
      road(5, { bridge: "yes", name: "FAR" }, far)],
  });
  assert.match(text, /ស្ពាន B1 · 0 ម/);
  assert.match(text, /ផ្លូវក្រោមដី T1 · 0 ម/);
  assert.doesNotMatch(text, /(ស្ពាន|ផ្លូវក្រោមដី) (NO|PASS|FAR)/);
});
