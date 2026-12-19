// Photo origin analysis: pure logic (no DOM) so it can be tested in node.
// Browser: window.PhOrigin   Node: globalThis.PhOrigin (and module.exports when CommonJS)
(function (root) {
  const fmt = (t) => new Date(t).toLocaleString();

  // Hints from the file name. App names are only a hint, never proof.
  function nameInfo(name) {
    const n = String(name || "");
    let m;
    if (/screen[_ -]?shot/i.test(n)) return { type: "shot", app: "Screenshot" };
    if ((m = n.match(/^IMG-(\d{4})(\d\d)(\d\d)-WA\d+/i)))
      return { type: "chat", app: "WhatsApp", date: new Date(+m[1], m[2] - 1, +m[3]).getTime() };
    if ((m = n.match(/^photo_(\d{4})-(\d\d)-(\d\d)_(\d\d)-(\d\d)-(\d\d)/i)))
      return { type: "chat", app: "Telegram", date: new Date(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]).getTime() };
    if (/^(FB_IMG_|received_\d+|messenger)/i.test(n)) return { type: "chat", app: "Facebook/Messenger" };
    if (/^(IMG|PXL|DSC|DSCN|MVIMG|PANO|MOV)[_-]?\d/i.test(n)) return { type: "camera" };
    if (/^\d{10,}\.(jpe?g|png|webp|heic)$/i.test(n)) return { type: "copy" }; // Android gallery/picker copy
    return { type: "unknown" };
  }

  // Taller/wider than any camera sensor, or exactly the phone screen -> screenshot-like
  function screenLike(dim, scr) {
    if (!dim || !dim.w || !dim.h) return false;
    const a = Math.max(dim.w, dim.h), b = Math.min(dim.w, dim.h);
    if (a / b >= 1.95) return true;
    if (scr && scr.w && scr.h) {
      const sa = Math.max(scr.w, scr.h), sb = Math.min(scr.w, scr.h);
      if (Math.abs(a - sa) <= 2 && Math.abs(b - sb) <= 2) return true;
    }
    return false;
  }

  // Place text written inside the file (IPTC / XMP), useful when there is no GPS
  function placeText(m) {
    if (!m) return "";
    const pick = (...k) => k.map((x) => m[x]).find((v) => typeof v === "string" && v.trim());
    const parts = [
      pick("Sublocation", "Location", "LocationShownSubLocation"),
      pick("City", "LocationShownCity"),
      pick("State", "Province-State", "LocationShownProvinceState"),
      pick("Country", "CountryName", "Country-PrimaryLocationName", "LocationShownCountryName"),
    ].filter(Boolean);
    return [...new Set(parts.map((s) => s.trim()))].join(", ");
  }

  // Device / app facts. Each row says where it came from: "file" = written in the file, "guess" = from the file name.
  function deviceInfo(m, ni) {
    const rows = [];
    const str = (v) => (typeof v === "string" || typeof v === "number") && String(v).trim() ? String(v).trim() : "";
    const add = (label, v, src) => { if (v) rows.push({ label, value: v, src }); };
    if (m) {
      add("ម៉ាក", str(m.Make), "file");
      add("ម៉ូដែល", str(m.Model), "file");
      add("កែវថត", str(m.LensModel), "file");
      add("Software", str(m.Software), "file");
      add("កម្មវិធីបង្កើត", str(m.CreatorTool), "file");
    }
    if (ni && ni.app) add("កម្មវិធី (ទាយពីឈ្មោះ)", ni.app, "guess");
    else if (ni && ni.type === "camera") add("ប្រភព (ទាយពីឈ្មោះ)", "កាមេរ៉ាទូរស័ព្ទ", "guess");
    return rows;
  }

  // m: exifr result (or null), f: {name,type,lastModified}, dim: {w,h}|null, scr: {w,h} device pixels
  function analyse(m, f, dim, scr) {
    const gOk = !!(m && Number.isFinite(m.latitude) && Number.isFinite(m.longitude) && (m.latitude || m.longitude));
    const g = gOk ? { latitude: m.latitude, longitude: m.longitude } : null;
    const dt = m && (m.DateTimeOriginal || m.CreateDate || m.ModifyDate || m.DateTime);
    const hasCam = !!(m && (m.Make || m.Model));
    const phone = hasCam ? `${m.Make || ""} ${m.Model || ""}`.trim() : null;
    const sw = m && m.Software ? String(m.Software) : "";
    const noExif = !m || !Object.keys(m).length;
    const ni = nameInfo(f && f.name);
    const place = placeText(m);
    const isShot =
      ni.type === "shot" ||
      /\.png$/i.test((f && f.name) || "") ||
      (!hasCam && /^(android|[A-Z]{2}\d[A-Z]\.)/.test(sw)) ||
      (!hasCam && screenLike(dim, scr));

    // time + how far to trust it
    let timeLabel;
    if (dt && hasCam && ni.type !== "chat") timeLabel = fmt(dt) + " (ទុកចិត្តបាន)";
    else if (ni.type === "chat" && ni.date) timeLabel = fmt(ni.date) + ` (ម៉ោងក្នុងឈ្មោះ ${ni.app} ទំនងជាពេលទទួល មិនមែនពេលថត)`;
    else if (dt) timeLabel = fmt(dt) + " (ម៉ោងបង្កើតឯកសារ មិនមែនពេលថត)";
    else if (f && f.lastModified) timeLabel = fmt(f.lastModified) + " (ម៉ោងកែឯកសារ មិនមែនពេលថត)";
    else timeLabel = "មិនទាន់ដឹង";

    let kind, status, tip = "";
    if (g) { kind = "gps"; status = "មានភស្តុតាង (EXIF GPS)"; }
    else if (hasCam && dt && ni.type !== "chat") {
      kind = "real-nogps"; status = "រូបថតពិត តែគ្មាន GPS";
      tip = "ម្ចាស់បិទ Location tags ឬកម្មវិធីលុប GPS។ សួរម្ចាស់ផ្ញើរូបដើមជា File ឬមើល Google Maps Timeline ម៉ោង " + fmt(dt);
    } else if (isShot) {
      kind = "shot"; status = "ទំនងជា screenshot ឬរូបរក្សាទុកឡើងវិញ";
      tip = "ម៉ោងមិនមែនពេលថត ហើយគ្មានទីតាំង។ ត្រូវរករូបដើម។";
    } else if (ni.type === "chat") {
      kind = "chat"; status = `ទំនងជាឆ្លងកាត់ ${ni.app} (កម្មវិធីលុប EXIF)`;
      tip = `ឲ្យម្ចាស់ផ្ញើជា File/Document ជំនួសរូប ព្រោះ ${ni.app} បង្រួមរូបនិងលុប GPS។`;
    } else if (noExif) {
      kind = "stripped"; status = "ត្រូវបានលុប metadata ទាំងអស់";
      tip = "ដឹងទីតាំងពីរូបមិនបានទេ។ សួរប្រភពដើម ឬស្វែងរកតាមអ្វីដែលឃើញក្នុងរូប។";
    } else {
      kind = "partial"; status = "មិនទាន់មានភស្តុតាងគ្រប់គ្រាន់"; tip = "មាន EXIF ខ្លះ តែគ្មាន GPS។";
    }
    if (ni.type === "copy" && !g)
      tip += " ឈ្មោះជាលេខរត់ មិនមែនឈ្មោះកាមេរ៉ាដើមទេ។ ដើម្បីរក្សា GPS៖ (១) បើក Camera → Location tags (២) ថតរូបថ្មី (៣) ជ្រើសតាម Files/Documents មិនមែន Photos។";
    if (!g && place) tip += " ឯកសារមានអត្ថបទទីកន្លែង៖ " + place + " (ចុចស្វែងរកឈ្មោះ)។";

    const device = deviceInfo(m, ni);
    return { kind, status, tip: tip.trim(), timeLabel, phone, gps: g, place, device, nameType: ni.type, screenLike: screenLike(dim, scr) };
  }

  const api = { analyse, nameInfo, screenLike, placeText, deviceInfo };
  root.PhOrigin = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
