import { readFileSync, writeFileSync } from "node:fs";
const P = (n) => new URL("../" + n, import.meta.url);
const F = { srv: "share-server.mjs", mon: "monitor.html", tst: "test/monitor.test.mjs" };
const T = {};
for (const [k, n] of Object.entries(F)) T[k] = readFileSync(P(n), "utf8");
if (T.srv.includes("function audit(")) { console.error("already applied"); process.exit(1); }

const SRV_FN = `const AUDIT = { "POST /auth/logout": "logout", "POST /device/remove": "device_remove", "POST /device/key": "device_key", "POST /share": "share_create", "POST /share/respond": "share_respond", "POST /share/stop": "share_stop", "POST /share/stop-all": "share_stop_all", "POST /link": "link_create", "POST /link/stop": "link_stop", "POST /history/settings": "history_setting", "POST /history/clear": "history_clear", "POST /scan/clear": "scan_clear" };
  function audit(email, type) {
    try {
      db.activity ||= {};
      const k = email ? String(email).toLowerCase() : "_anon", list = (db.activity[k] ||= []), n = Date.now();
      list.push({ t: n, type, note: "", src: "server" });
      const cap = k === "_anon" ? 100 : 500;
      while (list.length > cap || (list.length && list[0].t < n - 30 * DAY)) list.shift();
      save();
    } catch (e) { console.error("audit failed:", e.message); }
  }
  `;
const LOGIN = 'try { u = await verify(String(b.credential || "")); } catch (e) { console.error("auth failed:", e.message); throw err(401, "bad_token"); }';
const LOGIN2 = 'try { u = await verify(String(b.credential || "")); audit(u.email, "login"); } catch (e) { console.error("auth failed:", e.message); audit(null, "login_failed"); throw err(401, "bad_token"); }';
const GATE = 'if (me.deviceId && route !== "POST /device/report") throw err(403, "forbidden");';
const HOOK = '\n    if (AUDIT[route]) { const e0 = me.email; res.on("finish", () => { if (res.statusCode === 200) audit(e0, AUDIT[route]); }); }';

const M1 = '<div class="card"><h2>ទិដ្ឋភាពទូទៅ</h2><div id="ov" class="m"></div></div>';
const M1B = '\n<div class="card"><h2>ទិន្នន័យរបស់ខ្ញុំ</h2><div class="m">ទាញយកទិន្នន័យទាំងអស់ជា JSON (backup)។ ឯកសារមានទីតាំង សូមរក្សាទុកឲ្យមានសុវត្ថិភាព។</div><button id="dl">ទាញយក JSON</button></div>';
const M2 = "$('#clr').onclick=";
const M2B = `const AL={app_open:'បើក app',scan:'ស្កេន',permission_change:'ប្ដូរសិទ្ធិ',setting_change:'ប្ដូរការកំណត់',sync:'សមកាលកម្ម',login:'Login',login_failed:'Login បរាជ័យ',logout:'Logout',device_remove:'លុបឧបករណ៍',device_key:'ចេញ key ឧបករណ៍',share_create:'ផ្ញើសំណើចែករំលែក',share_respond:'ឆ្លើយតបការចែករំលែក',share_stop:'បិទការចែករំលែក',share_stop_all:'បិទការចែករំលែកទាំងអស់',link_create:'បង្កើត link',link_stop:'បិទ link',history_setting:'ប្ដូរការកំណត់ប្រវត្តិ',history_clear:'លុបប្រវត្តិទីតាំង',scan_clear:'លុបប្រវត្តិស្កេន'};
$('#dl').onclick=async()=>{try{const o={exportedAt:new Date().toISOString()};for(const [k,p] of [['devices','/devices'],['activity','/activity'],['stats','/stats'],['scans','/scans'],['history','/history']])o[k]=await call(p);const u=URL.createObjectURL(new Blob([JSON.stringify(o,null,2)],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download='cai-export-'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),4000)}catch(e){$('#msg').textContent='ទាញយកមិនបាន: '+e.message}};
`;
const M3 = "r.append(el('',e.type+(e.note?' · '+e.note:'')));";
const M3B = "r.append(el('',(e.src==='server'?'🛡 ':'')+(AL[e.type]||e.type)+(e.note?' · '+e.note:'')));";
const T1 = 'assert.equal((await call("/activity")).s, 401);';
const T1B = 'await call("/activity/clear", {}, A);\n  await call("/activity/clear", {}, B);\n  ' + T1;

const E = [
  ["srv", "async function handle(req, res) {", (a) => SRV_FN + a],
  ["srv", LOGIN, () => LOGIN2],
  ["srv", GATE, (a) => a + HOOK],
  ["mon", M1, (a) => a + M1B],
  ["mon", M2, (a) => M2B + a],
  ["mon", M3, () => M3B],
  ["tst", T1, () => T1B],
];
for (const [k, a] of E) if (T[k].split(a).length !== 2) { console.error("anchor not found exactly once in " + F[k] + ": " + a.slice(0, 50) + "; nothing written"); process.exit(1); }
for (const [k, a, f] of E) T[k] = T[k].replace(a, () => f(a));
for (const [k, n] of Object.entries(F)) writeFileSync(P(n), T[k]);
console.log("ok");
