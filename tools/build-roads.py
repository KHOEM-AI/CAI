import gzip, zlib, json, math, collections
SRC="geo-src/khm.osm.pbf"
def vi(b,i):
    r=s=0
    while True:
        c=b[i]; i+=1; r|=(c&127)<<s
        if c<128: return r,i
        s+=7
def fields(b):
    i,n=0,len(b)
    while i<n:
        k,i=vi(b,i); w=k&7
        if w==0: v,i=vi(b,i)
        elif w==2: l,i=vi(b,i); v=b[i:i+l]; i+=l
        else: l=8 if w==1 else 4; v=b[i:i+l]; i+=l
        yield k>>3,v
def packed(b):
    r=s=0
    for c in b:
        r|=(c&127)<<s
        if c<128: yield r; r=s=0
        else: s+=7
def deltas(b):
    t=0
    for v in packed(b): t+=(v>>1)^-(v&1); yield t
def blocks():
    with open(SRC,"rb") as f:
        while h:=f.read(4):
            head=dict(fields(f.read(int.from_bytes(h,"big"))))
            blob=dict(fields(f.read(head[3])))
            if head[1]!=b"OSMData": continue
            st,groups,x=[],[],{17:100,19:0,20:0}
            for k,v in fields(zlib.decompress(blob[3]) if 3 in blob else blob[1]):
                if k==1: st=[s for _,s in fields(v)]
                elif k==2: groups.append(v)
                else: x[k]=v
            yield st,groups,x
ways,need=[],set()
for st,groups,x in blocks():
    for g in groups:
        for k,v in fields(g):
            if k!=3: continue
            w=dict(fields(v))
            tags={st[a].decode():st[b].decode() for a,b in zip(packed(w.get(2,b"")),packed(w.get(3,b"")))}
            if "highway" not in tags: continue
            refs=list(deltas(w.get(8,b""))); need.update(refs)
            ways.append((w[1],{t:tags[t] for t in ("highway","name","name:km") if t in tags},refs))
print("ផ្លូវ:",len(ways),flush=True)
pos,signals={},[]
for st,groups,x in blocks():
    gran,la0,lo0=x[17],x[19],x[20]
    for g in groups:
        for k,v in fields(g):
            if k!=2: continue
            d=dict(fields(v)); kv=packed(d.get(10,b""))
            for i,a,o in zip(deltas(d[1]),deltas(d[8]),deltas(d[9])):
                sig=False
                for key in kv:
                    if key==0: break
                    val=next(kv)
                    if st[key]==b"highway" and st[val]==b"traffic_signals": sig=True
                if sig or i in need:
                    p=(round((la0+gran*a)*1e-9,5),round((lo0+gran*o)*1e-9,5))
                    if i in need: pos[i]=p
                    if sig: signals.append(p)
assert len(ways)>10000 and len(pos)>0.9*len(need), "ទិន្នន័យមិនពេញ"
cell=lambda v:math.floor(v*20)
tiles=collections.defaultdict(lambda:{"w":[],"s":[]})
for wid,tags,refs in ways:
    pts=[(r,pos[r]) for r in refs if r in pos]
    keys=set()
    for (_,a),(_,b) in zip(pts,pts[1:]):
        for i in range(cell(min(a[0],b[0])),cell(max(a[0],b[0]))+1):
            for j in range(cell(min(a[1],b[1])),cell(max(a[1],b[1]))+1): keys.add((i,j))
    for key in keys: tiles[key]["w"].append([wid,tags,[r for r,_ in pts],[p for _,p in pts]])
for p in signals: tiles[cell(p[0]),cell(p[1])]["s"].append(p)
for (i,j),t in tiles.items():
    open(f"roads/{i}_{j}.json.gz","wb").write(gzip.compress(json.dumps(t,ensure_ascii=False,separators=(",",":")).encode(),9,mtime=0))
print("ភ្លើងស្តុប:",len(signals),"ឯកសារ:",len(tiles))
