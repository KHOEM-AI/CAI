import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const code = fs.readFileSync(new URL("../src/cai-ip.js", import.meta.url), "utf8");
const tick = () => new Promise((r) => setImmediate(r));

// fake page and fake network: nothing leaves this machine
function load() {
  const made = [], calls = [];
  const node = (tag) => ({ tag, style: {}, value: "", textContent: "", className: "", disabled: false, append() {}, after() {} });
  const gmap = { parentNode: node("div") };
  let release;
  vm.runInNewContext(code, {
    URL, AbortSignal, navigator: { onLine: true }, addEventListener() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { getElementById: (id) => (id === "gmap" ? gmap : null), createElement: (t) => { const e = node(t); made.push(e); return e; } },
    fetch: (url) => { calls.push(url); return new Promise((ok) => { release = () => ok({ ok: true, json: async () => ({ success: true, ip: "1.1.1.1" }) }); }); },
  });
  const inp = made.find((e) => e.tag === "input" && e.type === "text");
  const go = made.find((e) => e.textContent === "🔍");
  const msg = made.find((e) => e.className === "warn");
  // like a browser: a disabled button ignores clicks
  const search = (q) => { inp.value = q; if (!go.disabled) go.onclick(); };
  const finish = async () => { release(); await tick(); await tick(); };
  return { calls, search, finish, msg };
}

for (const ip of ["8.8.8.8", "2001:4860:4860::8888"]) {
  test("valid address is looked up: " + ip, () => {
    const p = load();
    p.search(ip);
    assert.deepEqual(p.calls.map(decodeURIComponent), ["https://ipwho.is/" + ip]);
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
  assert.deepEqual(p.calls, ["https://ipwho.is/"]);
});

test("repeated clicks do not overlap requests", async () => {
  const p = load();
  p.search("8.8.8.8"); p.search("8.8.8.8"); p.search("1.1.1.1");
  assert.equal(p.calls.length, 1);
  await p.finish();
  p.search("1.1.1.1");
  assert.equal(p.calls.length, 2);
});
