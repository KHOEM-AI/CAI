import json, math, zipfile
def dp(pts, tol):
    keep = {0, len(pts)-1}; st = [(0, len(pts)-1)]
    while st:
        a, b = st.pop(); (x1,y1), (x2,y2) = pts[a][:2], pts[b][:2]
        dx, dy = x2-x1, y2-y1; L = dx*dx+dy*dy; best, k = 0, None
        for i in range(a+1, b):
            x, y = pts[i][:2]
            t = max(0, min(1, ((x-x1)*dx+(y-y1)*dy)/L)) if L else 0
            d = math.hypot(x-x1-t*dx, y-y1-t*dy)
            if d > best: best, k = d, i
        if best > tol: keep.add(k); st += [(a,k), (k,b)]
    return [pts[i] for i in sorted(keep)]
def ring(r):
    s = dp(r, 0.0002)
    return [[round(p[0],5), round(p[1],5)] for p in (s if len(s) >= 4 else r)]
z = zipfile.ZipFile("geo-src/khm.zip")
out, box = {}, {}
for f in json.loads(z.read("khm_admin3.geojson"))["features"]:
    p, g = f["properties"], f["geometry"]
    polys = g["coordinates"] if g["type"] == "MultiPolygon" else [g["coordinates"]]
    polys = [[ring(r) for r in pl] for pl in polys]
    k = p["adm1_srcid"]
    out.setdefault(k, []).append({"c":p["adm3_srcid"], "n3":p["adm3_name"], "n2":p["adm2_name"], "n1":p["adm1_name"], "p":polys})
    b = box.setdefault(k, [180,90,-180,-90])
    for pl in polys:
        for x, y in pl[0]:
            b[:] = [min(b[0],x), min(b[1],y), max(b[2],x), max(b[3],y)]
for k, v in out.items():
    json.dump({"f":v}, open(f"src/geo/{k}.json","w"), separators=(",",":"))
json.dump({"source":"HDX cod-ab-khm","license":"CC BY-IGO","p":box}, open("src/geo/index.json","w"))
print("provinces:", len(out), "communes:", sum(map(len, out.values())))
