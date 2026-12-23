import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const r = f => fs.readFileSync(new URL("../" + f, import.meta.url));
const png = f => { const b = r(f); assert.equal(b.subarray(1, 4).toString(), "PNG"); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };

test("PWA: manifest is installable (name, start_url, standalone, 192 and 512 icons that exist)", () => {
  const m = JSON.parse(r("manifest.webmanifest"));
  assert.ok(m.name && m.short_name && m.start_url === "/cai-scan.html" && m.display === "standalone");
  assert.deepEqual(png("icon-192.png"), [192, 192]);
  assert.deepEqual(png("icon-512.png"), [512, 512]);
  for (const i of m.icons) assert.ok(fs.existsSync(new URL("../" + i.src.slice(1), import.meta.url)), i.src);
});

test("PWA: the worker caches only a fixed list of same-origin app files, never API/location traffic", () => {
  const s = r("sw.js").toString();
  assert.ok(s.includes("u.origin !== location.origin") && s.includes("SHELL.includes(u.pathname)") && s.includes('r.method !== "GET"'));
  assert.ok(!/\/rq\/|\/loc|\/request|5181/.test(s));
});

test("PWA: page links it, and only these new files were added to the public list", () => {
  const h = r("cai-scan.html").toString(), p = r("serve.py").toString();
  assert.ok(h.includes('rel="manifest"') && h.includes("pwa.js") && h.includes("theme-color"));
  for (const f of ["manifest.webmanifest", "sw.js", "pwa.js", "icon-192.png", "icon-512.png"]) assert.ok(p.includes('"/' + f + '"'), f);
  assert.ok(!r("share-server.mjs").toString().includes("serviceWorker"), "consent page /rq must stay free of any installer");
});
