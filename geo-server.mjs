import http from "node:http";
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
    return send(res, 404, { error: "not found" });
  } catch (e) {
    return send(res, 502, { error: "lookup failed" });
  }
}).listen(Number(process.argv[2] || 5182), "127.0.0.1", () => console.log("CAI geo on 127.0.0.1"));
