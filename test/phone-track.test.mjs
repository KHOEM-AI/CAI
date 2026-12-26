import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../src/phone-track.js", import.meta.url), "utf8");

test("phone card script is valid JavaScript", () => {
  assert.doesNotThrow(() => new vm.Script(src));
});

test("phone card keeps its features (fails if a restore drops them)", () => {
  for (const k of ["bSms", "bClear", "sendSms", "/request/stop", "/request/remove", "localhost|127", "r.granted", "FAULT", "ago(l.t)", "CO.find"])
    assert.ok(src.includes(k), "missing: " + k);
});

test("phone card never reads the device location itself", () => {
  assert.ok(!/geolocation/.test(src));
});

test("owner map is a Leaflet pin with accuracy circle (not an iframe) and keeps the Google Maps link", () => {
  assert.ok(src.includes("drawMap") && src.includes("L.marker") && src.includes("L.circle"));
  assert.ok(!src.includes("mFrame") && !src.includes('h("iframe"'));
  assert.ok(src.includes("google.com/maps"));
});

test("phone card: one duration for both ways to make a link, only 1 hour or 24/7", () => {
  assert.ok(src.includes("bMake") && src.includes("bLink"));
  assert.ok(src.includes('[["60", "១ ម៉ោង"], ["0", "24/7"]]'));
  assert.ok(!src.includes("កន្លះម៉ោង"));
});
