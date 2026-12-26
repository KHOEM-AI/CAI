import http from "node:http";
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
const CAM = path.join(os.homedir(), "storage", "dcim", "Camera");
const latestPhoto = () => new Promise((resolve) => {
  let newest = null;
  try {
    for (const n of fs.readdirSync(CAM)) {
      if (!/\.jpe?g$/i.test(n)) continue;
      const t = fs.statSync(path.join(CAM, n)).mtimeMs;
      if (!newest || t > newest.t) newest = { n, t };
    }
  } catch (e) { return resolve({ error: "cannot read Camera folder" }); }
  if (!newest) return resolve({ error: "no photo" });
  const args = ["-n", "-j", "-DateTimeOriginal", "-Composite:GPSLatitude", "-Composite:GPSLongitude", path.join(CAM, newest.n)];
  execFile("exiftool", args, { timeout: 8000 }, (err, out) => {
    if (err) return resolve({ error: "exiftool failed" });
    let j;
    try { j = JSON.parse(out)[0] || {}; } catch (e) { return resolve({ error: "bad exif" }); }
    const lat = Number(j.GPSLatitude), lon = Number(j.GPSLongitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || (!lat && !lon))
      return resolve({ error: "no GPS in file", name: newest.n, time: j.DateTimeOriginal || null });
    resolve({ name: newest.n, time: j.DateTimeOriginal || null, lat, lon, src: "file" });
  });
});
import * as geo from "./geo.mjs";
const send = (res, code, obj) => {
  const b = JSON.stringify(obj);
  res.writeHead(code, { "Content-Type": "application/json; charset=utf-8", "Content-Length": Buffer.byteLength(b) });
  res.end(b);
};
http.createServer(async (req, res) => {
  if (req.method !== "GET") return send(res, 405, { error: "method not allowed" });
  const u = new URL(req.url, "http://x");
  try {
    if (u.pathname === "/health") return send(res, 200, { ok: true });
    if (!geo.allow("local")) return send(res, 429, { error: "too many requests" });
    if (u.pathname === "/geocode") {
      const q = String(u.searchParams.get("q") || "").trim();
      return send(res, 200, await geo.cached("g:" + q.toLowerCase(), () => geo.forward(q)));
    }
    if (u.pathname === "/resolve") {
      const k = String(u.searchParams.get("u") || "");
      return send(res, 200, await geo.cached("r:" + k, () => geo.resolveShort(k)));
    }
    if (u.pathname === "/photo-latest") return send(res, 200, await latestPhoto());
    return send(res, 404, { error: "not found" });
  } catch (e) {
    return send(res, 502, { error: "lookup failed" });
  }
}).listen(Number(process.argv[2] || 5182), "127.0.0.1", () => console.log("CAI geo on 127.0.0.1"));
