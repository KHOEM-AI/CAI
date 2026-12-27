(() => {
  if (window.__phTrack) return; window.__phTrack = 1;
  const CO = [["កម្ពុជា","855",8,9],["中国 · ចិន","86",11,11],["USA / Canada","1",10,10],["UK","44",10,10],["ไทย · ថៃ","66",9,9],["Việt Nam","84",9,10],["ລາວ · ឡាវ","856",8,10],["日本 · ជប៉ុន","81",9,10],["한국 · កូរ៉េ","82",9,10],["Singapore","65",8,8],["Malaysia","60",9,10],["Indonesia","62",9,12],["France","33",9,9],["Deutschland","49",10,11],["Australia","61",9,9],["India","91",10,10]];
  const ls = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } };
  const api = () => String(ls("cai:shareapi") || window.CAI_SHARE_API || "http://" + (location.hostname || "localhost") + ":5181").replace(/\/+$/, "");
  const tk = () => ls("cai:sharetok") || "";
  const h = (t, a, ...k) => { const e = document.createElement(t); a = a || {}; if (a.style) { e.style.cssText = a.style; delete a.style; } Object.assign(e, a); k.forEach(x => e.append(x)); return e; };
  const fmt = t => new Date(t).toLocaleString();
  const TK = "cai:rqtok";
  const tokGet = () => { const o = ls(TK); return o && typeof o === "object" ? o : {}; };
  const tokPut = (id, t) => { try { const o = tokGet(); if (t) o[id] = t; else delete o[id]; localStorage.setItem(TK, JSON.stringify(o)); } catch (e) {} };
  const baseUrl = () => (base.value.trim() || api()).replace(/\/+$/, "");
  const GO = ls("cai:go") || "https://khoem-ai.github.io/go/r.html";
  const mkLink = (b, tok) => /trycloudflare\.com/.test(b) ? GO + "#" + tok : b + "/rq/" + tok;
  let myName = "";
  const SMS = () => ["Someone requests your location. Open the link to allow or decline.",
    "有人请求查看你的位置。请打开链接同意或拒绝。"].join("\n\n") + "\n\n";
  const FAULT = { 1: "ទូរសព្ទគេបដិសេធ/បិទការអនុញ្ញាតទីតាំងសម្រាប់ browser (iPhone៖ Settings > Privacy > Location Services > Safari Websites)", 2: "ទូរសព្ទរកទីតាំងមិនឃើញ (Location Services បិទ ឬគ្មានសញ្ញា)", 3: "GPS យឺតពេក ឬមិនដំណើរការ", 4: "browser គេមិនអាចផ្ញើទីតាំងបាន (ត្រូវបើកក្នុង Safari/Chrome មិនមែន Messenger/WeChat)", 5: "គេបានបិទទំព័រ (ឬ browser/កម្មវិធីសម្អាតបិទវា) ទីតាំងឈប់", 6: "គេបានចុចឈប់ចែករំលែក" };
  const ago = t => { const m = Math.max(0, Math.round((Date.now() - t) / 60000)); return m < 1 ? "ទើបតែ" : m < 60 ? m + " នាទីមុន" : Math.round(m / 60) + " ម៉ោងមុន"; };
  async function call(p, body) {
    const r = await fetch(api() + p, { method: body === undefined ? "GET" : "POST", headers: Object.assign({ "Content-Type": "application/json" }, tk() ? { Authorization: "Bearer " + tk() } : {}), body: body === undefined ? undefined : JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || "HTTP " + r.status);
    return j;
  }
  const blk = document.getElementById("sh-blk");
  if (!blk) return;
  const sel = h("select", { style: "width:100%;padding:8px" });
  CO.forEach((c, i) => sel.append(h("option", { value: i, textContent: c[0] + " +" + c[1] })));
  const inp = h("input", { type: "tel", placeholder: "លេខទូរស័ព្ទ (ឧ. 12345678)", style: "flex:1;min-width:140px;padding:8px" });
  const bChk = h("button", { textContent: "ពិនិត្យលេខ" });
  inp.style.cssText += ";background:var(--pn2);color:inherit;border:1px solid var(--ln);border-radius:10px;font:inherit";
  const info = h("div", { className: "mu", style: "margin-top:6px" });
  const dur = h("select", { style: "padding:8px" });
  [["60", "១ ម៉ោង"], ["0", "24/7"]].forEach(o => dur.append(h("option", { value: o[0], textContent: o[1] })));
  const bMake = h("button", { textContent: "បង្កើតតំណសុំទីតាំង" });
  const lblIn = h("input", { type: "text", maxLength: 40, placeholder: "ស្លាក (ឧ. ម៉ាក់ ឬមិត្ត) · មិនបាច់ដាក់លេខ", style: "flex:1;min-width:140px;padding:8px" });
  const bLink = h("button", { textContent: "🔗 បង្កើតតំណ (គ្មានលេខ)" });
  const base = h("input", { type: "text", placeholder: "អាសយដ្ឋានសាធារណៈ (tunnel) សម្រាប់តំណ", style: "width:100%;margin-top:6px;padding:8px" });
  base.value = ls("cai:rqbase") || "";
  (async () => { try { if (!tk()) return; const j = await call("/tunnel"); if (j && j.url && (!base.value.trim() || /trycloudflare\.com/.test(base.value))) base.value = j.url; } catch (e) {} })();
  const out = h("input", { type: "text", readOnly: true, style: "width:100%;margin-top:6px;padding:8px" });
  const bCopy = h("button", { textContent: "ចម្លង/ចែក" });
  const list = h("div", { style: "margin-top:8px" });
  const mapBox = h("div", { style: "display:none;margin-top:8px" });
  const mInfo = h("div", { style: "font-weight:600" }), mLinks = h("div", { className: "row", style: "margin-top:4px;gap:8px;flex-wrap:wrap" }), mPlace = h("div", { className: "mu", style: "margin-top:4px" });
  const mDiv = h("div", { className: "rqmap", style: "width:100%;height:260px;border-radius:12px;margin-top:6px;position:relative;z-index:0" });
  mapBox.append(mInfo, mLinks, mPlace, mDiv);
  document.head.append(h("style", { textContent: ".card .rqmap img{background:none;border-radius:0}button.pin-go{display:inline-flex!important;width:auto;border:0!important;color:#fff!important;background:linear-gradient(#4fb3ff,#0a6fe0)!important;margin:0 0 8px}.leaflet-tooltip.pin-tip{background:none;border:0;box-shadow:none;padding:0}.pin-tip:before{display:none}.pin-go{display:flex;align-items:center;gap:6px;padding:8px 14px;border-radius:14px;color:#fff!important;font-weight:700;text-decoration:none;background:linear-gradient(#4fb3ff,#0a6fe0);box-shadow:0 5px 0 #064a99,0 9px 14px rgba(0,0,0,.3)}.pin-go:active{transform:translateY(4px);box-shadow:0 1px 0 #064a99}" }));
  let lmap = null, lmk = null, lci = null;
  const loadLeaflet = () => new Promise((ok, no) => {
    if (window.L) return ok();
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(c);
    const j = document.createElement("script"); j.src = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.js"; j.onload = ok; j.onerror = no; document.head.appendChild(j);
  });
  async function drawMap(l, name) {
    try {
      await loadLeaflet();
      const p = [l.lat, l.lon];
      if (!lmap) { lmap = L.map(mDiv).setView(p, 17); L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(lmap); window.CaiSatControl && window.CaiSatControl(lmap); }
      lmap.setView(p, 17);
      if (lmk) lmk.setLatLng(p); else lmk = L.marker(p).addTo(lmap);
      lmk.unbindTooltip();
      if (name && name !== "link") lmk.bindTooltip(h("span", { textContent: name }), { permanent: true, direction: "top", offset: [-16, -14] });
      if (lci) { lci.setLatLng(p); lci.setRadius(l.acc || 0); } else lci = L.circle(p, { radius: l.acc || 0 }).addTo(lmap);
      setTimeout(() => lmap.invalidateSize(), 200);
    } catch (e) { mPlace.textContent = "ផែនទីមិនទាន់ផ្ទុក · ចុចតំណ Google Maps ខាងលើ"; }
  }
  let mapId = null, mapKey = "";
  const msg = h("div", { className: "mu", style: "margin-top:6px" });
  const card = h("div", { className: "card", id: "sh-phone" },
    h("h3", { textContent: "📞 តាមដានលេខទូរស័ព្ទ (ដោយការយល់ព្រម)" }),
    h("div", { className: "row", style: "padding-bottom:8px;border-bottom:1px solid var(--ln)" }, dur),
    sel,
    h("div", { className: "row", style: "margin-top:6px" }, inp, bChk),
    info,
    h("div", { className: "row", style: "margin-top:8px" }, bMake),
    h("div", { className: "row", style: "margin-top:12px;padding-top:12px;border-top:1px solid var(--ln)" }, lblIn, bLink),
    base, h("div", { className: "row" }, out, bCopy), msg, mapBox, list,
    h("div", { className: "mu", style: "margin-top:6px", textContent: "លេខផ្តល់បានតែប្រទេស ហើយមិនប្រាប់ទីតាំងទេ។ ទីតាំងពិតបានតែពេលម្ចាស់ទូរស័ព្ទបើកតំណ ហើយចុចយល់ព្រមដោយខ្លួនឯង។ ម្ចាស់ចុចយល់ព្រមម្ដង ទីតាំងបន្តស្វ័យប្រវត្តិរហូតដល់ផុតកំណត់ ឬបងបញ្ឈប់ (ត្រូវទុកទំព័រនោះបើក)។ តំណបង្ហាញម្ដងតែមួយ។" }));
  blk.before(card);
  const say = t => { msg.textContent = t; };
  function check() {
    const c = CO[sel.value];
    let d = inp.value.replace(/\D/g, "").replace(/^0+/, "");
    if (!d) { info.textContent = "វាយលេខជាមុន"; return null; }
    if (d.startsWith(c[1]) && d.length > c[3]) d = d.slice(c[1].length);
    if (d.length < c[2] || d.length > c[3]) { info.textContent = "ទម្រង់មិនត្រឹមត្រូវសម្រាប់ " + c[0] + " (ត្រូវ " + c[2] + "–" + c[3] + " ខ្ទង់)"; return null; }
    const full = "+" + c[1] + " " + d;
    info.textContent = "ទម្រង់ត្រឹមត្រូវ៖ " + full + " · ប្រទេសតាមលេខកូដ៖ " + c[0] + " · ប្រភព៖ តារាងលេខកូដក្នុងកម្មវិធី (មិនមែនទីតាំង ហើយលេខអាចនៅបរទេសបាន) · ពិនិត្យ " + fmt(Date.now());
    return full;
  }
  bChk.onclick = check;
  bLink.onclick = async () => {
    const label = lblIn.value.trim() || "link";
    if (!tk()) return say("ត្រូវចូល Google ជាមុន");
    try {
      const j = await call("/request", { label, minutes: +dur.value });
      const b = (base.value.trim() || api()).replace(/\/+$/, "");
      tokPut(j.id, j.token); out.value = mkLink(b, j.token); lastPhone = ""; lastId = j.id;
      say(/localhost|127\./.test(b) ? "⚠ តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ហើយដាក់អាសយដ្ឋានខាងលើ។" : "បានបង្កើត។ ជ្រើសកម្មវិធីខាងក្រោម ដើម្បីផ្ញើតំណ (បង្ហាញតែលើកនេះ)។");
      refresh();
    } catch (e) { say("កំហុស: " + e.message); }
  };
  bMake.onclick = async () => {
    const phone = check(); if (!phone) return;
    if (!tk()) return say("ត្រូវចូល Google ជាមុន");
    try {
      const cur = ((await call("/requests")).requests || []).find(r => r.phone === phone && r.state === "granted");
      if (cur) return say("លេខនេះបានយល់ព្រមរួចហើយ មិនបាច់ផ្ញើទៀតទេ។ ចុច បញ្ឈប់ ជាមុន បើចង់បង្កើតថ្មី។");
      const j = await call("/request", { phone, minutes: +dur.value });
      const b = (base.value.trim() || api()).replace(/\/+$/, "");
      try { localStorage.setItem("cai:rqbase", JSON.stringify(base.value.trim())); } catch (e) {}
      tokPut(j.id, j.token); out.value = mkLink(b, j.token); lastPhone = phone; lastId = j.id;
      say(/localhost|127\./.test(b) ? "⚠ តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel (bash ai.sh tunnel) ហើយដាក់អាសយដ្ឋានខាងលើ។ ផ្ញើតំណទៅម្ចាស់លេខដោយខ្លួនឯង។" : "បានបង្កើត។ ចម្លងហើយផ្ញើទៅម្ចាស់លេខ (បង្ហាញតែលើកនេះ)។");
      refresh();
    } catch (e) { say(e.message === "exists" ? "មានសំណើសម្រាប់លេខនេះរួចហើយ។ បញ្ឈប់ ឬលុបវាជាមុន ទើបបង្កើតថ្មីបាន។" : "កំហុស: " + e.message); }
  };
  bCopy.onclick = async () => {
    if (!out.value) return;
    if (/localhost|127\./.test(out.value)) return say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។");
    try { if (navigator.share) await navigator.share({ title: "KHOEM-AI", text: SMS() + out.value }); else { await navigator.clipboard.writeText(out.value); say("បានចម្លង"); } } catch (e) {}
  };
  let lastPhone = "", lastId = null;
  const consume = () => { out.value = ""; if (lastId) tokPut(lastId, null); lastId = null; refresh(); };
  const sendSms = (phone, link) => { location.href = "sms:" + String(phone).replace(/\s/g, "") + "?body=" + encodeURIComponent(SMS(myName || "Someone") + link); };
  const bSms = document.createElement("button");
  bSms.className = bCopy.className; bSms.style.cssText = bCopy.style.cssText;
  bSms.textContent = "💬 SMS";
  bCopy.after(bSms);
  const okLink = () => {
    if (!out.value) { say("បង្កើតតំណជាមុន"); return ""; }
    if (/localhost|127\./.test(out.value)) { say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។"); return ""; }
    if (!/(\/rq\/|#)[\w-]{32}$/.test(out.value)) { say("តំណមិនពេញ (ត្រូវមាន /rq/...)។ ចុច បង្កើតតំណសុំទីតាំង ម្តងទៀត។"); return ""; }
    return out.value;
  };
  const openApp = u => { if (/^https?:/.test(u)) window.open(u, "_blank", "noopener"); else location.href = u; };
  const E = encodeURIComponent;
  const APPS = [
    ["Telegram", (t, l) => "https://t.me/share/url?url=" + E(l) + "&text=" + E(t)],
    ["WhatsApp", (t, l, ph) => "https://wa.me/" + (/^\+/.test(String(ph)) ? String(ph).replace(/\D/g, "") : "") + "?text=" + E(t + l)],
    ["Messenger", (t, l) => "fb-messenger://share/?link=" + E(l)],
    ["Line", (t, l) => "https://line.me/R/msg/text/?" + E(t + l)],
    ["Viber", (t, l) => "viber://forward?text=" + E(t + l)],
    ["Email", (t, l) => "mailto:?subject=" + E("Location request") + "&body=" + E(t + l)],
  ];
  const ICONS = {
    "ផ្សេងៗ": '<circle cx="24" cy="24" r="24" fill="#5B6472"/><circle cx="16" cy="24" r="3.5" fill="#fff"/><circle cx="32" cy="16" r="3.5" fill="#fff"/><circle cx="32" cy="32" r="3.5" fill="#fff"/><path d="M16 24l16-8M16 24l16 8" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>',
    Telegram: '<circle cx="24" cy="24" r="24" fill="#2AABEE"/><path d="M35 15L13 23.5c-1.3.5-1.3 1.2-.2 1.5l5.6 1.8 2.2 6.8c.3.8.6 1.1 1.2 1.1.6 0 .9-.3 1.3-.7l3-2.9 6.2 4.6c1.1.6 1.9.3 2.2-1l4-19c.4-1.7-.6-2.4-1.5-2.2z" fill="#fff"/>',
    WhatsApp: '<circle cx="24" cy="24" r="24" fill="#25D366"/><path d="M24 12a12 12 0 00-10.3 18.1L12 36l6.1-1.6A12 12 0 1024 12z" fill="#fff"/><path d="M19 18c.4-.8 1-.8 1.4-.8.3 0 .7 0 1 .9.3.8 1 2.6 1.1 2.8.1.2.1.5 0 .7-.2.3-.3.5-.5.7l-.6.7c-.2.2-.4.4-.2.8.2.4 1 1.6 2.1 2.6 1.4 1.3 2.6 1.7 3 1.9.4.2.6.1.8-.1l1-1.2c.3-.3.5-.3.8-.2l2.5 1.2c.3.2.5.3.6.5.1.2.1 1-.3 1.9-.4.9-2 1.8-2.8 1.9-.7.1-1.6.2-5.1-1.1-4.3-1.7-7-6-7.2-6.3-.2-.3-1.7-2.3-1.7-4.4 0-2 1-3 1.4-3.4z" fill="#25D366"/>',
    Messenger: '<circle cx="24" cy="24" r="24" fill="#8A3AB9"/><path d="M24 11c-7.2 0-13 5.3-13 12 0 3.8 1.9 7.2 4.9 9.5V38l4.5-2.5c1.1.3 2.3.5 3.6.5 7.2 0 13-5.3 13-12s-5.8-12-13-12z" fill="#fff"/><path d="M17 27.5l4.3-5 3 3 4.6-3-4.4 5-3-3z" fill="#8A3AB9"/>',
    Line: '<rect x="2" y="2" width="44" height="44" rx="14" fill="#06C755"/><path d="M14 20v9M18 20v9M34 20h-6v9h6M28 24.5h-6M18.5 20L14 26v3" stroke="#fff" stroke-width="2.3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>',
    Viber: '<circle cx="24" cy="24" r="24" fill="#7360F2"/><path d="M24 13c-6.6 0-11 4.1-11 10.3 0 3.7 1.9 7 5 9v5l4.8-3c.4 0 .8.1 1.2.1 6.6 0 11-4.1 11-10.3S30.6 13 24 13z" fill="#fff"/><path d="M19.5 20.5c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4m3.2 0c0-.8.6-1.4 1.4-1.4s1.4.6 1.4 1.4M19 25.5c0 2.5 2.2 4.5 5 4.5s5-2 5-4.5" stroke="#7360F2" stroke-width="1.6" fill="none" stroke-linecap="round"/>',
    WeChat: '<circle cx="24" cy="24" r="24" fill="#07C160"/><ellipse cx="19" cy="20" rx="9" ry="7.3" fill="#fff"/><ellipse cx="30" cy="29" rx="7.5" ry="6.2" fill="#fff"/><circle cx="16" cy="19" r="1.3" fill="#07C160"/><circle cx="22" cy="19" r="1.3" fill="#07C160"/><circle cx="27.5" cy="28" r="1.1" fill="#07C160"/><circle cx="32.5" cy="28" r="1.1" fill="#07C160"/>',
    Email: '<rect x="2" y="2" width="44" height="44" rx="12" fill="#5B6472"/><path d="M11 17h26v14H11z" fill="#fff"/><path d="M11 17l13 9 13-9" stroke="#5B6472" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>',
  };
  [["SMS","#34A853","SMS"],["Signal","#3A76F0","Sg"],["Zalo","#0068FF","Za"],["KakaoTalk","#3C1E1E","Ka"],["Teams","#5059C9","T"],["ចម្លង","#5B6472","⧉"],["Instagram","#C13584","IG"],["Discord","#5865F2","Dc"],["Snapchat","#B59F00","Sc"],["imo","#0A8FDC","imo"],["QQ","#12B7F5","QQ"],["Threema","#3D9B35","Th"],["Slack","#4A154B","Sl"],["Google Chat","#00897B","GC"]]
    .forEach(([n, c, t]) => { ICONS[n] = '<circle cx="24" cy="24" r="24" fill="' + c + '"/><text x="24" y="30" text-anchor="middle" font-size="' + (t.length > 2 ? 13 : 18) + '" font-weight="700" fill="#fff">' + t + '</text>'; });
  const copyOpen = (name, l, url) => async () => {
    try { await navigator.clipboard.writeText(SMS() + l); say("បានចម្លងសារ · បិទភ្ជាប់ក្នុង " + name); } catch (e) { out.value = l; return say("ចម្លងមិនបាន · ចម្លងតំណដោយដៃ"); }
    if (url) location.href = url;
  };
  let shareSheet = null;
  function closeShareSheet() { if (shareSheet) { shareSheet.remove(); shareSheet = null; } }
  function openShareSheet() {
    const l = okLink(); if (!l) return;
    closeShareSheet();
    const tiles = [...APPS.map(([name, mk]) => [name, () => { openApp(mk(SMS(), l, lastPhone || "")); say("បើក " + name + " · ជ្រើសអ្នកទទួល ហើយចុចផ្ញើ"); }]),
      ["SMS", () => sendSms(lastPhone, l)],
      ["Signal", copyOpen("Signal", l, "sgnl://")],
      ["Zalo", copyOpen("Zalo", l, "zalo://")],
      ["KakaoTalk", copyOpen("KakaoTalk", l, "kakaotalk://")],
      ["Teams", () => openApp("https://teams.microsoft.com/share?href=" + E(l) + "&msgText=" + E(SMS()))],
      ["Instagram", copyOpen("Instagram", l, "instagram://direct-inbox")],
      ["Discord", copyOpen("Discord", l, "discord://")],
      ["Snapchat", copyOpen("Snapchat", l, "snapchat://")],
      ["imo", copyOpen("imo", l)],
      ["QQ", copyOpen("QQ", l, "mqq://")],
      ["Threema", () => openApp("threema://compose?text=" + E(SMS() + l))],
      ["Slack", copyOpen("Slack", l, "slack://open")],
      ["Google Chat", copyOpen("Google Chat", l, "https://chat.google.com")],
      ["ចម្លង", copyOpen("កម្មវិធីណាក៏បាន", l)],
      ["WeChat", async () => { try { await navigator.clipboard.writeText(SMS() + l); say("បានចម្លងសារ · បិទភ្ជាប់ក្នុង WeChat"); } catch (e) { say("ចម្លងមិនបាន · ចម្លងតំណដោយដៃ"); } location.href = "weixin://"; }],
      ...(navigator.share ? [["ផ្សេងៗ", async () => { try { await navigator.share({ title: "KHOEM-AI", text: SMS() + l }); } catch (e) { /* cancelled */ } }]] : [])];
    const grid = h("div", { style: "display:grid;grid-template-columns:repeat(4,1fr);gap:18px 8px;margin-top:18px" });
    tiles.forEach(([name, fn]) => {
      const btn = h("button", { style: "display:flex;flex-direction:column;align-items:center;gap:8px;background:none;border:0;box-shadow:none;padding:6px 0;min-width:0;font:inherit;color:inherit" });
      const svgWrap = h("div"); svgWrap.innerHTML = '<svg style="width:56px;height:56px;stroke:none" viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">' + (ICONS[name] || "") + "</svg>";
      svgWrap.firstChild.style.cssText = "width:68px;height:68px;display:block;fill:initial;stroke:none";
      btn.append(svgWrap, h("span", { style: "font-size:15px" }, name));
      btn.onclick = async () => { closeShareSheet(); await fn(); };
      grid.append(btn);
    });
    const card = h("div", { className: "card", style: "width:100%;max-width:520px;max-height:90vh;overflow:auto;margin:0 auto;border-radius:22px 22px 0 0;padding:16px 14px calc(24px + env(safe-area-inset-bottom,0px))" },
      h("div", { className: "row", style: "justify-content:space-between" },
        h("h3", { style: "margin:0" }, "ចែករំលែកតាម"),
        h("button", { textContent: "✕", onclick: closeShareSheet })),
      grid);
    shareSheet = h("div", { style: "position:fixed;inset:0;z-index:1000;display:flex;align-items:flex-end;background:rgba(0,0,0,.4)" }, card);
    shareSheet.onclick = e => { if (e.target === shareSheet) closeShareSheet(); };
    document.body.append(shareSheet);
  }
  const shareRow = h("div", { className: "row", style: "margin-top:6px;gap:6px;flex-wrap:wrap" });
  shareRow.prepend(h("button", { textContent: "📤 ចែករំលែក · ជ្រើសកម្មវិធីណាក៏បាន", onclick: openShareSheet }));
  bCopy.parentNode.after(shareRow);
  bCopy.style.display = "none"; bSms.style.display = "none";
  bSms.onclick = () => {
    if (!out.value) return say("បង្កើតតំណជាមុន");
    if (/localhost|127\./.test(out.value)) return say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។");
    if (!/(\/rq\/|#)[\w-]{32}$/.test(out.value)) return say("តំណមិនពេញ (ត្រូវមាន /rq/...)។ ចុច បង្កើតតំណសុំទីតាំង ម្តងទៀត។");
    sendSms(lastPhone, out.value);
  };
  const bClear = h("button", { textContent: "🗑 លុបប្រវត្តិដែលចប់ហើយ" });
  list.before(bClear);
  bClear.onclick = async () => {
    let j; try { j = await call("/requests"); } catch (e) { return say(e.message); }
    const dead = j.requests.filter(r => r.state === "ended" || r.state === "declined");
    if (!dead.length) return say("គ្មានអ្វីត្រូវលុបទេ");
    if (!await caiConfirm("លុប " + dead.length + " ធាតុដែលចប់ ឬត្រូវបានបដិសេធ? (សំណើដែលកំពុងដំណើរការមិនត្រូវលុបទេ)")) return;
    for (const r of dead) { try { await call("/request/remove", { id: r.id }); tokPut(r.id, null); } catch (e) {} }
    say("បានលុប " + dead.length + " ធាតុ"); refresh();
  };
  const tkI = ok => { if (!ok) return document.createElement("span"); const n = "http://www.w3.org/2000/svg", v = document.createElementNS(n, "svg"), q = document.createElementNS(n, "path"); v.setAttribute("viewBox", "0 0 24 24"); v.setAttribute("class", "tkm " + (ok ? "on" : "off")); q.setAttribute("d", ok ? "M4 12.5l5 5L20 6.5" : "M5 5l14 14M19 5L5 19"); v.append(q); return v; };
  const ST = { pending: "រង់ចាំគេយល់ព្រម", granted: "បានយល់ព្រម", declined: "គេបដិសេធ", ended: "ផុតកំណត់/បញ្ឈប់" };
  const gm = l => "https://www.google.com/maps?q=" + l.lat + "," + l.lon;
  const place = {}; let placeWant = "", bPlace = null;
  const goBtn = (title, d, url) => {
    const b = h("button", { title, onclick: () => openApp(url) });
    b.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
    b.setAttribute("aria-label", title);
    return b;
  };
  const goRow = l => {
    const dir = "https://www.google.com/maps/dir/?api=1&destination=" + l.lat + "," + l.lon;
    return h("div", { style: "display:flex;gap:6px;justify-content:flex-end;margin-bottom:4px" },
      goBtn("មើលផ្លូវទៅគោលដៅ", "M9 14L4 9l5-5M4 9h10a6 6 0 016 6v5", dir),
      goBtn("ជិះទៅភ្លាម", "M12 3l7 18-7-4-7 4z", dir + "&dir_action=navigate"));
  };
  function paintMap(r) {
    const l = r && r.loc;
    if (!l) { mapBox.style.display = "none"; return; }
    mapBox.style.display = "block";
    mInfo.textContent = "📍 " + (r.phone || r.label || "link") + " · " + ago(l.t) + " · ±" + Math.round(l.acc) + "ម · " + l.lat.toFixed(5) + ", " + l.lon.toFixed(5);
    mLinks.textContent = "";
    mLinks.append(h("a", { href: gm(l), target: "_blank", rel: "noopener noreferrer", textContent: "Google Maps" }),
      h("a", { href: "https://www.openstreetmap.org/?mlat=" + l.lat + "&mlon=" + l.lon + "#map=18/" + l.lat + "/" + l.lon, target: "_blank", rel: "noopener noreferrer", textContent: "OpenStreetMap" }),
      bPlace = h("button", { textContent: "ឈ្មោះទីកន្លែង", onclick: async ev => {
        const k = l.lat.toFixed(4) + "," + l.lon.toFixed(4);
        placeWant = k;
        if (place[k]) { mPlace.textContent = place[k]; return; }
        mPlace.textContent = "កំពុងរក...";
        try {
          if (typeof CaiGeo !== "undefined") {
            const get = async n => (await fetch("geo/" + n + ".json")).json();
            const r = await CaiGeo.lookup(l.lat, l.lon, l.acc, get);
            if (r.status === "approx") {
              const km = (await get("names-km").catch(() => ({})))[r.code] || [];
              const both = (a, b) => a ? a + " (" + b + ")" : b;
              const road = typeof CaiNearRoad === "function" ? await CaiNearRoad(l.lat, l.lon) : null;
              place[k] = "ប្រហែល៖ " + (road ? "ជិត " + road.name + " ~" + Math.round(road.d) + " ម · " : "") + "ឃុំ/សង្កាត់ " + both(km[0], r.commune) + " · ស្រុក/ខណ្ឌ " + both(km[1], r.district) + " · " + both(km[2], r.province) + (r.nearBorder ? " · ជិតព្រំ អាចខុស" : "");
              if (placeWant === k) mPlace.textContent = place[k]; return;
            }
          }
          if (!ev) { if (placeWant === k) mPlace.textContent = ""; return; }
          const j = await (await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=km,en&lat=" + l.lat + "&lon=" + l.lon)).json();
          place[k] = j.display_name ? "ប្រហែល៖ " + j.display_name + " (ពី OpenStreetMap · ការប៉ាន់ស្មាន មិនមែនការបញ្ជាក់)" : "រកឈ្មោះមិនបាន (មានតែកូអរដោនេ)"; mPlace.textContent = place[k];
        } catch (e) { mPlace.textContent = "រកឈ្មោះមិនបាន"; }
      } }));
    const name = r.label || r.phone || "";
    const key = r.id + "|" + name + "|" + l.lat + "|" + l.lon;
    if (key !== mapKey) {
      mapKey = key; placeWant = l.lat.toFixed(4) + "," + l.lon.toFixed(4); mPlace.textContent = place[placeWant] || "";
      drawMap(l, name);
      // ទីតាំងថ្មី៖ រកឈ្មោះពីទិន្នន័យក្នុងម៉ាស៊ីន
      if (!mPlace.textContent && typeof CaiGeo !== "undefined") bPlace.onclick();
    }
  }
  async function refresh() {
    if (!tk()) return;
    let j; try { j = await call("/requests"); } catch (e) { return; }
    list.textContent = "";
    if (!myName) { try { myName = String((await call("/me")).name || "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 40); } catch (e) {} }
    j.requests.sort((a, b) => b.created - a.created).forEach(r => {
      const l = r.loc;
      const row = h("div", { className: "r" },
        h("span", {}, h("b", { textContent: (r.phone || ("🔗 " + (r.label || "link"))) + (() => { const x = CO.find(c => String(r.phone).startsWith("+" + c[1] + " ")); return x ? " · " + x[0] : ""; })(), style: "min-width:0" }), h("br"),
          h("span", { className: "mu", textContent: ST[r.state] + (r.dev ? " · " + r.dev : "") + (r.granted ? " " + fmt(r.granted) : "") + " · " + (r.until ? "ដល់ " + fmt(r.until) : r.minutes ? (r.minutes >= 45 ? "១ ម៉ោង" : "៣០ នាទី") + " បន្ទាប់ពីគេព្រម" : "24/7 ដល់បងបិទ") + (r.fault && (!l || r.fault.t > l.t) ? " · ⚠ " + (r.fault.code >= 5 ? "" : "គេបើកតំណ តែ GPS មិនបានផ្ញើ៖ ") + (FAULT[r.fault.code] || "កំហុស") : "") + (l && r.state === "granted" && Date.now() - l.t > 120000 && !(r.fault && r.fault.code === 6 && r.fault.t > l.t) ? " · ចាំគេបើកទំព័រវិញ (បានយល់ព្រមរួចហើយ · ចុងក្រោយ " + ago(l.t) + ")" : "") + (l ? " · " + l.lat.toFixed(5) + ", " + l.lon.toFixed(5) + " ±" + Math.round(l.acc) + "ម · ទទួល " + fmt(l.t) + " (" + ago(l.t) + ")" : "") })));
      const nm = row.querySelector("b");
      if (nm) {
        const go = h("button", { className: "pin-go", onclick: () => { if (!l) return alert((r.label || r.phone || "link") + " : មិនទាន់មានទីតាំង (គេមិនទាន់យល់ព្រម)"); mapId = r.id; paintMap(r); mapBox.scrollIntoView({ behavior: "smooth", block: "center" }); } });
        go.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a7 7 0 00-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 00-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>';
        go.append(h("span", { textContent: r.label || r.phone || "link" }));
        nm.replaceWith(go);
      }
      const btns = h("span");
      if (l) btns.append(goRow(l), h("button", { textContent: "ផែនទី", onclick: () => { mapId = r.id; paintMap(r); mapBox.scrollIntoView({ behavior: "smooth", block: "center" }); } }));
      const tkn = tokGet()[r.id];
      if ((r.state === "pending" || r.state === "granted") && tkn) {
        const lk = mkLink(baseUrl(), tkn);
        if (r.state === "pending") btns.append(h("button", { textContent: "💬", title: r.state === "granted" ? "ផ្ញើតំណម្តងទៀតឲ្យគេបើកវិញ (គេអនុញ្ញាតរួច មិនសួរទៀត)" : "ផ្ញើ SMS ម្តងទៀត", onclick: () => /localhost|127\./.test(lk) ? say("ត្រូវដាក់អាសយដ្ឋាន tunnel ជាមុន") : (out.value = lk, lastPhone = r.phone, shareRow.scrollIntoView({ behavior: "smooth", block: "center" }), say("ជ្រើសកម្មវិធីខាងលើ ដើម្បីផ្ញើតំណនេះ")) }));
        btns.append(h("button", { textContent: "📋", title: "ចម្លងតំណ", onclick: async () => { out.value = lk; lastPhone = r.phone; try { await navigator.clipboard.writeText(lk); say("បានចម្លងតំណ"); } catch (e) { say("តំណនៅក្នុងប្រអប់ខាងលើ"); } } }));
      } else if (r.state === "pending") btns.append(h("span", { className: "mu", textContent: "តំណបាត់ (បង្កើតថ្មី)" }));
      if (r.state === "pending" || r.state === "granted") btns.append(h("button", { textContent: "បញ្ឈប់", onclick: async () => { try { await call("/request/stop", { id: r.id }); } catch (e) { say(e.message); } refresh(); } }));
      btns.append(h("button", { textContent: "🗑", onclick: async () => { if (!await caiConfirm("លុបធាតុនេះ?")) return; try { await call("/request/remove", { id: r.id }); tokPut(r.id, null); } catch (e) { say(e.message); } refresh(); } }));
      row.append(btns); list.append(row);
    });
    if (!j.requests.length) list.append(h("div", { className: "mu", textContent: "មិនទាន់មាន" }));
    let pick = j.requests.find(x => x.id === mapId && x.loc);
    if (!pick) { pick = j.requests.filter(x => x.loc).sort((a, b) => b.loc.t - a.loc.t)[0] || null; mapId = pick ? pick.id : null; }
    paintMap(pick);
  }
  const CP = '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 011-1h10"/>', STOP = '<rect x="6" y="6" width="12" height="12" rx="2"/>';
  const PICK = [["ឈ្មោះទីកន្លែង","pin"],["ផែនទី","map"],["ពិនិត្យលេខ","check"],["គ្មានលេខ","link"],["បង្កើតតំណសុំ","send"],["ចែក","share"],["SMS","send"],["💬","send"],["📋",CP],["បញ្ឈប់",STOP],["🗑","trash"],["✕","close"],["📞","phone"]];
  const icons = root => root.querySelectorAll("button,h3").forEach(b => {
    if (b.querySelector("svg")) return;
    const hit = PICK.find(x => b.textContent.includes(x[0]));
    if (!hit) return;
    b.childNodes.forEach(n => { if (n.nodeType === 3) n.nodeValue = n.nodeValue.replace(/(📞|🔗|💬|📤|📋|🗑|✕)\uFE0F?\s*/gu, ""); });
    if (!b.textContent.trim()) b.setAttribute("aria-label", b.title || hit[1]);
    const v = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    v.setAttribute("viewBox", "0 0 24 24"); v.setAttribute("class", "icn"); v.setAttribute("aria-hidden", "true");
    v.innerHTML = hit[1][0] === "<" ? hit[1] : '<use href="#i-' + hit[1] + '"/>';
    b.prepend(v, b.textContent.trim() ? " " : "");
  });
  new MutationObserver(() => icons(card)).observe(card, { childList: true, subtree: true });
  new MutationObserver(() => { if (shareSheet) icons(shareSheet); }).observe(document.body, { childList: true });
  icons(card);
  setInterval(() => { const v = document.getElementById("v-share"); if (v && !v.classList.contains("hide")) refresh(); }, 20000);
  document.addEventListener("click", () => setTimeout(refresh, 400), true);
  refresh();
})();
