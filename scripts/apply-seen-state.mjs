import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
const s = readFileSync(f, "utf8");
const A = `(Date.now()-l.t>3e5?' <span class="warn">ចាស់</span>':'')`;
if (s.split(A).length !== 2) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
if (s.includes("l.state==='closed'")) { console.error("already applied"); process.exit(1); }
const B = `(l.state==='closed'?' <span class="warn">បិទ '+hm(l.stateT)+'</span>':Date.now()-l.t>3e5?' <span class="warn">ចាស់ · ទំនងបិទ</span>':'')`;
writeFileSync(f, s.replace(A, () => B));
console.log("ok");
