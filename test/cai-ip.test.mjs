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
  const made = [], calls = [], timers = [];
  const node = (tag) => ({ tag, style: {}, value: "", textContent: "", className: "", disabled: false, append() {}, after() {} });
  const gmap = { parentNode: node("div") };
  vm.runInNewContext(code, {
    URL, AbortController, navigator: { onLine: true }, addEventListener() {},
    setTimeout: (f) => timers.push(f), clearTimeout() {},
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    document: { getElementById: (id) => (id === "gmap" ? gmap : null), createElement: (t) => { const e = node(t); made.push(e); return e; } },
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
  return { made, calls, timers, search, press, reply, checkboxes, msg, box, go };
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
  const p = load({ localStorage: { getItem: () => null, setItem: blocked, removeItem: blocked } });
  p.search("");
  await p.reply(good);
  const ck = p.made.find((e) => e.type === "checkbox");
  ck.checked = true;
  ck.onchange();
  assert.ok(shows(p, "រក្សាទុកមិនបាន"));
});
