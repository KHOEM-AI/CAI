import { readFileSync, writeFileSync, appendFileSync } from "node:fs";
const P = (n) => new URL("../" + n, import.meta.url);
const html = readFileSync(P("cai-scan.html"), "utf8"), srv = readFileSync(P("share-server.mjs"), "utf8");
const A = "const seen=l=>hm(l.t)+(l.acc?' ±'+l.acc+'m':'')+";
const B = "d.state = b.state; d.stateT = Date.now();";
if (html.split(A).length !== 2 || srv.split(B).length !== 2) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
if (srv.includes("d.openT")) { console.error("already applied"); process.exit(1); }
const A2 = "const seen=l=>hm(l.t)+' ('+(m=>m<1?'ឥឡូវ':m<60?m+' នាទីមុន':Math.round(m/60)+' ម៉ោងមុន')(Math.floor((Date.now()-l.t)/6e4))+')'+(l.acc?' ±'+l.acc+' ម៉ែត្រ':'')+(l.state==='open'&&l.openT&&l.status&&Date.now()-l.status.t<42e4?' · បើក '+Math.max(1,Math.round((Date.now()-l.openT)/6e4))+' នាទី':'')+";
const B2 = 'if (b.state === "open" && (d.state !== "open" || !d.openT)) d.openT = Date.now(); ' + B;
writeFileSync(P("cai-scan.html"), html.replace(A, () => A2));
writeFileSync(P("share-server.mjs"), srv.replace(B, () => B2));
appendFileSync(P("test/device-state.test.mjs"), `
test("open time starts when the app becomes visible and is not reset by repeats", async () => {
  const A = await login("nina");
  await call("/device", { id: "phone-09", name: "P", kind: "phone" }, A);
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  const t1 = (await call("/devices", undefined, A)).j.devices[0].openT;
  assert.ok(t1);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.equal((await call("/devices", undefined, A)).j.devices[0].openT, t1);
  await call("/device/state", { id: "phone-09", state: "hidden" }, A);
  await new Promise((r) => setTimeout(r, 20));
  await call("/device/state", { id: "phone-09", state: "open" }, A);
  assert.ok((await call("/devices", undefined, A)).j.devices[0].openT > t1);
});
`);
console.log("ok");
