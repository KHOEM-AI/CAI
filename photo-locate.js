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
    <input id="phF" type="file" accept="image/*" multiple style="width:100%;margin:6px 0">
    <div style="display:flex;gap:4px"><input id="phU" placeholder="តំណរូបផ្ទាល់ (https://...)" style="flex:1;min-width:0;padding:8px"><button id="phUb" style="padding:8px">⬇️</button></div>
    <div style="font-size:12px;margin:4px 0">ជ្រើសបានច្រើនរូប · ទម្លាក់ ឬ Paste រូបពីកម្មវិធីផ្សេងបាន</div>
    <button id="phA" style="padding:8px">🔍 វិភាគ</button>
    <button id="phG" style="padding:8px">📍 ថតនៅទីណា</button>
    <div id="phC" style="margin-top:8px;line-height:1.5"></div>
    <div id="phL" style="display:none;margin-top:6px;font-size:13px">រកប្រភពតាមរូប (បើកហើយបញ្ចូលរូបដដែល)៖
      <a href="https://lens.google.com/" target="_blank" rel="noopener">Google Lens</a> ·
      <a href="https://yandex.com/images/" target="_blank" rel="noopener">Yandex</a> ·
      <a href="https://tineye.com/" target="_blank" rel="noopener">TinEye</a></div>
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
  const save = async (lat, lon, src, name, idOver) => {
    const id = idOver || $("phId").value.trim();
    if (!id) return say("ដាក់លេខរូបថតជាមុន");
    const r = await fetch(`/photo/add?id=${encodeURIComponent(id)}&lat=${lat}&lon=${lon}&name=${encodeURIComponent((name || "") + "|" + src)}`);
    say(r.ok ? `✅ រក្សាទុក ${id} (${src === "exif" || src === "device" ? "មានភស្តុតាង" : "ប៉ាន់ស្មាន"})` : "រក្សាទុកមិនបាន");
  };
  $("phT").onclick = () => { const b = $("phB"); b.style.display = b.style.display === "none" ? "block" : "none"; };
  const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const dimOf = async f => { try { const b = await createImageBitmap(f); const r = { w: b.width, h: b.height }; if (b.close) b.close(); return r; } catch (e) { return null; } };
  const scr = () => { const k = window.devicePixelRatio || 1; return { w: Math.round(screen.width * k), h: Math.round(screen.height * k) }; };
  let lastMeta = null;
  const read = async f => {
    let m = null;
    try { m = await exifr.parse(f, { gps: true, tiff: true, exif: true, xmp: true, iptc: true }); } catch (e) {}
    if (m && !(Number.isFinite(m.latitude) && Number.isFinite(m.longitude))) { delete m.latitude; delete m.longitude; }
    lastMeta = m;
    return PhOrigin.analyse(m, f, await dimOf(f), scr());
  };
  const setFiles = list => {
    const dt = new DataTransfer(); [...list].forEach(x => dt.items.add(x));
    $("phF").files = dt.files; $("phB").style.display = "block";
    say(`ទទួលរូប ${dt.files.length} · ចុច វិភាគ`);
  };
  const isImg = x => /^image\//.test(x.type) || /\.(jpe?g|png|webp|heic|heif)$/i.test(x.name);
  document.addEventListener("paste", e => { const fl = [...(e.clipboardData?.files || [])].filter(isImg); if (fl.length) setFiles(fl); });
  $("phB").addEventListener("dragover", e => e.preventDefault());
  $("phB").addEventListener("drop", e => { e.preventDefault(); const fl = [...e.dataTransfer.files].filter(isImg); if (fl.length) setFiles(fl); });
  $("phUb").onclick = async () => {
    const u = $("phU").value.trim(); if (!u) return;
    say("កំពុងទាញរូប...");
    try {
      const r = await fetch(u); if (!r.ok) throw new Error("HTTP " + r.status);
      const b = await r.blob(); if (!/^image\//.test(b.type)) throw new Error("មិនមែនតំណរូបផ្ទាល់");
      const nm = decodeURIComponent(u.split("?")[0].split("/").pop() || "") || "url-image.jpg";
      setFiles([new File([b], nm, { type: b.type })]);
    } catch (e) { say("ទាញមិនបាន: " + e.message + " (គេហទំព័រអាចហាមឃាត់) · ទាញរូបជា File ដោយដៃ ឬតាម Termux រួចជ្រើសវិញ"); }
  };
  const batch = async fs => {
    const id = $("phId").value.trim(); let n = 0, ok = 0; const rows = [];
    for (const f of fs) {
      n++; const a = await read(f);
      let line = `${n}. ${esc(f.name)} · ${a.status}`;
      if (a.gps) {
        ok++; const la = a.gps.latitude.toFixed(5), lo = a.gps.longitude.toFixed(5);
        line += ` · <a href="https://www.openstreetmap.org/?mlat=${la}&mlon=${lo}#map=18/${la}/${lo}" target="_blank" rel="noopener">${la}, ${lo}</a>`;
        if (id) await save(a.gps.latitude, a.gps.longitude, "exif", f.name, `${id}-${n}`);
      } else line += ` · ម៉ោង: ${a.timeLabel}`;
      rows.push(line);
    }
    $("phC").innerHTML = `<b>ស្កែន ${n} រូប · មាន GPS ${ok}</b><br>` + rows.join("<br>");
    $("phM").style.display = "none"; $("phL").style.display = ok < n ? "block" : "none";
    say(`${ok} រូបមានភស្តុតាង${id && ok ? ` (រក្សាទុកជា ${id}-1, ${id}-2 ...)` : ""} · ${n - ok} រូបគ្មាន GPS ស្កែនម្តងមួយៗដើម្បីបញ្ចូលដោយដៃ`);
  };
  $("phA").onclick = async () => {
    const fs = [...$("phF").files];
    if (!fs.length) return say("ជ្រើសរូបជាមុន");
    if (fs.length > 1) return batch(fs);
    const f = fs[0], a = await read(f), g = a.gps;
    $("phC").innerHTML = `<b>Photo Origin Analysis</b><br>
      • GPS: ${g ? g.latitude.toFixed(5) + ", " + g.longitude.toFixed(5) : unk}<br>
      • ម៉ោង: ${a.timeLabel}<br>
      • ទូរស័ព្ទថត: ${a.phone || unk}<br>
      • ទីកន្លែងក្នុងឯកសារ: ${a.place ? esc(a.place) : unk}<br>
      • <b>ស្ថានភាព: ${a.status}</b><br>${a.tip ? "• " + esc(a.tip) : ""}<br>
      <b>ឧបករណ៍/កម្មវិធី</b><br>${a.device.length ? a.device.map(r => `• ${esc(r.label)}: ${esc(r.value)} <i>(${r.src === "file" ? "ពីឯកសារ" : "ទាយ"})</i>`).join("<br>") : "• គ្មានព័ត៌មានក្នុងឯកសារ"}<br>
      <button id="phK" style="padding:6px;margin-top:6px">🧾 មើល metadata ទាំងអស់</button><pre id="phKo" style="display:none;white-space:pre-wrap;word-break:break-all;font-size:11px;max-height:160px;overflow:auto"></pre>`;
    $("phK").onclick = () => {
      const o = $("phKo"), k = lastMeta ? Object.keys(lastMeta) : [];
      o.textContent = k.length ? `key ${k.length}៖ ` + k.join(", ") : "អាន metadata មិនបាន (ឯកសារគ្មាន EXIF/XMP/IPTC)";
      o.style.display = o.style.display === "none" ? "block" : "none";
    };
    $("phL").style.display = g ? "none" : "block";
    if (g) { await save(g.latitude, g.longitude, "exif", f.name); $("phM").style.display = "none"; }
    else { say("រូបគ្មាន GPS ជ្រើសវិធីខាងក្រោម (រក្សាទុកជា ប៉ាន់ស្មាន)"); await showManual(); if (a.place) $("phQ").value = a.place; }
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
