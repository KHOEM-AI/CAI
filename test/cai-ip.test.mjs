import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync(new URL("../src/cai-ip.js", import.meta.url), "utf8");
const tick = () => new Promise((r) => setImmediate(r));
const answer = (body, ok = true) => ({ ok, json: async () => body });
const good = answer({ success: true, ip: "1.1.1.1" });

// fake page and fake network: nothing leaves this machine
function load(env = {}) {
  const made = [], calls = [], timers = [], head = [];
  const node = (tag) => ({ remove() {}, tag, style: {}, value: "", textContent: "", className: "", disabled: false, append() {}, after() {} });
  const gmap = { parentNode: node("div") };
  vm.runInNewContext(code, {
    window: {}, URL, AbortController, navigator: { onLine: true }, addEventListener() {},
    setTimeout: (f) => timers.push(f), clearTimeout() {},
    localStorage: { getItem: (k) => (k === "cai:ipok" ? "1" : null), setItem() {}, removeItem() {} },
    document: { head: { appendChild: (e) => head.push(e) }, getElementById: (id) => (id === "gmap" ? gmap : null), createElement: (t) => { const e = node(t); made.push(e); return e; } },
    fetch: (url, o) => new Promise((ok, no) => {
      calls.push({ url, ok, no, signal: o.signal });
      o.signal?.addEventListener("abort", () => no(new Error("aborted")));
    }),
    ...env,
  });
  const find = (f) => made.find(f);
  const inp = find((e) => e.tag === "input" && e.type === "text");
  const go = find((e) => e.textContent === "🔍");
  const msg = find((e) => e.className === "warn");
  const box = find((e) => e.className === "card");
  const ip = find((e) => e.id === "gip");
  // like a browser: a disabled button ignores clicks
  const search = (q) => { inp.value = q; if (!go.disabled) go.onclick(); };
  const press = () => { if (!ip.disabled) ip.onclick(); };
  const reply = async (r) => { calls.at(-1).ok(r); await tick(); await tick(); };
  const checkboxes = () => made.filter((e) => e.type === "checkbox").length;
  return { head, made, calls, timers, search, press, reply, checkboxes, msg, box, go };
}

for (const ip of ["8.8.8.8", "2001:4860:4860::8888"]) {
  test("valid address is looked up: " + ip, () => {
    const p = load();
    p.search(ip);
    assert.deepEqual(p.calls.map((c) => decodeURIComponent(c.url)), ["https://ipwho.is/" + ip]);
  });
}

for (const ip of ["999.999.999.999", "192.168.1", "2001:::1234"]) {
  test("invalid address sends nothing: " + ip, () => {
    const p = load();
    p.search(ip);
    assert.equal(p.calls.length, 0);
    assert.notEqual(p.msg.textContent, "");
  });
}

test("empty input looks up this device's public IP", () => {
  const p = load();
  p.search("");
  assert.equal(p.calls[0].url, "https://ipwho.is/");
});

test("repeated clicks do not overlap requests", async () => {
  const p = load();
  p.search("8.8.8.8"); p.search("8.8.8.8"); p.search("1.1.1.1");
  assert.equal(p.calls.length, 1);
  await p.reply(good);
  p.search("1.1.1.1");
  assert.equal(p.calls.length, 2);
});

const failures = {
  "HTTP 500": (p) => p.calls[0].ok(answer({ success: true }, false)),
  "success false": (p) => p.calls[0].ok(answer({ success: false })),
  "network down": (p) => p.calls[0].no(new TypeError("offline")),
  "timeout": (p) => p.timers[0](),
  "bad JSON": (p) => p.calls[0].ok({ ok: true, json: async () => { throw new SyntaxError("bad"); } }),
};
for (const [name, fail] of Object.entries(failures)) {
  test("failed lookup shows a message and allows a retry: " + name, async () => {
    const p = load();
    p.search("8.8.8.8");
    const waiting = p.box.textContent;
    fail(p);
    await tick(); await tick();
    assert.notEqual(p.box.textContent, waiting);
    assert.equal(p.go.disabled, false);
    p.search("8.8.8.8");
    assert.equal(p.calls.length, 2);
  });
}

test("closing the panel while searching cancels the request", async () => {
  const p = load();
  p.box.hidden = true;
  p.press();
  const waiting = p.box.textContent;
  p.press();
  await tick(); await tick();
  assert.equal(p.box.hidden, true);
  assert.equal(p.calls[0].signal.aborted, true);
  assert.equal(p.box.textContent, waiting);
  p.press();
  assert.equal(p.calls.length, 2);
});

test("history is offered for this device only, not for a searched address", async () => {
  const p = load();
  p.search("8.8.8.8");
  await p.reply(good);
  assert.equal(p.checkboxes(), 0);
  p.search("");
  await p.reply(good);
  assert.equal(p.checkboxes(), 1);
});

const shows = (p, text) => p.made.some((e) => e.textContent.includes(text));
const blocked = () => { throw new Error("blocked"); };

test("failed copy shows the IP for manual copying", async () => {
  const p = load({ navigator: { onLine: true, clipboard: { writeText: async () => blocked() } } });
  p.search("");
  await p.reply(good);
  await p.made.find((e) => e.textContent === "ចម្លង IP").onclick();
  assert.ok(p.made.some((e) => e.readOnly && e.value === "1.1.1.1"));
});

test("lookup works and can time out without AbortController", async () => {
  const p = load({ AbortController: undefined });
  p.search("8.8.8.8");
  p.timers[0]();
  await tick(); await tick();
  assert.equal(p.go.disabled, false);
  p.search("8.8.8.8");
  await p.reply(good);
  assert.ok(shows(p, "1.1.1.1"));
});

test("a failed save is reported", async () => {
  const p = load({ localStorage: { getItem: (k) => (k === "cai:ipok" ? "1" : null), setItem: blocked, removeItem: blocked } });
  p.search("");
  await p.reply(good);
  const ck = p.made.find((e) => e.type === "checkbox");
  ck.checked = true;
  ck.onchange();
  assert.ok(shows(p, "រក្សាទុកមិនបាន"));
});

function withLang(extra = {}) {
  const store = { "cai:lang": "km", "cai:ipok": "1", ...extra }, on = {};
  const p = load({
    addEventListener: (n, f) => { on[n] = f; },
    localStorage: { getItem: (k) => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: (k) => { delete store[k]; } },
  });
  const to = (l) => { store["cai:lang"] = l; on["cai:lang"](); };
  return { ...p, store, to };
}

test("damaged history entries are ignored and cleaned on the next save", async () => {
  const bad = [null, 5, {}, { ip: "<b>", t: 1 }, { ip: "8.8.8.8", t: "x" }, { ip: "8.8.8.8", t: 1e20 }, { ip: "9.9.9.9", t: 1000 }];
  const p = withLang({ "cai:iphist": JSON.stringify(bad) });
  p.search("");
  await p.reply(good);
  assert.deepEqual(JSON.parse(p.store["cai:iphist"]).map((x) => x.ip), ["9.9.9.9", "1.1.1.1"]);
});

for (const raw of ["{oops", "{}", "\"text\""]) {
  test("unreadable history does not break the lookup: " + raw, async () => {
    const p = withLang({ "cai:iphist": raw });
    p.search("");
    await p.reply(good);
    assert.equal(p.checkboxes(), 1);
  });
}

test("language change while searching keeps the waiting message, not old results", async () => {
  const p = withLang();
  p.search("");
  await p.reply(good);
  p.search("8.8.8.8");
  p.to("zh");
  assert.equal(p.box.textContent, "查询中…");
});

test("language change updates the failure and invalid-address messages", async () => {
  const p = withLang();
  p.search("8.8.8.8");
  await p.reply(answer({ success: false }));
  p.search("999.999.999.999");
  p.to("zh");
  assert.equal(p.box.textContent, "查询失败，请检查网络");
  assert.equal(p.msg.textContent, "IP 地址无效");
});

test("the IP-changed notice survives a language change", async () => {
  const p = withLang({ "cai:iphist": JSON.stringify([{ ip: "9.9.9.9", t: 1000 }]) });
  p.search("");
  await p.reply(good);
  p.made.length = 0;
  p.to("en");
  assert.ok(p.made.some((e) => e.textContent === "Your IP changed, before: 9.9.9.9"));
});

const button = (p, text) => p.made.findLast((e) => e.textContent === text);

test("nothing is sent before consent; consent can be withdrawn", async () => {
  const p = withLang({ "cai:ipok": "0" });
  p.search("");
  assert.equal(p.calls.length, 0);
  button(p, "យល់ព្រម ហើយរក").onclick();
  assert.equal(p.calls.length, 1);
  await p.reply(good);
  button(p, "ដកការយល់ព្រម").onclick();
  p.search("8.8.8.8");
  assert.equal(p.calls.length, 1);
});

for (const ip of ["001.002.003.004", "01.2.3.4"]) {
  test("leading zeros are rejected: " + ip, () => {
    const p = load();
    p.search(ip);
    assert.equal(p.calls.length, 0);
  });
}

test("a late old answer cannot replace a newer one", async () => {
  const p = load({ AbortController: undefined });
  p.box.hidden = true;
  p.press(); p.press(); p.press();
  p.calls[1].ok(answer({ success: true, ip: "2.2.2.2" }));
  await tick(); await tick();
  p.calls[0].ok(good);
  await tick(); await tick();
  assert.ok(shows(p, "2.2.2.2"));
  assert.ok(!shows(p, "1.1.1.1"));
});

test("history keeps 20 entries and unticking deletes it", async () => {
  const old = Array.from({ length: 20 }, (_, i) => ({ ip: "10.0.0." + i, t: i + 1 }));
  const p = withLang({ "cai:iphist": JSON.stringify(old) });
  p.search("");
  await p.reply(good);
  const saved = JSON.parse(p.store["cai:iphist"]);
  assert.equal(saved.length, 20);
  assert.equal(saved.at(-1).ip, "1.1.1.1");
  const ck = p.made.findLast((e) => e.type === "checkbox");
  ck.checked = false;
  ck.onchange();
  assert.equal(p.store["cai:iphist"], undefined);
});

for (const body of [null, { success: true }, { success: true, ip: 5 }, { success: true, ip: "<b>" }]) {
  test("malformed answer is a failure: " + JSON.stringify(body), async () => {
    const p = load();
    p.search("");
    await p.reply(answer(body));
    assert.ok(shows(p, "រក IP មិនបាន"));
  });
}

test("wrong-typed fields are not shown as objects", async () => {
  const p = load();
  p.search("");
  await p.reply(answer({ success: true, ip: "1.1.1.1", country: { a: 1 }, connection: "x" }));
  assert.ok(!shows(p, "[object"));
});

function fakeMap() {
  const seen = { views: [], pins: [] };
  const map = { setView(p) { seen.views.push([...p]); return map; }, remove() {} };
  seen.L = { map: () => map, tileLayer: () => ({ addTo() {} }), marker: (p) => ({ addTo() { seen.pins.push([...p]); } }) };
  return seen;
}

test("the map pins the IP coordinates and can reset the view", async () => {
  const m = fakeMap(), p = load({ window: { L: m.L } });
  p.search("8.8.8.8");
  await p.reply(answer({ success: true, ip: "8.8.8.8", latitude: 11.5, longitude: 104.9 }));
  assert.deepEqual(m.pins, [[11.5, 104.9]]);
  p.made.find((e) => e.textContent === "ត្រឡប់ទៅ Pin").onclick();
  assert.equal(m.views.length, 2);
});

for (const [latitude, longitude] of [[undefined, undefined], ["11.5", "104.9"], [91, 0], [0, 181], [NaN, 0]]) {
  test("no fake pin for coordinates " + latitude + "," + longitude, async () => {
    const m = fakeMap(), p = load({ window: { L: m.L } });
    p.search("8.8.8.8");
    await p.reply(answer({ success: true, ip: "8.8.8.8", latitude, longitude }));
    assert.equal(m.pins.length, 0);
    assert.ok(p.made.some((e) => e.textContent.startsWith("គ្មានកូអរដោនេ")));
  });
}

const here = answer({ success: true, ip: "8.8.8.8", latitude: 11.5, longitude: 104.9 });
const script = (p) => p.head.find((e) => e.tag === "script");
const loaded = () => new Promise((r) => setImmediate(r));
function counting() {
  const seen = { made: 0, removed: 0, views: [] };
  const map = { setView(p) { seen.views.push([...p]); return map; }, remove() { seen.removed++; } };
  seen.L = { map: () => { seen.made++; return map; }, tileLayer: () => ({ addTo() {} }), marker: () => ({ addTo() {} }) };
  return seen;
}

test("closing while the map library loads creates no map", async () => {
  const m = counting(), win = {}, p = load({ window: win });
  p.box.hidden = true; p.press();
  await p.reply(here);
  p.press();
  win.L = m.L; script(p).onload(); await loaded();
  assert.equal(m.made, 0);
});

test("a new lookup removes the old map", async () => {
  const m = counting(), p = load({ window: { L: m.L } });
  p.search("8.8.8.8"); await p.reply(here); await loaded();
  p.search("8.8.8.8");
  assert.equal(m.removed, 1);
  await p.reply(here); await loaded();
  assert.equal(m.made, 2);
});

test("a map library that fails to load shows a message", async () => {
  const p = load({ window: {} });
  p.search("8.8.8.8"); await p.reply(here);
  script(p).onerror(new Error("offline")); await loaded();
  assert.equal(p.made.find((e) => e.className === "rqmap").textContent, "បើកផែនទីមិនបាន");
  assert.equal(p.go.disabled, false);
});

test("reset view returns to the original coordinates", async () => {
  const m = counting(), p = load({ window: { L: m.L } });
  p.search("8.8.8.8"); await p.reply(here); await loaded();
  p.made.find((e) => e.textContent === "ត្រឡប់ទៅ Pin").onclick();
  assert.deepEqual(m.views.at(-1), [11.5, 104.9]);
});

test("the IP panel stays usable when map tiles cannot be drawn", async () => {
  const m = counting();
  m.L.tileLayer = () => { throw new Error("no tiles"); };
  const p = load({ window: { L: m.L } });
  p.search("8.8.8.8"); await p.reply(here); await loaded();
  assert.ok(shows(p, "ចម្លង IP"));
  p.search("1.1.1.1");
  assert.equal(p.calls.length, 2);
});

function phone(env = {}) {
  const asked = [], saved = [];
  const p = load({
    navigator: { onLine: true, geolocation: { getCurrentPosition: (ok, no) => asked.push({ ok, no }) } },
    localStorage: { getItem: (k) => (k === "cai:ipok" ? "1" : null), setItem: (k, v) => saved.push(v), removeItem() {} },
    ...env,
  });
  const button = (text) => p.made.filter((e) => e.textContent === text).at(-1);
  const look = async () => { p.search(""); await p.reply(here); await loaded(); };
  const fix = (latitude = 11.6, longitude = 104.9, accuracy = 25) => asked.at(-1).ok({ coords: { latitude, longitude, accuracy } });
  return { ...p, asked, saved, button, look, fix };
}
const GET = "📍 រក GPS", UPDATE = "🔄 Update GPS";

test("GPS is read only after the button is pressed", async () => {
  const p = phone(); await p.look();
  assert.equal(p.asked.length, 0);
  p.button(GET).onclick();
  assert.equal(p.asked.length, 1);
});

test("GPS shows accuracy and the distance from the IP pin", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick(); p.fix();
  assert.ok(shows(p, "±25 m"));
  assert.ok(shows(p, "11.1 km"));
});

test("Update GPS asks again and shows the new accuracy", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick(); p.fix();
  p.button(UPDATE).onclick(); p.fix(11.5001, 104.9, 8);
  assert.equal(p.asked.length, 2);
  assert.ok(shows(p, "±8 m"));
  assert.ok(shows(p, "11 m"));
});

for (const [name, code, message] of [["denied", 1, "មិនបានអនុញ្ញាត"], ["unavailable", 2, "មិនមានទិន្នន័យ GPS"], ["timed out", 3, "យូរពេក"]]) {
  test("GPS " + name + " shows a message and allows a retry", async () => {
    const p = phone(); await p.look();
    p.button(GET).onclick(); p.asked[0].no({ code });
    assert.ok(shows(p, message));
    p.button(GET).onclick();
    assert.equal(p.asked.length, 2);
  });
}

test("GPS without usable coordinates shows no position", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick(); p.fix(undefined, 200);
  assert.ok(shows(p, "មិនមានទិន្នន័យ GPS"));
  assert.ok(!shows(p, "±"));
});

test("GPS on an insecure page is refused with a message", async () => {
  const p = phone({ window: { isSecureContext: false } }); await p.look();
  p.button(GET).onclick();
  assert.equal(p.asked.length, 0);
  assert.ok(shows(p, "HTTPS"));
});

test("a GPS answer after the panel is closed is ignored", async () => {
  const p = phone(); p.box.hidden = true; p.press();
  await p.reply(here);
  p.button(GET).onclick();
  p.press(); p.fix();
  assert.ok(!shows(p, "±25 m"));
});

test("a GPS answer for an earlier lookup is ignored", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick();
  p.search("8.8.8.8"); await p.reply(here);
  p.fix();
  assert.ok(!shows(p, "±25 m"));
});

test("GPS is never sent over the network or saved", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick(); p.fix(11.612345, 104.987654);
  assert.equal(p.calls.length, 1);
  assert.ok(!p.saved.some((v) => v.includes("11.61") || v.includes("104.98")));
});

test("two lookups load the map library only once", async () => {
  const p = load({ window: {} });
  p.search("8.8.8.8"); await p.reply(here);
  p.search("8.8.8.8"); await p.reply(here);
  assert.equal(p.head.filter((e) => e.tag === "script").length, 1);
});

test("a map that cannot get its tile layer is removed", async () => {
  const m = counting();
  m.L.tileLayer = () => { throw new Error("no tiles"); };
  const p = load({ window: { L: m.L } });
  p.search("8.8.8.8"); await p.reply(here); await loaded();
  assert.equal(m.removed, 1);
});

test("GPS accuracy is labelled as an estimate", async () => {
  const p = phone(); await p.look();
  p.button(GET).onclick(); p.fix();
  assert.ok(shows(p, "មិនធានា)៖ ±25 m"));
});

test("an old GPS answer does not come back after reopening the panel", async () => {
  const p = phone(); p.box.hidden = true; p.press();
  await p.reply(here);
  p.button(GET).onclick();
  p.press(); p.press(); await p.reply(here);
  p.fix();
  assert.ok(!shows(p, "±25 m"));
});

const added = (p, from) => p.made.slice(from).map((e) => e.textContent);

test("reopening the panel starts with no old GPS position", async () => {
  const p = phone(); p.box.hidden = true; p.press();
  await p.reply(here);
  p.button(GET).onclick(); p.fix();
  p.press();
  const from = p.made.length;
  p.press(); await p.reply(here); await loaded();
  assert.ok(added(p, from).includes(GET));
  assert.ok(!added(p, from).some((t) => t === UPDATE || t.includes("±")));
});

test("repeated GPS updates keep only one marker and one accuracy circle", async () => {
  const m = counting(), live = new Set();
  const layer = (kind) => () => { const l = { kind, addTo() { live.add(l); return l; }, remove() { live.delete(l); } }; return l; };
  m.L.circle = layer("circle"); m.L.circleMarker = layer("dot");
  const p = phone({ window: { L: m.L } }); await p.look();
  p.button(GET).onclick(); p.fix();
  for (let i = 0; i < 5; i++) { p.button(UPDATE).onclick(); p.fix(11.6 + i / 1000); }
  assert.deepEqual([...live].map((l) => l.kind).sort(), ["circle", "dot"]);
});

for (const [name, setup] of [
  ["the map library fails to load", () => ({ window: {}, then: (p) => script(p).onerror(new Error("offline")) })],
  ["map tiles cannot be drawn", () => { const m = counting(); m.L.tileLayer = () => { throw new Error("no tiles"); }; return { window: { L: m.L }, then() {} }; }],
]) {
  test("IP details and GPS still work when " + name, async () => {
    const s = setup(), p = phone({ window: s.window });
    await p.look(); s.then(p); await loaded();
    p.button(GET).onclick(); p.fix();
    assert.ok(shows(p, "ចម្លង IP"));
    assert.ok(shows(p, "±25 m"));
  });
}

function mapping() {
  const seen = counting();
  seen.pins = 0; seen.dots = [];
  seen.L.marker = () => ({ addTo() { seen.pins++; } });
  seen.L.circle = () => ({ addTo() { return this; }, remove() {} });
  seen.L.circleMarker = (at) => ({ addTo() { seen.dots.push([...at]); return this; }, remove() {} });
  return seen;
}
const nowhere = answer({ success: true, ip: "8.8.8.8" });

test("an IP without coordinates still maps the GPS position, with no IP pin", async () => {
  const m = mapping(), p = phone({ window: { L: m.L } });
  p.search(""); await p.reply(nowhere); await loaded();
  assert.equal(m.made, 0);
  p.button(GET).onclick(); p.fix(); await loaded();
  assert.equal(m.made, 1);
  assert.deepEqual(m.dots, [[11.6, 104.9]]);
  assert.equal(m.pins, 0);
});

test("a failed IP lookup still allows GPS and its map", async () => {
  const m = mapping(), p = phone({ window: { L: m.L } });
  p.search(""); await p.reply(answer({ success: false }));
  p.button(GET).onclick(); p.fix(); await loaded();
  assert.deepEqual(m.dots, [[11.6, 104.9]]);
  assert.equal(m.pins, 0);
});

test("GPS works without agreeing to the IP lookup", async () => {
  const m = mapping(), p = phone({ window: { L: m.L }, localStorage: { getItem: () => null, setItem() {}, removeItem() {} } });
  p.box.hidden = true; p.press();
  p.button(GET).onclick(); p.fix(); await loaded();
  assert.equal(p.calls.length, 0);
  assert.deepEqual(m.dots, [[11.6, 104.9]]);
});

test("updating GPS reuses the GPS-only map", async () => {
  const m = mapping(), p = phone({ window: { L: m.L } });
  p.search(""); await p.reply(nowhere);
  p.button(GET).onclick(); p.fix(); await loaded();
  p.button(UPDATE).onclick(); p.fix(11.7); await loaded();
  assert.equal(m.made, 1);
  assert.deepEqual(m.views.at(-1), [11.7, 104.9]);
});

test("closing while the GPS map library loads creates no map", async () => {
  const m = mapping(), win = {}, p = phone({ window: win });
  p.box.hidden = true; p.press();
  await p.reply(nowhere);
  p.button(GET).onclick(); p.fix();
  p.press();
  win.L = m.L; script(p).onload(); await loaded();
  assert.equal(m.made, 0);
});

const BACK = "ត្រឡប់ទៅ GPS";

test("the GPS-only map has a reset button that returns to the latest position", async () => {
  const m = mapping(), p = phone({ window: { L: m.L } });
  p.search(""); await p.reply(nowhere);
  assert.equal(p.button(BACK).hidden, true);
  p.button(GET).onclick(); p.fix(); await loaded();
  p.button(UPDATE).onclick(); p.fix(11.7);
  assert.equal(p.button(BACK).hidden, false);
  m.views.length = 0;
  p.button(BACK).onclick();
  assert.deepEqual(m.views, [[11.7, 104.9]]);
});

test("reset shows both positions when IP and GPS are known", async () => {
  const m = mapping(), fits = [];
  const make = m.L.map;
  m.L.map = () => Object.assign(make(), { fitBounds: (b) => fits.push(JSON.parse(JSON.stringify(b))) });
  const p = phone({ window: { L: m.L } }); await p.look();
  p.button(GET).onclick(); p.fix();
  fits.length = 0;
  p.button("ត្រឡប់ទៅ Pin").onclick();
  assert.deepEqual(fits, [[[11.5, 104.9], [11.6, 104.9]]]);
  assert.equal(p.button(BACK).hidden, true);
});

test("the IP map still works when GPS is denied", async () => {
  const m = mapping(), p = phone({ window: { L: m.L } }); await p.look();
  p.button(GET).onclick(); p.asked[0].no({ code: 1 });
  assert.equal(m.pins, 1);
  p.button("ត្រឡប់ទៅ Pin").onclick();
  assert.deepEqual(m.views.at(-1), [11.5, 104.9]);
});
