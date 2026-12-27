(() => {
  const at = document.getElementById("gmap"); if (!at || document.getElementById("gip")) return;
  const T = {
    km: { ip: "IP", type: "ប្រភេទ", area: "តំបន់", tz: "ម៉ោងតំបន់", cc: "ប្រទេស", city: "ទីក្រុង (ប្រហែល)", isp: "ក្រុមហ៊ុនអ៊ីនធឺណិត", copy: "ចម្លង IP", done: "បានចម្លង", wait: "កំពុងរក…", fail: "រក IP មិនបាន សូមពិនិត្យអ៊ីនធឺណិត", note: "ទីក្រុងតាម IP អាចខុស មិនមែនទីតាំងពិតទេ។ ពេលចុច IP របស់អ្នកត្រូវបានផ្ញើទៅ ipwho.is។" },
    en: { ip: "IP", type: "Type", area: "Region", tz: "Time zone", cc: "Country", city: "City (approx.)", isp: "Internet provider", copy: "Copy IP", done: "Copied", wait: "Looking up…", fail: "Lookup failed, check your internet", note: "The city from an IP can be wrong; it is not your real position. Tapping sends your IP to ipwho.is." },
    zh: { ip: "IP", type: "类型", area: "地区", tz: "时区", cc: "国家", city: "城市（大约）", isp: "网络运营商", copy: "复制 IP", done: "已复制", wait: "查询中…", fail: "查询失败，请检查网络", note: "根据 IP 判断的城市可能有误，并非真实位置。点击后你的 IP 会发送给 ipwho.is。" }
  };
  const t = () => { let l = "km"; try { l = localStorage.getItem("cai:lang") || "km"; } catch (e) {} return T[l] || T.en; };
  const el = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
  const b = el("button"); b.id = "gip";
  b.innerHTML = '<svg aria-hidden="true"><use href="#i-globe"/></svg> IP';
  at.parentNode.append(b);
  const box = el("div", "", "card"); box.hidden = true; at.parentNode.after(box);
  let data = null;
  const inp = el("input"); inp.type = "text"; inp.placeholder = "IP (ឧ. 8.8.8.8)"; inp.style.cssText = "flex:1;min-width:140px";
  const go = el("button", "🔍"); const form = el("div", "", "row"); form.style.marginTop = "8px"; form.append(inp, go);
  const draw = () => {
    if (!data) return;
    const L = t(); box.textContent = "";
    [[L.ip, data.ip], [L.type, data.type], [L.cc, data.country], [L.area, data.region], [L.tz, data.timezone && data.timezone.id], [L.city, data.city], [L.isp, data.connection && data.connection.isp]].forEach(([k, v]) => { const r = el("div", "", "r"); r.append(el("span", k), el("b", v || "—")); box.append(r); });
    const c = el("button", L.copy);
    c.onclick = async () => { try { await navigator.clipboard.writeText(data.ip); c.textContent = L.done; } catch (e) {} };
    box.append(c, el("div", L.note, "mu"), form);
  };
  const look = async q => {
    box.textContent = t().wait; b.disabled = true;
    try {
      const r = await fetch("https://ipwho.is/" + encodeURIComponent(q), { signal: AbortSignal.timeout(10000) }), j = await r.json();
      if (!r.ok || !j.success) throw new Error("lookup");
      data = j; draw();
    } catch (e) { data = null; box.textContent = t().fail; box.append(form); }
    b.disabled = false;
  };
  b.onclick = () => { box.hidden = !box.hidden; if (!box.hidden) { inp.value = ""; look(""); } };
  go.onclick = () => { const q = inp.value.trim(); if (/^[0-9a-fA-F.:]{0,45}$/.test(q)) look(q); else inp.value = ""; };
  addEventListener("cai:lang", draw);
})();
