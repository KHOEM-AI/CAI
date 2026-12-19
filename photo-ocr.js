(() => {
  if (window.__phOcr) return; window.__phOcr = 1;
  const BTN = "display:block;width:100%;text-align:left;padding:6px;margin-top:4px";
  const b = document.createElement("button");
  b.textContent = "🔤";
  b.title = "អានអក្សរក្នុងរូប";
  b.style.cssText = "position:fixed;right:68px;bottom:120px;z-index:9999;font-size:22px;border-radius:50%;width:48px;height:48px;border:0;box-shadow:0 2px 8px #0005";
  const p = document.createElement("div");
  p.style.cssText = "display:none;position:fixed;right:12px;bottom:176px;z-index:9999;background:#fff;color:#111;padding:10px;border-radius:12px;box-shadow:0 2px 12px #0006;width:290px;max-height:60vh;overflow:auto;font:14px sans-serif";
  p.innerHTML = `<input id="ocId" placeholder="លេខរូបថត" style="width:100%;padding:8px;box-sizing:border-box">
    <input id="ocF" type="file" accept="image/*" style="width:100%;margin:6px 0">
    <select id="ocLang" style="width:100%;padding:8px;margin-bottom:6px">
      <option value="khm+eng+chi_sim">ខ្មែរ + English + 中文 (៣ភាសា)</option>
      <option value="khm+eng">ខ្មែរ + អង់គ្លេស</option>
      <option value="chi_sim+eng">中文 (ចិនសាមញ្ញ) + English</option>
      <option value="chi_tra+eng">中文 (ចិនប្រពៃណី) + English</option>
      <option value="eng">English</option>
      <option value="khm">ខ្មែរ</option>
    </select>
    <button id="ocGo" style="padding:8px;width:100%">🔤 អានអក្សរ</button>
    <div id="ocS" style="margin-top:6px"></div>
    <div id="ocQw" style="display:block;margin-top:6px">
      <input id="ocQ" placeholder="កែអក្សរនៅទីនេះ មុនស្វែងរក" style="width:100%;padding:8px;box-sizing:border-box">
      <button id="ocQb" style="padding:8px;width:100%;margin-top:4px">🔎 ស្វែងរកឈ្មោះនេះ</button>
    </div>
    <select id="ocDir" style="width:100%;padding:8px;margin-top:6px">
        <option value="auto|all">ស្វ័យប្រវត្តិ → ខ្មែរ + English + 中文 (ទាំងបី)</option>
        <option value="km|en">ខ្មែរ → English</option>
        <option value="en|km">English → ខ្មែរ</option>
        <option value="km|zh">ខ្មែរ → 中文</option>
        <option value="zh|km">中文 → ខ្មែរ</option>
        <option value="en|zh">English → 中文</option>
        <option value="zh|en">中文 → English</option>
        <option value="auto|km">ស្វ័យប្រវត្តិ → ខ្មែរ</option>
        <option value="auto|en">ស្វ័យប្រវត្តិ → English</option>
        <option value="auto|zh">ស្វ័យប្រវត្តិ → 中文</option>
      </select>
      <button id="ocDict" style="padding:8px;width:100%;margin-top:4px">📖 ន័យពាក្យ</button>
      <div id="ocDo"></div>
    </div>
    <div id="ocL"></div><div id="ocR"></div>`;
  document.body.append(b, p);
  const $ = i => document.getElementById(i), say = t => $("ocS").textContent = t;
  b.onclick = () => p.style.display = p.style.display === "none" ? "block" : "none";
  const load = s => new Promise((ok, no) => { const e = document.createElement("script"); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
  let worker = null, wLang = "";
  async function getWorker(lang) {
    if (worker && wLang === lang) return worker;
    if (worker) { try { await worker.terminate(); } catch (e) {} worker = null; }
    wLang = lang;
    if (!window.Tesseract) await load("/tess/tesseract.min.js");
    worker = await Tesseract.createWorker(lang, 1, {
      workerPath: "/tess/worker.min.js",
      corePath: "/tess/",
      langPath: "/tess/",
      gzip: true,
      workerBlobURL: false,
      logger: m => m.status && say(m.status + " " + Math.round((m.progress || 0) * 100) + "%")
    });
    return worker;
  }
  async function shrink(f) {
    try {
      const bm = await createImageBitmap(f);
      const k = Math.min(1, 1600 / Math.max(bm.width, bm.height));
      const c = document.createElement("canvas");
      c.width = Math.round(bm.width * k); c.height = Math.round(bm.height * k);
      c.getContext("2d").drawImage(bm, 0, 0, c.width, c.height);
      return await new Promise(ok => c.toBlob(ok, "image/png"));
    } catch (e) { await f.arrayBuffer(); return f; }
  }
  async function pickPlace(q) {
    const r = await fetch("/geocode?q=" + encodeURIComponent(q));
    const j = await r.json();
    return (j.results || []).slice(0, 4);
  }
  async function save(lat, lon, text) {
    const id = $("ocId").value.trim();
    if (!id) return say("ដាក់លេខរូបថតជាមុន");
    const r = await fetch(`/photo/add?id=${encodeURIComponent(id)}&lat=${lat}&lon=${lon}&name=${encodeURIComponent(text.slice(0, 60) + "|ocr")}`);
    say(r.ok ? `✅ រក្សាទុក ${id} (ocr · ប៉ាន់ស្មាន)` : "រក្សាទុកមិនបាន");
  }
  async function search() {
    const q = $("ocQ").value.trim();
    if (q.length < 2) return say("វាយឈ្មោះកន្លែងជាមុន");
    say("កំពុងស្វែងរក...");
    const R = $("ocR"); R.innerHTML = "";
    try {
      const res = await pickPlace(q);
      if (!res.length) return say("រកមិនឃើញ៖ " + q);
      say("ជ្រើសបេក្ខភាព (ប៉ាន់ស្មាន)៖");
      res.forEach(x => {
        const d = document.createElement("button");
        d.textContent = `${x.name} (${(+x.lat).toFixed(4)}, ${(+x.lon).toFixed(4)})`;
        d.style.cssText = BTN;
        d.onclick = () => save(x.lat, x.lon, q);
        R.appendChild(d);
      });
    } catch (e) { say("កំហុស: " + e.message); }
  }
  const scriptOf = w => /[\u1780-\u17ff]/.test(w) ? "km" : /[\u3400-\u9fff]/.test(w) ? "zh" : "en";
  const splitWords = q => {
    const t = q.replace(/(?<=[\u3400-\u9fff])\s+(?=[\u3400-\u9fff])/g, "");
    const raw = t.split(/[\s,.;:!?()\[\]"'|，。；：！？、（）]+/).filter(Boolean);
    const out = [];
    for (const w of raw) {
      const sc = scriptOf(w);
      if (sc !== "en" && typeof Intl !== "undefined" && Intl.Segmenter) {
        try {
          for (const g of new Intl.Segmenter(sc, { granularity: "word" }).segment(w)) if (g.isWordLike) out.push(g.segment);
          continue;
        } catch (e) {}
      }
      out.push(w);
    }
    return out.slice(0, 12);
  };
  $("ocQb").onclick = search;
  $("ocDict").onclick = async () => {
    const q = $("ocQ").value.trim(), O = $("ocDo");
    if (!q) return say("ដាក់អក្សរក្នុងប្រអប់ជាមុន");
    const [from0, to] = $("ocDir").value.split("|");
    const words = splitWords(q);
    O.innerHTML = "<i>វចនានុក្រម មិនមែនបកប្រែឃ្លា</i>";
    for (const w of words) {
      const row = document.createElement("div");
      row.style.cssText = "margin-top:4px;padding:4px;border-bottom:1px solid #ddd";
      try {
        if (to === "all") {
          const src = from0 === "auto" ? scriptOf(w) : from0;
          const names = { km: "ខ្មែរ", en: "English", zh: "中文" };
          const lines = [`${w} (${names[src]})`];
          for (const t of ["km", "en", "zh"]) {
            if (t === src) continue;
            const r = await fetch(`/dict?q=${encodeURIComponent(w)}&from=${src}&to=${t}`);
            if (r.status === 502) { row.textContent = "សេវាវចនានុក្រម (8790) មិនរត់"; O.appendChild(row); return; }
            const j = await r.json();
            const m = j && j.data && j.data.matches && j.data.matches.length ? j.data.matches.map(x => x.text).join(" / ") : null;
            lines.push(`${names[t]}: ${m || "រកមិនឃើញ"}`);
          }
          lines.forEach(l => { const d = document.createElement("div"); d.textContent = l; row.appendChild(d); });
          O.appendChild(row);
          continue;
        }
        const from = from0 === "auto" ? scriptOf(w) : from0;
        if (from === to) { row.textContent = `${w} (ភាសាដូចគ្នា)`; O.appendChild(row); continue; }
        const r = await fetch(`/dict?q=${encodeURIComponent(w)}&from=${from}&to=${to}`);
        const j = await r.json();
        const m = j && j.data && j.data.matches && j.data.matches.length ? j.data.matches.map(x => x.text).join(" / ") : null;
        row.textContent = `${w} → ${m || "រកមិនឃើញ"}`;
        if (r.status === 502) { row.textContent = "សេវាវចនានុក្រម (8790) មិនរត់"; O.appendChild(row); break; }
      } catch (e) { row.textContent = `${w} → កំហុស`; }
      O.appendChild(row);
    }
  };
  async function recognizeAny(w, f, img) {
    const tries = [["dataurl", () => new Promise((ok, no) => { const r = new FileReader(); r.onload = () => ok(r.result); r.onerror = no; r.readAsDataURL(img); })], ["png", () => img], ["file", () => f], ["url", () => URL.createObjectURL(f)]];
    let last; const fails = [];
    for (const [name, get] of tries) {
      try {
        const x = await get();
        if (!x) continue;
        const r = await w.recognize(x);
        console.log("OCR input accepted:", name);
        return r.data;
      } catch (e) { last = e; fails.push(name + ":" + ((e && (e.message || e.error)) || e)); console.warn("OCR input rejected:", name, e); }
    }
    let st = "?";
    try {
      const c = document.createElement("canvas"); c.width = 300; c.height = 80;
      const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 300, 80);
      g.fillStyle = "#000"; g.font = "48px sans-serif"; g.fillText("HELLO 123", 10, 56);
      const t = await (await getWorker("eng")).recognize(c.toDataURL("image/png"));
      st = "ok:" + t.data.text.trim().slice(0, 20);
    } catch (e2) { st = "fail:" + ((e2 && (e2.message || e2.error)) || e2); }
    throw new Error("v3 file=" + f.type + "/" + f.size + " img=" + (img && img.size) + " | " + fails.join(" | ") + " | selftest=" + st);
  }
  $("ocGo").onclick = async () => {
    const f = $("ocF").files[0];
    if (!f) return say("ជ្រើសរូបជាមុន");
    let stage = "start";
    try {
      const lang = $("ocLang").value; stage = "worker:" + lang;
      const w = await getWorker(lang);
      say("កំពុងអាន...");
      stage = "image";
      const img = await shrink(f);
      stage = "recognize:" + lang;
      const data = await recognizeAny(w, f, img);
      const raw = (data.lines && data.lines.length)
        ? data.lines.map(l => ({ t: (l.text || "").trim(), c: l.confidence }))
        : (data.text || "").split("\n").map(s => ({ t: s.trim(), c: null }));
      raw.forEach(x => { x.t = x.t.replace(/([\u4E00-\u9FFF])\s+(?=[\u4E00-\u9FFF])/g, "$1"); });
      const good = raw.filter(x => x.t.length >= 2 && (x.c == null || x.c >= 60) && /[\u1780-\u17FF]{3,}|[A-Za-z]{4,}|[\u4E00-\u9FFF]{2,}/.test(x.t));
      const L = $("ocL"); L.innerHTML = ""; $("ocR").innerHTML = "";
      $("ocQw").style.display = "block";
      if (!good.length) {
        $("ocQ").value = raw.map(x => x.t).filter(Boolean).join(" ").slice(0, 120);
        return say(`គ្មានឃ្លាច្បាស់ (ត្រងសំរាមចេញ ${raw.length} ឃ្លា)។ កែអក្សរក្នុងប្រអប់ ឬសាកល្បងរូបដែលអក្សរធំជាងនេះ។`);
      }
      say(`ឃើញ ${good.length} ឃ្លាច្បាស់ (ត្រង ${raw.length - good.length} សំរាមចេញ)។ ចុចឃ្លាដើម្បីដាក់ក្នុងប្រអប់ ហើយកែបាន៖`);
      good.slice(0, 12).forEach(x => {
        const c = document.createElement("button");
        c.textContent = x.t + (x.c != null ? `  (${Math.round(x.c)}%)` : "");
        c.style.cssText = BTN;
        c.onclick = () => { $("ocQ").value = x.t; $("ocQ").focus(); };
        L.appendChild(c);
      });
      $("ocQ").value = good[0].t;
    } catch (e) { worker = null; say("កំហុស [" + stage + "]: " + ((e && (e.message || e.error || e.type)) || String(e))); console.error("OCR", e); }
  };
})();
