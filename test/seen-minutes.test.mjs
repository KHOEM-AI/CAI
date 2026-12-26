import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
const seen = new Function("hm", html.match(/const seen=l=>[^;]*;/)[0] + "return seen;")(() => "HH:MM");
test("minutes ago, meters, and how long the app has been open", () => {
  const n = Date.now();
  assert.ok(seen({ t: n - 36 * 60000 }).includes("36 នាទីមុន"));
  assert.ok(seen({ t: n }).includes("ឥឡូវ"));
  assert.ok(seen({ t: n - 3 * 3600000 }).includes("3 ម៉ោងមុន"));
  assert.ok(seen({ t: n, acc: 17 }).includes("17 ម៉ែត្រ"));
  assert.ok(seen({ t: n, state: "open", openT: n - 12 * 60000, status: { t: n } }).includes("បើក 12 នាទី"));
  assert.ok(!seen({ t: n, state: "open", openT: n - 12 * 60000, status: { t: n - 20 * 60000 } }).includes("បើក 12"));
});
