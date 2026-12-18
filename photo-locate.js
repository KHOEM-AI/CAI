(() => {
  if (window.__phLoc) return; window.__phLoc = 1;
  const x = document.createElement("script");
  x.src = "https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/full.umd.js";
  document.head.appendChild(x);
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;right:12px;bottom:120px;z-index:9999;font:14px sans-serif;max-width:92vw";
  d.innerHTML = `<button id="phT" style="font-size:22px;border-radius:50%;width:48px;height:48px;border:0;box-shadow:0 2px 8px #0005;float:right">🔢</button>
  <div id="phB" style="display:none;clear:both;background:#fff;color:#111;padding:10px;border-radius:12px;box-shadow:0 2px 12px #0006;margin-top:6px;width:280px;max-height:70vh;overflow:auto">
    <input id="phId" placeholder="លេខរូបថត" style="width:100%;padding:8px;box-sizing:border-box">
    <input id="phF" type="file" accept="image/*" style="width:100%;margin:6px 0">
    <button id="phA" style="padding:8px">🔍 វិភាគ</button>
    <button id="phG" style="padding:8px">📍 ថតនៅទីណា</button>
    <div id="phC" style="margin-top:8px;line-height:1.5"></div>
    <div id="phM" style="display:none;margin-top:6px">
      <button id="phD" style="padding:8px;width:100%">📱 ប្រើទីតាំងទូរស័ព្ទឥឡូវ</button>
      <input id="phQ" placeholder="វាយឈ្មោះកន្លែង" style="width:100%;padding:8px;box-sizing:border-box;margin-top:6px">
      <button id="phQb" style="padding:8px;width:100%;margin-top:4px">🔎 ស្វែងរកឈ្មោះ</button>
      <div style="margin-top:6px;font-size:12px">ឬចុចលើផែនទីខាងក្រោម៖</div>
      <div id="phMap" style="height:200px;margin-top:4px;border-radius:8px"></div>
      <div id="phP" style="margin-top:6px"></div>
      <button id="phSv" style="padding:8px;width:100%;margin-top:4px;display:none">💾 រក្សាទុក (ប៉ាន់ស្មាន)</button>
    </div>
    <div id="phR" style="margin-top:6px;word-break:break-all"></div></div>`;
  document.body.appendChild(d);
  const $ = i => document.getElementById(i);
  const say = t => $("phR").textContent = t;
  const unk = "មិនទាន់ដឹង";
  let pick = null, mini = null, mk = null;
  const loadLeaflet = () => new Promise(ok => {
    if (window.L) return ok();
    const l = document.createElement("link"); l.rel = "stylesheet";
    l.href = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css"; document.head.appendChild(l);
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js"; s.onload = ok; document.head.appendChild(s);
  });
  const setPick = (lat, lon, src) => {
    pick = { lat, lon, src };
    $("phP").textContent = `ជ្រើស: ${lat.toFixed(5)}, ${lon.toFixed(5)} (${src})`;
    $("phSv").style.display = "block";
    if (mini) { mini.setView([lat, lon], 17); if (mk) mk.setLatLng([lat, lon]); else mk = L.marker([lat, lon]).addTo(mini); }
  };
  const showManual = async () => {
    $("phM").style.display = "block";
    await loadLeaflet();
    if (!mini) {
      mini = L.map("phMap").setView([11.5564, 104.9282], 13);
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "© OpenStreetMap" }).addTo(mini);
      mini.on("click", e => setPick(e.latlng.lat, e.latlng.lng, "manual"));
    }
    setTimeout(() => mini.invalidateSize(), 200);
  };
  const save = async (lat, lon, src, name) => {
    const id = $("phId").value.trim();
    if (!id) return say("ដាក់លេខរូបថតជាមុន");
    const r = await fetch(`/photo/add?id=${encodeURIComponent(id)}&lat=${lat}&lon=${lon}&name=${encodeURIComponent((name || "") + "|" + src)}`);
    say(r.ok ? `✅ រក្សាទុក ${id} (${src === "exif" || src === "device" ? "មានភស្តុតាង" : "ប៉ាន់ស្មាន"})` : "រក្សាទុកមិនបាន");
  };
  $("phT").onclick = () => { const b = $("phB"); b.style.display = b.style.display === "none" ? "block" : "none"; };
  $("phA").onclick = async () => {
    const f = $("phF").files[0];
    if (!f) return say("ជ្រើសរូបជាមុន");
    let m = null;
    try { m = await exifr.parse(f, { gps: true, tiff: true, exif: true }); } catch (e) {}
    const g = m && m.latitude != null ? m : null;
    const dt = m && (m.DateTimeOriginal || m.CreateDate);
    const phone = m && (m.Make || m.Model) ? `${m.Make || ""} ${m.Model || ""}`.trim() : null;
    const hasCam = !!(m && (m.Make || m.Model));
    const sw = m && m.Software ? String(m.Software) : "";
    const noExif = !m || !Object.keys(m).length;
    const shot = /screenshot/i.test(f.name) || /\.png$/i.test(f.name) || (!hasCam && /^(android|[A-Z]{2}\d[A-Z]\.)/.test(sw));
    const fmt = t => new Date(t).toLocaleString();
    let tl;
    if (dt && hasCam) tl = fmt(dt) + " (ទុកចិត្តបាន)";
    else if (dt) tl = fmt(dt) + " (ម៉ោងបង្កើតឯកសារ មិនមែនពេលថត)";
    else tl = fmt(f.lastModified) + " (ម៉ោងកែឯកសារ មិនមែនពេលថត)";
    let status, tip = "";
    if (g) status = "មានភស្តុតាង (EXIF GPS)";
    else if (hasCam && dt) { status = "រូបថតពិត តែគ្មាន GPS"; tip = "ម្ចាស់បិទ Location tags ឬកម្មវិធីលុប GPS។ សួរម្ចាស់ផ្ញើរូបដើមជា File ឬមើល Google Maps Timeline ម៉ោង " + fmt(dt); }
    else if (shot) { status = "ទំនងជា screenshot ឬរូបរក្សាទុកឡើងវិញ"; tip = "ម៉ោងមិនមែនពេលថត ហើយគ្មានទីតាំង។ ត្រូវរករូបដើម។"; }
    else if (noExif) { status = "ត្រូវបានលុប metadata ទាំងអស់"; tip = "ដឹងទីតាំងពីរូបមិនបានទេ។ សួរប្រភពដើម។"; }
    else { status = "មិនទាន់មានភស្តុតាងគ្រប់គ្រាន់"; tip = "មាន EXIF ខ្លះ តែគ្មាន GPS។"; }
    $("phC").innerHTML = `<b>Photo Origin Analysis</b><br>
      • GPS: ${g ? g.latitude.toFixed(5) + ", " + g.longitude.toFixed(5) : unk}<br>
      • ម៉ោង: ${tl}<br>
      • ទូរស័ព្ទថត: ${phone || unk}<br>
      • <b>ស្ថានភាព: ${status}</b><br>${tip ? "• " + tip : ""}`;
    if (g) { await save(g.latitude, g.longitude, "exif", f.name); $("phM").style.display = "none"; }
    else { say("រូបគ្មាន GPS ជ្រើសវិធីខាងក្រោម (រក្សាទុកជា ប៉ាន់ស្មាន)"); showManual(); }
  };
  $("phD").onclick = () => {
    say("កំពុងរកទីតាំងទូរស័ព្ទ...");
    navigator.geolocation.getCurrentPosition(
      p => { say("ទីតាំងទូរស័ព្ទ ត្រូវប្រើបើបងនៅកន្លែងថតពិត"); setPick(p.coords.latitude, p.coords.longitude, "device"); },
      e => say("មិនបានទីតាំងទូរស័ព្ទ: " + e.message), { enableHighAccuracy: true, timeout: 15000 });
  };
  $("phQb").onclick = async () => {
    const q = $("phQ").value.trim(); if (!q) return;
    try {
      const r = await fetch("/geocode?q=" + encodeURIComponent(q));
      const j = await r.json();
      const a = Array.isArray(j) ? j[0] : (j.results ? j.results[0] : j);
      const lat = Number(a && (a.lat ?? a.latitude)), lon = Number(a && (a.lon ?? a.lng ?? a.longitude));
      if (!isFinite(lat) || !isFinite(lon)) return say("រកមិនឃើញឈ្មោះនេះ (ឬត្រូវចូលគណនី)");
      setPick(lat, lon, "manual");
    } catch (e) { say("កំហុស: " + e.message); }
  };
  $("phSv").onclick = () => pick && save(pick.lat, pick.lon, pick.src, $("phF").files[0]?.name);
  $("phG").onclick = async () => {
    const id = $("phId").value.trim();
    if (!id) return say("ដាក់លេខរូបថត");
    const r = await fetch("/photo?id=" + encodeURIComponent(id));
    if (!r.ok) return say("រកមិនឃើញលេខនេះ");
    const { lat, lon, name } = await r.json();
    const src = (String(name || "").split("|")[1]) || "exif";
    const sure = src === "exif" || src === "device";
    say(`📍 ${lat.toFixed(5)}, ${lon.toFixed(5)} · ប្រភព: ${src} · ${sure ? "មានភស្តុតាង" : "ប៉ាន់ស្មាន"}`);
    const m = window.map;
    if (m && m.setView) {
      m.setView([lat, lon], 18);
      if (window.L) L.marker([lat, lon]).addTo(m).bindPopup(`#${id} · ${src} · ${sure ? "ភស្តុតាង" : "ប៉ាន់ស្មាន"}`).openPopup();
    } else window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`);
  };
})();
