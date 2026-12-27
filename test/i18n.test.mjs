// node --test test/   (no DOM: tests the translation core only)
import test from "node:test";
import assert from "node:assert/strict";
import "../src/i18n.js";
const { tr, E, P, EK, missing, missingEn } = globalThis.__i18n;
const KM = /[\u1780-\u17FF]/;

test("km text is translated to English, km mode keeps Khmer", () => {
  assert.equal(tr("ថតរូប ឬជ្រើសរូបដើម្បីចាប់ផ្តើម", "en"), "Take or choose a photo to start");
  assert.equal(tr("  ផ្ញើ ", "en"), "  Send ");
  assert.equal(tr("ទីតាំង 17:29 (24 ម៉ោងមុន) ±3 ម៉ែត្រ ចាស់ · ទំនងបិទ", "en"), "Location 17:29 (24 h ago) ±3 m old · probably closed");
  assert.equal(tr("មនុស្ស · person", "en"), "person");
  assert.equal(tr("បើក 1 នាទី", "en"), "open 1 min");
  assert.equal(tr("ផ្ញើ", "km"), "ផ្ញើ");
});

test("English page text is translated to Khmer in km mode, icons kept", () => {
  assert.equal(tr("Open Camera", "km"), "បើកកាមេរ៉ា");
  assert.equal(tr("🖼 Choose from Gallery", "km"), "🖼 ជ្រើសពីវិចិត្រសាលរូប");
  assert.equal(tr("360° Scan", "km"), "ស្កេន 360°");
  assert.equal(tr("KHOEM-AI", "km"), "KHOEM-AI");
  assert.equal(tr("Soksivutha Khoem", "en"), "Soksivutha Khoem");
});

test("dictionary is sane: Khmer keys, non-empty English, no Khmer left in English", () => {
  for (const [k, v] of [...Object.entries(E), ...P]) {
    assert.ok(KM.test(k), "key has no Khmer: " + k);
    assert.ok(v && !KM.test(v), "bad English for: " + k);
  }
  for (const [k, v] of Object.entries(EK)) assert.ok(KM.test(v) && !KM.test(k), "bad EK: " + k);
});

test("unknown Khmer is listed, never invented", () => {
  assert.equal(tr("អត្ថបទថ្មីមិនទាន់មាន", "en"), "អត្ថបទថ្មីមិនទាន់មាន");
  assert.ok(missing().includes("អត្ថបទថ្មីមិនទាន់មាន"));
  tr("Brand new label", "km");
  assert.ok(missingEn().includes("Brand new label"));
});

test("link lookup failure is fully translated, not mixed", () => {
  assert.equal(tr("រកមិនឃើញទីតាំងពី link/ឈ្មោះនេះ", "en"), "No location found for this link or name");
  assert.equal(tr("🔗 Link", "km"), "🔗 តំណ");
});

test("link error is translated in every added language (MORE + trx0)", async () => {
  const fs = await import("node:fs"), vm = await import("node:vm");
  const src = fs.readFileSync(new URL("../src/i18n.js", import.meta.url), "utf8");
  const end = src.indexOf("\n", src.indexOf('let cur = "km";'));
  const close = "})(globalThis);";
  const box = { document: {} };
  box.globalThis = box.window = box.self = box;
  vm.runInNewContext(src.slice(0, end) + "\nroot.__t = (l, s) => { cur = l; return trx(s); };\n" + close, box);
  const msg = "រកមិនឃើញទីតាំងពី link/ឈ្មោះនេះ";
  const seen = new Set();
  for (const l of ["en", "zh", "fr", "ja", "vi", "th", "lo", "my", "ko"]) {
    const out = box.__t(l, msg);
    assert.ok(!out.includes("ទីតាំង"), l + ": " + out);
    seen.add(out);
  }
  assert.equal(seen.size, 9);
});
