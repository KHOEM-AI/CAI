function caiAsk(msg) {
  const L = { km: ["បោះបង់", "យល់ព្រម"], en: ["Cancel", "OK"], zh: ["取消", "确定"], fr: ["Annuler", "OK"], ja: ["キャンセル", "OK"], vi: ["Hủy", "OK"], th: ["ยกเลิก", "ตกลง"], lo: ["ຍົກເລີກ", "ຕົກລົງ"], my: ["မလုပ်တော့ပါ", "အိုကေ"], ko: ["취소", "확인"] };
  let lang = "km"; try { lang = localStorage.getItem("cai:lang") || "km"; } catch (e) {}
  const [no, yes] = L[lang] || L.en;
  return new Promise(done => {
    const bg = document.createElement("div"), card = document.createElement("div"), p = document.createElement("p"), inp = document.createElement("input"), row = document.createElement("div");
    bg.style.cssText = "position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center;padding:20px";
    card.style.cssText = "background:#fff;color:#0b2a44;border-radius:16px;padding:18px;width:100%;max-width:420px";
    inp.style.cssText = "width:100%;box-sizing:border-box;padding:10px;font-size:16px";
    row.style.cssText = "display:flex;justify-content:flex-end;gap:10px;margin-top:14px";
    p.textContent = msg;
    const end = v => { bg.remove(); done(v); };
    [[no, null], [yes, 1]].forEach(([text, ok]) => {
      const b = document.createElement("button"); b.textContent = text; b.style.cssText = "padding:10px 18px";
      b.onclick = () => end(ok ? inp.value : null); row.appendChild(b);
    });
    inp.onkeydown = e => { if (e.key === "Enter") end(inp.value); };
    card.append(p, inp, row); bg.appendChild(card); document.body.appendChild(bg); inp.focus();
  });
}
(() => {
  const P = [/@(-?\d+\.\d+),(-?\d+\.\d+)/, /[?&](?:q|ll|query|destination)=(-?\d+\.\d+)(?:,|%2C)(-?\d+\.\d+)/, /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/, /mlat=(-?\d+\.\d+)&mlon=(-?\d+\.\d+)/, /^\s*(-?\d+\.\d+)\s*[, ]\s*(-?\d+\.\d+)\s*$/];
  const parse = u => { try { u = decodeURIComponent(u); } catch (e) {} for (const r of P) { const m = r.exec(u); if (m) { const a = +m[1], b = +m[2]; if (Math.abs(a) <= 90 && Math.abs(b) <= 180) return { lat: a, lon: b }; } } return null; };
  const tk = () => { try { return JSON.parse(localStorage.getItem("cai:sharetok")) || ""; } catch (e) { return ""; } };
  async function resolve(t) {
    let g = parse(t); if (g) return g;
    if (/^https?:\/\//i.test(t)) {
      const h = {}; if (tk()) h.Authorization = "Bearer " + tk();
      try { const r = await fetch("/resolve?u=" + encodeURIComponent(t), { headers: h }); const j = await r.json(); g = parse(j.url || j.expanded || JSON.stringify(j)); if (!g && j.lat != null) g = { lat: +j.lat, lon: +j.lon }; } catch (e) {}
      if (g) return g;
    }
    try { const j = await (await fetch("/geocode?q=" + encodeURIComponent(t))).json(); const a = (j.results || [])[0]; if (a) return { lat: +a.lat, lon: +a.lon }; } catch (e) {}
    return null;
  }
  const go = () => {
    const card = document.querySelector("#v-gps .card"), t = document.getElementById("phT"), gh = document.getElementById("gh");
    const o = [...document.querySelectorAll("button")].find(b => b.title === "អានអក្សរក្នុងរូប");
    if (!card || !t || !o || !gh) return false;
    if (document.getElementById("phDock")) return true;
    const lk = document.createElement("button");
    lk.id = "glink2"; lk.textContent = "🔗 link";
    lk.onclick = async () => {
      const v = await caiAsk("បិទភ្ជាប់ link ផែនទី ឬវាយឈ្មោះទីកន្លែង"); if (!v) return;
      const g = await resolve(v.trim());
      if (!g) return alert("រកមិនឃើញទីតាំងពី link/ឈ្មោះនេះ");
      if (typeof ses !== "undefined" && ses) { ses.gps = { lat: g.lat, lon: g.lon, src: "link" }; renderOut(); } else { window.__me = g; }
      mapOn = 1; renderGps();
    };
    gh.after(lk);
    const row = document.createElement("div");
    row.id = "phDock"; row.className = "row"; row.style.marginTop = "8px";
    [t, o].forEach(b => {
      b.style.cssText = "position:static;width:auto;height:auto;padding:9px 14px;font-size:15px;border-radius:12px";
      b.textContent = b === t ? "🔢 លេខរូបថត" : "🔤 អានអក្សរ";
      row.appendChild(b);
    });
    gh.parentElement.after(row);
    const c = t.closest("div[style*='fixed']");
    const pn = document.getElementById("phB"); if (pn) pn.style.cssText += ";position:fixed;left:8px;right:8px;bottom:84px;width:auto;z-index:9999";
    const po = document.getElementById("ocId") && document.getElementById("ocId").parentElement; if (po) po.style.cssText += ";right:8px;left:8px;bottom:84px;width:auto";
    return true;
  };
  let n = 0;
  const iv = setInterval(() => { if (go() || ++n > 60) clearInterval(iv); }, 250);
})();

(() => {
  const fix = () => {
    const v = (location.hash || "#cam").slice(1);
    const floats = [document.getElementById("phT"), ...[...document.querySelectorAll("button")].filter(b => b.title === "អានអក្សរក្នុងរូប")];
    const dock = document.getElementById("phDock");
    floats.forEach(b => { if (b && !(dock && dock.contains(b))) b.style.display = v === "gps" ? "" : "none"; });
    if (v !== "gps") ["phB", "ocId"].forEach(i => { const e = document.getElementById(i); const p = i === "ocId" ? e && e.parentElement : e; if (p) p.style.display = "none"; });
  };
  addEventListener("hashchange", fix);
  document.addEventListener("click", () => setTimeout(fix, 50), true);
  setInterval(fix, 1000);
})();
