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
  let myName = "";
  const SMS = () => ["Someone asked to see your location. Open the link to Allow or Decline. Nothing is sent unless you tap Allow:",
    "有人请求查看你的位置。打开链接选择同意或拒绝。除非你点击“同意”，否则不会发送任何内容：",
    "មានអ្នកស្នើសុំមើលទីតាំងរបស់អ្នក។ សូមបើកតំណដើម្បីយល់ព្រម ឬបដិសេធ។ គ្មានអ្វីត្រូវបានផ្ញើទេ លុះត្រាតែអ្នកចុចយល់ព្រម៖"].join("\n\n") + "\n\n";
  const FAULT = { 1: "ទូរសព្ទគេបដិសេធ/បិទការអនុញ្ញាតទីតាំងសម្រាប់ browser (iPhone៖ Settings > Privacy > Location Services > Safari Websites)", 2: "ទូរសព្ទរកទីតាំងមិនឃើញ (Location Services បិទ ឬគ្មានសញ្ញា)", 3: "GPS យឺតពេក ឬមិនដំណើរការ", 4: "browser គេមិនអាចផ្ញើទីតាំងបាន (ត្រូវបើកក្នុង Safari/Chrome មិនមែន Messenger/WeChat)", 5: "គេបានបិទទំព័រ (ឬ browser/កម្មវិធីសម្អាតបិទវា) ទីតាំងឈប់" };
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
  const info = h("div", { className: "mu", style: "margin-top:6px" });
  const dur = h("select", { style: "padding:8px" });
  [["30", "កន្លះម៉ោង"], ["60", "១ ម៉ោង"], ["0", "24/7"]].forEach(o => dur.append(h("option", { value: o[0], textContent: o[1] })));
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
  let lmap = null, lmk = null, lci = null;
  const loadLeaflet = () => new Promise((ok, no) => {
    if (window.L) return ok();
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(c);
    const j = document.createElement("script"); j.src = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.js"; j.onload = ok; j.onerror = no; document.head.appendChild(j);
  });
  async function drawMap(l) {
    try {
      await loadLeaflet();
      const p = [l.lat, l.lon];
      if (!lmap) { lmap = L.map(mDiv).setView(p, 17); L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(lmap); }
      lmap.setView(p, 17);
      if (lmk) lmk.setLatLng(p); else lmk = L.marker(p).addTo(lmap);
      if (lci) { lci.setLatLng(p); lci.setRadius(l.acc || 0); } else lci = L.circle(p, { radius: l.acc || 0 }).addTo(lmap);
      setTimeout(() => lmap.invalidateSize(), 200);
    } catch (e) { mPlace.textContent = "ផែនទីមិនទាន់ផ្ទុក · ចុចតំណ Google Maps ខាងលើ"; }
  }
  let mapId = null, mapKey = "";
  const msg = h("div", { className: "mu", style: "margin-top:6px" });
  const card = h("div", { className: "card", id: "sh-phone" },
    h("h3", { textContent: "📞 តាមដានលេខទូរស័ព្ទ (ដោយការយល់ព្រម)" }),
    sel,
    h("div", { className: "row", style: "margin-top:6px" }, inp, bChk),
    info,
    h("div", { className: "row", style: "margin-top:8px" }, dur, bMake),
    h("div", { className: "row", style: "margin-top:8px" }, lblIn, bLink),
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
    const label = lblIn.value.trim();
    if (!label) return say("ដាក់ស្លាកជាមុន (ឧ. ម៉ាក់)");
    if (!tk()) return say("ត្រូវចូល Google ជាមុន");
    try {
      const j = await call("/request", { label, minutes: +dur.value });
      const b = (base.value.trim() || api()).replace(/\/+$/, "");
      tokPut(j.id, j.token); out.value = b + j.path; lastPhone = "";
      say(/localhost|127\./.test(b) ? "⚠ តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ហើយដាក់អាសយដ្ឋានខាងលើ។" : "បានបង្កើត។ ជ្រើសកម្មវិធីខាងក្រោម ដើម្បីផ្ញើតំណ (បង្ហាញតែលើកនេះ)។");
      refresh();
    } catch (e) { say("កំហុស: " + e.message); }
  };
  bMake.onclick = async () => {
    const phone = check(); if (!phone) return;
    if (!tk()) return say("ត្រូវចូល Google ជាមុន");
    try {
      const j = await call("/request", { phone, minutes: +dur.value });
      const b = (base.value.trim() || api()).replace(/\/+$/, "");
      try { localStorage.setItem("cai:rqbase", JSON.stringify(base.value.trim())); } catch (e) {}
      tokPut(j.id, j.token); out.value = b + j.path; lastPhone = phone;
      say(/localhost|127\./.test(b) ? "⚠ តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel (bash ai.sh tunnel) ហើយដាក់អាសយដ្ឋានខាងលើ។ ផ្ញើតំណទៅម្ចាស់លេខដោយខ្លួនឯង។" : "បានបង្កើត។ ចម្លងហើយផ្ញើទៅម្ចាស់លេខ (បង្ហាញតែលើកនេះ)។");
      refresh();
    } catch (e) { say(e.message === "exists" ? "មានសំណើសម្រាប់លេខនេះរួចហើយ។ បញ្ឈប់ ឬលុបវាជាមុន ទើបបង្កើតថ្មីបាន។" : "កំហុស: " + e.message); }
  };
  bCopy.onclick = async () => {
    if (!out.value) return;
    if (/localhost|127\./.test(out.value)) return say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។");
    try { if (navigator.share) await navigator.share({ title: "KHOEM-AI", text: SMS() + out.value }); else { await navigator.clipboard.writeText(out.value); say("បានចម្លង"); } } catch (e) {}
  };
  let lastPhone = "";
  const sendSms = (phone, link) => { location.href = "sms:" + String(phone).replace(/\s/g, "") + "?body=" + encodeURIComponent(SMS(myName || "Someone") + link); };
  const bSms = document.createElement("button");
  bSms.className = bCopy.className; bSms.style.cssText = bCopy.style.cssText;
  bSms.textContent = "💬 SMS";
  bCopy.after(bSms);
  const okLink = () => {
    if (!out.value) { say("បង្កើតតំណជាមុន"); return ""; }
    if (/localhost|127\./.test(out.value)) { say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។"); return ""; }
    if (!/\/rq\/[\w-]{32}$/.test(out.value)) { say("តំណមិនពេញ (ត្រូវមាន /rq/...)។ ចុច បង្កើតតំណសុំទីតាំង ម្តងទៀត។"); return ""; }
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
  const shareRow = h("div", { className: "row", style: "margin-top:6px;gap:6px;flex-wrap:wrap" });
  APPS.forEach(([name, mk]) => shareRow.append(h("button", { textContent: name, onclick: () => { const l = okLink(); if (!l) return; openApp(mk(SMS(), l, lastPhone || "")); say("បើក " + name + " · ជ្រើសអ្នកទទួល ហើយចុចផ្ញើ"); } })));
  shareRow.append(h("button", { textContent: "WeChat", onclick: async () => { const l = okLink(); if (!l) return; try { await navigator.clipboard.writeText(SMS() + l); say("បានចម្លងសារ · បិទភ្ជាប់ក្នុង WeChat"); } catch (e) { say("ចម្លងមិនបាន · ចម្លងតំណដោយដៃ"); } location.href = "weixin://"; } }));
  shareRow.prepend(h("button", { textContent: "📤 ចែករំលែក · ជ្រើសកម្មវិធីណាក៏បាន", onclick: async () => { const l = okLink(); if (!l) return; try { if (navigator.share) await navigator.share({ title: "KHOEM-AI", text: SMS() + l }); else { await navigator.clipboard.writeText(SMS() + l); say("បានចម្លង · បិទភ្ជាប់ក្នុងកម្មវិធីណាក៏បាន"); } } catch (e) { if (e && e.name !== "AbortError") { try { await navigator.clipboard.writeText(SMS() + l); say("ចែករំលែកមិនបាន · បានចម្លងសារ"); } catch (e2) {} } } } }));
  bCopy.parentNode.after(shareRow);
  bSms.onclick = () => {
    if (!out.value) return say("បង្កើតតំណជាមុន");
    if (/localhost|127\./.test(out.value)) return say("តំណនេះបើកបានតែលើទូរស័ព្ទបង។ ត្រូវប្រើ tunnel ជាមុន ទើបគេបើកបាន។");
    if (!/\/rq\/[\w-]{32}$/.test(out.value)) return say("តំណមិនពេញ (ត្រូវមាន /rq/...)។ ចុច បង្កើតតំណសុំទីតាំង ម្តងទៀត។");
    sendSms(lastPhone, out.value);
  };
  const bClear = h("button", { textContent: "🗑 លុបប្រវត្តិដែលចប់ហើយ" });
  list.before(bClear);
  bClear.onclick = async () => {
    let j; try { j = await call("/requests"); } catch (e) { return say(e.message); }
    const dead = j.requests.filter(r => r.state === "ended" || r.state === "declined");
    if (!dead.length) return say("គ្មានអ្វីត្រូវលុបទេ");
    if (!confirm("លុប " + dead.length + " ធាតុដែលចប់ ឬត្រូវបានបដិសេធ? (សំណើដែលកំពុងដំណើរការមិនត្រូវលុបទេ)")) return;
    for (const r of dead) { try { await call("/request/remove", { id: r.id }); tokPut(r.id, null); } catch (e) {} }
    say("បានលុប " + dead.length + " ធាតុ"); refresh();
  };
  const tkI = ok => { if (!ok) return document.createElement("span"); const n = "http://www.w3.org/2000/svg", v = document.createElementNS(n, "svg"), q = document.createElementNS(n, "path"); v.setAttribute("viewBox", "0 0 24 24"); v.setAttribute("class", "tkm " + (ok ? "on" : "off")); q.setAttribute("d", ok ? "M4 12.5l5 5L20 6.5" : "M5 5l14 14M19 5L5 19"); v.append(q); return v; };
  const ST = { pending: "រង់ចាំគេយល់ព្រម", granted: "បានយល់ព្រម", declined: "គេបដិសេធ", ended: "ផុតកំណត់/បញ្ឈប់" };
  const gm = l => "https://www.google.com/maps?q=" + l.lat + "," + l.lon;
  const place = {};
  function paintMap(r) {
    const l = r && r.loc;
    if (!l) { mapBox.style.display = "none"; return; }
    mapBox.style.display = "block";
    mInfo.textContent = "📍 " + (r.phone || r.label || "link") + " · " + ago(l.t) + " · ±" + Math.round(l.acc) + "ម · " + l.lat.toFixed(5) + ", " + l.lon.toFixed(5);
    mLinks.textContent = "";
    mLinks.append(h("a", { href: gm(l), target: "_blank", rel: "noopener noreferrer", textContent: "Google Maps" }),
      h("a", { href: "https://www.openstreetmap.org/?mlat=" + l.lat + "&mlon=" + l.lon + "#map=18/" + l.lat + "/" + l.lon, target: "_blank", rel: "noopener noreferrer", textContent: "OpenStreetMap" }),
      h("button", { textContent: "ឈ្មោះទីកន្លែង", onclick: async () => {
        const k = l.lat.toFixed(4) + "," + l.lon.toFixed(4);
        if (place[k]) { mPlace.textContent = place[k]; return; }
        mPlace.textContent = "កំពុងរក...";
        try {
          const j = await (await fetch("https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=18&accept-language=km,en&lat=" + l.lat + "&lon=" + l.lon)).json();
          place[k] = j.display_name ? "ប្រហែល៖ " + j.display_name + " (ពី OpenStreetMap · ការប៉ាន់ស្មាន មិនមែនការបញ្ជាក់)" : "រកឈ្មោះមិនបាន (មានតែកូអរដោនេ)"; mPlace.textContent = place[k];
        } catch (e) { mPlace.textContent = "រកឈ្មោះមិនបាន"; }
      } }));
    const key = r.id + "|" + l.lat + "|" + l.lon;
    if (key !== mapKey) {
      mapKey = key; mPlace.textContent = place[l.lat.toFixed(4) + "," + l.lon.toFixed(4)] || "";
      drawMap(l);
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
          h("span", { className: "mu", textContent: ST[r.state] + (r.dev ? " · " + r.dev : "") + (r.granted ? " " + fmt(r.granted) : "") + " · " + (r.until ? "ដល់ " + fmt(r.until) : "24/7 ដល់បងបិទ") + (r.fault && (!l || r.fault.t > l.t) ? " · ⚠ " + (r.fault.code === 5 ? "" : "គេបើកតំណ តែ GPS មិនបានផ្ញើ៖ ") + (FAULT[r.fault.code] || "កំហុស") : "") + (l && r.state === "granted" && Date.now() - l.t > 120000 ? " · ចាំគេបើកទំព័រវិញ (បានយល់ព្រមរួចហើយ · ចុងក្រោយ " + ago(l.t) + ")" : "") + (l ? " · " + l.lat.toFixed(5) + ", " + l.lon.toFixed(5) + " ±" + Math.round(l.acc) + "ម · ទទួល " + fmt(l.t) + " (" + ago(l.t) + ")" : "") })));
      const btns = h("span");
      if (l) btns.append(h("button", { textContent: "ផែនទី", onclick: () => { mapId = r.id; paintMap(r); mapBox.scrollIntoView({ behavior: "smooth", block: "center" }); } }));
      const tkn = tokGet()[r.id];
      if ((r.state === "pending" || r.state === "granted") && tkn) {
        const lk = baseUrl() + "/rq/" + tkn;
        if (r.state === "pending") btns.append(h("button", { textContent: "💬", title: r.state === "granted" ? "ផ្ញើតំណម្តងទៀតឲ្យគេបើកវិញ (គេអនុញ្ញាតរួច មិនសួរទៀត)" : "ផ្ញើ SMS ម្តងទៀត", onclick: () => /localhost|127\./.test(lk) ? say("ត្រូវដាក់អាសយដ្ឋាន tunnel ជាមុន") : (out.value = lk, lastPhone = r.phone, shareRow.scrollIntoView({ behavior: "smooth", block: "center" }), say("ជ្រើសកម្មវិធីខាងលើ ដើម្បីផ្ញើតំណនេះ")) }));
        btns.append(h("button", { textContent: "📋", title: "ចម្លងតំណ", onclick: async () => { out.value = lk; lastPhone = r.phone; try { await navigator.clipboard.writeText(lk); say("បានចម្លងតំណ"); } catch (e) { say("តំណនៅក្នុងប្រអប់ខាងលើ"); } } }));
      } else if (r.state === "pending") btns.append(h("span", { className: "mu", textContent: "តំណបាត់ (បង្កើតថ្មី)" }));
      if (r.state === "pending" || r.state === "granted") btns.append(h("button", { textContent: "បញ្ឈប់", onclick: async () => { try { await call("/request/stop", { id: r.id }); } catch (e) { say(e.message); } refresh(); } }));
      btns.append(h("button", { textContent: "🗑", onclick: async () => { if (!confirm("លុបធាតុនេះ?")) return; try { await call("/request/remove", { id: r.id }); tokPut(r.id, null); } catch (e) { say(e.message); } refresh(); } }));
      row.append(btns); list.append(row);
    });
    if (!j.requests.length) list.append(h("div", { className: "mu", textContent: "មិនទាន់មាន" }));
    let pick = j.requests.find(x => x.id === mapId && x.loc);
    if (!pick) { pick = j.requests.filter(x => x.loc).sort((a, b) => b.loc.t - a.loc.t)[0] || null; mapId = pick ? pick.id : null; }
    paintMap(pick);
  }
  setInterval(() => { const v = document.getElementById("v-share"); if (v && !v.classList.contains("hide")) refresh(); }, 20000);
  document.addEventListener("click", () => setTimeout(refresh, 400), true);
  refresh();
})();
