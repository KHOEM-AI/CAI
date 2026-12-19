(() => {
  const ERR = {
    "no GPS in file": "រូបនេះគ្មាន GPS ក្នុងឯកសារ (បើក Camera → Location tags រួចថតថ្មី)",
    "no photo": "រកមិនឃើញរូបក្នុងថត Camera",
    "cannot read Camera folder": "អានថត Camera មិនបាន (ត្រូវរត់ termux-setup-storage)",
    "exiftool failed": "exiftool មិនដំណើរការ",
  };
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

    const onMap = (lat, lon) => {
      try {
        if (typeof ses === "object" && ses && typeof renderOut === "function") {
          ses.gps = { lat: +lat.toFixed(6), lon: +lon.toFixed(6), src: "EXIF" };
          renderOut();
          if (typeof toast === "function") toast("បានដាក់ទីតាំងលើផែនទី");
          return true;
        }
      } catch (e) {}
      return false;
    };

    b.onclick = async () => {
      out.textContent = "...";
      try {
        const j = await (await fetch("/photo-latest")).json();
        out.textContent = "";
        if (j.error) {
          out.textContent = "មិនបាន៖ " + (ERR[j.error] || j.error) + (j.name ? " (" + j.name + ")" : "");
          return;
        }
        const shown = onMap(j.lat, j.lon);
        const a = document.createElement("a");
        a.href = "https://www.openstreetmap.org/?mlat=" + j.lat + "&mlon=" + j.lon + "#map=18/" + j.lat + "/" + j.lon;
        a.target = "_blank";
        a.rel = "noopener";
        a.textContent = j.lat.toFixed(6) + ", " + j.lon.toFixed(6);
        out.append(
          "✅ GPS ពិតពីឯកសារ · " + j.name + " · " + (j.time || "") + " · ",
          a,
          shown ? " · បានដាក់លើផែនទី (បិទផ្ទាំងនេះដើម្បីមើល)" : " · ដាក់លើផែនទីស្វ័យប្រវត្តិមិនបាន សូមប្រើតំណ"
        );
        const idEl = document.getElementById("phId");
        const id = idEl ? idEl.value.trim() : "";
        if (id) {
          const sb = document.createElement("button");
          sb.style.cssText = "display:block;margin-top:6px;padding:8px";
          sb.textContent = "💾 រក្សាទុកជាលេខ " + id;
          sb.onclick = async () => {
            sb.disabled = true;
            try {
              const r = await fetch("/photo/add?id=" + encodeURIComponent(id) + "&lat=" + j.lat + "&lon=" + j.lon + "&name=" + encodeURIComponent(j.name + "|exif"));
              sb.textContent = r.ok ? "✅ រក្សាទុកជាលេខ " + id : "រក្សាទុកមិនបាន";
            } catch (e) { sb.textContent = "រក្សាទុកមិនបាន"; }
          };
          out.appendChild(sb);
        }
      } catch (e) { out.textContent = "មានបញ្ហាបណ្ដាញ"; }
    };
    box.append(b, out);
    host.appendChild(box);
  };
  mount();
  setTimeout(mount, 800);
})();
