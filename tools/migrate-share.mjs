// ផ្ទេរ ~/.cai-share.json ទៅ Worker ហើយប្រៀបធៀបចំនួន។ ឯកសារចាស់មិនត្រូវបានកែ។
// ប្រើ៖ IMPORT_KEY=... node tools/migrate-share.mjs https://cai-share.<ឈ្មោះ>.workers.dev [--replace]
// --replace លុបទិន្នន័យដែលមានលើ Worker ហើយដាក់ច្បាប់ចម្លងថ្មីជំនួស
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const [url, flag] = process.argv.slice(2);
const key = process.env.IMPORT_KEY;
if (!url?.startsWith("https://") || !key) { console.error("ត្រូវការ URL https និង IMPORT_KEY"); process.exit(1); }
const text = fs.readFileSync(path.join(os.homedir(), ".cai-share.json"), "utf8");
const want = {};
for (const [c, rows] of Object.entries(JSON.parse(text))) if (Object.keys(rows).length) want[c] = Object.keys(rows).length;
const res = await fetch(url.replace(/\/+$/, "") + "/admin/import", { method: "POST", headers: { "x-import-key": key, "Content-Type": "application/json", ...(flag === "--replace" && { "x-import-replace": "yes" }) }, body: text });
const body = await res.json().catch(() => ({}));
if (!res.ok) { console.error("មិនបាន:", res.status, body.error || ""); process.exit(1); }
let bad = 0;
for (const c of new Set([...Object.keys(want), ...Object.keys(body.counts)])) {
  const ok = want[c] === body.counts[c];
  if (!ok) bad++;
  console.log(ok ? "✔" : "✘", c, "ចាស់", want[c] || 0, "ថ្មី", body.counts[c] || 0);
}
console.log(bad ? "ចំនួនមិនស្មើ" : "ចំនួនត្រូវគ្នាទាំងអស់");
process.exit(bad ? 1 : 0);
