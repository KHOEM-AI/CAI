// CAI: optional "send device location to KI every N minutes".
// Self-contained: does not use anything from cai-scan.html (survives edits to it).
// Safe by design: starts only when you press the button, stops by itself after 60 min,
// after 3 failures in a row, or when you press Stop; sends nothing while the page is hidden.
(() => {
  const CAP_MS = 60 * 60000, MAX_FAIL = 3, CHOICES = [1, 5, 10, 15, 30, 45, 60];

  function createAuto(env) {
    let timer = null, capTimer = null, fails = 0, running = false, capMin = 60; /*ki-cap2*/
    async function tick() {
      if (!running || env.hidden()) return;
      const s = await env.send();
      if (!running) return;
      if (s === "ok") { fails = 0; env.say("ផ្ញើទីតាំង " + env.time() + " ✔"); return; }
      fails++;
      env.say("ផ្ញើមិនបាន: " + s + " (" + fails + "/" + MAX_FAIL + ")");
      if (fails >= MAX_FAIL) await stop("fail");
    }
    async function start(min) {
      if (running) return;
      const m = CHOICES.includes(min) ? min : 5;
      const capMs = Math.max(CAP_MS, m * 120000 + 10000); capMin = Math.round(capMs / 60000);
      running = true; fails = 0;
      await env.lock();
      timer = env.setInterval(tick, m * 60000);
      capTimer = env.setTimeout(() => stop("cap"), capMs);
      env.onState(true);
      env.say("ផ្ញើរៀងរាល់ " + m + " នាទី · ឈប់ដោយខ្លួនឯងក្រោយ " + capMin + " នាទី");
      return tick();
    }
    async function stop(reason) {
      if (!running) return;
      running = false;
      env.clearInterval(timer); env.clearTimeout(capTimer);
      await env.unlock();
      env.onState(false);
      env.say(reason === "cap" ? "ឈប់ក្រោយ " + capMin + " នាទី (ចុចចាប់ផ្ដើមដើម្បីបន្ត)" : reason === "fail" ? "បញ្ឈប់ ព្រោះបរាជ័យ 3 ដងជាប់គ្នា" : "បានបញ្ឈប់");
    }
    return { start, stop, isRunning: () => running };
  }
  globalThis.KILocationAuto = createAuto;

  if (typeof document === "undefined") return;

  function mount() {
    const card = document.querySelector("#v-gps .card");
    if (!card || document.getElementById("ki-auto")) return;

    const mk = (tag, props, text) => { const e = document.createElement(tag); Object.assign(e, props || {}); if (text != null) e.textContent = text; return e; };
    const box = mk("div", { id: "ki-auto" }); box.style.marginTop = "10px";
    const row = mk("div", { className: "row" });
    const sel = mk("select", { id: "ki-auto-n" });
    /*ki-minutes*/ for (const n of [...new Set([...CHOICES, 1, 5, 10, 15, 30, 45, 60])].sort((x, y) => x - y)) { const o = mk("option", { value: String(n) }, String(n)); if (n === 5) o.selected = true; sel.appendChild(o); }
    const go = mk("button", { id: "ki-auto-go" }, "▶️ ផ្ញើទីតាំងស្វ័យប្រវត្តិ");
    /*ki-icons*/
    // emoji at the start of the button text (play / stop / pause) -> SVG icon, also when the text is changed later
    const ICONS = { "\u25B6": '<polygon points="6 3 20 12 6 21 6 3"/>', "\u23F9": '<rect x="5" y="5" width="14" height="14" rx="2"/>', "\u23F8": '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>' };
    const iconize = () => {
      const t = go.firstChild; if (!t || t.nodeType !== 3) return;
      const m = /^([\u25B6\u23F9\u23F8])\uFE0F?\s*/.exec(t.nodeValue); if (!m) return;
      const sv = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      for (const [k, v] of [["aria-hidden", "true"], ["viewBox", "0 0 24 24"], ["width", "18"], ["height", "18"], ["fill", "none"], ["stroke", "currentColor"], ["stroke-width", "2"], ["stroke-linecap", "round"], ["stroke-linejoin", "round"]]) sv.setAttribute(k, v);
      sv.innerHTML = ICONS[m[1]];
      t.nodeValue = " " + t.nodeValue.slice(m[0].length); go.insertBefore(sv, t);
    };
    try { iconize(); if (typeof MutationObserver !== "undefined") new MutationObserver(iconize).observe(go, { childList: true, characterData: true, subtree: true }); } catch (e) { /* icons are optional */ }
    row.appendChild(sel); row.appendChild(mk("span", { className: "mu" }, "នាទី")); row.appendChild(go);
    const st = mk("div", { id: "ki-auto-st", className: "mu" }, "ដំណើរការតែពេលទំព័រនេះបើក និងអេក្រង់ភ្លឺ ។ ត្រូវចុចចាប់ផ្ដើមដោយខ្លួនឯងរាល់ពេល ។ ឈប់ក្រោយ 60 នាទី ។");
    st.style.marginTop = "6px";
    box.appendChild(row); box.appendChild(st);
    // sit where the built-in auto-send row is, and hide that row (its code stays, it is just not shown)
    {
      const nb = (typeof card.querySelector === "function" && card.querySelector("#ga")) || (typeof card.querySelectorAll === "function" ? [...card.querySelectorAll("button")].find((b) => b !== go && /ចាប់ផ្តើមផ្ញើស្វ័យប្រវត្តិ/.test(b.textContent)) : null);
      const nr = nb && (nb.closest(".row") || nb.parentElement);
      if (nr && nr !== card && nr.parentNode) {
        const hint = nr.nextElementSibling;
        nr.parentNode.insertBefore(box, nr); nr.style.display = "none";
        if (hint && /ដំណើរការតែពេលទំព័រនេះបើក/.test(hint.textContent) && hint !== st) hint.style.display = "none";
      } else card.appendChild(box);
    }

    /*ki-tidy*/
    try {
      try { Object.defineProperty(sel, "disabled", { configurable: true, get: () => false, set: () => {} }); } catch (e) { /* ok */ }
      if (typeof MutationObserver !== "undefined" && sel.removeAttribute) new MutationObserver(() => sel.removeAttribute("disabled")).observe(sel, { attributes: true, attributeFilter: ["disabled"] });
      let rt = null;
      if (sel.addEventListener) sel.addEventListener("change", () => {
        if (!/បញ្ឈប់|ឈប់/.test(go.textContent || "")) return;
        go.click(); clearTimeout(rt); rt = setTimeout(() => go.click(), 80);
      });
      if (typeof card.querySelectorAll === "function") {
        /*ki-links2*/ const hideLinks = () => { for (const b of card.querySelectorAll("button, a, [role=button]")) if (/^[\s\u200b-\u200d\ufeff]*link[\s\u200b-\u200d\ufeff]*$/i.test(b.textContent || "") && b.style.display !== "none") b.style.display = "none"; };
        hideLinks();
        if (typeof MutationObserver !== "undefined") new MutationObserver(hideLinks).observe(card, { childList: true, subtree: true, attributes: true, attributeFilter: ["style", "class", "hidden"] });
      }
    } catch (e) { /* tidy-ups are optional */ }
    let lockObj = null;
    const lock = async () => { try { if (navigator.wakeLock) lockObj = await navigator.wakeLock.request("screen"); } catch (e) { /* optional */ } };
    const unlock = async () => { try { if (lockObj) await lockObj.release(); } catch (e) { /* ignore */ } lockObj = null; };

    const devId = () => {
      let id = null;
      try { id = JSON.parse(localStorage.getItem("cai:dev")); } catch (e) { /* none */ }
      if (!id) { id = "cai-" + Math.random().toString(36).slice(2, 8); try { localStorage.setItem("cai:dev", JSON.stringify(id)); } catch (e) { /* in-memory only */ } }
      return id;
    };
    const getPos = () => new Promise((ok) => {
      if (!navigator.geolocation) return ok(null);
      navigator.geolocation.getCurrentPosition((p) => ok(p), () => ok(null), { enableHighAccuracy: true, timeout: 10000 });
    });
    const kiBase = () => {
      let v = "";
      try { v = JSON.parse(localStorage.getItem("cai:kiapi")) || ""; } catch (e) { /* none */ }
      v = (typeof v === "string" ? v.trim() : "").replace(/\/+$/, "");
      return v ? v.replace(/\/api$/, "") : "/ki";
    };
    const send = async () => {
      const p = await getPos();
      if (!p) return "gps";
      try {
        const r = await fetch(kiBase() + "/v1/location", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ deviceId: devId(), lat: +p.coords.latitude.toFixed(6), lng: +p.coords.longitude.toFixed(6), accuracy: Math.round(p.coords.accuracy), ts: Date.now() }),
        });
        return r.ok ? "ok" : "KI " + r.status;
      } catch (e) { return "offline"; }
    };

    const auto = createAuto({
      send, lock, unlock,
      say: (m) => { st.textContent = m; },
      time: () => new Date().toLocaleTimeString(),
      hidden: () => document.hidden,
      onState: (on) => { go.textContent = on ? "⏹ បញ្ឈប់" : "▶️ ផ្ញើទីតាំងស្វ័យប្រវត្តិ"; sel.disabled = on; },
      setInterval: (f, ms) => setInterval(f, ms), clearInterval: (t) => clearInterval(t),
      setTimeout: (f, ms) => setTimeout(f, ms), clearTimeout: (t) => clearTimeout(t),
    });
    go.onclick = () => (auto.isRunning() ? auto.stop("user") : auto.start(Number(sel.value)));
    document.addEventListener("visibilitychange", () => { if (auto.isRunning() && !document.hidden) lock(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();
})();
