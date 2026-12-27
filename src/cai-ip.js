(() => {
  const at = document.getElementById("gmap"); if (!at || document.getElementById("gip")) return;
  const T = {
    km: { iptitle: "ទីតាំង IP (ប្រហែល)", legend: "ផែនទី៖ Pin ខៀវ = IP · ចំណុចបៃតង = GPS", gtitle: "GPS ទូរស័ព្ទ", gnote: "អានតែពេលចុចប៊ូតុង មិនផ្ញើទៅ ipwho.is ហើយមិនរក្សាទុក។ ផែនទីទាញពី OpenStreetMap តាមតំបន់ដែលបង្ហាញ។", greset: "ត្រឡប់ទៅ GPS", gget: "📍 រក GPS", gupd: "🔄 Update GPS", gwait: "កំពុងរក GPS…", gacc: "ភាពសុក្រិត (ឧបករណ៍ប៉ាន់ស្មាន មិនធានា)៖ ", gdiff: "GPS និង IP ឃ្លាតគ្នាប្រហែល ", gdeny: "អ្នកមិនបានអនុញ្ញាតទីតាំង", gunav: "មិនមានទិន្នន័យ GPS", gslow: "GPS ប្រើពេលយូរពេក សូមសាកម្តងទៀត", gnone: "ប្រើ GPS មិនបាន ត្រូវបើកតាម HTTPS ឬ localhost", nomap: "គ្មានកូអរដោនេពី IP ដូច្នេះមិនដាក់ Pin IP", approx: "Pin ជាទីតាំងប្រហែលតាម IP មិនមែន GPS ពិតទេ។ ផែនទីទាញពី OpenStreetMap។", reset: "ត្រឡប់ទៅ Pin", mapfail: "បើកផែនទីមិនបាន", ip: "IP", ask: "ដើម្បីរក IP កម្មវិធីត្រូវផ្ញើ Public IP របស់អ្នក (និង IP ដែលអ្នកស្វែងរក) ទៅ ipwho.is។ អ្នកយល់ព្រមទេ?", agree: "យល់ព្រម ហើយរក", revoke: "ដកការយល់ព្រម", ph: "IP (ឧ. 8.8.8.8)", nocopy: "ចម្លងស្វ័យប្រវត្តិមិនបាន សូមចុចឱ្យជាប់លើ IP ខាងក្រោម ហើយចម្លង", nosave: "រក្សាទុកមិនបាន browser អាចបិទការរក្សាទុក ឬអស់ទំហំ", manual: "នេះជា IP ដែលស្វែងរកដោយដៃ មិនរក្សាក្នុងប្រវត្តិទេ។ ចង់ឃើញប្រវត្តិ សូមទុកប្រអប់ទទេ ហើយចុច 🔍", bad: "IP មិនត្រឹមត្រូវ", on: "browser ថាបានភ្ជាប់", off: "browser ថាផ្ដាច់", local: "ប្រវត្តិទុកតែក្នុងឧបករណ៍នេះ មិនផ្ញើទៅណាទេ។", org: "អង្គភាព", net: "បណ្ដាញ", keep: "ចាំប្រវត្តិ IP ខ្ញុំ ក្នុងឧបករណ៍នេះ", changed: "IP បានប្ដូរ ពីមុន៖ ", type: "ប្រភេទ", area: "តំបន់", tz: "ម៉ោងតំបន់", cc: "ប្រទេស", city: "ទីក្រុង (ប្រហែល)", isp: "ក្រុមហ៊ុនអ៊ីនធឺណិត", copy: "ចម្លង IP", done: "បានចម្លង", wait: "កំពុងរក…", fail: "រក IP មិនបាន សូមពិនិត្យអ៊ីនធឺណិត", note: "ទីក្រុងតាម IP អាចខុស មិនមែនទីតាំងពិតទេ។ ពេលចុច IP របស់អ្នកត្រូវបានផ្ញើទៅ ipwho.is។" },
    en: { iptitle: "IP location (approx.)", legend: "Map: blue pin = IP · green dot = GPS", gtitle: "Phone GPS", gnote: "Read only when you tap. Not sent to ipwho.is and not saved. Map tiles for the shown area come from OpenStreetMap.", greset: "Back to GPS", gget: "📍 Get GPS", gupd: "🔄 Update GPS", gwait: "Finding GPS…", gacc: "Accuracy (device estimate, not guaranteed): ", gdiff: "GPS and IP are about this far apart: ", gdeny: "Location permission was denied", gunav: "No GPS position available", gslow: "GPS timed out, try again", gnone: "GPS needs HTTPS or localhost", nomap: "The IP has no coordinates, so there is no IP pin", approx: "The pin is an approximate IP position, not real GPS. Map tiles come from OpenStreetMap.", reset: "Reset view", mapfail: "Could not open the map", ip: "IP", ask: "To look up an IP, your public IP (and any IP you search) is sent to ipwho.is. Do you agree?", agree: "Agree and look up", revoke: "Withdraw consent", ph: "IP (e.g. 8.8.8.8)", nocopy: "Could not copy. Long-press the IP below and copy it.", nosave: "Could not save. The browser may block storage or be full.", manual: "This is an address you searched; it is not saved. Leave the box empty and tap 🔍 to see your history.", bad: "Not a valid IP address", on: "browser says connected", off: "browser says offline", local: "History stays on this device and is not sent anywhere.", org: "Organization", net: "Network", keep: "Keep my IP history on this device", changed: "Your IP changed, before: ", type: "Type", area: "Region", tz: "Time zone", cc: "Country", city: "City (approx.)", isp: "Internet provider", copy: "Copy IP", done: "Copied", wait: "Looking up…", fail: "Lookup failed, check your internet", note: "The city from an IP can be wrong; it is not your real position. Tapping sends your IP to ipwho.is." },
    zh: { iptitle: "IP 位置（大约）", legend: "地图：蓝色图钉 = IP · 绿色圆点 = GPS", gtitle: "手机 GPS", gnote: "仅在点击时读取，不会发送给 ipwho.is，也不保存。所显示区域的地图来自 OpenStreetMap。", greset: "回到 GPS", gget: "📍 获取 GPS", gupd: "🔄 更新 GPS", gwait: "正在定位…", gacc: "精度（设备估计，不作保证）：", gdiff: "GPS 与 IP 位置大约相距 ", gdeny: "定位权限被拒绝", gunav: "没有 GPS 数据", gslow: "GPS 超时，请重试", gnone: "GPS 需要 HTTPS 或 localhost", nomap: "IP 没有坐标，因此不显示 IP 图钉", approx: "图钉只是根据 IP 估计的位置，并非真实 GPS。地图来自 OpenStreetMap。", reset: "重置视图", mapfail: "无法打开地图", ip: "IP", ask: "查询 IP 需要把你的公网 IP（以及你搜索的 IP）发送给 ipwho.is。你同意吗？", agree: "同意并查询", revoke: "撤回同意", ph: "IP（例如 8.8.8.8）", nocopy: "无法自动复制，请长按下面的 IP 手动复制。", nosave: "保存失败，浏览器可能禁止存储或空间已满。", manual: "这是手动查询的地址，不会保存。清空输入框并点击 🔍 查看历史。", bad: "IP 地址无效", on: "浏览器显示已连接", off: "浏览器显示离线", local: "历史记录仅保存在本机，不会发送到任何地方。", org: "组织", net: "网络", keep: "在本机保存我的 IP 历史", changed: "IP 已变化，之前：", type: "类型", area: "地区", tz: "时区", cc: "国家", city: "城市（大约）", isp: "网络运营商", copy: "复制 IP", done: "已复制", wait: "查询中…", fail: "查询失败，请检查网络", note: "根据 IP 判断的城市可能有误，并非真实位置。点击后你的 IP 会发送给 ipwho.is。" }
  };
  const t = () => { let l = "km"; try { l = localStorage.getItem("cai:lang") || "km"; } catch (e) {} return T[l] || T.en; };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const b = el("button"); b.id = "gip";
  b.innerHTML = '<svg aria-hidden="true"><use href="#i-globe"/></svg> IP';
  at.parentNode.append(b);
  const box = el("div", "", "card"); box.hidden = true; at.parentNode.after(box);
  let data = null, mine = false, unsaved = false, state = "", prev = "", agreed = false, pending = "";
  const inp = el("input"); inp.type = "text"; inp.placeholder = t().ph; inp.style.cssText = "flex:1;min-width:140px";
  const go = el("button", "🔍"); const form = el("div", "", "row"); form.style.marginTop = "8px"; const msg = el("div", "", "warn"); form.append(inp, go, msg);
  const valid = q => /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/.test(q) || (q.includes(":") && /^[0-9a-fA-F:.]{2,45}$/.test(q) && (() => { try { new URL("http://[" + q + "]/"); return true; } catch (e) { return false; } })());
  const HK = "cai:iphist";
  const readH = () => { try { const v = JSON.parse(localStorage.getItem(HK)); return Array.isArray(v) ? v.filter(x => x && typeof x.ip === "string" && valid(x.ip) && typeof x.t === "number" && x.t > 0 && x.t <= 8.64e15) : null; } catch (e) { return null; } };
  const writeH = v => { try { if (v) localStorage.setItem(HK, JSON.stringify(v)); else localStorage.removeItem(HK); return true; } catch (e) { return false; } };
  const history = L => {
    let h = readH();
    if (h && mine && (!h.length || h[h.length - 1].ip !== data.ip)) {
      if (h.length) prev = h[h.length - 1].ip;
      const next = h.concat({ ip: data.ip, t: Date.now() }).slice(-20); if (writeH(next)) h = next; else unsaved = true;
    }
    if (prev) box.append(el("div", L.changed + prev, "warn"));
    const lab = el("label"), ck = el("input"); ck.type = "checkbox"; ck.checked = !!h; lab.append(ck, el("span", L.keep));
    ck.onchange = () => { unsaved = !writeH(ck.checked ? (mine ? [{ ip: data.ip, t: Date.now() }] : []) : null); draw(); };
    box.append(lab, el("div", L.local, "mu"));
    if (unsaved) box.append(el("div", L.nosave, "warn")); unsaved = false;
    (h || []).slice(-5).reverse().forEach(x => box.append(el("div", new Date(x.t).toLocaleString() + " · " + x.ip, "mu")));
  };
  let map = null, drawn = 0;
  const drop = () => { drawn++; making = false; marks = []; if (map) { map.remove(); map = null; } };
  const coord = (v, max) => typeof v === "number" && Number.isFinite(v) && Math.abs(v) <= max;
  let lib = null;
  const leaflet = () => window.L ? Promise.resolve(window.L) : lib || (lib = new Promise((ok, no) => {
    const c = document.createElement("link"); c.rel = "stylesheet"; c.href = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(c);
    const j = document.createElement("script"); j.src = "vendor/jsdelivr/leaflet@1.9.4/dist/leaflet.js"; j.onload = () => ok(window.L); j.onerror = e => { lib = null; c.remove(); j.remove(); no(e); }; document.head.appendChild(j);
  }));
  let gps = null, gerr = "", busy = false, turn = 0, gsec = null, gview = null, greset = null, making = false, marks = [];
  const forget = () => { turn++; gps = null; gerr = ""; busy = false; };
  const km = (a, b) => { const r = Math.PI / 180, h = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2; return 12742 * Math.asin(Math.min(1, Math.sqrt(h))); };
  const ipAt = () => data && coord(data.latitude, 90) && coord(data.longitude, 180) ? [data.latitude, data.longitude] : null;
  const zoom = () => gps.acc > 2000 ? 11 : gps.acc > 200 ? 14 : 16;
  const home = () => {
    if (!map) return;
    const ip = ipAt(), me = gps && [gps.lat, gps.lon];
    if (ip && me) map.fitBounds([ip, me], { padding: [30, 30], maxZoom: 15 }); else if (ip) map.setView(ip, 10); else if (me) map.setView(me, zoom());
  };
  const gpsMap = () => {
    if (making || !gview) return;
    const n = drawn, view = gview; making = true; view.hidden = false; view.textContent = "";
    leaflet().then(M => {
      if (n !== drawn) return;
      making = false; if (!gps) return;
      try {
        map = M.map(view).setView([gps.lat, gps.lon], zoom());
        M.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      } catch (e) { if (map) { map.remove(); map = null; } throw e; }
      greset.hidden = false; mark();
    }).catch(() => { if (n !== drawn) return; making = false; view.textContent = t().mapfail; });
  };
  const gpsSection = () => {
    gsec = el("div"); gsec.style.marginTop = "12px";
    gview = el("div", "", "rqmap"); gview.hidden = true; gview.style.cssText = "height:260px;border-radius:12px;margin-top:8px";
    greset = el("button", t().greset); greset.hidden = true; greset.onclick = home;
    box.append(gsec, gview, greset); paintGps();
  };
  const mark = () => {
    marks.forEach(m => m.remove()); marks = [];
    if (!gps) return;
    if (!map) { if (!ipAt()) gpsMap(); return; }
    const me = [gps.lat, gps.lon];
    try {
      if (gps.acc !== null) marks.push(window.L.circle(me, { radius: gps.acc, color: "#16a34a", weight: 1 }).addTo(map));
      marks.push(window.L.circleMarker(me, { radius: 8, color: "#16a34a", fillOpacity: 0.9 }).addTo(map));
      home();
    } catch (e) {}
  };
  const paintGps = () => {
    const L = t(), y = el("button", gps ? L.gupd : L.gget);
    gsec.textContent = ""; y.disabled = busy; y.onclick = locate;
    gsec.append(el("b", L.gtitle), el("div", L.gnote, "mu"), y);
    if (busy) gsec.append(el("div", L.gwait, "mu"));
    if (gerr) gsec.append(el("div", L[gerr], "warn"));
    if (gps) {
      gsec.append(el("div", "Latitude " + gps.lat.toFixed(5) + " · Longitude " + gps.lon.toFixed(5), "mu"), el("div", L.gacc + (gps.acc === null ? "—" : "±" + Math.round(gps.acc) + " m") + " · " + new Date(gps.t).toLocaleTimeString(), "mu"));
      const ip = ipAt(); if (ip) { const d = km(ip, [gps.lat, gps.lon]); gsec.append(el("div", L.gdiff + (d < 1 ? Math.round(d * 1000) + " m" : d.toFixed(1) + " km"), "warn"), el("div", L.legend, "mu")); }
    }
    mark();
  };
  const locate = () => {
    if (busy) return;
    if (!navigator.geolocation || window.isSecureContext === false) { gerr = "gnone"; return paintGps(); }
    const own = ++turn;
    const end = err => { if (own !== turn) return; busy = false; gerr = err; paintGps(); };
    busy = true; gerr = ""; paintGps();
    navigator.geolocation.getCurrentPosition(p => {
      if (own !== turn) return;
      const c = p && p.coords;
      if (!c || !coord(c.latitude, 90) || !coord(c.longitude, 180)) return end("gunav");
      gps = { lat: c.latitude, lon: c.longitude, acc: Number.isFinite(c.accuracy) && c.accuracy >= 0 ? c.accuracy : null, t: Date.now() };
      end("");
    }, e => end(e && e.code === 1 ? "gdeny" : e && e.code === 3 ? "gslow" : "gunav"), { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  };
  const showMap = L => {
    const mine_ = drawn, lat = data.latitude, lon = data.longitude;
    if (!coord(lat, 90) || !coord(lon, 180)) return box.append(el("div", L.nomap, "mu"));
    const at = [lat, lon], view = el("div", "", "rqmap"), reset = el("button", L.reset);
    view.style.cssText = "height:260px;border-radius:12px;margin-top:8px";
    box.append(el("div", "Latitude " + lat.toFixed(4) + " · Longitude " + lon.toFixed(4), "mu"), el("div", L.approx, "warn"), view, reset);
    leaflet().then(M => {
      if (mine_ !== drawn) return;
      try {
      map = M.map(view).setView(at, 10);
      M.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
      M.marker(at).addTo(map);
      reset.onclick = home;
      } catch (e) { if (map) { map.remove(); map = null; } throw e; }
      mark();
    }).catch(() => { view.textContent = L.mapfail; });
  };
  const draw = () => {
    if (!data) return;
    const L = t(); drop(); box.textContent = "";
    [[L.ip, data.ip], [L.type, data.type], [L.cc, data.country], [L.area, data.region], [L.tz, data.timezone && data.timezone.id], [L.city, data.city], [L.isp, data.connection && data.connection.isp], ["ASN", data.connection && data.connection.asn], [L.org, data.connection && data.connection.org], [L.net, (navigator.onLine ? L.on : L.off) + (navigator.connection && navigator.connection.effectiveType ? " · " + navigator.connection.effectiveType : "")]].forEach(([k, v]) => { const r = el("div", "", "r"); r.append(el("span", k), el("b", (typeof v === "string" && v) || typeof v === "number" ? String(v) : "—")); box.append(r); });
    box.append(el("b", L.iptitle)); showMap(L);
    gpsSection();
    const c = el("button", L.copy);
    const alt = el("div");
    c.onclick = async () => {
      alt.textContent = "";
      try { await navigator.clipboard.writeText(data.ip); c.textContent = L.done; }
      catch (e) {
        const f = el("input"); f.type = "text"; f.readOnly = true; f.value = data.ip; f.style.cssText = "width:100%";
        alt.append(el("div", L.nocopy, "warn"), f);
        try { f.focus(); f.select(); } catch (x) {}
      }
    };
    box.append(c, alt); if (mine) history(L); else box.append(el("div", L.manual, "warn")); const no = el("button", L.revoke);
    no.onclick = () => { agreed = false; try { localStorage.removeItem(OK); } catch (e) {} data = null; forget(); ask(""); };
    box.append(el("div", L.note, "mu"), form, no);
  };
  let ctl = null;
  const failed = () => { drop(); box.textContent = t().fail; box.append(form); gpsSection(); };
  const OK = "cai:ipok";
  const consented = () => { if (agreed) return true; try { return localStorage.getItem(OK) === "1"; } catch (e) { return false; } };
  const ask = q => {
    drop(); state = "ask"; pending = q; box.textContent = ""; go.disabled = false;
    const L = t(), y = el("button", L.agree);
    y.onclick = () => { agreed = true; try { localStorage.setItem(OK, "1"); } catch (e) {} look(pending); };
    box.append(el("div", L.ask, "warn"), y); gpsSection();
  };
  const look = async q => {
    if (!consented()) return ask(q);
    const own = ctl = typeof AbortController === "function" ? new AbortController() : { abort() {} };
    let timer;
    const late = new Promise((_, no) => { timer = setTimeout(() => { own.abort(); no(new Error("timeout")); }, 10000); });
    drop(); forget(); state = "wait"; prev = ""; msg.textContent = ""; box.textContent = t().wait; go.disabled = true;
    try {
      const [r, j] = await Promise.race([fetch("https://ipwho.is/" + encodeURIComponent(q), { signal: own.signal }).then(async r => [r, await r.json()]), late]);
      if (ctl !== own) return;
      if (!r.ok || !j.success || typeof j.ip !== "string" || !valid(j.ip)) throw new Error("lookup");
      data = j; mine = !q; state = "ok"; draw();
    } catch (e) { if (ctl !== own) return; data = null; state = "fail"; failed(); }
    finally { clearTimeout(timer); }
    go.disabled = false;
  };
  b.onclick = () => {
    box.hidden = !box.hidden;
    if (box.hidden) { drop(); forget(); if (ctl) ctl.abort(); ctl = null; go.disabled = false; } else { inp.value = ""; look(""); }
  };
  go.onclick = () => { const q = inp.value.trim(); if (!q || valid(q)) look(q); else msg.textContent = t().bad; };
  addEventListener("cai:lang", () => {
    inp.placeholder = t().ph;
    if (msg.textContent) msg.textContent = t().bad;
    if (state === "wait") box.textContent = t().wait;
    else if (state === "fail") failed();
    else if (state === "ask") ask(pending);
    else draw();
  });
})();
