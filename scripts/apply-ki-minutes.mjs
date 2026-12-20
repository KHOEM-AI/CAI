// CAI: makes the 30/45/60 minute choices in ki-location.js real (start() used to turn them into 5 minutes),
// and makes the auto-stop cap at least 2 intervals long. Touches ONLY ki-location.js and test/ki-location.test.mjs.
// Checks every anchor first; if one is missing or not unique, nothing is written. Backs up ki-location.js to ~/cai-old/.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
const root = new URL("../", import.meta.url);
const jf = new URL("ki-location.js", root), tf = new URL("test/ki-location.test.mjs", root);
let js = readFileSync(jf, "utf8"), tests = readFileSync(tf, "utf8");
if (js.includes("/*ki-cap2*/")) { console.log("already patched"); process.exit(0); }

const E = [
  [`CHOICES = [1, 5, 10, 15];`, `CHOICES = [1, 5, 10, 15, 30, 45, 60];`],
  [`let timer = null, capTimer = null, fails = 0, running = false;`, `let timer = null, capTimer = null, fails = 0, running = false, capMin = 60; /*ki-cap2*/`],
  [`const m = CHOICES.includes(min) ? min : 5;`, `const m = CHOICES.includes(min) ? min : 5;\n      const capMs = Math.max(CAP_MS, m * 120000 + 10000); capMin = Math.round(capMs / 60000);`],
  [`capTimer = env.setTimeout(() => stop("cap"), CAP_MS);`, `capTimer = env.setTimeout(() => stop("cap"), capMs);`],
  [`" នាទី · ឈប់ដោយខ្លួនឯងក្រោយ 60 នាទី"`, `" នាទី · ឈប់ដោយខ្លួនឯងក្រោយ " + capMin + " នាទី"`],
  [`"ឈប់ក្រោយ 60 នាទី (ចុចចាប់ផ្ដើមដើម្បីបន្ត)"`, `"ឈប់ក្រោយ " + capMin + " នាទី (ចុចចាប់ផ្ដើមដើម្បីបន្ត)"`],
];
const count = (s, a) => s.split(a).length - 1;
for (const [a] of E) if (count(js, a) !== 1) { console.error(`anchor not found exactly once: ${a.slice(0, 60)}; nothing written`); process.exit(1); }
if (!tests.includes("const env = ") && !tests.includes("function env(")) { console.error("test helpers not found; nothing written"); process.exit(1); }

const home = process.env.HOME ?? "."; mkdirSync(`${home}/cai-old`, { recursive: true });
copyFileSync(jf, `${home}/cai-old/ki-location.js.bak`);
for (const [a, b] of E) js = js.replace(a, b);
writeFileSync(jf, js);
if (!tests.includes("ki-cap2-tests")) writeFileSync(tf, tests + `
// ki-cap2-tests
test("30/45/60 minute choices are honoured; cap is at least two intervals and is named in the message", async () => {
  for (const [m, capMs, capMin] of [[30, 3610000, "60"], [45, 5410000, "90"], [60, 7210000, "120"]]) {
    const e = env(), a = make()(e);
    await a.start(m);
    assert.equal(e.intervals[0].ms, m * 60000); assert.equal(e.timeouts[0].ms, capMs);
    await e.timeouts[0].f();
    assert.ok(e.says.at(-1).includes(capMin), "cap message names " + capMin);
  }
});
`);
console.log("patched ki-location.js (+ tests). Backup: ~/cai-old/ki-location.js.bak");
