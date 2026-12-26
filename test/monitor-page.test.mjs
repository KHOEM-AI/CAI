import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/monitor.html", import.meta.url), "utf8");
test("monitor page script is valid JavaScript and never uses innerHTML", () => {
  const js = html.match(/<script>([\s\S]*?)<\/script>/)[1];
  new Function(js);
  assert.ok(!js.includes("innerHTML"));
});
