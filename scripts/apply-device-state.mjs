import { readFileSync, writeFileSync } from "node:fs";
const rd = (n) => readFileSync(new URL("../" + n, import.meta.url), "utf8");
const srv = rd("share-server.mjs"), html = rd("cai-scan.html"), mon = rd("monitor.html");
const A1 = 'if (route === "POST /activity") {', A2 = "})();</script><!--/share-js-->", A3 = "const ago=t=>", A4 = "r.append(el('m','ទីតាំង: '+ago(x.t)));D.append(r)}";
for (const [s, a, n] of [[srv, A1, "share-server.mjs"], [html, A2, "cai-scan.html"], [mon, A3, "monitor.html"], [mon, A4, "monitor.html"]])
  if (s.split(a).length !== 2) { console.error("anchor not found exactly once in " + n + "; nothing written"); process.exit(1); }
if (srv.includes("/device/state") || html.includes("/*state*/") || mon.includes("const hm=")) { console.error("already applied"); process.exit(1); }
const SRV = `if (route === "POST /device/state") {
      const b = await body(req), d = (db.devices[me.email] || {})[String(b.id)];
      if (!d) throw err(404, "not_found");
      if (!["open", "hidden", "closed"].includes(b.state)) throw err(400, "bad_body");
      d.state = b.state; d.stateT = Date.now();
      save();
      return send(res, 200, { ok: true });
    }
    `;
const JS = `/*state*/
const stSend=s=>{if(!tok||!devId)return;try{fetch(api()+'/device/state',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json',Authorization:'Bearer '+tok},body:JSON.stringify({id:devId,state:s})}).catch(()=>{})}catch(e){}};
addEventListener('pagehide',()=>stSend('closed'));
document.addEventListener('visibilitychange',()=>stSend(document.hidden?'hidden':'open'));
setTimeout(()=>stSend('open'),5000);
setTimeout(async()=>{try{if(!tok||!devId||!navigator.userAgentData)return;const l=(await call('/devices')).devices||[],d=l.find(x=>x.id===devId);if(!d||!/@/.test(d.name||''))return;const h=await navigator.userAgentData.getHighEntropyValues(['model','platform','platformVersion']);if(!h.model)return;await call('/device',{id:devId,name:(h.model+' · '+(h.platform||'')+' '+String(h.platformVersion||'').split('.')[0]).trim().slice(0,40),kind:navigator.userAgentData.mobile?'phone':'laptop'})}catch(e){}},6000);
`;
const M3 = "const hm=t=>t?new Date(t).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'—';\n";
const M4 = `{const stale=!st.t||Date.now()-st.t>600000,S={open:'● App បើក',hidden:'◐ App នៅផ្ទៃក្រោយ'};
   r.append(el('m '+(!stale&&x.state!=='closed'?'ok':''),x.state==='closed'?'○ App បានបិទ · '+hm(x.stateT):stale?'○ ទំនងបិទ · ឃើញចុងក្រោយ '+hm(st.t||x.t):(S[x.state]||'● App បើក')))}
   `;
writeFileSync(new URL("../share-server.mjs", import.meta.url), srv.replace(A1, () => SRV + A1));
writeFileSync(new URL("../cai-scan.html", import.meta.url), html.replace(A2, () => JS + A2));
writeFileSync(new URL("../monitor.html", import.meta.url), mon.replace(A3, () => M3 + A3).replace(A4, () => M4 + A4));
console.log("ok");
