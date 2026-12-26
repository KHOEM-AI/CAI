import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("html gets the same fixed gradient as body in both themes (no light band under short pages)", () => {
  const h = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
  assert.ok(h.includes("html:has(body.light){background:linear-gradient(180deg,#06203a,#0b3a63) fixed}"));
  assert.ok(h.includes("html:not(:has(body.light)){background:linear-gradient(180deg,#8fd3ff,#e3f4ff) fixed}"));
  assert.ok(h.includes("body{background:linear-gradient(180deg,#8fd3ff,#e3f4ff) fixed"), "body gradient unchanged");
});
