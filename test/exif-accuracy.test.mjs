import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const f1 = path.join(here, "..", "src", "cai-scan.html"), f2 = path.join(here, "..", "cai-scan.html");
const html = fs.readFileSync(fs.existsSync(f1) ? f1 : f2, "utf8");
const i = html.indexOf("function tiff("), j = html.indexOf("return out}", i) + "return out}".length;
assert.ok(i > 0 && j > i, "tiff() found in the page");
const tiff = new Function(html.slice(i, j) + ";return tiff")();

function exif({ err }) {
  const buf = new ArrayBuffer(208), v = new DataView(buf);
  const u16 = (o, x) => v.setUint16(o, x, true), u32 = (o, x) => v.setUint32(o, x, true);
  const rat = (o, a) => a.forEach(([n, d], k) => { u32(o + k * 8, n); u32(o + k * 8 + 4, d); });
  u16(0, 0x4949); u16(2, 42); u32(4, 8);
  u16(8, 1); u16(10, 0x8825); u16(12, 4); u32(14, 1); u32(18, 26); u32(22, 0);
  const ent = (k, tag, type, count, val) => { const e = 28 + k * 12; u16(e, tag); u16(e + 2, type); u32(e + 4, count); if (val !== undefined) u32(e + 8, val); return e; };
  u16(26, err === undefined ? 6 : 7);
  v.setUint8(ent(0, 1, 2, 2), 78);
  ent(1, 2, 5, 3, 116); rat(116, [[11, 1], [33, 1], [2304, 100]]);
  v.setUint8(ent(2, 3, 2, 2), 69);
  ent(3, 4, 5, 3, 140); rat(140, [[104, 1], [54, 1], [5800, 100]]);
  ent(4, 7, 5, 3, 164); rat(164, [[3, 1], [5, 1], [30, 1]]);
  ent(5, 29, 2, 11, 188); "2026:12:20".split("").forEach((c, k) => v.setUint8(188 + k, c.charCodeAt(0)));
  if (err !== undefined) { ent(6, 31, 5, 1, 200); rat(200, [[err, 100]]); }
  return v;
}

test("GPS in the photo: position, GPS time and accuracy (metres) are read from the file", () => {
  const g = tiff(exif({ err: 1900 }), 0).gps;
  assert.ok(Math.abs(g.lat - 11.5564) < 1e-5 && Math.abs(g.lon - 104.916111) < 1e-5);
  assert.equal(g.t, "2026-12-20 03:05:30 UTC");
  assert.equal(g.acc, 19);
  assert.equal(g.src, "EXIF");
});

test("a file without an accuracy value gets no accuracy: nothing is invented", () => {
  const g = tiff(exif({}), 0).gps;
  assert.ok(g && g.t);
  assert.ok(!("acc" in g));
});
