// One-time patch for CAI: "send device location to KI" button (POST /v1/location only).
// Checks every anchor first; if any is missing or not unique, nothing is written.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
const root = new URL("../", import.meta.url);
const rd = (f) => readFileSync(new URL(f, root), "utf8");

const serve = rd("serve.py");
const html = rd("cai-scan.html");

const A_SERVE = `("POST", "/api/scan")}`;
const A_HTML_BTN = `<div id="gm"></div>`;
const A_HTML_JS = `$('#gd').onclick=async()=>{say('កំពុងយកទីតាំង…');`;

if (serve.includes("/v1/location") || html.includes('id="gk"')) { console.log("already patched"); process.exit(0); }
const count = (s, a) => s.split(a).length - 1;
for (const [name, s, a] of [["serve.py", serve, A_SERVE], ["cai-scan.html (button)", html, A_HTML_BTN], ["cai-scan.html (handler)", html, A_HTML_JS]]) {
  if (count(s, a) !== 1) { console.error(`anchor not found exactly once in ${name}; nothing written`); process.exit(1); }
}

const BTN = `<div class="row" style="margin-top:8px"><button id="gk">📤 ផ្ញើទីតាំងឧបករណ៍ទៅ KI</button></div><div class="mu" style="margin-top:6px">ផ្ញើតែពេលអ្នកចុចប៊ូតុងនេះប៉ុណ្ណោះ · មិនផ្ញើស្វ័យប្រវត្តិ ។</div>`;
const JS = `$('#gk').onclick=async()=>{say('កំពុងយកទីតាំង…');const g=await devGps();if(!g){say('យកទីតាំងមិនបាន (បើកការអនុញ្ញាត GPS)');return}let id=ls.get('cai:dev',null);if(!id){id='cai-'+Math.random().toString(36).slice(2,8);ls.set('cai:dev',id)}try{const r=await fetch(KI.replace(/\\/api$/,'')+'/v1/location',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:id,lat:g.lat,lng:g.lon,accuracy:g.acc,ts:Date.now()})});say(r.ok?'ផ្ញើទីតាំងទៅ KI ✔':'KI error '+r.status)}catch(e){say('KI មិនឆ្លើយតប')}};\n`;

writeFileSync(new URL("serve.py", root), serve.replace(A_SERVE, `("POST", "/api/scan"), ("POST", "/v1/location")}`));
writeFileSync(new URL("cai-scan.html", root), html.replace(A_HTML_BTN, A_HTML_BTN + BTN).replace(A_HTML_JS, JS + A_HTML_JS));

const priv = new URL("docs/PRIVACY.md", root);
const note = `\n\n## Device location sent to KI (optional)\nThe GPS view has a button "Send device location to KI". Only when you press it, the app reads your device location (lat, lng, accuracy, time) and sends it to your own KI server (POST /v1/location) under a random device id stored in this browser. Nothing is sent automatically. Delete with DELETE /v1/location/<deviceId>.\n`;
if (!existsSync(priv) || !readFileSync(priv, "utf8").includes("Device location sent to KI")) appendFileSync(priv, note);
console.log("patched serve.py, cai-scan.html, docs/PRIVACY.md");
