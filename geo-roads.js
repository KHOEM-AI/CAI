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
    if(!best.has(label)||d<best.get(label))best.set(label,d);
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
btn.onclick=async()=>{
  const g=anyg();
  if(!g){out.textContent='មិនទាន់មានទីតាំង';return}
  if(!confirm('ផ្ញើកូអរដោនេទៅ OpenStreetMap (Overpass) ដើម្បីរកផ្លូវជិតខាង?'))return;
  btn.disabled=true;out.textContent='កំពុងរកផ្លូវ...';
  const at='(around:150,'+Number(g.lat)+','+Number(g.lon)+')';
  try{
    const body=new URLSearchParams({data:'[out:json][timeout:25];(way'+at+'[highway];node'+at+'[highway=traffic_signals];);out geom;'});
    let els;const why=[];
    for(const host of ['overpass-api.de','overpass.kumi.systems','overpass.private.coffee']){
      try{const r=await fetch('https://'+host+'/api/interpreter',{method:'POST',body,signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('HTTP '+r.status);els=(await r.json()).elements;break}
      catch(e){why.push(host+': '+e.message)}
    }
    if(!els)throw new Error(why.join('\n'));
    const s=summarize(els,Number(g.lat),Number(g.lon));
    out.textContent=['ទីតាំង '+g.lat+', '+g.lon,...(s.roads.length?s.roads.map(([n,d])=>n+' · '+Math.round(d)+' ម'):['OSM គ្មានផ្លូវកត់ត្រាក្នុង ១៥០ ម']),'ចំណុចប្រសព្វ៖ '+s.junctions+' · ភ្លើងស្តុប៖ '+s.signals,'ប្រភព OpenStreetMap · អាចមិនគ្រប់ផ្លូវ'].join('\n');
  }catch(e){out.textContent=e.message+'\n'+'រកផ្លូវមិនបាន (server រវល់ ឬគ្មានអ៊ីនធឺណិត) សាកម្តងទៀត'}
  btn.disabled=false;
};
})();
