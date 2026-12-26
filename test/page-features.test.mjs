import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
test("page keeps its reporting features (fails if a restore drops them)", () => {
  for (const m of ["/*monitor*/", "/*state*/", "/*remember*/", "ទំនងបិទ", "/device/status", "/device/state"])
    assert.ok(html.includes(m), "missing in cai-scan.html: " + m);
});
