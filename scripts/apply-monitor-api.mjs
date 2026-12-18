import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../share-server.mjs", import.meta.url);
const s = readFileSync(f, "utf8");
const A = "// ---- two-person sharing (needs the other person to accept) ----";
if (s.split(A).length !== 2) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
if (s.includes("POST /device/status")) { console.error("already applied"); process.exit(1); }
const NEW = `// ---- monitor: device status + activity (own devices only) ----
    if (route === "POST /device/status") {
      const b = await body(req), id = String(b.id), d = (db.devices[me.email] || {})[id];
      if (!d) throw err(404, "not_found");
      const s = { t: Date.now() };
      const bl = b.battery ? num(b.battery.level, 0, 100) : null;
      if (bl !== null) s.battery = { level: Math.round(bl), charging: b.battery.charging === true };
      if (b.net && typeof b.net === "object") s.net = { online: b.net.online === true, type: String(b.net.type || "").slice(0, 12) };
      const V = ["granted", "denied", "prompt"];
      if (b.perms && typeof b.perms === "object") { s.perms = {}; for (const k of ["camera", "microphone", "geolocation", "notifications"]) if (V.includes(b.perms[k])) s.perms[k] = b.perms[k]; }
      d.status = s;
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "POST /activity") {
      const b = await body(req);
      if (!["app_open", "scan", "permission_change", "setting_change", "sync"].includes(b.type)) throw err(400, "bad_body");
      db.activity ||= {};
      const list = (db.activity[me.email] ||= []), n = Date.now();
      list.push({ t: n, type: b.type, note: String(b.note || "").slice(0, 80) });
      while (list.length > 500 || (list.length && list[0].t < n - 30 * DAY)) list.shift();
      save();
      return send(res, 200, { ok: true });
    }
    if (route === "GET /activity") return send(res, 200, { events: ((db.activity || {})[me.email] || []).slice(-200).reverse() });
    if (route === "POST /activity/clear") { if (db.activity) delete db.activity[me.email]; save(); return send(res, 200, { ok: true }); }
    `;
writeFileSync(f, s.replace(A, NEW + A));
console.log("ok");
