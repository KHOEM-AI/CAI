// ផ្ទាំងផ្កាយរណប (Esri World Imagery)។ API key នៅក្នុង browser ប៉ុណ្ណោះ មិននៅក្នុង Git ទេ។
async function roadsIn(s,w,n,e){
  const c=v=>Math.floor(v*20),out=new Map();
  for(let i=c(s);i<=c(n);i++)for(let j=c(w);j<=c(e);j++){
    try{
      const r=await fetch('roads/'+i+'_'+j+'.json.gz');if(!r.ok)continue;
      const t=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json();
      for(const [id,tags,,line] of t.w){const name=tags['name:km']||tags.name;if(name)out.set(id,{name,line})}
    }catch(err){/* គ្មានទិន្នន័យសម្រាប់ក្រឡានេះ */}
  }
  return [...out.values()];
}
// ផ្លូវមានឈ្មោះដែលជិតបំផុត ក្នុង ១៥០ ម
window.CaiNearRoad=async(lat,lon)=>{
  const k=Math.cos(lat*Math.PI/180),xy=([a,b])=>[(b-lon)*111320*k,(a-lat)*110540];let best=null;
  for(const w of await roadsIn(lat-.0015,lon-.0015,lat+.0015,lon+.0015))for(let i=1;i<w.line.length;i++){
    const [x,y]=xy(w.line[i-1]),[u,v]=xy(w.line[i]),dx=u-x,dy=v-y,f=Math.max(0,Math.min(1,-(x*dx+y*dy)/(dx*dx+dy*dy||1))),d=Math.hypot(x+f*dx,y+f*dy);
    if(d<=150&&(!best||d<best.d))best={name:w.name,d};
  }
  return best;
};
(()=>{
  const gm=document.getElementById('gm'),gl=document.getElementById('gl');
  if(!gm||!gl||!gm.before)return;
  const KEY='cai_esri_key',LIB='vendor/jsdelivr/leaflet@1.9.4/dist/leaflet';
  const css=document.createElement('style');
  css.textContent='#gsat{display:none;height:260px;margin-top:6px;border-radius:12px;position:relative;z-index:0}#gsat.on{display:block}#gsat.m1{height:32vh}#gsat.m2{position:fixed;inset:0;height:auto;margin:0;border-radius:0;z-index:99998}#gm.satoff{display:none}';
  document.head.append(css);
  const button=text=>{const b=document.createElement('button');b.type='button';b.textContent=text;return b};
  const toggle=button('🛰 ផ្កាយរណប'),change=button('ប្ដូរ API key'),box=document.createElement('div');
  box.id='gsat';change.hidden=true;
  (document.getElementById('mapz')||gm).before(toggle,change);
  gm.after(box);
  let map=null,marker=null,layers=[],shown=null,on=false;
  const load=()=>new Promise((ok,no)=>{
    if(window.L)return ok();
    const c=document.createElement('link');c.rel='stylesheet';c.href=LIB+'.css';document.head.append(c);
    const s=document.createElement('script');s.src=LIB+'.js';s.onload=ok;s.onerror=no;document.head.append(s);
  });
  const askKey=()=>{
    const k=(prompt('បិទភ្ជាប់ Esri API key (រក្សាទុកក្នុងទូរសព្ទនេះប៉ុណ្ណោះ)')||'').trim();
    if(k)localStorage.setItem(KEY,k);
    return k;
  };
  const tiles=key=>{
    layers.forEach(l=>l.remove());
    const t=encodeURIComponent(key);
    layers=[
      L.tileLayer('https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token='+t,{maxNativeZoom:18,maxZoom:20,attribution:'Powered by Esri | Esri, Maxar, Earthstar Geographics, and the GIS User Community'})
    ];
    layers[0].once('tileerror',()=>{change.textContent='រូបមិនចេញ — ពិនិត្យ API key / អ៊ីនធឺណិត'});
    layers.forEach(l=>l.addTo(map));
  };
  let names=null,run=0;
  const label=async()=>{
    const id=++run;if(map.getZoom()<16)return names.clearLayers();
    const b=map.getBounds(),found=new Map(),mid=b.getCenter();
    for(const w of await roadsIn(b.getSouth(),b.getWest(),b.getNorth(),b.getEast())){
      for(let i=1;i<w.line.length;i++){
        const a=w.line[i-1],z=w.line[i],n=Math.max(1,Math.ceil(map.distance(a,z)/10));
        for(let s=0;s<=n;s++){
          const p=[a[0]+(z[0]-a[0])*s/n,a[1]+(z[1]-a[1])*s/n];if(!b.pad(-.08).contains(p))continue;
          const d=Math.abs(map.distance(mid,p)-45),old=found.get(w.name);
          if(!old||d<old.d)found.set(w.name,{d,p});
        }
      }
    }
    if(id!==run)return;
    names.clearLayers();
    [...found].sort((a,c)=>a[1].d-c[1].d).slice(0,25).forEach(([name,{p}])=>{
      const e=document.createElement('span');e.textContent=name;
      e.style.cssText='display:inline-block;transform:translate(-50%,-50%);white-space:nowrap;font:600 13px sans-serif;color:#fff;text-shadow:0 0 3px #000,0 0 3px #000';
      L.marker(p,{interactive:false,icon:L.divIcon({className:'',html:e,iconSize:[0,0]})}).addTo(names);
    });
  };
  const follow=()=>{
    const g=anyg();if(!on||!map||!g)return;
    const p=[Number(g.lat),Number(g.lon)];marker.setLatLng(p);
    if(!shown||map.distance(shown,p)>30){shown=p;map.setView(p,map.getZoom())}
  };
  const size=()=>{
    box.classList.toggle('m1',gm.classList.contains('m1'));box.classList.toggle('m2',gm.classList.contains('m2'));
    if(map&&on)map.invalidateSize();
  };
  const show=value=>{
    on=value;box.classList.toggle('on',on);gm.classList.toggle('satoff',on);change.hidden=!on;
    toggle.textContent=on?'🗺 ផែនទី':'🛰 ផ្កាយរណប';
  };
  toggle.onclick=async()=>{
    if(on)return show(false);
    const g=anyg();if(!g)return toast('មិនទាន់មានទីតាំង');
    const key=localStorage.getItem(KEY)||askKey();if(!key)return;
    try{await load()}catch(e){return toast('ផ្ទុកផែនទីមិនបាន')}
    show(true);size();
    if(!map){
      shown=[Number(g.lat),Number(g.lon)];
      map=L.map(box).setView(shown,17);
      marker=L.circleMarker(shown,{radius:9,color:'#fff',weight:3,fillColor:'#1a73e8',fillOpacity:1}).addTo(map);
      tiles(key);
      names=L.layerGroup().addTo(map);map.on('moveend',label);label();
    }
    map.invalidateSize();follow();
  };
  change.onclick=()=>{const k=askKey();if(k&&map){change.textContent='ប្ដូរ API key';tiles(k)}};
  new MutationObserver(size).observe(gm,{attributes:true,attributeFilter:['class']});
  new MutationObserver(follow).observe(gl,{childList:true,characterData:true,subtree:true});
})();


// ប៊ូតុងផ្កាយរណបសម្រាប់ផែនទីចែករំលែក (ប្រើ API key ដដែល)
window.CaiSatControl=map=>{
  let layer=null;
  const ctl=L.control({position:'topright'});
  ctl.onAdd=()=>{
    const b=document.createElement('button');b.type='button';b.textContent='🛰 ផ្កាយរណប';
    L.DomEvent.disableClickPropagation(b);
    b.onclick=()=>{
      if(layer){layer.remove();layer=null;b.textContent='🛰 ផ្កាយរណប';return}
      let key=localStorage.getItem('cai_esri_key');
      if(!key){key=(prompt('បិទភ្ជាប់ Esri API key (រក្សាទុកក្នុងទូរសព្ទនេះប៉ុណ្ណោះ)')||'').trim();if(!key)return;localStorage.setItem('cai_esri_key',key)}
      layer=L.tileLayer('https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token='+encodeURIComponent(key),{maxNativeZoom:18,maxZoom:20,attribution:'Powered by Esri | Esri, Maxar, Earthstar Geographics, and the GIS User Community'}).addTo(map);
      b.textContent='🗺 ផែនទី';
    };
    return b;
  };
  ctl.addTo(map);
};
