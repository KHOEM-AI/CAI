import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
const P = (n) => new URL("../" + n, import.meta.url);
let html = readFileSync(P("cai-scan.html"), "utf8");
const A = "})();</script><!--/share-js-->";
if (html.split(A).length !== 2) { console.error("FAIL: anchor not found exactly once; nothing written"); process.exit(1); }
const MON = `/*monitor*/
const monPerm=async n=>{try{return(await navigator.permissions.query({name:n})).state}catch(e){return undefined}};
async function monReport(){if(!tok||!devId)return;try{const b={id:devId,net:{online:navigator.onLine,type:(navigator.connection&&navigator.connection.effectiveType)||''}};
if(navigator.getBattery){const t=await navigator.getBattery();b.battery={level:t.level*100,charging:t.charging}}
const p={};for(const n of['camera','microphone','geolocation','notifications']){const v=await monPerm(n);if(v)p[n]=v}b.perms=p;
await call('/device/status',b)}catch(e){console.warn('monitor',e)}}
setInterval(()=>{if(!document.hidden)monReport()},300000);
setTimeout(async()=>{if(!tok)return;await monReport();try{await call('/activity',{type:'app_open'})}catch(e){}},4000);
`;
const STATE = `/*state*/
const stSend=s=>{if(!tok||!devId)return;try{fetch(api()+'/device/state',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({id:devId,state:s})}).catch(()=>{})}catch(e){}};
addEventListener('pagehide',()=>stSend('closed'));
document.addEventListener('visibilitychange',()=>stSend(document.hidden?'hidden':'open'));
setTimeout(()=>stSend('open'),5000);
setTimeout(async()=>{try{if(!tok||!devId||!navigator.userAgentData)return;const l=(await call('/devices')).devices||[],d=l.find(x=>x.id===devId);if(!d||!/@/.test(d.name||''))return;const h=await navigator.userAgentData.getHighEntropyValues(['model','platform','platformVersion']);if(!h.model)return;await call('/device',{id:devId,name:(h.model+' · '+(h.platform||'')+' '+String(h.platformVersion||'').split('.')[0]).trim().slice(0,40),kind:navigator.userAgentData.mobile?'phone':'laptop'})}catch(e){}},6000);
`;
const REM = `/*remember*/
(()=>{const m=$('#sh-min'),u=$('#sh-mutual'),t=$('#sh-to');if(!m||!u)return;const K='cai:shareform';
const load=()=>{const f=ls.get(K,null);if(!f)return;if(f.min!==undefined&&[...m.options].some(o=>o.value===String(f.min)))m.value=String(f.min);if(typeof f.mutual==='boolean')u.checked=f.mutual;if(t&&f.to&&!t.value)t.value=f.to};
const save=()=>ls.set(K,{min:m.value,mutual:u.checked,to:t?t.value.trim().toLowerCase():''});
load();m.addEventListener('change',save);u.addEventListener('change',save);if(t)t.addEventListener('change',save);
const o=window.shareOpen;if(o)window.shareOpen=async(...a)=>{const r=await o(...a);load();return r};
})();
`;
const SEEN = "const seen=l=>hm(l.t)+' ('+(m=>m<1?'ឥឡូវ':m<60?m+' នាទីមុន':Math.round(m/60)+' ម៉ោងមុន')(Math.floor((Date.now()-l.t)/6e4))+')'+(l.acc?' ±'+l.acc+' ម៉ែត្រ':'')+(l.state==='open'&&l.openT&&l.status&&Date.now()-l.status.t<42e4?' · បើក '+Math.max(1,Math.round((Date.now()-l.openT)/6e4))+' នាទី':'')+(l.state==='closed'?' <span class=\"warn\">បិទ '+hm(l.stateT)+'</span>':Date.now()-l.t>3e5?' <span class=\"warn\">ចាស់ · ទំនងបិទ</span>':'')";
let add = "";
for (const [mark, js] of [["/*monitor*/", MON], ["/*state*/", STATE], ["/*remember*/", REM]]) if (!html.includes(mark)) add += js;
if (add) html = html.replace(A, () => add + A);
if (!html.includes("ទំនងបិទ")) {
  const m = html.match(/const seen=l=>[^;]*;/g) || [];
  if (m.length !== 1) { console.error("FAIL: seen() not found exactly once; nothing written"); process.exit(1); }
  html = html.replace(m[0], () => SEEN + ";");
}
const bad = (h) => [...h.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)].filter((x) => { try { new Function(x[1]); return false; } catch { return true; } }).length;
if (bad(html) > bad(readFileSync(P("cai-scan.html"), "utf8"))) { console.error("FAIL: page script would have a syntax error; nothing written"); process.exit(1); }
writeFileSync(P("cai-scan.html"), html);
const T = P("test/device-state.test.mjs");
if (!readFileSync(T, "utf8").includes("openT")) appendFileSync(T, `
test("open time starts when the app becomes visible and is not reset by repeats", async () => {
  const A = await login("nina");
  await call("/device", { id: "phone-09", name: "P", kind: "phone" }, A);
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  const t1 = (await call("/devices", undefined, A)).j.devices[0].openT;
  assert.ok(t1);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.equal((await call("/devices", undefined, A)).j.devices[0].openT, t1);
  await call("/device/state", { id: "phone-09", state: "hidden" }, A);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.ok((await call("/devices", undefined, A)).j.devices[0].openT > t1);
});
`);
const on = (w) => (html.includes(w) ? "✔" : "✘");
console.log("page: monitor " + on("/*monitor*/") + " | state " + on("/*state*/") + " | remember " + on("/*remember*/") + " | seen " + on("ទំនងបិទ"));
