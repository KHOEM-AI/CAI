// node --test test/count.test.mjs   (tests the "count anything" matcher that lives inside cai-scan.html)
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const html = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "cai-scan.html"), "utf8");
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
  const picks = caPick(res.cands, .85);
  assert.equal(picks.length, 12, "12 discs, dark square rejected at 85% similarity");
  // honest limit: a dark blob of the same size scores ~0.80, so at the default 70% it is counted too; the user removes it with one tap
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

// ---------- colour mode (stones, fruit, flowers, gravel: same colour, different shapes) ----------
const cb = html.slice(html.indexOf("/*CB-START*/"), html.indexOf("/*CB-END*/"));
assert.ok(cb.length > 500, "colour-mode block found in cai-scan.html");
const { caBlobPrep, caBlobCount } = new Function(cb + "; return { caBlobPrep, caBlobCount };")();

function colourScene(W, H, bg, blobs, noise = 6) {
  const d = new Uint8ClampedArray(W * H * 4);
  for (let i = 0; i < W * H; i++) { const n = (rnd() - .5) * 2 * noise; d[i*4] = bg[0] + n; d[i*4+1] = bg[1] + n; d[i*4+2] = bg[2] + n; d[i*4+3] = 255; }
  for (const b of blobs) { const c = Math.cos(b.a || 0), s = Math.sin(b.a || 0);
    for (let y = Math.floor(b.y - b.r * 2); y <= b.y + b.r * 2; y++) for (let x = Math.floor(b.x - b.r * 2); x <= b.x + b.r * 2; x++) {
      if (x < 0 || y < 0 || x >= W || y >= H) continue;
      const u = ((x - b.x) * c + (y - b.y) * s) / (b.r * (b.asp || 1)), v = (-(x - b.x) * s + (y - b.y) * c) / b.r;
      if (u * u + v * v <= 1) { const l = 1.1 - .25 * ((x - b.x) / b.r), i = (y * W + x) * 4, n = (rnd() - .5) * 2 * noise; d[i] = b.c[0] * l + n; d[i+1] = b.c[1] * l + n; d[i+2] = b.c[2] * l + n; }
    } }
  return d;
}
function score(marks, truth, tolR) { const used = new Set(); let tp = 0;
  for (const k of marks) { let bi = -1, bd = 1e9; truth.forEach((o, i) => { const dd = Math.hypot(o.x - k.cx, o.y - k.cy); if (dd < bd && !used.has(i)) { bd = dd; bi = i; } }); if (bi >= 0 && bd < tolR * truth[bi].r) { used.add(bi); tp++; } }
  return { recall: tp / truth.length, precision: marks.length ? tp / marks.length : 0, found: marks.length }; }
function grid(n, W, H, r) { const out = []; const cols = Math.ceil(Math.sqrt(n * W / H)), rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) out.push({ x: (i % cols + .5) * W / cols + (rnd() - .5) * 8, y: (Math.floor(i / cols) + .5) * H / rows + (rnd() - .5) * 8, r: r * (.9 + rnd() * .2), a: rnd() * 3.14, asp: 1 });
  return out; }

test("colour mode: red fruit on green leaves, slightly touching", () => {
  const W = 480, H = 360, fr = grid(28, W, H, 22).map((o) => ({ ...o, c: [190 + rnd() * 25, 40 + rnd() * 20, 40 + rnd() * 15] }));
  const d = colourScene(W, H, [60, 120, 50], fr);
  const m = fr[Math.floor(fr.length / 2)], P = caBlobPrep(d, W, H, { x: m.x - m.r - 4, y: m.y - m.r - 4, w: 2 * m.r + 8, h: 2 * m.r + 8 });
  const sc = score(caBlobCount(P, 3).marks, fr, .9);
  assert.ok(sc.recall >= .9 && sc.precision >= .85, JSON.stringify(sc));
});

test("colour mode: irregular grey stones of different sizes and angles on sand", () => {
  const W = 480, H = 360, st = grid(24, W, H, 24).map((o) => ({ ...o, asp: 1 + rnd() * .5, r: o.r * (.85 + rnd() * .3), c: [105 + rnd() * 25, 98 + rnd() * 20, 90 + rnd() * 15] }));
  const d = colourScene(W, H, [205, 190, 160], st);
  const m = st[Math.floor(st.length / 2)], P = caBlobPrep(d, W, H, { x: m.x - m.r * m.asp - 4, y: m.y - m.r * m.asp - 4, w: 2 * m.r * m.asp + 8, h: 2 * m.r * m.asp + 8 });
  const sc = score(caBlobCount(P, 3).marks, st, 1.1);
  assert.ok(sc.recall >= .85 && sc.precision >= .8, JSON.stringify(sc));
});

test("colour mode: tightly packed pebbles are split, not merged into one blob", () => {
  const W = 400, H = 300, pb = []; for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) pb.push({ x: 20 + c * 30 + (r % 2) * 15 + (rnd() - .5) * 3, y: 20 + r * 28, r: 14.5, c: [150 + rnd() * 20, 145 + rnd() * 20, 135 + rnd() * 15] });
  const d = colourScene(W, H, [50, 46, 42], pb);
  const m = pb[40], P = caBlobPrep(d, W, H, { x: m.x - m.r - 2, y: m.y - m.r - 2, w: 2 * m.r + 4, h: 2 * m.r + 4 });
  const sc = score(caBlobCount(P, 3).marks, pb, .9);
  assert.ok(sc.recall >= .9 && sc.precision >= .85 && sc.found > 90, JSON.stringify(sc));
});

test("colour mode: a too-small example is refused", () => {
  const d = colourScene(100, 80, [100, 100, 100], []);
  assert.equal(caBlobPrep(d, 100, 80, { x: 10, y: 10, w: 2, h: 2 }).error, "small");
});
