import test from "node:test";
import assert from "node:assert/strict";
await import("../src/geo-roads.js");
test("nearest road, junction and signal are counted", () => {
  const way = (nodes, pts, tags) => ({ type: "way", nodes, geometry: pts.map(([lat, lon]) => ({ lat, lon })), tags });
  const s = globalThis.CaiRoads.summarize([
    way([1, 2, 3], [[0, -0.0005], [0, 0], [0, 0.0005]], { highway: "residential" }),
    way([2, 4], [[0, 0], [0.0005, 0]], { highway: "service", name: "A" }),
    { type: "node", tags: { highway: "traffic_signals" } },
  ], 0, 0);
  assert.equal(s.roads.length, 2);
  assert.equal(s.junctions, 1);
  assert.equal(s.signals, 1);
});
