import test from "node:test";
import assert from "node:assert/strict";
import { parseCoords, resolveShort, ipCity, cached, allow } from "../src/geo.mjs";

test("parseCoords: @lat,lon", () => {
  assert.deepEqual(parseCoords("https://www.google.com/maps/@11.5564,104.9282,15z"), { lat: 11.5564, lon: 104.9282 });
});
test("parseCoords: !3d!4d", () => {
  assert.deepEqual(parseCoords("https://x/data=!3d11.5564!4d104.9282"), { lat: 11.5564, lon: 104.9282 });
});
test("parseCoords: ?q=lat,lon (encoded)", () => {
  assert.deepEqual(parseCoords("https://x/?q=11.5564%2C104.9282"), { lat: 11.5564, lon: 104.9282 });
});
test("parseCoords: negative", () => {
  assert.deepEqual(parseCoords("https://x/@-33.8688,151.2093,12z"), { lat: -33.8688, lon: 151.2093 });
});
test("parseCoords: none", () => {
  assert.equal(parseCoords("https://x/nothing"), null);
});
test("resolveShort: full link, no network", async () => {
  const r = await resolveShort("https://www.google.com/maps/@11.5564,104.9282,15z");
  assert.equal(r.lat, 11.5564);
});
test("resolveShort: blocks other hosts and http", async () => {
  assert.equal((await resolveShort("https://evil.com/x")).error, "host not allowed");
  assert.equal((await resolveShort("http://maps.app.goo.gl/x")).error, "host not allowed");
  assert.equal((await resolveShort("not a url")).error, "bad url");
});
test("ipCity: private IP rejected", async () => {
  assert.equal((await ipCity("192.168.1.5")).error, "private or local IP");
});
test("cached: empty results are not cached, real ones are", async () => {
  let n = 0;
  await cached("t:empty", async () => (n++, { results: [] }));
  await cached("t:empty", async () => (n++, { results: [] }));
  assert.equal(n, 2);
  let m = 0;
  await cached("t:full", async () => (m++, { results: [1] }));
  await cached("t:full", async () => (m++, { results: [1] }));
  assert.equal(m, 1);
});
test("allow: rate limit", () => {
  assert.equal(allow("t:k", 2, 1000), true);
  assert.equal(allow("t:k", 2, 1000), true);
  assert.equal(allow("t:k", 2, 1000), false);
});
