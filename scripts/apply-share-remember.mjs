import { readFileSync, writeFileSync } from "node:fs";
const f = new URL("../cai-scan.html", import.meta.url);
const s = readFileSync(f, "utf8");
const A = "})();</script><!--/share-js-->";
if (s.split(A).length !== 2) { console.error("anchor not found exactly once; nothing written"); process.exit(1); }
if (s.includes("/*remember*/")) { console.error("already applied"); process.exit(1); }
const JS = `/*remember*/
(()=>{const m=$('#sh-min'),u=$('#sh-mutual'),t=$('#sh-to');if(!m||!u)return;const K='cai:shareform';
const load=()=>{const f=ls.get(K,null);if(!f)return;if(f.min!==undefined&&[...m.options].some(o=>o.value===String(f.min)))m.value=String(f.min);if(typeof f.mutual==='boolean')u.checked=f.mutual;if(t&&f.to&&!t.value)t.value=f.to};
const save=()=>ls.set(K,{min:m.value,mutual:u.checked,to:t?t.value.trim().toLowerCase():''});
load();m.addEventListener('change',save);u.addEventListener('change',save);if(t)t.addEventListener('change',save);
const o=window.shareOpen;if(o)window.shareOpen=async(...a)=>{const r=await o(...a);load();return r};
})();
`;
writeFileSync(f, s.replace(A, JS + A));
console.log("ok");
