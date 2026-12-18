const UA = { "User-Agent": "CAI/1.0 (personal-use)" };
const TIMEOUT = 8000;
let last = 0;

async function throttle() {
  const wait = last + 1100 - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
}

export async function forward(q) {
  q = String(q || "").trim().slice(0, 200);
  if (!q) return { error: "empty query" };
  await throttle();
  const url =
    "https://nominatim.openstreetmap.org/search?format=jsonv2&limit=3&accept-language=km,en&q=" +
    encodeURIComponent(q);
  const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(TIMEOUT) });
  if (!r.ok) return { error: "geocoder " + r.status };
  const j = await r.json();
  return { results: j.map((x) => ({ lat: +x.lat, lon: +x.lon, name: x.display_name })) };
}

const PATTERNS = [
  /@(-?\d+\.\d+),(-?\d+\.\d+)/,
  /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
  /[?&](?:q|ll|query)=(-?\d+\.\d+),(-?\d+\.\d+)/i,
];
const ALLOWED = /^(maps\.app\.goo\.gl|goo\.gl|(www\.)?google\.[a-z.]+|maps\.google\.[a-z.]+)$/;

function parseCoords(href) {
  let s = href;
  try { s = decodeURIComponent(href); } catch {}
  for (const p of PATTERNS) {
    const m = s.match(p);
    if (m) return { lat: +m[1], lon: +m[2] };
  }
  return null;
}

export async function resolveShort(raw) {
  let u;
  try { u = new URL(String(raw || "")); } catch { return { error: "bad url" }; }
  for (let i = 0; i < 6; i++) {
    if (u.protocol !== "https:" || !ALLOWED.test(u.hostname)) return { error: "host not allowed" };
    const c = parseCoords(u.href);
    if (c) return { ...c, url: u.href };
    const r = await fetch(u, { redirect: "manual", headers: UA, signal: AbortSignal.timeout(TIMEOUT) });
    const loc = r.headers.get("location");
    if (!loc) return { error: "no coordinates found" };
    u = new URL(loc, u);
  }
  return { error: "too many redirects" };
}

export async function ipCity(ip) {
  ip = String(ip || "").replace(/^::ffff:/, "");
  if (!ip || /^(127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::1$|fe80|fc|fd)/i.test(ip))
    return { error: "private or local IP" };
  const r = await fetch("https://ipwho.is/" + encodeURIComponent(ip), { signal: AbortSignal.timeout(TIMEOUT) });
  const j = await r.json();
  if (!j.success) return { error: "lookup failed" };
  return { city: j.city, region: j.region, country: j.country, lat: j.latitude, lon: j.longitude, approx: true };
}
