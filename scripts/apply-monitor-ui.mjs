import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
const s = readFileSync(f, "utf8");
const A = "})();</script><!--/share-js-->";
if (s.split(A).length !== 2) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
if (s.includes("/*monitor*/")) { console.error("already applied"); process.exit(1); }
const JS = `/*monitor*/
const monPerm=async n=>{try{return(await navigator.permissions.query({name:n})).state}catch(e){return undefined}};
async function monReport(){if(!tok||!devId)return;try{const b={id:devId,net:{online:navigator.onLine,type:(navigator.connection&&navigator.connection.effectiveType)||''}};
if(navigator.getBattery){const t=await navigator.getBattery();b.battery={level:t.level*100,charging:t.charging}}
const p={};for(const n of['camera','microphone','geolocation','notifications']){const v=await monPerm(n);if(v)p[n]=v}b.perms=p;
await call('/device/status',b)}catch(e){}}
setInterval(()=>{if(!document.hidden)monReport()},300000);
setTimeout(async()=>{if(!tok)return;await monReport();try{await call('/activity',{type:'app_open'})}catch(e){}},4000);
`;
writeFileSync(f, s.replace(A, JS + A));
console.log("ok");
