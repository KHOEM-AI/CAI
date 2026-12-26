// ផ្ទាំងផ្កាយរណប (Esri World Imagery)។ API key នៅក្នុង browser ប៉ុណ្ណោះ មិននៅក្នុង Git ទេ។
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
      L.tileLayer('https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token='+t,{maxNativeZoom:18,maxZoom:20,attribution:'Powered by Esri | Esri, Maxar, Earthstar Geographics, and the GIS User Community'}),
      L.tileLayer('https://static-map-tiles-api.arcgis.com/arcgis/rest/services/static-basemap-tiles-service/v1/arcgis/imagery/labels/static/tile/{z}/{y}/{x}?token='+t,{maxNativeZoom:18,maxZoom:20})
    ];
    layers[0].once('tileerror',()=>{change.textContent='រូបមិនចេញ — ពិនិត្យ API key / អ៊ីនធឺណិត'});
    layers.forEach(l=>l.addTo(map));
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
      map=L.map(box).setView(shown,18);
      marker=L.circleMarker(shown,{radius:9,color:'#fff',weight:3,fillColor:'#1a73e8',fillOpacity:1}).addTo(map);
      tiles(key);
    }
    map.invalidateSize();follow();
  };
  change.onclick=()=>{const k=askKey();if(k&&map){change.textContent='ប្ដូរ API key';tiles(k)}};
  new MutationObserver(size).observe(gm,{attributes:true,attributeFilter:['class']});
  new MutationObserver(follow).observe(gl,{childList:true,characterData:true,subtree:true});
})();

// បើក Google Maps ផ្កាយរណប (មិនត្រូវការ API key)
(()=>{
  const anchor=document.getElementById('mapz')||document.getElementById('gm');
  if(!anchor||!anchor.before)return;
  const b=document.createElement('button');b.type='button';b.textContent='🛰 Google ផ្កាយរណប';
  b.onclick=()=>{
    const g=anyg();if(!g)return toast('មិនទាន់មានទីតាំង');
    window.open('https://www.google.com/maps/@?api=1&map_action=map&center='+Number(g.lat)+','+Number(g.lon)+'&zoom=19&basemap=satellite','_blank','noopener');
  };
  anchor.before(b);
})();
