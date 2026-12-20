// CAI: wires ki-location.js in. Touches only two spots: serve.py PUBLIC list (+1 name) and cai-scan.html (+1 script tag).
// Checks every anchor first; if one is missing or not unique, nothing is written. Safe to re-run.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
const root = new URL("../", import.meta.url);
if (!existsSync(new URL("ki-location.js", root))) { console.error("ki-location.js is missing; nothing written"); process.exit(1); }
const sf = new URL("serve.py", root), hf = new URL("cai-scan.html", root);
let serve = readFileSync(sf, "utf8"), html = readFileSync(hf, "utf8");

const S_A = `"/photo-ocr.js"}`, H_A = `<!--/share-js--></body></html>`;
const doServe = !serve.includes('"/ki-location.js"'), doHtml = !html.includes("ki-location.js");
const count = (s, a) => s.split(a).length - 1;
if (doServe && count(serve, S_A) !== 1) { console.error(`anchor not found exactly once in serve.py: ${S_A}; nothing written`); process.exit(1); }
if (doHtml && count(html, H_A) !== 1) { console.error(`anchor not found exactly once in cai-scan.html: ${H_A}; nothing written`); process.exit(1); }
if (!doServe && !doHtml) { console.log("already patched"); process.exit(0); }
if (doServe) writeFileSync(sf, serve.replace(S_A, `"/photo-ocr.js", "/ki-location.js"}`));
if (doHtml) writeFileSync(hf, html.replace(H_A, `<!--/share-js--><!--ki-location--><script src="ki-location.js"></script><!--/ki-location--></body></html>`));
console.log("patched:" + (doServe ? " serve.py" : "") + (doHtml ? " cai-scan.html" : ""));
