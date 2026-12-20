import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
let s = readFileSync(f, "utf8");
if (s.includes("const CAI_TH=")) { console.error("already applied"); process.exit(1); }
const A = "let cfg=Object.assign({th:50,agg:'sum',rs:8,light:0,dd:1,sg:0},ls.get('cai:cfg',{}))";
const B = "const CAI_TH=60;let cfg=Object.assign({th:CAI_TH,agg:'sum',rs:8,light:0,dd:1,sg:0},ls.get('cai:cfg',{}),{th:CAI_TH})";
const C = `<div class="row">Confidence <input id="th"`;
const D = `<div class="row">Confidence <b>60%</b> · កំណត់ថេរ ដូចគ្នាគ្រប់ឧបករណ៍</div><div class="row" style="display:none">Confidence <input id="th"`;
for (const a of [A, C]) if (s.split(a).length !== 2) { console.error("FAIL: anchor not found exactly once; nothing written: " + a.slice(0, 40)); process.exit(1); }
const bad = (h) => [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter((x) => { try { new Function(x[1]); return false; } catch { return true; } }).length;
const n = s.replace(A, () => B).replace(C, () => D);
if (bad(n) > bad(s)) { console.error("FAIL: page script would break; nothing written"); process.exit(1); }
writeFileSync(f, n);
console.log("ok: threshold fixed at 60");
