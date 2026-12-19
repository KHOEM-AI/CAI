(() => {
  const mount = () => {
    const host = document.getElementById("phB");
    if (!host || host.querySelector("#phLatest")) return;
    const box = document.createElement("div");
    box.id = "phLatest";
    box.style.cssText = "margin-top:8px";
    const b = document.createElement("button");
    b.style.cssText = "padding:8px";
    b.textContent = "📸 រូបថតថ្មីបំផុត (GPS ពិត)";
    const out = document.createElement("div");
    out.style.cssText = "margin-top:6px;font-size:14px;word-break:break-word";
    b.onclick = async () => {
      out.textContent = "...";
      try {
        const j = await (await fetch("/photo-latest")).json();
        out.textContent = "";
        if (j.error) { out.textContent = "មិនបាន៖ " + j.error + (j.name ? " (" + j.name + ")" : ""); return; }
        const a = document.createElement("a");
        a.href = "https://www.openstreetmap.org/?mlat=" + j.lat + "&mlon=" + j.lon + "#map=18/" + j.lat + "/" + j.lon;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = j.lat.toFixed(6) + ", " + j.lon.toFixed(6);
        out.append("✅ GPS ពិតពីឯកសារ · " + j.name + " · " + (j.time || "") + " · ", a);
      } catch (e) { out.textContent = "មានបញ្ហាបណ្ដាញ"; }
    };
    box.append(b, out);
    host.appendChild(box);
  };
  mount();
  setTimeout(mount, 800);
})();
