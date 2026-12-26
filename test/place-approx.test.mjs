import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "phone-track.js"), "utf8");

test("a place name from OpenStreetMap is labelled as approximate, never as a confirmed address", () => {
  assert.ok(src.includes('"ប្រហែល៖ " + j.display_name'));
  assert.ok(src.includes("មិនមែនការបញ្ជាក់"));
});
