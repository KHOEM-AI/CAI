(() => {
  if (window.__phLoc) return; window.__phLoc = 1;
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/exifr@7.1.3/dist/lite.umd.js";
  document.head.appendChild(s);
  const d = document.createElement("div");
  d.style.cssText = "position:fixed;right:12px;bottom:120px;z-index:9999;font:14px sans-serif";
  d.innerHTML = `<button id="phT" style="font-size:22px;border-radius:50%;width:48px;height:48px;border:0;box-shadow:0 2px 8px #0005">🔢</button>
  <div id="phB" style="display:none;background:#fff;color:#111;padding:10px;border-radius:12px;box-shadow:0 2px 12px #0006;margin-top:6px;width:230px">
    <input id="phId" placeholder="លេខរូបថត" style="width:100%;padding:8px;box-sizing:border-box">
    <input id="phF" type="file" accept="image/*" style="width:100%;margin:6px 0">
    <button id="phS" style="padding:8px">💾 រក្សាទុក</button>
    <button id="phG" style="padding:8px">📍 ថតនៅទីណា</button>
    <div id="phR" style="margin-top:6px;word-break:break-all"></div></div>`;
  document.body.appendChild(d);
  const $ = i => document.getElementById(i), say = t => $("phR").textContent = t;
  $("phT").onclick = () => { const b = $("phB"); b.style.display = b.style.display === "none" ? "block" : "none"; };
  $("phS").onclick = async () => {
    const id = $("phId").value.trim(), f = $("phF").files[0];
    if (!id || !f) return say("ដាក់លេខ និងជ្រើសរូប");
    try {
      const g = await exifr.gps(f);
      if (!g) return say("រូបនេះគ្មាន GPS");
      const r = await fetch(`/photo/add?id=${encodeURIComponent(id)}&lat=${g.latitude}&lon=${g.longitude}&name=${encodeURIComponent(f.name)}`);
      say(r.ok ? `✅ រក្សាទុក ${id}: ${g.latitude.toFixed(5)}, ${g.longitude.toFixed(5)}` : "រក្សាទុកមិនបាន");
    } catch (e) { say("កំហុស: " + e.message); }
  };
  $("phG").onclick = async () => {
    const id = $("phId").value.trim();
    if (!id) return say("ដាក់លេខរូបថត");
    const r = await fetch("/photo?id=" + encodeURIComponent(id));
    if (!r.ok) return say("រកមិនឃើញលេខនេះ");
    const { lat, lon } = await r.json();
    say(`📍 ${lat.toFixed(5)}, ${lon.toFixed(5)}`);
    const m = window.map;
    if (m && m.setView) {
      m.setView([lat, lon], 18);
      if (window.L) L.marker([lat, lon]).addTo(m);
    } else window.open(`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=18/${lat}/${lon}`);
  };
})();
