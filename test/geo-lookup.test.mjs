import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
await import("../src/geo-lookup.js");
const load = async (n) => JSON.parse(fs.readFileSync(new URL(`../src/geo/${n}.json`, import.meta.url), "utf8"));
for (const [lat, lon, code] of [[11.5564,104.9282,"KH12"],[13.3671,103.8448,"KH17"],[13.0957,103.2022,"KH02"],[11.9934,105.4635,"KH03"]]) {
  test("real point " + code, async () => {
    const r = await globalThis.CaiGeo.lookup(lat, lon, 12, load);
    console.log(lat, lon, JSON.stringify(r));
    assert.equal(r.status, "approx");
    assert.ok(r.code.startsWith(code.slice(2)) || r.code.startsWith(code));
  });
}
test("outside Cambodia is unverified", async () => {
  assert.equal((await globalThis.CaiGeo.lookup(13.7563, 100.5018, 12, load)).status, "unverified");
});
