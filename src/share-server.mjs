// CAI share server · Google sign-in (no passwords) · 2-person location sharing · own-device tracking
// run: node share-server.mjs [port]   (default 127.0.0.1:5181; CAI_SHARE_HOST=0.0.0.0 to open it up)
// it also serves cai-scan.html at "/" so one public (tunnel) address gives the page AND the API
import * as geo from "./geo.mjs";
import http from "node:http";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DAY = 864e5;
const HERE = import.meta.url ? path.dirname(fileURLToPath(import.meta.url)) : "/";
const sha = (s) => crypto.createHash("sha256").update(String(s)).digest("hex");
const b64 = (s) => Buffer.from(s, "base64url");
const num = (v, lo, hi) => (typeof v === "number" && Number.isFinite(v) && v >= lo && v <= hi ? v : null);
const EMAIL = /^[^@\s]{1,64}@[^@\s]{1,189}\.[^@\s]{2,}$/;
const err = (status, message) => Object.assign(new Error(message), { status });

let certs = { keys: [], at: 0 };
async function googleKeys() {
  if (certs.keys.length && Date.now() - certs.at < 3600e3) return certs.keys;
  const r = await fetch("https://www.googleapis.com/oauth2/v3/certs");
  if (!r.ok) throw new Error("certs " + r.status);
  certs = { keys: (await r.json()).keys || [], at: Date.now() };
  return certs.keys;
}

export async function verifyGoogle(idToken, clientId) {
  const [h, p, s] = String(idToken).split(".");
  if (!h || !p || !s) throw new Error("malformed");
  const head = JSON.parse(b64(h).toString());
  const pay = JSON.parse(b64(p).toString());
  if (head.alg !== "RS256") throw new Error("alg");
  const jwk = (await googleKeys()).find((k) => k.kid === head.kid);
  if (!jwk) throw new Error("unknown key");
  const key = crypto.createPublicKey({ key: jwk, format: "jwk" });
  if (!crypto.verify("RSA-SHA256", Buffer.from(h + "." + p), key, b64(s))) throw new Error("signature");
  if (!["accounts.google.com", "https://accounts.google.com"].includes(pay.iss)) throw new Error("iss");
  if (pay.aud !== clientId) throw new Error("aud");
  if (!(pay.exp * 1000 > Date.now())) throw new Error("expired");
  if (!pay.email || (pay.email_verified !== true && pay.email_verified !== "true")) throw new Error("email");
  return { email: String(pay.email).toLowerCase(), name: String(pay.name || pay.email).slice(0, 80) };
}

// page a share-link opens: EN / ខ្មែរ / 中文, no account, no third-party script. The viewer's own GPS stays on their device.
const LINK_PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<title>KHOEM-AI · Location</title><style>
:root{color-scheme:light dark;--bg:#e3f4ff;--tx:#0b2a44;--mu:#4a6f8c;--g:#0a84ff}@media(prefers-color-scheme:dark){:root{--bg:#06203a;--tx:#e6f3ff;--mu:#8fb6da}}
body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.5 system-ui,"Noto Sans Khmer","Noto Sans SC",sans-serif;padding:14px;max-width:520px;margin:auto}
b.l{font-size:22px}b.l i{color:var(--g);font-style:normal}.mu{color:var(--mu);font-size:13px}iframe{width:100%;height:300px;border:0;border-radius:12px;margin-top:10px}
button{font:inherit;padding:10px 14px;border-radius:12px;border:1px solid var(--g);background:none;color:var(--g);margin-top:10px}</style></head><body>
<b class="l">KHOEM<i>-AI</i></b><h3 id="t"></h3><div id="s" class="mu"></div><div id="m"></div><div id="me" class="mu"></div>
<button id="b"></button><div class="mu" id="n" style="margin-top:10px"></div><script>
var L=/^km/.test(navigator.language)?"km":/^zh/.test(navigator.language)?"zh":"en";
var T={en:{w:"Shared location",no:"The sender has not sent a location yet.",ago:"updated",s:"s ago",mn:" min ago",acc:"accuracy",my:"Show my location (stays on your device)",d:"Distance to sender",g:"This link has expired or was stopped.",deny:"Location permission was not given.",n:"Your location is never sent to anyone from this page.",open:"Open in OpenStreetMap",left:"Link ends"},
km:{w:"ទីតាំងដែលបានចែករំលែក",no:"អ្នកផ្ញើមិនទាន់ផ្ញើទីតាំងនៅឡើយ។",ago:"ធ្វើបច្ចុប្បន្នភាព",s:" វិនាទីមុន",mn:" នាទីមុន",acc:"ភាពជាក់លាក់",my:"បង្ហាញទីតាំងខ្ញុំ (នៅលើឧបករណ៍អ្នកតែប៉ុណ្ណោះ)",d:"ចម្ងាយទៅអ្នកផ្ញើ",g:"តំណនេះផុតកំណត់ ឬត្រូវបានបញ្ឈប់។",deny:"មិនបានអនុញ្ញាតទីតាំងទេ។",n:"ទីតាំងរបស់អ្នកមិនត្រូវបានផ្ញើទៅនរណាម្នាក់ពីទំព័រនេះទេ។",open:"បើកក្នុង OpenStreetMap",left:"តំណផុតនៅ"},
zh:{w:"共享的位置",no:"发送者尚未发送位置。",ago:"更新于",s:" 秒前",mn:" 分钟前",acc:"精度",my:"显示我的位置（仅保留在你的设备上）",d:"与发送者的距离",g:"此链接已过期或已停止。",deny:"未授予位置权限。",n:"此页面不会把你的位置发送给任何人。",open:"在 OpenStreetMap 打开",left:"链接结束于"}};
var $=function(i){return document.getElementById(i)},tok=location.pathname.split("/")[2],last=null;
$("t").textContent=T.w;$("b").textContent=T.my;$("n").textContent=T.n;
function km(a,b,c,d){var r=Math.PI/180,x=Math.sin((c-a)*r/2),y=Math.sin((d-b)*r/2),h=x*x+Math.cos(a*r)*Math.cos(c*r)*y*y;return 12742*Math.asin(Math.sqrt(h))}
function draw(j){last=j.loc;$("t").textContent=(j.label||T.w);var e=T.left+" "+new Date(j.until).toLocaleString();
 if(!j.loc){$("s").textContent=T.no+" · "+e;$("m").textContent="";return}
 var a=Math.round((Date.now()-j.loc.t)/1000),ag=a<90?a+T.s:Math.round(a/60)+T.mn;
 $("s").textContent=j.loc.lat.toFixed(5)+", "+j.loc.lon.toFixed(5)+" · "+T.acc+" "+Math.round(j.loc.acc)+" m · "+T.ago+" "+ag+" · "+e;
 var d=0.01,bb=[j.loc.lon-d,j.loc.lat-d,j.loc.lon+d,j.loc.lat+d].join(",");
 $("m").innerHTML="";var f=document.createElement("iframe");f.referrerPolicy="no-referrer";f.src="https://www.openstreetmap.org/export/embed.html?bbox="+bb+"&marker="+j.loc.lat+","+j.loc.lon;$("m").appendChild(f);
 var a2=document.createElement("a");a2.rel="noopener noreferrer";a2.target="_blank";a2.textContent=T.open;a2.href="https://www.openstreetmap.org/?mlat="+j.loc.lat+"&mlon="+j.loc.lon+"#map=16/"+j.loc.lat+"/"+j.loc.lon;$("m").appendChild(a2)}
function poll(){fetch("/s/"+tok+"/data",{cache:"no-store"}).then(function(r){if(!r.ok)throw 0;return r.json()}).then(draw).catch(function(){$("t").textContent=T.g;$("s").textContent="";$("m").textContent="";clearInterval(iv)})}
var iv=setInterval(poll,15000);poll();
$("b").onclick=function(){navigator.geolocation.getCurrentPosition(function(p){var t=p.coords.latitude.toFixed(5)+", "+p.coords.longitude.toFixed(5);
 if(last)t+=" · "+T.d+": "+km(p.coords.latitude,p.coords.longitude,last.lat,last.lon).toFixed(2)+" km";$("me").textContent=t},function(){$("me").textContent=T.deny},{enableHighAccuracy:true,timeout:15000})};
</script></body></html>`;

const escHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// consent page for a location request: no account, nothing is sent until the visitor presses a button.
const REQUEST_PAGE = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="referrer" content="no-referrer">
<title>KHOEM-AI · Location request</title><style>
:root{color-scheme:light dark;--bg:#e3f4ff;--tx:#0b2a44;--mu:#4a6f8c;--g:#0a84ff;--r:#d32f2f}@media(prefers-color-scheme:dark){:root{--bg:#06203a;--tx:#e6f3ff;--mu:#8fb6da}}
body{margin:0;background:var(--bg);color:var(--tx);font:15px/1.5 system-ui,"Noto Sans Khmer","Noto Sans SC",sans-serif;padding:14px;max-width:520px;margin:auto}
b.l{font-size:22px}b.l i{color:var(--g);font-style:normal}.mu{color:var(--mu);font-size:13px}
button{font:inherit;padding:10px 14px;border-radius:12px;border:1px solid var(--g);background:none;color:var(--g);margin-top:10px;margin-right:8px}
button.danger{border-color:var(--r);color:var(--r)}button[disabled]{opacity:.5}</style></head><body>
<b class="l">KHOEM<i>-AI</i></b><h3 id="t"></h3><div id="w" class="mu"></div><span id="who" hidden>__NAME__</span><span id="min" hidden>__MIN__</span><span id="gr" hidden>__GR__</span><span id="kb" hidden>__KB__</span>
<div><button id="b2"></button><button class="danger" id="b3"></button></div>
<div id="w2" class="mu" style="margin-top:10px;color:var(--r)"></div><div id="s" class="mu" style="margin-top:10px"></div><div class="mu" id="n" style="margin-top:14px"></div><script>
var L=/^km/.test(navigator.language)?"km":/^zh/.test(navigator.language)?"zh":"en";
var T={en:{t:"Location request",who:"Do you allow {n} to know your location?",live:"Yes, allow",no:"No",live_on:"Sharing is on. Keep this page open.",declined:"You said no. Nothing was sent.",deny:"Location permission was not given.",n:"Nothing is sent unless you press Yes.",end:"Sharing has ended.",stop:"Stop sharing",dur0:"(until you stop it, 24/7)",dur30:"(for 30 minutes)",dur60:"(for 1 hour)",next:"After you tap Yes, your phone shows its own location question once. Choose Allow / While Using.",wait:"Waiting for your GPS… keep this page open and the screen on.",d1:"Location is blocked for this page. ",d2:"Your phone cannot find its location (Location Services off or no signal). ",d3:"GPS is taking too long. Go outdoors or check that Location is on. ",ios:"iPhone: Settings > Privacy & Security > Location Services > On, then Safari Websites > While Using. Android: turn on Location, then tap the lock icon in the address bar > Permissions > Location > Allow.",inapp:"This browser (in-app or phone-brand browser) may block location. For best results open this link in Safari or Chrome.",nogeo:"This browser cannot share location here. Open the link in Safari or Chrome."},
km:{t:"សំណើសុំទីតាំង",who:"តើអ្នកយល់ព្រមឲ្យ {n} ដឹងទីតាំងរបស់អ្នកដែរឬទេ?",live:"យល់ព្រម",no:"មិនយល់ព្រម",live_on:"កំពុងចែករំលែកទីតាំង។ សូមទុកទំព័រនេះបើក។",declined:"អ្នកបានបដិសេធ។ គ្មានអ្វីត្រូវបានផ្ញើទេ។",deny:"មិនបានអនុញ្ញាតទីតាំងទេ។",n:"គ្មានអ្វីត្រូវបានផ្ញើទេ លុះត្រាតែអ្នកចុចយល់ព្រម។",end:"ការចែករំលែកបានបញ្ចប់។",stop:"ឈប់ចែករំលែក",dur0:"(រហូតដល់អ្នកបញ្ឈប់ 24/7)",dur30:"(រយៈពេល ៣០ នាទី)",dur60:"(រយៈពេល ១ ម៉ោង)",next:"បន្ទាប់ពីចុចយល់ព្រម ទូរសព្ទនឹងបង្ហាញសំណួរទីតាំងរបស់វាម្តង។ សូមជ្រើស Allow / While Using។",wait:"កំពុងរង់ចាំ GPS… សូមទុកទំព័រនេះបើក និងបើកអេក្រង់។",d1:"ទីតាំងត្រូវបានទប់ស្កាត់សម្រាប់ទំព័រនេះ។ ",d2:"ទូរសព្ទរកទីតាំងមិនឃើញ (Location Services បិទ ឬគ្មានសញ្ញា)។ ",d3:"GPS យឺតពេក។ សូមចេញទៅខាងក្រៅ ឬពិនិត្យថា Location បើក។ ",ios:"iPhone៖ Settings > Privacy & Security > Location Services > បើក រួច Safari Websites > While Using។ Android៖ បើក Location រួចចុចរូបសោក្នុងរបារអាសយដ្ឋាន > Permissions > Location > Allow។",inapp:"browser នេះ (ក្នុងកម្មវិធី ឬ browser ម៉ាកទូរសព្ទ) អាចទប់ស្កាត់ទីតាំង។ ដើម្បីឲ្យប្រាកដ សូមបើកតំណនេះក្នុង Safari ឬ Chrome។",nogeo:"browser នេះមិនអាចចែករំលែកទីតាំងបានទេ។ សូមបើកតំណក្នុង Safari ឬ Chrome។"},
zh:{t:"位置请求",who:"你是否允许 {n} 知道你的位置？",live:"同意",no:"不同意",live_on:"正在分享位置，请保持此页面打开。",declined:"你已拒绝，未发送任何内容。",deny:"未授予位置权限。",n:"除非你点击“同意”，否则不会发送任何内容。",end:"分享已结束。",stop:"停止分享",dur0:"（直到你停止，24/7）",dur30:"（30 分钟）",dur60:"（1 小时）",next:"点击同意后，手机会弹出一次系统定位提示，请选择“允许 / 使用期间”。",wait:"正在等待 GPS… 请保持此页面打开并亮屏。",d1:"此页面的定位被阻止。",d2:"手机无法获取位置（定位服务关闭或无信号）。",d3:"GPS 耗时过长。请到室外或检查定位是否开启。",ios:"iPhone：设置 > 隐私与安全性 > 定位服务 > 开启，然后 Safari 网站 > 使用期间。Android：开启定位，再点地址栏的锁图标 > 权限 > 位置 > 允许。",inapp:"此浏览器（应用内或手机品牌自带）可能阻止定位。建议在 Safari 或 Chrome 中打开此链接。",nogeo:"此浏览器无法在这里共享位置。请用 Safari 或 Chrome 打开链接。"}};
var A=T,NL=String.fromCharCode(10);
T={};Object.keys(A.en).forEach(function(k){T[k]=[A.en[k],A.zh[k]].join(NL+NL)});
T.t=[A.en.t,A.zh.t].join(" · ");
var $=function(i){return document.getElementById(i)},tok=location.pathname.split("/")[2],watch=null,lastT=0;
document.title="KHOEM-AI · "+T.t;$("t").textContent=T.t;$("w").textContent=["en","zh"].map(function(l){var m=$("min").textContent;return A[l].who.split("{n}").join($("who").textContent)+" "+(m==="30"?A[l].dur30:m==="60"?A[l].dur60:A[l].dur0)}).join(NL+NL);$("n").textContent=T.n+" "+T.next;
$("b2").textContent=T.live;$("b3").textContent=T.no;
var SK="rqk:"+tok,isB=0,AGM={en:"This link was already used on another device. Ask the sender for a new link.",km:"តំណនេះត្រូវបានប្រើលើឧបករណ៍មួយទៀតរួចហើយ។ សូមសុំតំណថ្មីពីអ្នកផ្ញើ។",zh:"此链接已在另一台设备上使用。请向发送者索取新链接。"};
function sec(){try{var s=localStorage.getItem(SK);if(!s){var a=new Uint8Array(16);crypto.getRandomValues(a);s="";for(var i=0;i<a.length;i++)s+=("0"+a[i].toString(16)).slice(-2);localStorage.setItem(SK,s)}return s}catch(e){return ""}}
function bound(){isB=1;try{stopW()}catch(e){}clearTimeout(wt);$("w").textContent=AGM[L];$("b2").style.display="none";$("b3").style.display="none";$("s").textContent=""}
function post(b){b.sec=sec();return fetch("/rq/"+tok+"/consent",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(b)}).then(function(r){if(!r.ok){if(r.status===403)bound();throw 0}return r.json()})}
var rqUA=navigator.userAgent,rqDV=/iPhone|iPad|iPod/.test(rqUA)||(/Macintosh/.test(rqUA)&&navigator.maxTouchPoints>1)?"iOS":/Android/.test(rqUA)?"Android":"Other";function pt(p){return {lat:p.coords.latitude,lon:p.coords.longitude,acc:p.coords.accuracy,dev:rqDV}}
var wl=null;function wake(){try{if(navigator.wakeLock)navigator.wakeLock.request("screen").then(function(l){wl=l}).catch(function(){})}catch(e){}}
function beat(){if(watch==null||!navigator.geolocation)return;navigator.geolocation.getCurrentPosition(function(p){lastT=Date.now();post(pt(p)).then(function(){got=true;lastFault=0;$("s").textContent=T.live_on+" · "+new Date().toLocaleTimeString()}).catch(function(){})},function(){},{enableHighAccuracy:true,maximumAge:15000,timeout:20000})}
document.addEventListener("visibilitychange",function(){if(document.visibilityState!=="visible")return;if(watch!=null){wake();beat()}else{var ag=false,st=false;try{ag=!!localStorage.getItem("rq:"+tok);st=!!localStorage.getItem("rqs:"+tok)}catch(e){}if((ag||$("gr").textContent==="1")&&!st)startW()}});
var inapp=/FBAN|FBAV|FB_IAB|Messenger|Instagram|Line\\/|MicroMessenger|Snapchat|TikTok|KAKAOTALK|UCBrowser|QQBrowser|Quark|VivoBrowser|MiuiBrowser|HeyTapBrowser|HuaweiBrowser/i.test(navigator.userAgent),lastFault=0,got=false,tm=null;
if(inapp)$("w2").textContent=T.inapp;
function fault(c){if(lastFault===c)return;lastFault=c;post({fault:c}).catch(function(){})}
addEventListener("pagehide",function(){if(watch!=null){try{fetch("/rq/"+tok+"/consent",{method:"POST",keepalive:true,headers:{"Content-Type":"application/json"},body:JSON.stringify({fault:5})})}catch(e){}}});
function hint(c){$("s").textContent=(c===1?T.d1:c===2?T.d2:T.d3)+NL+NL+T.ios}
var key="rq:"+tok;function mem(on){try{if(on)localStorage.setItem(key,"1");else localStorage.removeItem(key)}catch(e){}}
var wt=null;function chk(){clearTimeout(wt);if(isB)return;fetch("/rq/"+tok,{cache:"no-store"}).then(function(r){if(r.status===410||r.status===404){stopW();$("s").textContent=T.end}else{$("s").textContent=T.wait;wt=setTimeout(beat,10000)}}).catch(function(){$("s").textContent=T.wait;wt=setTimeout(chk,10000)})}
addEventListener("online",function(){if(watch!=null)beat()});
function stopW(){if(watch!=null)navigator.geolocation.clearWatch(watch);watch=null;clearTimeout(tm);try{wl&&wl.release()}catch(e){}$("b2").textContent=T.live;$("b3").disabled=false}
function startW(){if(isB)return;
 if(!navigator.geolocation||!window.isSecureContext){$("s").textContent=T.nogeo;fault(4);return}
 mem(1);$("b3").disabled=true;wake();got=false;$("s").textContent=T.wait;$("b2").textContent=T.stop;
 tm=setTimeout(function(){if(!got){hint(3);fault(3)}},25000);
 watch=navigator.geolocation.watchPosition(function(p){if(Date.now()-lastT<10000)return;lastT=Date.now();post(pt(p)).then(function(){got=true;lastFault=0;clearTimeout(tm);$("s").textContent=T.live_on+" · "+new Date().toLocaleTimeString()}).catch(function(){chk()})},function(e){var c=e&&e.code||2;hint(c);fault(c);if(c===1){mem(0);stopW()}},{enableHighAccuracy:true,maximumAge:10000,timeout:20000})}
$("b2").onclick=function(){if(watch!=null){mem(0);try{localStorage.setItem("rqs:"+tok,"1")}catch(e){}stopW();post({fault:6}).catch(function(){});$("s").textContent=""}else{try{localStorage.removeItem("rqs:"+tok)}catch(e){}startW()}};
var AG={en:"Already allowed. Sharing resumes by itself while this page is open.",zh:"你已同意。此页面打开时将自动继续分享。"},stp=false;try{stp=!!localStorage.getItem("rqs:"+tok)}catch(e){}
var own=false;try{own=!!localStorage.getItem(key)}catch(e){}
if($("gr").textContent==="1"&&own){$("b3").style.display="none";$("w").textContent=[AG.en,AG.zh].join(NL)+NL+NL+$("w").textContent;if(!stp)startW()}else if($("kb").textContent==="1"){bound()}
try{if(localStorage.getItem(key)&&navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:"geolocation"}).then(function(q){if(q.state==="granted"&&watch==null)startW()}).catch(function(){})}catch(e){}
$("b3").onclick=function(){post({decline:true}).then(function(){$("s").textContent=T.declined;$("b2").disabled=true;$("b3").disabled=true}).catch(function(){})};
</script></body></html>`;

// Only the exact inline script and style of this page may run (hash allow-list): injected code cannot execute, even if a name or number were ever mis-escaped.
const cspHash = (t) => "'sha256-" + crypto.createHash("sha256").update(t).digest("base64") + "'";
const RQ_CSP = `default-src 'none'; script-src ${cspHash(/<script>([\s\S]*?)<\/script>/.exec(REQUEST_PAGE)[1])}; style-src ${cspHash(/<style>([\s\S]*?)<\/style>/.exec(REQUEST_PAGE)[1])}; style-src-attr 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
const LINK_CSP = `default-src 'none'; script-src ${cspHash(/<script>([\s\S]*?)<\/script>/.exec(LINK_PAGE)[1])}; style-src ${cspHash(/<style>([\s\S]*?)<\/style>/.exec(LINK_PAGE)[1])}; style-src-attr 'unsafe-inline'; connect-src 'self'; frame-src https://www.openstreetmap.org; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`;
const LINK_HDR = { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Content-Security-Policy": LINK_CSP, "Permissions-Policy": "geolocation=(self), camera=(), microphone=(), payment=(), usb=()", "Cross-Origin-Opener-Policy": "same-origin" };

const IPLIKE = /^[0-9a-fA-F:.]{3,45}$/;
const isLoop = (a) => a === "127.0.0.1" || a === "::1" || a === "::ffff:127.0.0.1";
// The tunnel (cloudflared) connects from this phone, so only then do its headers say who the visitor is.
// From any other connection the headers are ignored: a faked address cannot dodge the rate limit.
export function clientIp(headers, remote) {
  const r = String(remote || "");
  if (isLoop(r)) {
    const cf = String((headers && headers["cf-connecting-ip"]) || "").trim();
    if (IPLIKE.test(cf)) return cf;
    const xs = String((headers && headers["x-forwarded-for"]) || "").split(",").map((x) => x.trim()).filter(Boolean);
    const last = xs[xs.length - 1];
    if (last && IPLIKE.test(last)) return last;
  }
  return r || "unknown";
}
export function makeServer({ dbFile, clientId, verify, pageFile, tunnelFile, store } = {}) {
  const home = os.homedir();
  dbFile ||= path.join(home, ".cai-share.json");
  pageFile ||= path.join(HERE, "cai-scan.html");
  tunnelFile ||= path.join(os.homedir(), ".cai-tunnel-url");
  const cidFile = path.join(home, ".cai-google-client-id");
  clientId ??= (process.env.GOOGLE_CLIENT_ID || (fs.existsSync(cidFile) ? fs.readFileSync(cidFile, "utf8") : "")).trim();
  verify ||= (tok) => verifyGoogle(tok, clientId);
  // origins allowed to call the API from a browser: this phone's own app + anything listed in CAI_CORS_ORIGINS / ~/.cai-cors-origins
  const corsFile = path.join(home, ".cai-cors-origins");
  const corsList = new Set(["http://localhost:5180", "http://127.0.0.1:5180", "http://localhost:5181", "http://127.0.0.1:5181",
    ...String(process.env.CAI_CORS_ORIGINS || (fs.existsSync(corsFile) ? fs.readFileSync(corsFile, "utf8") : "")).split(/[\s,]+/).filter(Boolean).map((x) => x.replace(/\/+$/, ""))]);

  let db = { sessions: {}, shares: {}, devices: {}, loc: {}, blocks: {}, devkeys: {}, links: {}, scans: {}, hist: {}, hset: {}, requests: {} };
  let restored = false;
  if (store) { // Cloudflare Workers
    const t = store.load();
    if (t) Object.assign(db, JSON.parse(t));
  } else {
    const readJson = (f) => { const j = JSON.parse(fs.readFileSync(f, "utf8")); if (!j || typeof j !== "object" || Array.isArray(j)) throw new Error("wrong shape"); return j; };
    let loaded = null;
    try { loaded = readJson(dbFile); } catch (e) {
      if (!(e && e.code === "ENOENT")) {
        // damaged: keep a copy of the bad file, try the newest good backup, never carry on with an empty database
        let kept = "";
        try { kept = dbFile + ".corrupt-" + new Date().toISOString().replace(/[:.]/g, "-"); fs.copyFileSync(dbFile, kept); fs.chmodSync(kept, 0o600); } catch { kept = ""; }
        const dirB = dbFile + ".bak.d";
        let names = [];
        try { names = fs.readdirSync(dirB).filter((x) => x.endsWith(".json")).sort().reverse(); } catch {}
        for (const c of [dbFile + ".prev", ...names.map((x) => path.join(dirB, x))]) {
          try { loaded = readJson(c); restored = true; console.error("[CAI] DB was damaged; restored from " + c + (kept ? " (bad file kept as " + kept + ")" : "")); break; } catch {}
        }
        if (!loaded) throw new Error("[CAI] DB file is damaged and no valid backup was found: " + dbFile + (kept ? " (copy kept as " + kept + ")" : "") + ". The server did not start, so nothing was overwritten.");
      }
    }
    if (loaded) Object.assign(db, loaded);
  }
  let diskOk = !restored, lastPrev = 0;
  let dirty = restored;
  const save = () => { dirty = true; };
  let lastBak = 0, dbBytes = 0;
  const MAX_DB = (Number(process.env.CAI_MAX_DB_MB) || 25) * 1048576;
  const backup = () => {
    if (Date.now() - lastBak < 6 * 3600e3) return true;
    try {
      const dir = dbFile + ".bak.d";
      fs.mkdirSync(dir, { recursive: true, mode: 0o700 });
      const stamp = new Date().toISOString().replace(/[:.]/g, "-");
      const f = path.join(dir, stamp + ".json");
      fs.copyFileSync(dbFile, f);
      try { JSON.parse(fs.readFileSync(f, "utf8")); } catch (e2) { fs.rmSync(f, { force: true }); throw e2; }
      fs.chmodSync(f, 0o600);
      lastBak = Date.now();
      const all = fs.readdirSync(dir).filter(x => x.endsWith(".json")).sort();
      while (all.length > 20) fs.rmSync(path.join(dir, all.shift()));
      return true;
    } catch (e) {
      lastBak = Date.now() - 6 * 3600e3 + 60000;
      console.error("[CAI] DB backup failed:", e?.message || e);
      return false;
    }
  };
  const flush = () => {
    if (!dirty) return true;
    if (store) { const t = JSON.stringify(db); store.save(t); dbBytes = t.length; dirty = false; return true; }
    const tmp = dbFile + ".tmp";
    try {
      const txt = JSON.stringify(db);
      dbBytes = txt.length;
      fs.writeFileSync(tmp, txt, { mode: 0o600 });
      fs.chmodSync(tmp, 0o600);
      if (diskOk && Date.now() - lastPrev > 600000) { try { fs.copyFileSync(dbFile, dbFile + ".prev"); fs.chmodSync(dbFile + ".prev", 0o600); lastPrev = Date.now(); } catch {} }
      fs.renameSync(tmp, dbFile);
      diskOk = true;
      dirty = false;
    } catch (e) {
      dirty = true;
      try { fs.rmSync(tmp, { force: true }); } catch {}
      console.error("[CAI] DB flush failed:", e?.message || e);
      return false;
    }
    backup();
    return true;
  };

  const live = (s) => s.state === "active" && (s.until === null || s.until > Date.now());
  const open = (s) => live(s) || (s.state === "pending" && Date.now() - s.created < DAY);
  const end = (s) => { s.state = "ended"; s.ended = Date.now(); };
  const liveLink = (l) => l.state === "active" && l.until > Date.now();
  // A timed request counts its minutes from the moment the visitor says yes, not from when the owner
  // made the link (r.minutes is set on new requests; older ones keep the end time they were made with).
  const liveReq = (r) => {
    if (r.state === "pending") return r.minutes === undefined ? (r.until === null || r.until > Date.now()) : Date.now() - r.created < DAY;
    return r.state === "granted" && (r.until === null || r.until > Date.now());
  };
  const hasActive = (email) =>
    Object.values(db.shares).some((s) => s.from === email && live(s)) ||
    Object.values(db.links).some((l) => l.from === email && liveLink(l));
  const histOn = (email) => !!(db.hset[email] && db.hset[email].enabled);
  const pushHist = (email, p) => {
    const L = (db.hist[email] ||= []), last = L[L.length - 1];
    if (last && p.t - last.t < 15000 && p.t >= last.t) return; // at most 1 point / 15 s
    L.push(p);
    L.sort((a, b) => a.t - b.t);
    if (L.length > 2000) L.splice(0, L.length - 2000);
  };
  const dropLoc = (email) => { if (!hasActive(email)) delete db.loc[email]; };

  const hits = new Map();
  const limited = (key, max) => {
    if (hits.size > 5000) {
      const t0 = Date.now();
      for (const [k, v] of hits) if (t0 - v.t > 60000) hits.delete(k);
      while (hits.size > 5000) hits.delete(hits.keys().next().value);
    }
    const n = Date.now(), h = hits.get(key);
    if (!h || n - h.t > 60000) { hits.set(key, { t: n, c: 1 }); return false; }
    return ++h.c > max;
  };

  function sweep() {
    const n = Date.now();
    for (const [k, s] of Object.entries(db.sessions)) if (s.exp < n) delete db.sessions[k];
    for (const [k, v] of hits) if (n - v.t > 60000) hits.delete(k);
    for (const [k, s] of Object.entries(db.shares)) {
      if (s.state !== "ended" && !open(s)) end(s);
      if (s.state === "ended" && n - (s.ended || s.created) > 7 * DAY) delete db.shares[k];
    }
    for (const [k, l] of Object.entries(db.links)) {
      if (l.state === "active" && l.until <= n) { l.state = "ended"; l.ended = l.until; }
      if (l.state === "ended" && n - (l.ended || l.created) > 7 * DAY) delete db.links[k];
    }
    for (const [k, r] of Object.entries(db.requests)) {
      if ((r.state === "pending" || r.state === "granted") && r.until !== null && r.until <= n) { r.state = "ended"; r.ended = r.until; delete r.loc; }
      if (r.state === "pending" && r.minutes !== undefined && n - r.created >= DAY) { r.state = "ended"; r.ended = r.created + DAY; }
      if (r.state !== "pending" && r.state !== "granted" && n - (r.ended || r.created) > 7 * DAY) delete db.requests[k];
    }
    for (const [e, L] of Object.entries(db.hist)) {
      const keep = n - ((db.hset[e] && db.hset[e].days) || 7) * DAY;
      db.hist[e] = L.filter((p) => p.t >= keep);
      if (!db.hist[e].length) delete db.hist[e];
    }
    for (const e of Object.keys(db.loc)) dropLoc(e);
    for (const [k, L] of Object.entries(db.activity || {})) {
      if (!Array.isArray(L)) continue;
      while (L.length && L[0].t < n - 30 * DAY) L.shift();
      if (!L.length) delete db.activity[k];
    }
    hits.clear();
    save();
  }

  function newSession(u) {
    const mine = Object.entries(db.sessions).filter(([, v]) => v.email === u.email).sort((a, b) => a[1].exp - b[1].exp);
    while (mine.length >= 10) delete db.sessions[mine.shift()[0]];
    const all = Object.entries(db.sessions);
    if (all.length >= 5000) { all.sort((a, b) => a[1].exp - b[1].exp); for (const [k] of all.slice(0, all.length - 4999)) delete db.sessions[k]; }
    const tok = crypto.randomBytes(32).toString("base64url");
    db.sessions[sha(tok)] = { email: u.email, name: u.name, exp: Date.now() + 30 * DAY };
    save();
    return tok;
  }
  function authed(req) {
    const m = /^Bearer (\S+)$/.exec(req.headers.authorization || "");
    if (!m) return null;
    const key = sha(m[1]), dk = db.devkeys[key];
    if (dk) return { email: dk.email, name: dk.email, deviceId: dk.id, key };
    const s = db.sessions[key];
    return s && s.exp > Date.now() ? { ...s, key } : null;
  }

  const send = (res, code, obj) => {
    res.writeHead(code, { "Content-Type": "application/json", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'" });
    res.end(JSON.stringify(obj));
  };
  async function body(req) {
    let n = 0;
    const parts = [];
    for await (const c of req) {
      n += c.length;
      if (n > 20000) throw err(413, "too_big");
      parts.push(c);
    }
    if (!n) return {};
    try {
      const j = JSON.parse(Buffer.concat(parts).toString());
      return j && typeof j === "object" ? j : {};
    } catch { throw err(400, "bad_body"); }
  }

  const AUDIT = { "POST /auth/logout": "logout", "POST /device/remove": "device_remove", "POST /device/key": "device_key", "POST /share": "share_create", "POST /share/respond": "share_respond", "POST /share/stop": "share_stop", "POST /share/stop-all": "share_stop_all", "POST /link": "link_create", "POST /link/stop": "link_stop", "POST /request": "request_create", "POST /request/stop": "request_stop", "POST /request/remove": "request_remove", "POST /history/settings": "history_setting", "POST /history/clear": "history_clear", "POST /scan/clear": "scan_clear" };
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
  async function handle(req, res) {
    const o = req.headers.origin;
    if (o) {
      let same = false; try { same = new URL(o).host === req.headers.host; } catch {}
      if (same || corsList.has(o)) {
        res.setHeader("Access-Control-Allow-Origin", o);
        res.setHeader("Vary", "Origin");
        res.setHeader("Access-Control-Allow-Headers", "Authorization, Content-Type");
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        if (req.headers["access-control-request-private-network"] === "true") res.setHeader("Access-Control-Allow-Private-Network", "true");
      } else if (req.method !== "GET" && req.method !== "HEAD") {
        res.writeHead(403, { "Content-Type": "application/json", "Cache-Control": "no-store" });
        return res.end('{"error":"origin"}');
      }
    }
    if (req.method === "OPTIONS") { res.writeHead(204); return res.end(); }
    const route = req.method + " " + new URL(req.url, "http://x").pathname;
    const ip = clientIp(req.headers, req.socket.remoteAddress);

    if (route === "GET /health") return send(res, 200, { ok: true });
    if (route === "GET /config") return send(res, 200, { clientId: clientId || null });
    if (route === "GET /" || route === "GET /cai-scan.html") {
      let h;
      try { h = fs.readFileSync(pageFile, "utf8"); } catch { throw err(404, "not_found"); }
      const tag = "<script>window.CAI_SHARE_API=location.origin</script>";
      h = h.includes("<head>") ? h.replace("<head>", () => "<head>" + tag) : tag + h;
      res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Content-Security-Policy": "base-uri 'none'; object-src 'none'" });
      return res.end(h);
    }
    const lm = /^\/s\/([\w-]{32})(\/data)?$/.exec(new URL(req.url, "http://x").pathname);
    if (lm && req.method === "GET") {
      if (limited("l" + ip, 90)) throw err(429, "rate");
      const th = sha(lm[1]), l = Object.values(db.links).find((x) => x.th === th);
      if (!lm[2]) {
        res.writeHead(l && liveLink(l) ? 200 : 404, LINK_HDR);
        return res.end(l && liveLink(l) ? LINK_PAGE : "<!doctype html><meta charset=utf-8><title>KHOEM-AI</title><p>Link expired · តំណផុតកំណត់ · 链接已失效");
      }
      if (!l) throw err(404, "not_found");
      if (!liveLink(l)) throw err(410, "gone");
      const p = db.loc[l.from];
      return send(res, 200, { label: l.label, until: l.until, loc: p ? { lat: p.lat, lon: p.lon, acc: p.acc, t: p.t } : null });
    }
    const rqm = /^\/rq\/([\w-]{32})(\/consent)?$/.exec(new URL(req.url, "http://x").pathname);
    if (rqm && ((!rqm[2] && req.method === "GET") || (rqm[2] && req.method === "POST"))) {
      if (limited("q" + ip, 90)) throw err(429, "rate");
      const th = sha(rqm[1]), r = Object.values(db.requests).find((x) => x.th === th);
      const alive = !!r && liveReq(r);
      if (!rqm[2]) {
        res.writeHead(alive ? 200 : r ? 410 : 404, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY", "Content-Security-Policy": RQ_CSP, "Permissions-Policy": "geolocation=(self), camera=(), microphone=(), payment=(), usb=()", "Cross-Origin-Opener-Policy": "same-origin" });
        return res.end(alive ? REQUEST_PAGE.replace(/__KB__/g, () => (r.kh ? "1" : "0")).replace(/__GR__/g, () => (r.state === "granted" ? "1" : "0")).replace(/__NAME__/g, () => escHtml(r.fromName || "KHOEM-AI")).replace(/__MIN__/g, () => (r.minutes !== undefined ? (r.minutes >= 45 ? "60" : r.minutes > 0 ? "30" : "0") : r.until ? (Math.round((r.until - r.created) / 60000) >= 45 ? "60" : "30") : "0")) : "<!doctype html><meta charset=utf-8><title>KHOEM-AI</title><p>Request expired · សំណើផុតកំណត់ · 请求已失效");
      }
      if (!r) throw err(404, "not_found");
      if (!alive) throw err(410, "gone");
      const b = await body(req);
      const sec = typeof b.sec === "string" && /^[\w-]{22,64}$/.test(b.sec) ? sha(b.sec) : "";
      if (r.kh && r.kh !== sec) throw err(403, "bound");
      if (b.decline === true) {
        if (r.state !== "pending") throw err(409, "answered");
        r.state = "declined"; r.ended = Date.now(); save();
        return send(res, 200, { ok: true });
      }
      if (b.fault !== undefined) {
        if (![1, 2, 3, 4, 5, 6].includes(b.fault)) throw err(400, "bad_body");
        r.fault = { code: b.fault, t: Date.now() }; save();
        return send(res, 200, { ok: true });
      }
      const la = num(b.lat, -90, 90), lo = num(b.lon, -180, 180);
      if (la === null || lo === null) throw err(400, "bad_body");
      delete r.fault;
      r.loc = { lat: la, lon: lo, acc: num(b.acc, 0, 1e6) ?? 0, t: Date.now() };
      if (["iOS", "Android", "Other"].includes(b.dev)) r.dev = b.dev;
      if (!r.granted && r.minutes) r.until = Date.now() + r.minutes * 60000;
      r.state = "granted"; r.granted ||= Date.now(); if (sec && !r.kh) r.kh = sec;
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /auth/google") {
      if (limited("a" + ip, 30)) throw err(429, "rate");
      if (!clientId) throw err(503, "no_client_id");
      const b = await body(req);
      let u;
      try { u = await verify(String(b.credential || "")); audit(u.email, "login"); } catch (e) { console.error("auth failed:", e.message); audit(null, "login_failed"); throw err(401, "bad_token"); }
      return send(res, 200, { token: newSession(u), email: u.email, name: u.name });
    }

    const me = authed(req);
    if (!me) throw err(401, "unauthorized");
    if (limited("u" + me.key, 240)) throw err(429, "rate");
    if (dbBytes > MAX_DB && /^POST \/(share|link|request|device|scan|activity)$/.test(route)) throw err(507, "db_full");
    if (me.deviceId && route !== "POST /device/report") throw err(403, "forbidden");
    if (AUDIT[route]) { const e0 = me.email; res.on("finish", () => { if (res.statusCode === 200) audit(e0, AUDIT[route]); }); }

    if (route === "GET /me") return send(res, 200, { email: me.email, name: me.name });
    if (route === "GET /tunnel") {
      let u = null;
      try { const t = fs.readFileSync(tunnelFile, "utf8").trim(); if (/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(t)) u = t; } catch {}
      return send(res, 200, { url: u });
    }
    if (route === "GET /geocode" || route === "GET /resolve" || route === "GET /myip") {
      const q = new URL(req.url, "http://x").searchParams;
      try {
        if (!geo.allow(me.email || "anon")) return send(res, 429, { error: "too many requests" });
        if (route === "GET /geocode") { const k = String(q.get("q") || "").trim().toLowerCase(); return send(res, 200, await geo.cached("g:" + k, () => geo.forward(q.get("q")))); }
        if (route === "GET /resolve") { const k = String(q.get("u") || ""); return send(res, 200, await geo.cached("r:" + k, () => geo.resolveShort(k))); }
        const own = ip;
        return send(res, 200, await geo.ipCity(own));
      } catch (e) {
        return send(res, 502, { error: "lookup failed" });
      }
    }
    if (route === "POST /auth/logout") { delete db.sessions[me.key]; save(); return send(res, 200, { ok: true }); }

    // ---- own devices (one account) ----
    if (route === "GET /devices") return send(res, 200, { devices: Object.values(db.devices[me.email] || {}) });
    if (route === "POST /device") {
      const b = await body(req), id = String(b.id);
      if (!/^[\w-]{4,64}$/.test(id)) throw err(400, "bad_body");
      const list = (db.devices[me.email] ||= {});
      if (!list[id] && Object.keys(list).length >= 20) throw err(400, "too_many");
      const d = (list[id] ||= { id });
      d.name = String(b.name || d.name || "Device").slice(0, 40);
      d.kind = ["phone", "laptop", "tablet", "camera", "other"].includes(b.kind) ? b.kind : d.kind || "other";
      const la = num(b.lat, -90, 90), lo = num(b.lon, -180, 180);
      if (la !== null && lo !== null) { d.lat = la; d.lon = lo; d.acc = num(b.acc, 0, 1e6) ?? 0; d.t = Date.now(); }
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /device/remove") {
      const b = await body(req), id = String(b.id);
      if (db.devices[me.email]) delete db.devices[me.email][id];
      for (const [k, v] of Object.entries(db.devkeys)) if (v.email === me.email && v.id === id) delete db.devkeys[k];
      save();
      return send(res, 200, { ok: true });
    }
    // a gadget that can only send HTTP (camera, board, other phone) gets a key that can ONLY report its own location
    if (route === "POST /device/key") {
      const b = await body(req), id = String(b.id), d = (db.devices[me.email] || {})[id];
      if (!d) throw err(404, "not_found");
      for (const [k, v] of Object.entries(db.devkeys)) if (v.email === me.email && v.id === id) delete db.devkeys[k];
      const key = "ck_" + crypto.randomBytes(24).toString("base64url");
      db.devkeys[sha(key)] = { email: me.email, id };
      d.keyed = true;
      save();
      return send(res, 200, { key });
    }
    if (route === "POST /device/report") {
      if (!me.deviceId) throw err(403, "forbidden");
      const b = await body(req), d = (db.devices[me.email] || {})[me.deviceId];
      const la = num(b.lat, -90, 90), lo = num(b.lon, -180, 180);
      if (!d) throw err(404, "not_found");
      if (la === null || lo === null) throw err(400, "bad_body");
      d.lat = la; d.lon = lo; d.acc = num(b.acc, 0, 1e6) ?? 0; d.t = Date.now();
      save();
      return send(res, 200, { ok: true });
    }

    // ---- monitor: device status + activity (own devices only) ----
    if (route === "POST /device/status") {
      const b = await body(req), id = String(b.id), d = (db.devices[me.email] || {})[id];
      if (!d) throw err(404, "not_found");
      const s = { t: Date.now() };
      const bl = b.battery ? num(b.battery.level, 0, 100) : null;
      if (bl !== null) s.battery = { level: Math.round(bl), charging: b.battery.charging === true };
      if (b.net && typeof b.net === "object") s.net = { online: b.net.online === true, type: String(b.net.type || "").slice(0, 12) };
      const V = ["granted", "denied", "prompt"];
      if (b.perms && typeof b.perms === "object") { s.perms = {}; for (const k of ["camera", "microphone", "geolocation", "notifications"]) if (V.includes(b.perms[k])) s.perms[k] = b.perms[k]; }
      d.status = s;
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /device/state") {
      const b = await body(req), d = (db.devices[me.email] || {})[String(b.id)];
      if (!d) throw err(404, "not_found");
      if (!["open", "hidden", "closed"].includes(b.state)) throw err(400, "bad_body");
      const prevS = d.state; if (b.state === "open" && (d.state !== "open" || !d.openT)) d.openT = Date.now(); d.state = b.state; d.stateT = Date.now(); if (prevS !== b.state || !d.log) { (d.log ||= []).push({ t: Date.now(), s: b.state }); if (d.log.length > 200) d.log.splice(0, d.log.length - 200); }
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /activity") {
      const b = await body(req);
      if (!["app_open", "scan", "permission_change", "setting_change", "sync"].includes(b.type)) throw err(400, "bad_body");
      db.activity ||= {};
      const list = (db.activity[me.email] ||= []), n = Date.now();
      list.push({ t: n, type: b.type, note: String(b.note || "").slice(0, 80) });
      while (list.length > 500 || (list.length && list[0].t < n - 30 * DAY)) list.shift();
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "GET /activity") return send(res, 200, { events: ((db.activity || {})[me.email] || []).slice(-200).reverse() });
    if (route === "POST /activity/clear") { if (db.activity) delete db.activity[me.email]; save(); return send(res, 200, { ok: true }); }
    // ---- two-person sharing (needs the other person to accept) ----
    if (route === "GET /shares") {
      const all = Object.values(db.shares).filter(open);
      const out = all.filter((s) => s.from === me.email).map(({ id, to, minutes, state, until, mutual }) => ({ id, to, minutes, state, until, mutual: !!mutual }));
      const inc = all.filter((s) => s.to === me.email && !s.blocked).map((s) => ({
        id: s.id, from: s.from, fromName: s.fromName, minutes: s.minutes, state: s.state, until: s.until, mutual: !!s.mutual,
        loc: s.state === "active" ? db.loc[s.from] || null : null,
      }));
      return send(res, 200, { out, in: inc });
    }
    if (route === "POST /share") {
      const b = await body(req);
      const to = String(b.to || "").trim().toLowerCase();
      if (!EMAIL.test(to)) throw err(400, "bad_email");
      if (to === me.email) throw err(400, "self");
      if (![0, 30, 60].includes(b.minutes)) throw err(400, "bad_minutes");
      const mine = Object.values(db.shares).filter((s) => s.from === me.email && open(s));
      if (mine.some((s) => s.to === to)) throw err(409, "exists");
      if (mine.length >= 10) throw err(400, "too_many");
      const id = crypto.randomBytes(8).toString("hex");
      const blocked = (db.blocks[to] || []).includes(me.email); // looks like "waiting" to the sender, invisible to the receiver
      db.shares[id] = { id, from: me.email, fromName: me.name, to, minutes: b.minutes, state: "pending", created: Date.now(), until: null, mutual: b.mutual === true, blocked };
      save();
      return send(res, 200, { id });
    }
    if (route === "POST /share/respond") {
      const b = await body(req), s = db.shares[String(b.id)];
      if (!s || s.to !== me.email || s.blocked || s.state !== "pending" || !open(s)) throw err(404, "not_found");
      if (b.accept === true) {
        s.state = "active"; s.accepted = Date.now(); s.until = s.minutes ? s.accepted + s.minutes * 60000 : null;
        // "both ways": one yes also starts the share back, same end time
        const hasBack = Object.values(db.shares).some((x) => x.from === s.to && x.to === s.from && open(x));
        if (s.mutual && !hasBack && !(db.blocks[s.from] || []).includes(s.to)) {
          const rid = crypto.randomBytes(8).toString("hex");
          db.shares[rid] = { id: rid, from: s.to, fromName: me.name, to: s.from, minutes: s.minutes, state: "active", created: s.accepted, accepted: s.accepted, until: s.until, mutual: true };
        }
      } else {
        end(s);
        if (b.block === true) {
          const L = (db.blocks[me.email] ||= []);
          if (!L.includes(s.from) && L.length < 100) L.push(s.from);
          for (const x of Object.values(db.shares)) if (x.from === s.from && x.to === me.email && open(x)) { end(x); dropLoc(x.from); }
        }
      }
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /share/stop") {
      const b = await body(req), s = db.shares[String(b.id)];
      if (!s || (s.from !== me.email && s.to !== me.email) || s.state === "ended") throw err(404, "not_found");
      end(s);
      dropLoc(s.from);
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /share/stop-all") {
      let n = 0;
      for (const s of Object.values(db.shares)) if (s.from === me.email && open(s)) { end(s); n++; }
      for (const l of Object.values(db.links)) if (l.from === me.email && liveLink(l)) { l.state = "ended"; l.ended = Date.now(); n++; }
      dropLoc(me.email);
      save();
      return send(res, 200, { n });
    }
    if (route === "GET /blocks") return send(res, 200, { blocks: db.blocks[me.email] || [] });
    if (route === "POST /unblock") {
      const b = await body(req), e = String(b.email || "").toLowerCase();
      db.blocks[me.email] = (db.blocks[me.email] || []).filter((x) => x !== e);
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /loc") {
      const b = await body(req);
      const la = num(b.lat, -90, 90), lo = num(b.lon, -180, 180);
      if (la === null || lo === null) throw err(400, "bad_body");
      if (!hasActive(me.email) && !histOn(me.email)) throw err(409, "no_active_share");
      const p = { lat: la, lon: lo, acc: num(b.acc, 0, 1e6) ?? 0, t: Date.now() };
      if (hasActive(me.email)) db.loc[me.email] = p;
      if (histOn(me.email)) pushHist(me.email, p);
      save();
      return send(res, 200, { ok: true });
    }
    // points saved on the phone while offline: sent again later with their own time (last 24 h only)
    if (route === "POST /loc/batch") {
      const b = await body(req), n = Date.now();
      if (!Array.isArray(b.points) || b.points.length > 50) throw err(400, "bad_body");
      if (!hasActive(me.email) && !histOn(me.email)) throw err(409, "no_active_share");
      let kept = 0;
      for (const q of b.points) {
        const la = num(q && q.lat, -90, 90), lo = num(q && q.lon, -180, 180), t = num(q && q.t, n - DAY, n + 60000);
        if (la === null || lo === null || t === null) continue;
        const p = { lat: la, lon: lo, acc: num(q.acc, 0, 1e6) ?? 0, t: Math.min(t, n) };
        if (hasActive(me.email) && (!db.loc[me.email] || db.loc[me.email].t <= p.t)) db.loc[me.email] = p;
        if (histOn(me.email)) pushHist(me.email, p);
        kept++;
      }
      save();
      return send(res, 200, { kept });
    }

    // ---- share link (token, always expires; only a hash is stored; the viewer needs no account) ----
    if (route === "POST /link") {
      const b = await body(req);
      if (![30, 60, 1440, 10080].includes(b.minutes)) throw err(400, "bad_minutes");
      const mine = Object.values(db.links).filter((l) => l.from === me.email && liveLink(l));
      if (mine.length >= 10) throw err(400, "too_many");
      const id = crypto.randomBytes(8).toString("hex"), token = crypto.randomBytes(24).toString("base64url");
      db.links[id] = { id, from: me.email, label: String(b.label || "").slice(0, 40), th: sha(token), created: Date.now(), until: Date.now() + b.minutes * 60000, state: "active" };
      save();
      return send(res, 200, { id, token, path: "/s/" + token, until: db.links[id].until }); // token is shown only once
    }
    if (route === "GET /links") {
      const out = Object.values(db.links).filter((l) => l.from === me.email).map(({ id, label, created, until, state }) => ({ id, label, created, until, state: state === "active" && until <= Date.now() ? "ended" : state }));
      return send(res, 200, { links: out });
    }
    if (route === "POST /link/stop" || route === "POST /link/remove") {
      const b = await body(req), l = db.links[String(b.id)];
      if (!l || l.from !== me.email) throw err(404, "not_found");
      if (route === "POST /link/remove") delete db.links[l.id]; else if (l.state === "active") { l.state = "ended"; l.ended = Date.now(); }
      dropLoc(me.email);
      save();
      return send(res, 200, { ok: true });
    }

    // ---- location requests: a consent link the user sends; location arrives only if its owner presses a button ----
    if (route === "POST /request") {
      const b = await body(req);
      if (![0, 30, 60].includes(b.minutes)) throw err(400, "bad_minutes");
      const phone = String(b.phone || "").trim();
      const label = String(b.label || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40);
      if (!(phone === "" && label) && !/^\+\d[\d ]{5,17}$/.test(phone)) throw err(400, "bad_phone");
      const mine = Object.values(db.requests).filter((r) => r.from === me.email && liveReq(r));
      if (mine.length >= 10) throw err(400, "too_many");
      for (const r of mine) if (phone && r.phone === phone) { r.state = "ended"; r.ended = Date.now(); delete r.loc; }
      const id = crypto.randomBytes(8).toString("hex"), token = crypto.randomBytes(24).toString("base64url");
      db.requests[id] = { id, from: me.email, fromName: me.name, phone, label, th: sha(token), created: Date.now(), minutes: b.minutes || 0, until: null, state: "pending" };
      save();
      return send(res, 200, { id, token, path: "/rq/" + token, until: db.requests[id].until }); // token is shown only once
    }
    if (route === "GET /requests") {
      const out = Object.values(db.requests).filter((r) => r.from === me.email).map(({ id, phone, created, until, state, loc, fault, granted, minutes }) => ({ id, phone, created, until, minutes: minutes || 0, granted: granted || null, fault: fault || null, state: liveReq({ state, until, created, minutes }) ? state : (state === "declined" ? "declined" : "ended"), loc: loc || null }));
      return send(res, 200, { requests: out.map((o) => ({ ...o, dev: (db.requests[o.id] || {}).dev || null, label: (db.requests[o.id] || {}).label || null })) });
    }
    if (route === "POST /request/stop" || route === "POST /request/remove") {
      const b = await body(req), r = db.requests[String(b.id)];
      if (!r || r.from !== me.email) throw err(404, "not_found");
      if (route === "POST /request/remove") delete db.requests[r.id];
      else { if (r.state === "pending" || r.state === "granted") { r.state = "ended"; r.ended = Date.now(); } delete r.loc; }
      save();
      return send(res, 200, { ok: true });
    }

    // ---- photo scan records (the app sends only what the user chose; no pictures) ----
    if (route === "POST /scan") {
      const b = await body(req), id = String(b.id || "");
      if (!/^[\w-]{8,64}$/.test(id)) throw err(400, "bad_body");
      const mine = (db.scans[me.email] ||= {});
      if (!mine[id] && Object.keys(mine).length >= 5000) throw err(400, "too_many");
      const gps = b.hasGps === true;
      const la = num(b.lat, -90, 90), lo = num(b.lon, -180, 180);
      if (gps && (la === null || lo === null)) throw err(400, "bad_body");
      const txt = (v) => (typeof v === "string" ? v.trim().slice(0, 60) : "");
      mine[id] = { id, hasGps: gps, lat: gps ? la : null, lon: gps ? lo : null, country: gps ? txt(b.country) : "", city: gps ? txt(b.city) : "",
        count: Math.round(num(b.count, 0, 1e5) ?? 0), at: num(b.at, 0, Date.now() + 60000) ?? Date.now(), source: ["camera", "gallery", "bulk", "r360"].includes(b.source) ? b.source : "gallery" };
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "GET /scans") return send(res, 200, { scans: Object.values(db.scans[me.email] || {}).sort((a, b) => b.at - a.at).slice(0, 200) });
    if (route === "POST /scan/remove") {
      const b = await body(req);
      if (db.scans[me.email]) delete db.scans[me.email][String(b.id)];
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /scan/clear") { delete db.scans[me.email]; save(); return send(res, 200, { ok: true }); }

    // ---- counts for the dashboard: real records only, never double-counted (scans are keyed by id) ----
    if (route === "GET /stats") {
      const sc = Object.values(db.scans[me.email] || {}), n = Date.now();
      const places = new Set(sc.filter((x) => x.hasGps).map((x) => x.lat.toFixed(4) + "," + x.lon.toFixed(4)));
      const dev = Object.values(db.devices[me.email] || {});
      const links = Object.values(db.links).filter((l) => l.from === me.email);
      return send(res, 200, {
        photos: { total: sc.length, withGps: sc.filter((x) => x.hasGps).length, withoutGps: sc.filter((x) => !x.hasGps).length },
        locations: places.size,
        countries: new Set(sc.filter((x) => x.country).map((x) => x.country.toLowerCase())).size,
        cities: new Set(sc.filter((x) => x.city).map((x) => (x.country + "|" + x.city).toLowerCase())).size,
        devices: dev.length,
        devicesLive: dev.filter((d) => d.t && n - d.t < 5 * 60000).length,
        shares: Object.values(db.shares).filter((s) => s.from === me.email && live(s)).length,
        links: { active: links.filter(liveLink).length, expired: links.filter((l) => !liveLink(l)).length },
        history: (db.hist[me.email] || []).length,
      });
    }

    // ---- GPS history: OFF by default; the user turns it on and picks how many days to keep ----
    if (route === "GET /history/settings") return send(res, 200, { enabled: histOn(me.email), days: (db.hset[me.email] || {}).days || 7 });
    if (route === "POST /history/settings") {
      const b = await body(req), d = Math.round(num(b.days, 1, 90) ?? 7);
      db.hset[me.email] = { enabled: b.enabled === true, days: d };
      if (b.enabled !== true) delete db.hist[me.email];
      save();
      return send(res, 200, { enabled: b.enabled === true, days: d });
    }
    if (route === "GET /history") return send(res, 200, { points: db.hist[me.email] || [] });
    if (route === "POST /history/clear") { delete db.hist[me.email]; save(); return send(res, 200, { ok: true }); }
    throw err(404, "not_found");
  }

  const server = http.createServer((req, res) => {
    handle(req, res).catch((e) => {
      if (!e.status) console.error(e);
      if (!res.headersSent) send(res, e.status || 500, { error: e.status ? e.message : "server" });
      else res.end();
    });
  });
  server.headersTimeout = 15000;
  server.requestTimeout = 20000;
  try { server.maxConnections = 300; } catch {} // Workers: read-only
  return { server, flush, sweep, clientId };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const port = Number(process.argv[2] || process.env.CAI_SHARE_PORT || 5181);
  const host = process.env.CAI_SHARE_HOST || "127.0.0.1";
  const { server, flush, sweep, clientId } = makeServer();
  if (!clientId) console.warn("no Google Client ID: put it in ~/.cai-google-client-id");
  sweep();
  setInterval(sweep, 10 * 60e3).unref();
  setInterval(flush, 2000).unref();
  let stopping = false;
  for (const sg of ["SIGINT", "SIGTERM"]) process.on(sg, () => {
    if (stopping) return;
    if (!flush()) {
      console.error("[CAI] Shutdown cancelled: DB was not saved. Fix the error and send the signal again.");
      return;
    }
    stopping = true;
    server.close((e) => {
      if (e) {
        stopping = false;
        console.error("[CAI] Server close failed:", e.message || e);
        process.exitCode = 1;
        return;
      }
      process.exit(0);
    });
  });
  server.listen(port, host, () => console.log(`CAI share on ${host}:${port}`));
}
