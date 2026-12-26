import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const h = fs.readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
const esc = (s) => String(s).replace(/</g, "&lt;");
const geoHtml = new Function("esc", h.slice(h.indexOf("function geoHtml("), h.indexOf("function renderGps(")) + ";return geoHtml")(esc);
test("boundary result is shown as approximate, village not invented", () => {
  const out = geoHtml({ lat: 1, lon: 2, acc: 5 }, { status: "approx", commune: "<b>", district: "D", province: "P" });
  assert.ok(out.includes("ប្រហែល") && out.includes("&lt;b>") && out.includes("ភូមិ៖ មិនទាន់"));
});
test("unverified shows no names", () => {
  assert.ok(!geoHtml({ lat: 1, lon: 2 }, { status: "unverified", commune: "ZZQ" }).includes("ZZQ"));
});
