// One-time patch for CAI: optional "send device location every N minutes" (manual start, page must stay open).
// Needs the previous patch (apply-send-location.mjs) first. Checks every anchor; if any fails, nothing is written.
import { readFileSync, writeFileSync, appendFileSync, existsSync } from "node:fs";
const root = new URL("../", import.meta.url);
const html = readFileSync(new URL("cai-scan.html", root), "utf8");
if (html.includes('id="ga"')) { console.log("already patched"); process.exit(0); }

const A_NOTE = `<div class="mu" style="margin-top:6px">ផ្ញើតែពេលអ្នកចុចប៊ូតុងនេះប៉ុណ្ណោះ · មិនផ្ញើស្វ័យប្រវត្តិ ។</div>`;
const A_JS = `$('#gd').onclick=async()=>{say('កំពុងយកទីតាំង…');`;
const count = (s, a) => s.split(a).length - 1;
for (const [n, a] of [["note (run apply-send-location.mjs first)", A_NOTE], ["handler", A_JS]])
  if (count(html, a) !== 1) { console.error(`anchor not found exactly once: ${n}; nothing written`); process.exit(1); }

const UI = `<div class="mu" style="margin-top:6px">ប៊ូតុងខាងលើផ្ញើម្ដងពេលចុច ។</div><div class="row" style="margin-top:10px"><select id="gn"><option value="1">1</option><option value="5" selected>5</option><option value="10">10</option><option value="15">15</option></select><span class="mu">នាទី</span><button id="ga">▶️ ចាប់ផ្ដើមផ្ញើស្វ័យប្រវត្តិ</button></div><div class="mu" style="margin-top:6px">ដំណើរការតែពេលទំព័រនេះបើក និងអេក្រង់ភ្លឺ ។ ត្រូវចុចចាប់ផ្ដើមដោយខ្លួនឯងរាល់ពេល ។ ឈប់ដោយស្វ័យប្រវត្តិបើបរាជ័យ 3 ដងជាប់គ្នា ។</div>`;

const JS = `/*KI-AUTO-START*/
let _ka=null,_kw=null,_kf=0;
const kiSendLoc=async()=>{const g=await devGps();if(!g)return'gps';let id=ls.get('cai:dev',null);if(!id){id='cai-'+Math.random().toString(36).slice(2,8);ls.set('cai:dev',id)}try{const r=await fetch(KI.replace(/\\/api$/,'')+'/v1/location',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({deviceId:id,lat:g.lat,lng:g.lon,accuracy:g.acc,ts:Date.now()})});return r.ok?'ok':'KI '+r.status}catch(e){return'offline'}};
const kiAutoStop=async m=>{clearInterval(_ka);_ka=null;try{if(_kw){await _kw.release();_kw=null}}catch(e){}const b=$('#ga');if(b)b.textContent='▶️ ចាប់ផ្ដើមផ្ញើស្វ័យប្រវត្តិ';if(m)say(m)};
const kiAutoTick=async()=>{if(document.hidden)return;const s=await kiSendLoc();if(s==='ok'){_kf=0;say('ផ្ញើទីតាំង '+new Date().toLocaleTimeString()+' ✔')}else{_kf++;say('ផ្ញើមិនបាន: '+s+' ('+_kf+'/3)');if(_kf>=3)kiAutoStop('បញ្ឈប់ស្វ័យប្រវត្តិ ព្រោះបរាជ័យ 3 ដងជាប់គ្នា')}};
$('#ga').onclick=async()=>{if(_ka)return kiAutoStop('បានបញ្ឈប់');const n=+$('#gn').value||5;_kf=0;try{if(navigator.wakeLock)_kw=await navigator.wakeLock.request('screen')}catch(e){}_ka=setInterval(kiAutoTick,n*60000);$('#ga').textContent='⏹ បញ្ឈប់ការផ្ញើស្វ័យប្រវត្តិ';say('ផ្ញើរៀងរាល់ '+n+' នាទី · រក្សាអេក្រង់បើក');kiAutoTick()};
document.addEventListener('visibilitychange',async()=>{if(_ka&&!document.hidden&&navigator.wakeLock){try{_kw=await navigator.wakeLock.request('screen')}catch(e){}}});
/*KI-AUTO-END*/
`;
writeFileSync(new URL("cai-scan.html", root), html.replace(A_NOTE, UI).replace(A_JS, JS + A_JS));

const priv = new URL("docs/PRIVACY.md", root);
const note = `\n\n### Optional repeat (every 1/5/10/15 min)\nIf you press "Start automatic sending", the page sends your device location to your KI server on that interval, only while this page stays open and the screen is on (the screen is kept awake). You must press Start every time; it never starts by itself and stops after 3 failures in a row or when you press Stop.\n`;
if (!existsSync(priv) || !readFileSync(priv, "utf8").includes("Optional repeat")) appendFileSync(priv, note);
console.log("patched cai-scan.html, docs/PRIVACY.md");
