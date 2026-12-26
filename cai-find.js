(() => {
  const host = document.getElementById("v-cam"); if (!host) return;
  const d = document.createElement("div"); d.className = "card";
  d.innerHTML = '<h3>រកវត្ថុតាមឈ្មោះ (សាកល្បង)</h3><div class="mu">វាយឈ្មោះជាអង់គ្លេស។ លើកដំបូងទាញម៉ូដែលធំ សូមប្រើ Wi-Fi។ លទ្ធផលអាចខុស។</div><input type="file" accept="image/*" style="margin-top:8px"><input type="text" placeholder="cup, chair, brick" style="width:100%;margin-top:8px"><div class="row" style="margin-top:8px"><button>រក និងរាប់</button><span class="mu"></span></div><canvas style="width:100%;margin-top:8px"></canvas>';
  host.append(d);
  const [f, q] = d.querySelectorAll("input"), b = d.querySelector("button"), s = d.querySelector("span"), c = d.querySelector("canvas");
  c.height = 0;
  let det;
  const iou = (a, z) => { const w = Math.max(0, Math.min(a.xmax, z.xmax) - Math.max(a.xmin, z.xmin)), h = Math.max(0, Math.min(a.ymax, z.ymax) - Math.max(a.ymin, z.ymin)), i = w * h, ar = r => (r.xmax - r.xmin) * (r.ymax - r.ymin); return i / (ar(a) + ar(z) - i || 1); };
  b.onclick = async () => {
    const file = f.files[0], names = q.value.split(",").map(x => x.trim()).filter(Boolean);
    if (!file || !names.length) return void (s.textContent = "ជ្រើសរូប ហើយវាយឈ្មោះជាមុន");
    b.disabled = true;
    try {
      const im = await createImageBitmap(file), k = Math.min(1, 960 / Math.max(im.width, im.height)), x = c.getContext("2d");
      c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); x.drawImage(im, 0, 0, c.width, c.height);
      s.textContent = "កំពុងផ្ទុកម៉ូដែល…";
      if (!det) {
        const { pipeline } = await import("https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2");
        det = await pipeline("zero-shot-object-detection", "Xenova/owlvit-base-patch32", { dtype: "q8" });
      }
      s.textContent = "កំពុងរក…";
      const t = Date.now(), out = await det(c.toDataURL("image/jpeg", 0.9), names, { threshold: 0.1 }), keep = [];
      out.sort((a, z) => z.score - a.score).forEach(o => { if (!keep.some(p => iou(p.box, o.box) > 0.5)) keep.push(o); });
      x.lineWidth = 3; x.strokeStyle = x.fillStyle = "#00e676"; x.font = "16px sans-serif";
      keep.forEach((o, i) => { const r = o.box; x.strokeRect(r.xmin, r.ymin, r.xmax - r.xmin, r.ymax - r.ymin); x.fillText((i + 1) + " " + o.label + " " + Math.round(o.score * 100) + "%", r.xmin + 3, r.ymin + 16); });
      s.textContent = "រកឃើញ " + keep.length + " · " + Math.round((Date.now() - t) / 1000) + " វិនាទី";
    } catch (e) { s.textContent = "កំហុស៖ " + e.message; }
    b.disabled = false;
  };
})();
