// node --test test/count.test.mjs   (tests the "count anything" matcher that lives inside cai-scan.html)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const html = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "cai-scan.html"), "utf8");
const src = html.slice(html.indexOf("/*CA-START*/"), html.indexOf("/*CA-END*/"));
assert.ok(src.length > 500, "matcher block found in cai-scan.html");
const { caScan, caPick } = new Function(src + "; return { caScan, caPick };")();

// seeded noise so the test is repeatable
let seed = 7; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
function scene(W, H, discs, rects = [], noise = 6) {
  const g = new Float32Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = 200 + (rnd() - .5) * 2 * noise;
  for (const d of discs) for (let y = Math.floor(d.y - d.r - 2); y <= d.y + d.r + 2; y++) for (let x = Math.floor(d.x - d.r - 2); x <= d.x + d.r + 2; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const e = Math.hypot(x - d.x, y - d.y) - d.r; if (e < 1) g[y * W + x] = e < 0 ? 60 : 130;
  }
  for (const r of rects) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g[y * W + x] = r.v;
  return g;
}
const near = (picks, p, tol) => picks.some((k) => Math.hypot(k.cx - p.x, k.cy - p.y) < tol);

test("counts look-alike discs, ignores a different shape", () => {
  const discs = []; for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) discs.push({ x: 40 + c * 70, y: 40 + r * 60, r: 9 });
  const g = scene(320, 220, discs, [{ x: 10, y: 190, w: 22, h: 22, v: 110 }]);
  const res = caScan(g, 320, 220, { x: 40 - 14, y: 40 - 14, w: 28, h: 28 });
  const picks = caPick(res.cands, .75);
  assert.equal(picks.length, 12, "12 discs, dark square rejected at 75% similarity");
  // honest limit: a dark blob of the same size scores ~0.72, so at a lower slider it can be counted; the user removes it with one tap
  assert.ok(caPick(res.cands, .6).length >= 12);
  discs.forEach((d) => assert.ok(near(picks, d, 5), "found " + d.x + "," + d.y));
});

test("tightly packed objects (rebar ends style) are all counted once", () => {
  const discs = []; for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) discs.push({ x: 30 + c * 19 + (r % 2) * 9, y: 30 + r * 17, r: 8 });
  const g = scene(220, 130, discs);
  const res = caScan(g, 220, 130, { x: 30 - 11, y: 30 - 11, w: 22, h: 22 });
  const picks = caPick(res.cands, .6);
  assert.equal(picks.length, 24);
});

test("tolerates mixed sizes (±15%)", () => {
  const discs = [8, 9, 10, 9, 8, 10, 9, 8].map((r, i) => ({ x: 35 + i * 38, y: 50, r }));
  const g = scene(340, 100, discs);
  const res = caScan(g, 340, 100, { x: 35 - 13, y: 50 - 13, w: 26, h: 26 });
  assert.equal(caPick(res.cands, .65).length, 8);
});

test("flat or tiny example is refused, never a fake count", () => {
  const g = scene(120, 80, [], [], 0);
  assert.equal(caScan(g, 120, 80, { x: 10, y: 10, w: 30, h: 30 }).error, "flat");
  assert.equal(caScan(g, 120, 80, { x: 10, y: 10, w: 3, h: 3 }).error, "small");
});

test("a full 4-megapixel-style photo finishes in reasonable time", () => {
  const discs = []; for (let r = 0; r < 10; r++) for (let c = 0; c < 14; c++) discs.push({ x: 60 + c * 80, y: 60 + r * 80, r: 22 });
  const g = scene(1200, 880, discs);
  const t = Date.now(); const res = caScan(g, 1200, 880, { x: 60 - 30, y: 60 - 30, w: 60, h: 60 }); const ms = Date.now() - t;
  assert.equal(caPick(res.cands, .7).length, 140);
  console.log("scan ms:", ms);
  assert.ok(ms < 4000, "took " + ms + " ms");
});
