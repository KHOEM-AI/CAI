// node --test test/   (no network, no DOM)
import test from "node:test";
import assert from "node:assert/strict";
import "../src/photo-origin.js";
const { analyse, nameInfo, screenLike, placeText } = globalThis.PhOrigin;
const now = Date.now();
const scr = { w: 1080, h: 2408 };

test("GPS wins over everything", () => {
  const r = analyse({ latitude: 11.5, longitude: 104.9, Make: "X" }, { name: "a.jpg" }, null, scr);
  assert.equal(r.kind, "gps");
});
test("camera + time but no GPS = real photo, time trusted", () => {
  const r = analyse({ Make: "Samsung", Model: "A1", DateTimeOriginal: new Date(now) }, { name: "IMG_1.jpg" }, { w: 4000, h: 3000 }, scr);
  assert.equal(r.kind, "real-nogps"); assert.match(r.timeLabel, /ទុកចិត្តបាន/);
});
test("screen-sized jpg with only a date is a screenshot (the real 1000226845.jpg case)", () => {
  const r = analyse({ DateTime: new Date(now), DateTimeOriginal: new Date(now) }, { name: "1000226845.jpg" }, { w: 1080, h: 2408 }, scr);
  assert.equal(r.kind, "shot"); assert.match(r.timeLabel, /មិនមែនពេលថត/); assert.match(r.tip, /ឈ្មោះជាលេខរត់/);
});
test("png and Screenshot_ names are screenshots", () => {
  assert.equal(analyse(null, { name: "x.png" }, null, scr).kind, "shot");
  assert.equal(analyse(null, { name: "Screenshot_2026.jpg" }, null, scr).kind, "shot");
});
test("WhatsApp / Telegram names are flagged as chat, name date is not shooting time", () => {
  const w = analyse(null, { name: "IMG-20261218-WA0003.jpg" }, { w: 1600, h: 1200 }, scr);
  assert.equal(w.kind, "chat"); assert.match(w.status, /WhatsApp/); assert.match(w.timeLabel, /ពេលទទួល/);
  assert.equal(analyse(null, { name: "photo_2026-12-18_10-00-00.jpg" }, { w: 1280, h: 960 }, scr).kind, "chat");
});
test("camera-like photo from chat app with Make/Model still not trusted as real", () => {
  const r = analyse({ Make: "A", DateTimeOriginal: new Date(now) }, { name: "IMG-20261218-WA0003.jpg" }, { w: 1600, h: 1200 }, scr);
  assert.equal(r.kind, "chat");
});
test("empty exif, normal photo shape = stripped", () => {
  assert.equal(analyse(null, { name: "holiday.jpg" }, { w: 1600, h: 1200 }, scr).kind, "stripped");
});
test("place text from IPTC/XMP is surfaced without GPS", () => {
  const r = analyse({ City: "Phnom Penh", Country: "Cambodia", Software: "Editor 1" }, { name: "h.jpg" }, { w: 1600, h: 1200 }, scr);
  assert.equal(r.place, "Phnom Penh, Cambodia"); assert.match(r.tip, /Phnom Penh/);
});
test("helpers", () => {
  assert.equal(screenLike({ w: 3000, h: 4000 }, scr), false);
  assert.equal(screenLike({ w: 1080, h: 1920 }, { w: 1080, h: 1920 }), true);
  assert.equal(nameInfo("1000226844.jpg").type, "copy");
  assert.equal(placeText({}), "");
});

test("deviceInfo labels file facts vs name guesses", () => {
  const P = globalThis.PhOrigin;
  const rows = P.deviceInfo({ Make: "Samsung", Model: "SM-A546E", Software: "A546EXXU" }, P.nameInfo("IMG-20260101-WA0001.jpg"));
  const by = (l) => rows.find((r) => r.label === l);
  assert.equal(by("ម៉ាក").src, "file");
  assert.equal(by("ម៉ូដែល").value, "SM-A546E");
  assert.equal(by("កម្មវិធី (ទាយពីឈ្មោះ)").src, "guess");
  assert.deepEqual(P.deviceInfo(null, P.nameInfo("x.jpg")), []);
});
