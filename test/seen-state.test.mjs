import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
const code = html.match(/const seen=l=>[^;]*;/)[0];
const seen = new Function("hm", code + "return seen;")((t) => "H" + (t % 100));
test("seen(): fresh = no warning, old = probably closed, closed = shows the time", () => {
  const n = Date.now();
  assert.ok(!seen({ t: n, acc: 5 }).includes("warn"));
  assert.ok(seen({ t: n - 6 * 60000 }).includes("ទំនងបិទ"));
  const c = seen({ t: n, state: "closed", stateT: n });
  assert.ok(c.includes("បិទ H") && !c.includes("ទំនងបិទ"));
});
