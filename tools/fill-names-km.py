import json, glob, re, difflib
src = open("tools/build-roads.py", encoding="utf-8").read()
reader = {}
exec(src[:src.index("KEEP=")], reader)
blocks, fields, packed, deltas = (reader[k] for k in ("blocks", "fields", "packed", "deltas"))
names = json.load(open("src/geo/names-km.json", encoding="utf-8"))
feats = [f for p in sorted(glob.glob("src/geo/KH*.json")) for f in json.load(open(p, encoding="utf-8"))["f"]]
ok = lambda c, i: len(names.get(c, [])) > i and bool(names[c][i])
missing = [f for f in feats if not all(ok(f["c"], i) for i in range(3))]
def tags_of(st, d):
    return {st[a].decode(): st[b].decode() for a, b in zip(packed(d.get(2, b"")), packed(d.get(3, b"")))}
rels, need_w = [], set()
for st, groups, x in blocks():
    for g in groups:
        for k, v in fields(g):
            if k != 4: continue
            d = dict(fields(v)); t = tags_of(st, d)
            if t.get("boundary") != "administrative": continue
            km = t.get("name:km") or t.get("name", "")
            if not re.search("[\u1780-\u17ff]", km): continue
            ws = [i for i, ty in zip(deltas(d.get(9, b"")), packed(d.get(10, b""))) if ty == 1]
            need_w.update(ws); rels.append((km, t.get("name:en", ""), ws))
ways, need_n = {}, set()
for st, groups, x in blocks():
    for g in groups:
        for k, v in fields(g):
            if k != 3: continue
            d = dict(fields(v))
            if d[1] in need_w:
                ways[d[1]] = list(deltas(d.get(8, b""))); need_n.update(ways[d[1]])
pos = {}
for st, groups, x in blocks():
    for g in groups:
        for k, v in fields(g):
            if k != 2: continue
            d = dict(fields(v))
            for i, a, o in zip(deltas(d[1]), deltas(d[8]), deltas(d[9])):
                if i in need_n:
                    pos[i] = ((x[20] + x[17] * o) * 1e-9, (x[19] + x[17] * a) * 1e-9)
areas = []
for km, en, ws in rels:
    pts = [pos[n] for w in ws for n in ways.get(w, []) if n in pos]
    if pts:
        xs, ys = zip(*pts)
        areas.append((km, en, ((min(xs) + max(xs)) / 2, (min(ys) + max(ys)) / 2)))
def inring(x, y, r):
    c = False; j = len(r) - 1
    for i in range(len(r)):
        a, b = r[i]; d, e = r[j]
        if (b > y) != (e > y) and x < (d - a) * (y - b) / (e - b) + a: c = not c
        j = i
    return c
norm = lambda s: re.sub(r"[^a-z]|commune|sangkat|district|municipality|khan", "", s.lower())
strip = lambda s: re.sub(r"^(ឃុំ|សង្កាត់|ស្រុក|ក្រុង|ខណ្ឌ|ខេត្ត|រាជធានី)\s*", "", s).strip()
def find(english, shapes):
    best = (0, None)
    for km, en, (px, py) in areas:
        if not en: continue
        score = difflib.SequenceMatcher(None, norm(en), norm(english)).ratio()
        if score >= 0.8 and score > best[0] and any(inring(px, py, p[0]) for f in shapes for p in f["p"]):
            best = (score, strip(km))
    return best[1]
left = 0
for f in missing:
    c = f["c"]
    cur = (names.get(c, []) + ["", "", ""])[:3]
    for i, (key, size) in enumerate((("n3", 8), ("n2", 6), ("n1", 4))):
        if cur[i]: continue
        same = [v[i] for k, v in names.items() if size < 8 and k[:size] == c[:size] and len(v) > i and v[i]]
        cur[i] = same[0] if same else find(f[key], [g for g in feats if g["c"][:size] == c[:size]]) or ""
    names[c] = cur
    left += not all(cur)
    print(c, f["n3"], "|", f["n2"], "|", f["n1"], "=>", " · ".join(v or "???" for v in cur))
json.dump(names, open("src/geo/names-km.json", "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("ខ្វះមុន:", len(missing), "នៅខ្វះ:", left)
