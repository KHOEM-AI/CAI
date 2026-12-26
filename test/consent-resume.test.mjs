import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const src = fs.readFileSync(new URL("../src/share-server.mjs", import.meta.url), "utf8");

test("consent page keeps sharing after a network drop and resumes when the visitor returns", () => {
  assert.ok(src.includes("function chk()"), "no network-drop check");
  assert.ok(src.includes('addEventListener("online"'), "no resume when the network returns");
  assert.ok(src.includes('localStorage.getItem("rq:"+tok)'), "no resume from a remembered agreement");
  assert.ok(src.includes('localStorage.getItem("rqs:"+tok)'), "stop button no longer blocks the resume");
});

test("consent page only ends sharing when the owner ended it (404/410), not on a failed send", () => {
  assert.ok(src.includes("r.status===410||r.status===404"));
  assert.ok(!src.includes('.catch(function(){stopW();$("s").textContent=T.end})},function(e)'));
});
