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
    for v in packed(b):
        t+=(v>>1)^-(v&1)
        yield t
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

KEEP=("highway","railway","waterway","amenity","name","name:km","bridge","tunnel","junction","sidewalk")
AREA=("parking","ferry_terminal","bus_station")
def kind(t):
    if t.get("highway") in ("crossing","bus_stop","stop","give_way"): return t["highway"]
    if t.get("railway")=="level_crossing": return "level_crossing"
    if t.get("amenity") in AREA: return t["amenity"]
    if "traffic_sign" in t: return "traffic_sign"

ways,need=[],set()
for st,groups,x in blocks():
    for g in groups:
        for k,v in fields(g):
            if k!=3: continue
            w=dict(fields(v))
            tags={st[a].decode():st[b].decode() for a,b in zip(packed(w.get(2,b"")),packed(w.get(3,b"")))}
            if tags.get("highway") in ("proposed","construction","services","rest_area","disused","former bridge","elevator","corridor"): continue
            elif "highway" in tags: layer="w"
            elif tags.get("railway") in ("rail","light_rail","narrow_gauge","tram"): layer="r"
            elif "waterway" in tags: layer="h"
            elif tags.get("amenity") in AREA: layer="a"
            else: continue
            refs=list(deltas(w.get(8,b""))); need.update(refs)
            ways.append((layer,w[1],{t:tags[t] for t in KEEP if t in tags},refs))
count=collections.Counter(w[0] for w in ways)
print("ways:",dict(count),flush=True)

pos,signals,points={},[],[]
for st,groups,x in blocks():
    gran,la0,lo0=x[17],x[19],x[20]
    for g in groups:
        for k,v in fields(g):
            if k!=2: continue
            d=dict(fields(v)); kv=packed(d.get(10,b""))
            for i,a,o in zip(deltas(d[1]),deltas(d[8]),deltas(d[9])):
                tags={}
                for key in kv:
                    if key==0: break
                    tags[st[key].decode()]=st[next(kv)].decode()
                sig=tags.get("highway")=="traffic_signals"
                kd=kind(tags)
                if sig or kd or i in need:
                    p=(round((la0+gran*a)*1e-9,5),round((lo0+gran*o)*1e-9,5))
                    if i in need: pos[i]=p
                    if sig: signals.append(p)
                    if kd: points.append((kd,p))
assert count["w"]>10000 and len(pos)>0.9*len(need), "incomplete data"

cell=lambda v:math.floor(v*20)
tiles=collections.defaultdict(lambda:{"w":[],"s":[]})
for layer,wid,tags,refs in ways:
    pts=[(r,pos[r]) for r in refs if r in pos]
    if layer=="a":
        if pts:
            p=tuple(round(sum(q[n] for _,q in pts)/len(pts),5) for n in (0,1))
            points.append((tags["amenity"],p))
        continue
    keys=set()
    for (_,a),(_,b) in zip(pts,pts[1:]):
        for i in range(cell(min(a[0],b[0])),cell(max(a[0],b[0]))+1):
            for j in range(cell(min(a[1],b[1])),cell(max(a[1],b[1]))+1): keys.add((i,j))
    line=[p for _,p in pts]
    for key in keys:
        row=[wid,tags,[r for r,_ in pts],line] if layer=="w" else [wid,tags,line]
        tiles[key].setdefault(layer,[]).append(row)
for p in signals: tiles[cell(p[0]),cell(p[1])]["s"].append(p)
for kd,p in points: tiles[cell(p[0]),cell(p[1])].setdefault("p",[]).append([kd,p])
for (i,j),t in tiles.items():
    data=json.dumps(t,ensure_ascii=False,separators=(",",":")).encode()
    open(f"src/roads/{i}_{j}.json.gz","wb").write(gzip.compress(data,9,mtime=0))
print("signals:",len(signals),"points:",dict(collections.Counter(k for k,_ in points)),"files:",len(tiles))
