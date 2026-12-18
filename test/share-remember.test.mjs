import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const html = readFileSync(new URL("../cai-scan.html", import.meta.url), "utf8");
const js = html.match(/\/\*remember\*\/([\s\S]*?)\}\)\(\);<\/script><!--\/share-js-->/)[1];
const el = (o) => ({ listeners: {}, addEventListener(e, f) { this.listeners[e] = f; }, ...o });
function run(store) {
  const m = el({ value: "30", options: [{ value: "0" }, { value: "30" }, { value: "60" }] });
  const u = el({ checked: false }), t = el({ value: "" });
  const els = { "#sh-min": m, "#sh-mutual": u, "#sh-to": t };
  const ls = { get: (k, d) => (k in store ? store[k] : d), set: (k, v) => { store[k] = v; } };
  const win = { shareOpen: async () => {} };
  new Function("$", "ls", "window", js)((s) => els[s], ls, win);
  return { m, u, t, win };
}
test("saved choice is restored; changing it saves; a bad value is ignored", async () => {
  const store = { "cai:shareform": { min: "0", mutual: true, to: "a@b.co" } };
  const { m, u, t, win } = run(store);
  assert.equal(m.value, "0"); assert.equal(u.checked, true); assert.equal(t.value, "a@b.co");
  m.value = "60"; m.listeners.change();
  assert.equal(store["cai:shareform"].min, "60");
  m.value = "30"; u.checked = false;
  store["cai:shareform"] = { min: "0", mutual: true, to: "" };
  await win.shareOpen();
  assert.equal(m.value, "0", "restored again when the tab is opened");
  store["cai:shareform"] = { min: "999", mutual: false };
  run(store);
  assert.equal(run(store).m.value, "30", "value not in the list is ignored");
});
