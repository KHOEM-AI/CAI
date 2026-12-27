import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";
import vm from "node:vm";

const code = readFileSync(new URL("../src/geo-sat.js", import.meta.url), "utf8");

// DOM និង Leaflet ក្លែង៖ គ្មានអ៊ីនធឺណិត គ្មាន key ពិត
function load({ key = null, typed = "", pos = { lat: 11, lon: 104 }, road = null } = {}) {
  const log = { tiles: [], removed: 0, prompts: 0, toasts: [], made: [] };
  const el = () => {
    const names = new Set();
    const e = { style: {}, textContent: "", hidden: false, before() {}, after() {}, append() {},
      classList: { toggle: (n, on) => (on ? names.add(n) : names.delete(n)), contains: (n) => names.has(n) } };
    log.made.push(e);
    return e;
  };
  const gm = el(), gl = el(), store = key ? { cai_esri_key: key } : {};
  const layer = (url) => ({ url, addTo() { return this; }, once() {}, remove() { log.removed++; }, clearLayers() {} });
  const bounds = { getSouth: () => 11, getWest: () => 104, getNorth: () => 11, getEast: () => 104,
    getCenter: () => [11, 104], pad() { return this; }, contains: () => true };
  const map = { setView() { return this; }, on() {}, getZoom: () => 17, getBounds: () => bounds, distance: () => 0, invalidateSize() {} };
  const L = {
    map: () => map, circleMarker: () => ({ addTo() { return this; }, setLatLng() {} }),
    tileLayer: (url) => { log.tiles.push(url); return layer(url); }, layerGroup: () => layer(""),
    marker: () => layer(""), divIcon: () => ({}), DomEvent: { disableClickPropagation() {} },
    control: () => ({ addTo(m) { log.button = this.onAdd(m); } }),
  };
  const ctx = {
    window: { L }, L, anyg: () => pos, toast: (m) => log.toasts.push(m),
    prompt: () => { log.prompts++; return typed; },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; } },
    document: { getElementById: (id) => ({ gm, gl })[id] ?? null, createElement: el, head: { append() {} } },
    MutationObserver: class { observe() {} },
    fetch: async () => (road ? new Response(gzipSync(JSON.stringify(road))) : new Response("", { status: 404 })),
    Response, DecompressionStream,
  };
  vm.runInNewContext(code, ctx);
  const toggle = log.made.find((e) => e.textContent === "🛰 ផ្កាយរណប");
  return { log, gm, store, toggle, window: ctx.window, map };
}

test("saved key opens the satellite view and the same button goes back", async () => {
  const t = load({ key: "a b&c" });
  await t.toggle.onclick();
  assert.equal(t.log.prompts, 0);
  assert.equal(t.log.tiles.length, 1);
  assert.match(t.log.tiles[0], /^https:\/\/ibasemaps-api\.arcgis\.com\/.+\?token=a%20b%26c$/);
  assert.ok(t.gm.classList.contains("satoff"));
  await t.toggle.onclick();
  assert.ok(!t.gm.classList.contains("satoff"));
});

test("no key: a cancelled prompt loads nothing, a typed key is saved on the device", async () => {
  const no = load();
  await no.toggle.onclick();
  assert.equal(no.log.prompts, 1);
  assert.equal(no.log.tiles.length, 0);
  assert.ok(!no.gm.classList.contains("satoff"));
  const yes = load({ typed: "  KEY1  " });
  await yes.toggle.onclick();
  assert.equal(yes.store.cai_esri_key, "KEY1");
});

test("without a location nothing is asked or requested", async () => {
  const t = load({ pos: null });
  await t.toggle.onclick();
  assert.equal(t.log.prompts + t.log.tiles.length, 0);
  assert.equal(t.log.toasts.length, 1);
});

test("nearest named road within 150 m, else nothing", async () => {
  const road = (lat) => ({ w: [[1, { "name:km": "ផ្លូវ ១" }, [], [[lat, 103.999], [lat, 104.001]]]] });
  const near = await load({ road: road(11.0005) }).window.CaiNearRoad(11, 104);
  assert.equal(near.name, "ផ្លូវ ១");
  assert.ok(near.d > 40 && near.d < 70);
  assert.equal(await load({ road: road(11.005) }).window.CaiNearRoad(11, 104), null);
  assert.equal(await load().window.CaiNearRoad(11, 104), null);
});

test("share map button adds the satellite layer and removes it again", () => {
  const t = load({ key: "K" });
  t.window.CaiSatControl(t.map);
  t.log.button.onclick();
  assert.equal(t.log.tiles.length, 1);
  t.log.button.onclick();
  assert.equal(t.log.removed, 1);
});

test("no API key is written in the source", () => {
  assert.doesNotMatch(code, /AAPK|AAPT/);
  assert.doesNotMatch(code, /token=[A-Za-z0-9_-]{8}/);
});
