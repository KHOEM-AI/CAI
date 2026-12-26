import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../src/cai-scan.html", import.meta.url), "utf8");
test("AI counts replace what the detector counted, repeating is safe, names are shown", () => {
  const code = html.match(/function aiMerge\(items\)\{[\s\S]*?\n(?=async function askAI)/)[0];
  const det = { cup: 1 }, ses = { adj: {} };
  const totals = () => { const t = { ...det }; for (const k in ses.adj) t[k] = (t[k] || 0) + ses.adj[k]; return t; };
  const aiMerge = new Function("totals", "ses", code + "return aiMerge;")(totals, ses);
  const items = [{ label: "cup", km: "ពែង", count: 1 }, { label: "bottle", km: "ដប", count: 2 }];
  const sm = aiMerge(items);
  assert.deepEqual(totals(), { cup: 1, bottle: 2 });
  aiMerge(items);
  assert.deepEqual(totals(), { cup: 1, bottle: 2 });
  assert.ok(sm.includes("ដប 2") && sm.includes("ពែង 1"));
  aiMerge([{ label: "cup", km: "ពែង", count: 3 }]);
  assert.equal(totals().cup, 3);
});
test("page asks before sending the photo and no longer double counts", () => {
  assert.ok(html.includes("aiMerge(it)"));
  assert.ok(html.includes("await caiConfirm('ផ្ញើរូបចុងក្រោយទៅ AI"));
  assert.ok(!html.includes("(ses.adj[a.label]||0)+a.count"));
});
