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

test("coordinates, accuracy and only the names OSM really returned are shown", () => {
  const h = placeHtml(g, { address: { village: "V1", suburb: "S1", city_district: "D1", state: "P1" }, display_name: "SHOULD NOT APPEAR" });
  for (const x of ["11.5564, 104.9282", "±12", "V1", "S1", "D1", "P1"]) assert.ok(h.includes(x), x);
  assert.ok(!h.includes("SHOULD NOT APPEAR"));
});
test("a missing level says it cannot be verified, nothing is invented", () => {
  const h = placeHtml(g, { address: { state: "P1" } });
  assert.ok(h.includes("P1"));
  assert.equal(h.split(NV).length - 1, 3);
});
test("no administrative names at all: not verified, no guessed place name", () => {
  for (const j of [null, {}, { error: "x" }, { address: { road: "Some Road" }, display_name: "Some Road, X" }]) {
    const h = placeHtml(g, j);
    assert.ok(h.includes(NV));
    assert.ok(!h.includes("Some Road"));
  }
});
test("weak or unknown accuracy is stated and OSM text cannot inject HTML", () => {
  assert.ok(placeHtml({ ...g, acc: 250 }, null).includes("ខ្សោយ"));
  assert.ok(placeHtml({ lat: 1, lon: 2, src: "manual" }, null).includes("មិនដឹង"));
  assert.ok(!placeHtml(g, { address: { village: "<img src=x onerror=1>" } }).includes("<img"));
});
