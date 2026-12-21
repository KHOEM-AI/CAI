import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../phone-track.js", import.meta.url), "utf8");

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
