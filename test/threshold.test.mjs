import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
test("one fixed confidence for everyone: saved 80 or 70 cannot override it, no visible slider", () => {
  const m = html.match(/const CAI_TH=60;let cfg=Object\.assign\(.*?\{th:CAI_TH\}\)/s);
  assert.ok(m, "fixed threshold code is missing");
  for (const saved of [30, 70, 80, 90]) assert.equal(new Function("ls", m[0] + ";return cfg;")({ get: () => ({ th: saved }) }).th, 60);
  assert.ok(html.includes('<div class="row" style="display:none">Confidence <input id="th"'), "slider must stay hidden");
  assert.ok(html.includes("cfg.th/100"), "detector must use cfg.th");
});
