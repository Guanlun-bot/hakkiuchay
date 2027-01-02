#!/usr/bin/env python3
"""聚落裡的空地 → /tmp/douan-lots.json：停車場、菜圃、堆置場、鐵皮棚，和每間學校的校門、進出的路。
跑在 make-roads.py 後面、make-life.py（放進 life.json）和 make-near／make-town（不在裡面種樹）前面。"""
import json, math, random
import numpy as np, shapely
from shapely import LineString, Point, Polygon, STRtree, unary_union
import plan_cache as plan
W = json.load(open('/tmp/douan-ways.json')); T = json.load(open('/tmp/douan-traffic.json')); H = W['houses']; RN = random.Random(77)
def foot(x, z, a, w, d, b=0):   # w 沿路、d 進深，a 朝路
    c, s = math.cos(a), math.sin(a); w = w / 2 + b; d = d / 2 + b; return Polygon([(x + c * v - s * u, z + s * v + c * u) for v, u in ((d, w), (d, -w), (-d, -w), (-d, w))])
ROAD = [(LineString(l[3]), l[1], l[0]) for l in W['lines'] if len(l[3]) > 1]; RT = STRtree([r[0] for r in ROAD])
SOLID = [foot(h[0], h[1], h[3], h[4], h[5], .9) for h in H] + [r[0].buffer(r[1] / 2 + .5, cap_style='flat') for r in ROAD] + [foot(a[0], a[1], a[2], a[3], a[4]) for a in W['aprons']]
POST = [Point(p[0], p[1]).buffer(r) for L, r in ((W['lamps'], .35), (W['signs'], .5), ([q for l in W['poles'] for q in l], .45), (T['elec'], 1.3), *((T['furn'].get(k, []), 2) for k in ('bus', 'mirror', 'hyd', 'post', 'shrine', 'pump'))) for p in L]; PT = STRtree(POST)   # 路邊的桿子和箱子：可以在空地前緣，但不擋出入口
BAD = unary_union([plan.WATB, unary_union(plan.RAIL).buffer(9) if isinstance(plan.RAIL, list) else plan.RAIL.buffer(9)] + [LineString([(c[1], c[2])] * 2).buffer(3) for c in W['canal'] if len(c) > 2]); ST = STRtree(SOLID); shapely.prepare(BAD)
LIFE = [p for b in json.load(open('vr/douan/life.json'))['bld'] for p in [foot(b[0], b[1], b[2], b[3], b[4], 2)]]; used = list(LIFE); TOWN = [Polygon(np.array(f[0]).reshape(-1, 2)) for f in W['faces'] if f[1] != 'farm']; TT = STRtree(TOWN)
def free(p): return not any(POST[i].intersects(p) for i in PT.query(p)) and not any(SOLID[i].intersects(p) for i in ST.query(p)) and not BAD.intersects(p) and not any(q.distance(p) < 2 for q in used)
lots = []
SIZES = [(w, d) for w in (38, 30, 24, 18, 13, 9) for d in (29, 23, 17.5, 12.5, 9, 6.5)]; SIZES.sort(key=lambda q: -q[0] * q[1])
cand = []
for i, (g, w, k) in enumerate(ROAD):
    if k not in ('p', 'c', 'x', 'st', 'main', 'lane', 'farm') or g.length < 14: continue
    for s in np.arange(6, g.length - 5, 4.):
        p, q = g.interpolate(s - 1), g.interpolate(s + 1); t = math.atan2(q.y - p.y, q.x - p.x); m = g.interpolate(s)
        for e in (1, -1):
            a = t + e * math.pi / 2; n = (-math.cos(a), -math.sin(a)); o = Point(m.x + n[0] * (w / 2 + 5.2), m.y + n[1] * (w / 2 + 5.2)); cand.append((i, m.x, m.y, a, n, w, o))
print('候選', len(cand)); tiny = shapely.buffer([c[6] for c in cand], 2.9); hit = np.zeros(len(cand), bool); hit[ST.query(tiny, predicate='intersects')[0]] = True; inn = np.zeros(len(cand), bool); inn[TT.query([c[6] for c in cand], predicate='within')[0]] = True
cand = [c for c, x, y in zip(cand, hit, inn) if y and not x]; print('空的', len(cand))
best = []
for i, x, z, a, n, w, _ in cand:
    for ww, d in SIZES:
        off = w / 2 + 1.9 + d / 2; c = (x + n[0] * off, z + n[1] * off); p = foot(*c, a, ww, d)
        if free(p): best.append((ww * d, ww, d, c, a, i, w)); break
best.sort(key=lambda b: -b[0]); C = {}
for ar, ww, d, c, a, i, w in best:
    p = foot(*c, a, ww, d)
    if any(q.distance(p) < 2 for q in used) or not free(p): continue
    gate = None; e = (math.sin(a), -math.cos(a))
    for u in (0, 3, -3, 6, -6, 9, -9, 12, -12):
        if abs(u) > ww / 2 - 3.6: continue
        f = (c[0] + e[0] * u - n[0] * d / 2, c[1] + e[1] * u - n[1] * d / 2); q = LineString([f, (f[0] - n[0] * 2, f[1] - n[1] * 2)]).buffer(3.1, cap_style='flat')
        if not any(POST[i].intersects(q) for i in PT.query(q)): gate = u; break
    near = sum(1 for l in lots if l[5] == 0 and math.hypot(l[0] - c[0], l[1] - c[1]) < 130)
    W_ = [9 if ar > 200 else 5, 2.5, 1.5, 1.5] if d >= 12 and ww >= 13 and near < 3 and gate is not None else [0, 4, 1.5, 2 if d >= 9 else 0] if ww * d > 75 else [0, 1, .35, 0]
    k = RN.choices(range(4), W_)[0]; used.append(p); C[k] = C.get(k, 0) + 1; lots.append([round(c[0], 1), round(c[1], 1), round(math.atan2(math.sin(a), math.cos(a)), 3), ww, d, k, round(w / 2, 1), gate or 0])
print('空地', len(lots), dict(zip(('停車場', '菜圃', '堆置場', '鐵皮棚'), (C.get(k, 0) for k in range(4)))))
# 學校：校門開在正面中間，接到最近的路
sch = []
for h in H:
    if h[2] != 'sch': continue
    c, s = math.cos(h[3]), math.sin(h[3]); opt = []
    for k, (u, o) in enumerate(((0, h[5] / 2), (h[4] / 2, h[5] * .25), (-h[4] / 2, h[5] * .25))):   # 正面、右邊、左邊
        g = Point(h[0] + c * o + s * u, h[1] + s * o - c * u); r = min((ROAD[i] for i in RT.query(g.buffer(80)) if ROAD[i][2] not in ('trail', 'stair', 'path')), key=lambda r: r[0].distance(g), default=None)
        if not r: continue
        q = r[0].interpolate(r[0].project(g)); way = LineString([g, q]).buffer(3); bad = sum(foot(*b[:2], *b[3:6]).intersects(way) for b in H if b is not h and abs(b[0] - g.x) < 90 and abs(b[1] - g.y) < 90); opt.append((bad * 200 + g.distance(q) + 12 * (k > 0), k, [round(q.x, 1), round(q.y, 1)], bad))
    b = min(opt, default=(0, 0, None, 0)); off = 0
    if b[1] == 0 and b[2]:   # 正門避開電線桿、路燈和號誌
        for u in sorted(np.arange(-h[4] * .3, h[4] * .3 + .1, 2), key=abs):
            g = Point(h[0] + c * h[5] / 2 + s * u, h[1] + s * h[5] / 2 - c * u); r = min((ROAD[i] for i in RT.query(g.buffer(80)) if ROAD[i][2] not in ('trail', 'stair', 'path')), key=lambda r: r[0].distance(g)); q = r[0].interpolate(r[0].project(g)); way = LineString([g, q]).buffer(4.4)
            if any(POST[i].intersects(way) for i in PT.query(way)) or any(foot(*k[:2], *k[3:6]).intersects(way) for k in H if k is not h and abs(k[0] - g.x) < 90 and abs(k[1] - g.y) < 90): continue
            off = round(float(u), 1); b = (b[0], 0, [round(q.x, 1), round(q.y, 1)], b[3]); break
        else: print('校門前避不開桿子', h[6])
    sch.append([*h[:2], h[3], h[4], h[5], h[6], b[1], b[2], off]); print(h[6], '校門', b, off)
json.dump({'lots': lots, 'schools': sch}, open('/tmp/douan-lots.json', 'w'), ensure_ascii=False, separators=(',', ':'))
import os
if os.environ.get('AT'):
    q = Point(*map(float, os.environ['AT'].split(','))).buffer(6); print([SOLID[i].bounds for i in ST.query(q) if SOLID[i].intersects(q)], BAD.intersects(q), [(i, TOWN[i].contains(q)) for i in TT.query(q)], plan.WATB.intersects(q))
