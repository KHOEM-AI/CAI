import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "src", "phone-track.js"), "utf8");

test("share sheet is the first button so any installed app can receive the link; phone and label flows and quick buttons stay", () => {
  assert.match(src, /shareRow\.prepend\(h\("button", \{ textContent: "📤/);
  assert.match(src, /navigator\.share\(\{ title: "KHOEM-AI", text: SMS\(\) \+ l \}\)/);
  assert.ok(src.includes("bMake.onclick"), "phone number flow kept");
  assert.ok(src.includes("bLink.onclick"), "label link flow kept");
  assert.ok(src.includes('["Telegram"'), "quick buttons kept");
});
