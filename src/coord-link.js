(()=>{const RE=/(-?\d{1,2}\.\d{3,})\s*,\s*(-?\d{1,3}\.\d{3,})/;
function openMap(la,lo){const o=document.getElementById('coordmap');if(o)o.remove();
 const el=document.createElement('div');el.id='coordmap';el.style.cssText='position:fixed;inset:0;z-index:30;overflow:auto;padding:12px;background:var(--bg)';
 el.innerHTML='<div class="card" style="margin-top:0"><div class="row" style="justify-content:space-between"><b>'+la+', '+lo+'</b><button id="cm-x" aria-label="Close"><svg aria-hidden="true"><use href="#i-close"/></svg></button></div>'
 +'<iframe style="height:62vh" src="https://www.openstreetmap.org/export/embed.html?bbox='+(lo-.004)+','+(la-.003)+','+(lo+.004)+','+(la+.003)+'&layer=mapnik&marker='+la+','+lo+'"></iframe>'
 +'<div class="row" style="margin-top:8px"><a href="https://www.google.com/maps/dir/?api=1&destination='+la+','+lo+'" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-nav"/></svg> នាំផ្លូវ</a></div></div>';
 document.body.appendChild(el);el.querySelector('#cm-x').onclick=()=>el.remove()}
function fix(r){const w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT),a=[];
 while(w.nextNode()){const t=w.currentNode,p=t.parentNode;if(!RE.test(t.nodeValue))continue;
  if(p.closest&&p.closest('a,button,script,style,textarea,input,svg,.coord,#coordmap,#ca'))continue;a.push(t)}
 a.forEach(t=>{const v=t.nodeValue,m=v.match(RE),i=m.index,la=+m[1],lo=+m[2];if(!isFinite(la)||!isFinite(lo)||Math.abs(la)>90||Math.abs(lo)>180)return;
  const s=document.createElement('span');s.className='coord';s.textContent=m[0];s.style.cssText='color:#0a64c8;text-decoration:underline;cursor:pointer';
  s.onclick=e=>{e.preventDefault();e.stopPropagation();openMap(la,lo)};
  const f=document.createDocumentFragment();if(i)f.append(v.slice(0,i));f.append(s);if(i+m[0].length<v.length)f.append(v.slice(i+m[0].length));t.replaceWith(f)})}
let q=0;new MutationObserver(()=>{if(q)return;q=1;setTimeout(()=>{q=0;fix(document.body)},80)}).observe(document.body,{childList:true,subtree:true,characterData:true});
fix(document.body)})();
