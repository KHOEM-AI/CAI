import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
let s = readFileSync(f, "utf8");
if (s.includes("function aiMerge(")) { console.error("already applied"); process.exit(1); }
const A = "async function askAI(){if(!lastImg)return;";
const B = "it.forEach(a=>{ses.adj[a.label]=(ses.adj[a.label]||0)+a.count});say('AI បានបន្ថែម '+it.length+' ប្រភេទ (កែបាន)');renderOut()";
for (const a of [A, B]) if (s.split(a).length !== 2) { console.error("FAIL: anchor not found exactly once; nothing written: " + a.slice(0, 40)); process.exit(1); }
const A2 = "function aiMerge(items){const n=v=>typeof v==='number'?v:0,cur=totals();items.forEach(a=>{const k=a.label;ses.adj[k]=(ses.adj[k]||0)+(a.count-n(cur[k]))});return items.map(a=>(a.km||a.label)+' '+a.count).join(' · ')}\nasync function askAI(){if(!lastImg)return;if(!confirm('ផ្ញើរូបចុងក្រោយទៅ AI ខាងក្រៅ ដើម្បីស្គាល់ និងរាប់?'))return;";
const B2 = "const sm=aiMerge(it);say('AI រាប់ (ប្រហែល មិនមែន 100%): '+sm+' · កែបាន');renderOut()";
const bad = (h) => [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter((x) => { try { new Function(x[1]); return false; } catch { return true; } }).length;
const n = s.replace(A, () => A2).replace(B, () => B2);
if (bad(n) > bad(s)) { console.error("FAIL: page script would break; nothing written"); process.exit(1); }
writeFileSync(f, n);
console.log("ok");
