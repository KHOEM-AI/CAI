// CAI: paints the <html> element with the same fixed gradient as <body> (light and dark), so no light-blue band shows
// under short pages in dark mode. Adds ONE small CSS line after the body.light rule in cai-scan.html and nothing else.
// Checks the anchor first (must exist exactly once); if not, nothing is written. Backup: ~/cai-old/cai-scan.html.bak-bg
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
const html = readFileSync(f, "utf8");
if (html.includes("/*ki-bg*/")) { console.log("already patched"); process.exit(0); }
const A = `body.light{background:linear-gradient(180deg,#06203a,#0b3a63) fixed}`;
if (html.split(A).length - 1 !== 1) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
const home = process.env.HOME ?? "."; mkdirSync(`${home}/cai-old`, { recursive: true });
copyFileSync(f, `${home}/cai-old/cai-scan.html.bak-bg`);
const CSS = `/*ki-bg*/html:not(:has(body.light)){background:linear-gradient(180deg,#8fd3ff,#e3f4ff) fixed}html:has(body.light){background:linear-gradient(180deg,#06203a,#0b3a63) fixed}`;
writeFileSync(f, html.replace(A, A + CSS));
console.log("patched cai-scan.html (+1 CSS line). Backup: ~/cai-old/cai-scan.html.bak-bg");
