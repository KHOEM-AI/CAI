import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const html = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "cai-scan.html"), "utf8");
const i = html.indexOf("function placeHtml("), j = html.indexOf("function renderGps(");
assert.ok(i > 0 && j > i, "placeHtml block found in cai-scan.html");
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const placeHtml = new Function("esc", html.slice(i, j) + ";return placeHtml")(esc);
const g = { lat: 11.5564, lon: 104.9282, acc: 12, src: "device" };
const NV = "មិនទាន់អាចផ្ទៀងផ្ទាត់បាន";

test("real OSM answer for Phnom Penh: a sangkat tagged village is shown as sangkat, never as village", () => {
  const h = placeHtml(g, { address: { tourism: "X", road: "Some Road", village: "សង្កាត់បឹងកេងកងទី ១", town: "ខណ្ឌបឹងកេងកង", state: "រាជធានីភ្នំពេញ", "ISO3166-2-lvl4": "KH-12" } });
  assert.ok(h.includes("ឃុំ/សង្កាត់៖ សង្កាត់បឹងកេងកងទី ១"));
  assert.ok(h.includes("ស្រុក/ខណ្ឌ/ក្រុង៖ ខណ្ឌបឹងកេងកង"));
  assert.ok(h.includes("ខេត្ត/រាជធានី៖ រាជធានីភ្នំពេញ"));
  assert.ok(h.includes("ភូមិ៖ " + NV) && !h.includes("ភូមិ៖ សង្កាត់"));
  assert.ok(h.includes("KH-12") && h.includes("±12") && h.includes("11.5564, 104.9282"));
  assert.ok(!h.includes("Some Road"));
});
test("a province answer fills only the levels whose names say so; the rest is not invented", () => {
  const h = placeHtml(g, { address: { village: "ភូមិ១", county: "ស្រុក២", state: "ខេត្ត៣" } });
  assert.ok(h.includes("ភូមិ៖ ភូមិ១") && h.includes("ស្រុក២") && h.includes("ខេត្ត៣"));
  assert.ok(h.includes("ឃុំ/សង្កាត់៖ " + NV));
});
test("names without a level word are listed as unknown level, all four levels stay unverified", () => {
  const h = placeHtml(g, { address: { village: "Foo" } });
  assert.ok(h.includes("មិនដឹងថាកម្រិតអ្វី") && h.includes("Foo"));
  assert.equal(h.split(NV).length - 1, 4);
});
test("nothing usable: not verified, no guessed place name; weak accuracy and HTML are handled", () => {
  for (const j of [null, {}, { error: "x" }, { address: { road: "Some Road" }, display_name: "Some Road, X" }]) {
    const h = placeHtml(g, j);
    assert.ok(h.includes(NV) && !h.includes("Some Road"));
  }
  assert.ok(placeHtml({ ...g, acc: 250 }, null).includes("ខ្សោយ"));
  assert.ok(placeHtml({ lat: 1, lon: 2, src: "manual" }, null).includes("មិនដឹង"));
  assert.ok(!placeHtml(g, { address: { village: "<img src=x onerror=1>" } }).includes("<img"));
});
