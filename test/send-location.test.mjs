import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const rd = (f) => readFileSync(new URL("../src/" + f, import.meta.url), "utf8");

test("serve.py allows only POST /v1/location (no GET/DELETE/history)", () => {
  const s = rd("serve.py");
  assert.ok(s.includes(`("POST", "/v1/location")`));
  assert.ok(!s.includes(`("GET", "/v1/location`));
  assert.ok(!s.includes(`("DELETE", "/v1/location`));
});

test("send-location button exists and is click-only", () => {
  const h = rd("cai-scan.html");
  assert.equal(h.split('id="gk"').length - 1, 1);
  assert.ok(h.includes("$('#gk').onclick="));
  assert.ok(!/watchPosition\([^)]*\/v1\/location/.test(h));
});
