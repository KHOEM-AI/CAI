// KHOEM-AI UI language: km (default, original text) / en / zh. Original Khmer stays in the page as fallback.
(() => {
  if (window.__i18n) return;
  const L = ["km", "en", "zh", "fr"], NAME = { km: "ខ្មែរ", en: "EN", zh: "中文", fr: "Français" };
  const D = {
    "tab:cam": { en: "Camera", zh: "相机", fr: "Caméra" },
    "tab:r360": { en: "360° Scan", zh: "360° 扫描", fr: "Scan 360°" },
    "tab:gps": { en: "GPS", zh: "定位", fr: "GPS" },
    "tab:share": { en: "Share", zh: "共享", fr: "Partager" },
    "nav:cam": { en: "Home", zh: "主页", fr: "Accueil" },
    "nav:hist": { en: "History", zh: "历史", fr: "Historique" },
    "nav:res": { en: "Results", zh: "结果", fr: "Résultats" },
    "nav:set": { en: "Settings", zh: "设置" },
    "st0": { en: "Take or choose a photo to start", zh: "拍照或选择照片开始", fr: "Prenez ou choisissez une photo pour commencer" },
    "title:bset": { km: "ការកំណត់", en: "Settings", zh: "设置", fr: "Paramètres" },
    "title:bmoon": { km: "ពណ៌យប់/ថ្ងៃ", en: "Day / night", zh: "日间/夜间", fr: "Jour / nuit" },
    "title:blang": { km: "ភាសា", en: "Language", zh: "语言", fr: "Langue" },
  };
  const KM0 = "ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម", orig = new Map();
  let cur = "km"; try { const v = localStorage.getItem("cai:lang"); if (L.includes(v)) cur = v; } catch (e) {}
  const t = (k, l = cur) => (D[k] && D[k][l]) || (D[k] && D[k].km) || "";
  function put(el, k, attr) {
    if (!el) return;
    const key = (attr || "t") + ":" + k;
    if (!orig.has(el)) orig.set(el, {});
    const o = orig.get(el);
    if (attr) { if (!(key in o)) o[key] = el.getAttribute(attr) || ""; const v = t(k); el.setAttribute(attr, cur === "km" ? (D[k] && D[k].km) || o[key] : v || o[key]); }
    else { if (!("t" in o)) o.t = el.innerHTML; const v = t(k); el.innerHTML = cur === "km" || !v ? o.t : v; }
  }
  function apply() {
    document.querySelectorAll(".tabs [data-v]").forEach(b => {
      const sv = b.querySelector("svg"), ih = sv ? sv.outerHTML + " " : "";
      put(b, "tab:" + b.dataset.v);
      if (cur !== "km" && ih && !b.querySelector(":scope > svg")) b.innerHTML = ih + b.innerHTML;
    });
    document.querySelectorAll(".nav [data-n]").forEach(b => {
      const k = "nav:" + b.dataset.n; if (!D[k]) return;
      const sp = b.querySelector("span"), ic = sp ? sp.outerHTML : "";
      if (!orig.has(b)) orig.set(b, { t: b.innerHTML });
      b.innerHTML = cur === "km" ? orig.get(b).t : ic + t(k);
    });
    [["bset", "title:bset"], ["bmoon", "title:bmoon"], ["blang", "title:blang"]].forEach(([id, k]) => {
      const e = document.getElementById(id); if (e) e.setAttribute("title", t(k)); });
    const st = document.getElementById("st");
    if (st) { if (!st.dataset.i18nKm) st.dataset.i18nKm = ""; if (st.textContent === KM0 || st.textContent === t("st0", "en") || st.textContent === t("st0", "zh")) st.textContent = cur === "km" ? KM0 : t("st0"); }
    const b = document.getElementById("blang"); if (b) b.innerHTML = "<svg aria-hidden=\"true\" style=\"width:14px;height:14px\"><use href=\"#i-globe\"/></svg> " + NAME[cur];
    document.documentElement.lang = cur;
  }
  function set(l) { if (!L.includes(l)) return; cur = l; try { localStorage.setItem("cai:lang", l); } catch (e) {} apply(); window.dispatchEvent(new Event("cai:lang")); }
  function mount() {
    const m = document.getElementById("bmoon"); if (!m || document.getElementById("blang")) return apply();
    const b = document.createElement("button"); b.id = "blang"; b.style.cssText = "width:auto;padding:0 8px;font-size:12px";
    b.onclick = () => set(L[(L.indexOf(cur) + 1) % L.length]);
    m.parentNode.insertBefore(b, m); apply();
  }
  window.__i18n = { t, set, get: () => cur, apply };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
