(function(){
const TYPE={trunk:'ផ្លូវជាតិធំ',primary:'ផ្លូវធំ',secondary:'ផ្លូវបន្ទាប់',tertiary:'ផ្លូវតភ្ជាប់',residential:'ផ្លូវលំនៅដ្ឋាន',service:'ផ្លូវតូច',unclassified:'ផ្លូវតូច',living_street:'ផ្លូវក្នុងភូមិ',track:'ផ្លូវលំ',path:'ផ្លូវលំ',footway:'ផ្លូវថ្មើរជើង'};
function summarize(el,lat,lon){
  const kx=111320*Math.cos(lat*Math.PI/180),ky=110540,xy=p=>[(p.lon-lon)*kx,(p.lat-lat)*ky];
  const best=new Map(),deg=new Map(),pos=new Map();let signals=0;
  for(const e of el){
    if(e.type==='node'&&e.tags&&e.tags.highway==='traffic_signals')signals++;
    if(e.type!=='way'||!e.geometry)continue;
    let d=Infinity;
    for(let i=1;i<e.geometry.length;i++){const [ax,ay]=xy(e.geometry[i-1]),[bx,by]=xy(e.geometry[i]),dx=bx-ax,dy=by-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;d=Math.min(d,Math.hypot(ax+t*dx,ay+t*dy))}
    (e.nodes||[]).forEach((n,i)=>{deg.set(n,(deg.get(n)||0)+(i===0||i===e.nodes.length-1?1:2));pos.set(n,e.geometry[i])});
    const g=e.tags||{},label=(g['name:km']||g.name||'គ្មានឈ្មោះ')+' ('+(TYPE[g.highway]||g.highway)+')';
    if(d<=150&&(!best.has(label)||d<best.get(label)))best.set(label,d);
  }
  let junctions=0;
  for(const [n,c] of deg)if(c>=3&&Math.hypot(...xy(pos.get(n)))<=150)junctions++;
  return {roads:[...best].sort((a,b)=>a[1]-b[1]).slice(0,8),junctions,signals};
}
globalThis.CaiRoads={summarize};
if(typeof document==='undefined')return;
const gp=document.getElementById('gplace'),gl=document.getElementById('gl');
if(!gp||!gl)return;
const btn=document.createElement('button'),out=document.createElement('div');
btn.textContent='ផ្លូវជិតខាង';out.style.whiteSpace='pre-line';
gp.after(btn);gl.after(out);
let shown=null;
const stale=()=>{
  const g=anyg();if(!shown||!g)return;
  if(Math.hypot((g.lat-shown.lat)*110540,(g.lon-shown.lon)*111320*Math.cos(shown.lat*Math.PI/180))>30){
    shown=null;out.textContent='ទីតាំងបានប្ដូរ — ចុច «ផ្លូវជិតខាង» ម្ដងទៀត';
  }
};
if(typeof MutationObserver!=='undefined')new MutationObserver(stale).observe(gl,{childList:true,characterData:true,subtree:true});
btn.onclick=async()=>{
  const g=anyg();
  if(!g){out.textContent='មិនទាន់មានទីតាំង';return}
  btn.disabled=true;out.textContent='កំពុងរកផ្លូវ...';
  const at='(around:150,'+Number(g.lat)+','+Number(g.lon)+')';
  try{
    const la=Number(g.lat),lo=Number(g.lon),c=v=>Math.floor(v*20),ways=new Map(),sig=new Map(),xl=new Map(),xp=new Map();
    for(const i of new Set([c(la-.0015),c(la+.0015)]))for(const j of new Set([c(lo-.0015),c(lo+.0015)])){
      const r=await fetch('roads/'+i+'_'+j+'.json.gz');if(r.status===404)continue;if(!r.ok)throw new Error('HTTP '+r.status);
      const t=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
      for(const [id,tags,nodes,pts] of t.w)ways.set(id,{type:'way',tags,nodes,geometry:pts.map(([lat,lon])=>({lat,lon}))});
      for(const k of ['r','h'])for(const [id,tags,line] of t[k]||[])xl.set(k+id,[k,tags,line]);
      for(const [kd,pt] of t.p||[])xp.set(kd+pt,[kd,pt]);
      for(const [a,b] of t.s)if(Math.hypot((a-la)*110540,(b-lo)*111320*Math.cos(la*Math.PI/180))<=150)sig.set(a+','+b,{type:'node',tags:{highway:'traffic_signals'}});
    }
    const M=([a,b])=>[(b-lo)*111320*Math.cos(la*Math.PI/180),(a-la)*110540];
    const D=(p,q)=>{const [x,y]=M(p),[u,v]=M(q),dx=u-x,dy=v-y,k=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1)));return Math.hypot(x+k*dx,y+k*dy)};
    const near=new Map(),num={};
    for(const [k,tags,line] of xl.values()){
      let d=Infinity;for(let i=1;i<line.length;i++)d=Math.min(d,D(line[i-1],line[i]));
      const name=(k==='r'?'ផ្លូវដែក':'ផ្លូវទឹក')+' '+(tags['name:km']||tags.name||'(គ្មានឈ្មោះ)');
      if(d<=150&&!(d>near.get(name)))near.set(name,d);
    }
    for(const w of ways.values())for(const [key,word] of [['bridge','ស្ពាន'],['tunnel','ផ្លូវក្រោមដី']]){
      const v=w.tags[key];if(!v||v==='no'||v==='building_passage')continue;
      let d=Infinity;for(let i=1;i<w.geometry.length;i++){const a=w.geometry[i-1],b=w.geometry[i];d=Math.min(d,D([a.lat,a.lon],[b.lat,b.lon]))}
      const name=word+' '+(w.tags['name:km']||w.tags.name||'(គ្មានឈ្មោះ)');
      if(d<=150&&!(d>near.get(name)))near.set(name,d);
    }
    for(const [kd,pt] of xp.values())if(D(pt,pt)<=150)num[kd]=(num[kd]||0)+1;
    const KM={crossing:'ផ្លូវឆ្លងថ្មើរជើង',bus_stop:'ចំណតឡានក្រុង',bus_station:'ស្ថានីយឡានក្រុង',parking:'ចំណតយានយន្ត',ferry_terminal:'កំពង់ចម្លង',level_crossing:'ចំណុចឆ្លងផ្លូវដែក',traffic_sign:'ផ្លាកសញ្ញា',stop:'សញ្ញាឈប់'};
    const more=[...[...near].map(([n,d])=>n+' · '+Math.round(d)+' ម'),...Object.entries(num).map(([k,n])=>(KM[k]||k)+'៖ '+n)];
    const els=[...ways.values(),...sig.values()];
    const s=summarize(els,Number(g.lat),Number(g.lon));
    out.textContent=['ទីតាំង '+g.lat+', '+g.lon,...(s.roads.length?s.roads.map(([n,d])=>n+' · '+Math.round(d)+' ម'):['OSM គ្មានផ្លូវកត់ត្រាក្នុង ១៥០ ម']),'ចំណុចប្រសព្វ៖ '+s.junctions+' · ភ្លើងស្តុប៖ '+s.signals,...more,'ប្រភព OpenStreetMap (ទុកក្នុងម៉ាស៊ីន) · អាចមិនគ្រប់ផ្លូវ'].join('\n');
    shown={lat:Number(g.lat),lon:Number(g.lon)};stale();
  }catch(e){out.textContent=e.message+'\n'+'រកផ្លូវមិនបាន (ផ្ទុកទិន្នន័យមិនបាន) សាកម្តងទៀត'}
  btn.disabled=false;
};
})();

;(()=>{
  if(typeof document==='undefined'||!document.getElementById)return;
  const m=document.getElementById('gm');if(!m||!m.before)return;
  const css=document.createElement('style');
  css.textContent='#mapz{margin-top:8px}#mapz:has(+#gm:empty){display:none}#gm.m1 iframe{height:32vh!important}#gm.m2{position:fixed;inset:0;z-index:99998;background:#fff}#gm.m2 iframe{height:100%;margin:0;border-radius:0}#mapz.m2{position:fixed;left:10px;top:10px;margin:0;z-index:99999}';
  document.head.append(css);
  const b=document.createElement('button');b.id='mapz';b.type='button';
  const label=['⛶ ពាក់កណ្តាលអេក្រង់','⛶ ពេញអេក្រង់','✕ ទំហំដើម'];
  let n=0;b.textContent=label[0];
  b.onclick=()=>{
    n=(n+1)%3;
    m.classList.toggle('m1',n===1);m.classList.toggle('m2',n===2);b.classList.toggle('m2',n===2);
    b.textContent=label[n];
    if(n!==2)b.scrollIntoView({block:'start',behavior:'smooth'});
  };
  m.before(b);
})();
