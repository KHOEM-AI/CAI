(function(){
function inRing(x,y,r){let c=false;for(let i=0,j=r.length-1;i<r.length;j=i++){const [a,b]=r[i],[d,e]=r[j];if((b>y)!==(e>y)&&x<(d-a)*(y-b)/(e-b)+a)c=!c}return c}
function edgeM(x,y,polys){const kx=111320*Math.cos(y*Math.PI/180),ky=110540;let m=Infinity;for(const pl of polys)for(const r of pl)for(let i=1;i<r.length;i++){const ax=(r[i-1][0]-x)*kx,ay=(r[i-1][1]-y)*ky,dx=(r[i][0]-x)*kx-ax,dy=(r[i][1]-y)*ky-ay,L=dx*dx+dy*dy,t=L?Math.max(0,Math.min(1,-(ax*dx+ay*dy)/L)):0;m=Math.min(m,Math.hypot(ax+t*dx,ay+t*dy))}return m}
async function lookup(lat,lon,acc,load){
  const idx=await load('index'),hits=[];
  for(const [k,b] of Object.entries(idx.p)){
    if(lon<b[0]||lat<b[1]||lon>b[2]||lat>b[3])continue;
    for(const f of (await load(k)).f)if(f.p.some(pl=>inRing(lon,lat,pl[0])&&!pl.slice(1).some(h=>inRing(lon,lat,h))))hits.push(f);
  }
  if(hits.length!==1)return {status:'unverified'};
  const f=hits[0],edge=edgeM(lon,lat,f.p);
  return {status:'approx',code:f.c,commune:f.n3,district:f.n2,province:f.n1,nearBorder:edge<Math.max(Number.isFinite(acc)?acc:100,30)};
}
globalThis.CaiGeo={lookup};
})();
