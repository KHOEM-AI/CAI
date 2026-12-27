#!/usr/bin/env node
// CAI: signs the tunnel address so the stable-link page (r.html) only follows addresses published from this phone
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
const home = os.homedir(), here = path.dirname(fileURLToPath(import.meta.url));
const KEY = path.join(home, ".cai-go-key.json"), GO = path.join(home, "CAI-go");
function keys() {
  if (fs.existsSync(KEY)) {
    const j = JSON.parse(fs.readFileSync(KEY, "utf8"));
    return { priv: crypto.createPrivateKey({ key: j.private, format: "jwk" }), pub: j.public };
  }
  const { publicKey, privateKey } = crypto.generateKeyPairSync("ec", { namedCurve: "P-256" });
  const pj = publicKey.export({ format: "jwk" }), pub = { kty: pj.kty, crv: pj.crv, x: pj.x, y: pj.y };
  fs.writeFileSync(KEY, JSON.stringify({ public: pub, private: privateKey.export({ format: "jwk" }) }), { mode: 0o600 });
  return { priv: privateKey, pub };
}
const hashOf = (html) => "sha256-" + crypto.createHash("sha256").update(/<script>([\s\S]*?)<\/script>/.exec(html)[1]).digest("base64");
const cmd = process.argv[2];
if (cmd === "init") {
  const { pub } = keys();
  let t = fs.readFileSync(path.join(here, "go-r.template.html"), "utf8").replace("__PK__", () => JSON.stringify(pub));
  t = t.replace("__H__", () => hashOf(t));
  fs.writeFileSync(path.join(GO, "r.html"), t);
  console.log("r.html written");
} else if (cmd === "sign") {
  const url = String(process.argv[3] || "");
  if (!/^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/.test(url)) { console.error("bad address"); process.exit(1); }
  const { priv } = keys(), t = Date.now();
  const sig = crypto.sign("sha256", Buffer.from(url + "|" + t), { key: priv, dsaEncoding: "ieee-p1363" }).toString("base64url");
  console.log(JSON.stringify({ url, t, sig }));
} else if (cmd === "verify") {
  const { pub } = keys();
  const j = JSON.parse(fs.readFileSync(path.join(GO, "current.json"), "utf8"));
  const S = crypto.webcrypto.subtle;
  let ok = true;
  if (j.url) {
    const k = await S.importKey("jwk", pub, { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
    ok = await S.verify({ name: "ECDSA", hash: "SHA-256" }, k, Buffer.from(String(j.sig || ""), "base64url"), new TextEncoder().encode(j.url + "|" + j.t));
  }
  const r = fs.readFileSync(path.join(GO, "r.html"), "utf8");
  const csp = r.includes("'" + hashOf(r) + "'");
  console.log("signature " + (j.url ? (ok ? "OK" : "BAD") : "(no address yet)") + " · CSP hash " + (csp ? "OK" : "BAD"));
  process.exit(ok && csp ? 0 : 1);
} else { console.error("usage: go-sign.mjs init|sign <url>|verify"); process.exit(1); }
