#!/usr/bin/env python3
"""斗安的路（/tmp/douan-ways.json，中間檔，不進 git）：路面寬度、每棟房子通到路上的小路、門前水泥地、路口、電線桿、路牌的位置。

門牌用推定圖每棟房子原有的地址。make-near.py、make-town.py 都讀這個檔，所以順序是 make-roads → make-near → make-town。
用法：python3 vr/_parts/tools/make-roads.py        （需要 numpy、scipy、numba、shapely、pypinyin；約一分鐘）
依據：推定圖的路網；標線與標誌照《道路交通標誌標線號誌設置規則》。公路編號在 _data/vr.yml 的 road.routes（後台可改；改編號不用重跑，改起點公里才要）。
座標是遊戲座標（+x 北、+z 東，公尺）。
"""
import collections, heapq, json, math, os, re, sys
import shapely, shapely.ops
import numpy as np
from numba import njit
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import dijkstra
from pypinyin import lazy_pinyin
from shapely import LineString, MultiLineString, Point, Polygon, STRtree, unary_union

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); OUT = os.path.join(ROOT, 'vr/douan'); D = json.load(open(os.path.join(OUT, 'data.json')))
HX, HY, CX, CZ = 6.50, 7.84, 19., 9.8
G = lambda p: ((HY - p[1]) * 1000 + CX, (p[0] - HX) * 1000 + CZ)
# 路名 → [等級, 編號, 起點公里]。省道和縣道照台灣的編號慣例；鄉道用縣名簡稱加號碼
import yaml
CLS = {r['name']: r['cls'] for r in D['roads']}; TXT = next(q for q in yaml.safe_load(open(os.path.join(ROOT, '_data/vr.yml')))['npc'] if q['key'] == 'road.routes')['a']
ROUTE = {q.split()[0]: [CLS[q.split()[0]], q.split()[1], float(q.split()[2]) if len(q.split()) > 2 else 0] for q in TXT.replace('，', ',').split(',') if q.strip()}

# ---- 路網、街廓、房子的位置：plan.py（街廓排房子、農路切田區都在那裡）
import plan_cache as plan
from planlib import RAILG, RAILGU, shove, tang, BOX, CROP, LUN, RAIL, fillet, foot, lu_at, rails, G as plan_G
from scipy.spatial import cKDTree
L, houses, n0, nplain = plan.L, plan.houses, plan.n0, plan.nplain; FP = [foot(h[0], h[1], h[3], h[4], h[5]) for h in houses]; HT = STRtree(FP)
def side(i, s, d, off=1.1):
    """沿路 i、里程 s、行進方向 d（±1）的右側路邊：座標與行進方向"""
    g = geo[i]; s = min(max(s, 0), g.length); a, b = g.interpolate(max(0, s - 2)), g.interpolate(min(g.length, s + 2)); v = np.array([b.x - a.x, b.y - a.y]) * d; v /= np.hypot(*v) or 1; p = g.interpolate(s); o = L[i][1] / 2 + off; return p.x - v[1] * o, p.y + v[0] * o, math.atan2(v[1], v[0])

# ---- 路為主：房子壓到路或鐵道就移開幾公尺，移不開才縮小
EAVE = {'tem': .1, 'ch': .04}   # 屋簷、台階伸出去的比例
def body(h): return foot(h[0], h[1], h[3], h[4] * (1 + EAVE.get(h[2], .03)), h[5] * (1 + EAVE.get(h[2], .03)), .35)
HARD = [(LineString(l[3]).buffer(l[1] / 2, cap_style='flat'), l) for l in L if l[0] not in ('path', 'trail')]; HARD += [(LineString([plan_G(p) for p in P]).buffer(hw + 1.5), None) for P, hw in [(P, 15. if n == 0 else 7.) for n, P in enumerate(plan.D['water']['main'])] + [(plan.D['water'][k], hw) for k, hw in (('nc', 4.), ('kc', 2.6), ('ht', 2.6), ('qz', 2.6))]]; HB = STRtree([q[0] for q in HARD]); moved = shrunk = 0; stuck = []
def clash(f, i):
    a = sum(HARD[j][0].intersection(f).area for j in HB.query(f, predicate='intersects')); return a + (rails.intersection(f).area if rails.intersects(f) else 0)
for i, h in enumerate(houses):
    if clash(body(h), i) < .05: continue
    c, s = math.cos(h[3]), math.sin(h[3]); best = None; was = sum(FP[j].intersection(FP[i]).area for j in HT.query(FP[i]) if j != i)
    for k, m in [(k, m) for k in (1, .9, .8, .7, .6, .5, .4) for m in np.arange(0, 12.1, .75)] + [(k, m) for k in (1, .8) for m in np.arange(14, 70, 2)]:
        if m > 12.1 and best: break
        for t in range(16 if m else 1):
                a = t * math.pi / 8; x, z = h[0] + m * math.cos(a), h[1] + m * math.sin(a); cost = m + (1 - k) * 22
                if best and cost >= best[0]: continue
                q = [x, z, h[2], h[3], h[4] * k, h[5] * k]
                if clash(body(q), i) > .02: continue
                f = foot(x, z, h[3], q[4], q[5])
                if sum(FP[j].intersection(f).area for j in HT.query(f) if j != i) > was + .05: continue
                best = (cost, q, f)
    if not best: stuck.append(h); continue
    q = best[1]; moved += q[4] == h[4]; shrunk += q[4] != h[4]; h[0], h[1], h[4], h[5] = round(q[0], 1), round(q[1], 1), round(q[4], 1), round(q[5], 1); FP[i] = best[2]; HT = STRtree(FP)
print('壓到路或鐵道的房子：移開', moved, '縮小', shrunk, '還壓著', [h[:3] + h[7:] for h in stuck])
def fit(P, w, own=-1):
    """小路的寬度：兩旁的牆留得下多少就多寬"""
    g = LineString(P); mid = shapely.ops.substring(g, min(2.5, g.length * .4), g.length) if own >= 0 else g; d = min([mid.distance(FP[j]) for j in HT.query(g.buffer(w))] + [99]); return round(max(.7, min(w, 2 * d - .15)), 1)
S = 1.5
@njit(cache=True)
def route(block, goal, si, sj, d0):
    n, m = block.shape; INF = 1e9; cost = np.full((n, m, 8), INF); prev = np.full((n, m, 8), -1, np.int64); DI = np.array([1, 1, 0, -1, -1, -1, 0, 1]); DJ = np.array([0, 1, 1, 1, 0, -1, -1, -1]); h = [(0., si, sj, d0)]; cost[si, sj, d0] = 0
    while h:
        c, i, j, d = heapq.heappop(h)
        if c > cost[i, j, d]: continue
        if goal[i, j]:
            out = [(i, j)]; k = prev[i, j, d]
            while k >= 0: d = k % 8; j = (k // 8) % m; i = k // 8 // m; out.append((i, j)); k = prev[i, j, d]
            return out
        for t in (-1, 0, 1):
            e = (d + t) % 8; a, b = i + DI[e], j + DJ[e]
            if a < 0 or b < 0 or a >= n or b >= m or block[a, b]: continue
            q = c + (1.414 if e % 2 else 1.) + (5. if t else 0.) + (.12 if e % 2 else 0.)
            if q < cost[a, b, e]: cost[a, b, e] = q; prev[a, b, e] = (i * m + j) * 8 + d; heapq.heappush(h, (q, a, b, e))
    return [(-1, -1)]
from PIL import Image, ImageDraw
def pull(path, block):
    """格子上走出來的鋸齒路拉直：看得到多遠就直走多遠，只在非轉不可的地方轉"""
    Q = path[::-1]; out = [Q[0]]; k = 0
    def see(a, b):
        n = max(abs(a[0] - b[0]), abs(a[1] - b[1])) * 2 + 1; return not any(block[int(round(a[0] + (b[0] - a[0]) * t / n)), int(round(a[1] + (b[1] - a[1]) * t / n))] for t in range(2, n))
    while k < len(Q) - 1:
        m = len(Q) - 1
        while m > k + 1 and not see(Q[k], Q[m]): m -= max(1, (m - k) // 12)
        out.append(Q[m]); k = m
    return out
water = plan.water; WT = STRtree([w[0] for w in water])
# ---- 斷頭路：路的盡頭附近還有別的路就接過去；整片沒接上外面的路網，找最近的地方接起來。繞開房子，水溝照過（會鋪成小橋），不穿鐵道
WB = unary_union([g.buffer(w / 2) for g, w in water if w > 6]); shapely.prepare(WB)
def joint(p, v, goals, R, wid):
    """從 p 朝 v 方向走到 goals（路的線）最近的一條；回傳座標或 None"""
    p = Point(p); c = [(g.distance(p), g) for g in goals if g.distance(p) < R]
    if not c: return None
    for d, g in sorted(c, key=lambda q: q[0])[:3]:
        cand = [g.interpolate(g.project(p))]
        ray = LineString([p, (p.x + v[0] * R, p.y + v[1] * R)]).intersection(g)
        if not ray.is_empty: cand.insert(0, Point(min((q.coords[0] for q in getattr(ray, 'geoms', [ray])), key=lambda q: p.distance(Point(q)))))
        for q in cand:
            l = LineString([p, q])
            if l.length > max(14, d * 1.5) or l.length > 4 and (q.x - p.x) * v[0] + (q.y - p.y) * v[1] < -.35 * l.length: continue
            if not any(l.distance(FP[j]) < wid / 2 for j in HT.query(l.buffer(wid))) and not l.intersects(rails) and not l.intersects(WB): return [(p.x, p.y), (q.x, q.y)]
    n = int(2 * R / S); x, z = p.x, p.y; px = lambda X, Z: ((Z - z + R) / S, (X - x + R) / S); win = p.buffer(R * 1.42)
    im = Image.new('L', (n, n)); dr = ImageDraw.Draw(im); gm = Image.new('L', (n, n)); gd = ImageDraw.Draw(gm)
    for k in HT.query(win): dr.polygon([px(*q) for q in FP[k].buffer(wid / 2 + .3, join_style=2).exterior.coords], fill=1)
    for k in WT.query(win):
        if water[k][1] > 6: dr.line([px(*q) for q in water[k][0].coords], fill=1, width=int(water[k][1] / S) + 1)
    for g in RAIL:
        h = g.intersection(win)
        for q in getattr(h, 'geoms', [h]):
            if not q.is_empty: dr.line([px(*c) for c in q.coords], fill=1, width=int(12 / S))
    for d, g in c: gd.line([px(*q) for q in g.coords], fill=1, width=1)
    block = np.array(im).astype(bool); goal = np.array(gm).astype(bool); o = n // 2; block[o - 1:o + 2, o - 1:o + 2] = False
    path = route(block, goal, o, o, int(round(math.atan2(v[1], v[0]) / (math.pi / 4))) % 8)
    if path[0][0] < 0: return None
    P = [(x, z)] + [(x + (a + .5) * S - R, z + (b + .5) * S - R) for a, b in pull(path, block)][1:]; e = Point(P[-1]); g = min((g for _, g in c), key=lambda g: g.distance(e)); q = g.interpolate(g.project(e)); return fillet(LineString(P + [(q.x, q.y)]).simplify(1.2).coords, 14, 2.5)
def reaches(p, i):   # 這個點上有沒有別的路
    return [j for j in T.query(p.buffer(7)) if j != i and geo[j].distance(p) < L[j][1] / 2 + .4]
joined = 0
for rnd_ in range(2):
    geo = [LineString(l[3]) for l in L]; T = STRtree(geo)
    for i, l in enumerate(L):
        if l[0] in ('trail', 'stair') or i < nplain: continue
        for e in (0, -1):
            P = l[3] if e else l[3][::-1]; p = Point(P[-1]); q = geo[i].interpolate(6 if e == 0 else geo[i].length - 6) if geo[i].length > 6 else Point(P[0]); v = np.array([p.x - q.x, p.y - q.y]); v = v / (np.hypot(*v) or 1)
            on = reaches(p, i)
            if on:   # 碰到路邊就伸到路中央，路面才不會缺一角
                j = min(on, key=lambda j: geo[j].distance(p)); q = geo[j].interpolate(geo[j].project(p))
                if p.distance(q) > .3: P = P + [[q.x, q.y]]; l[3][:] = P if e else P[::-1]
                continue
            near = [geo[j] for j in T.query(p.buffer(70)) if j != i and L[j][0] not in ('trail', 'stair')]
            r = joint(P[-1], v, near, 70 if l[0] != 'path' else 40, min(l[1], 4))
            if r and LineString(r).length < 110: P = P + [list(q) for q in r[1:]]; l[3][:] = P if e else P[::-1]; joined += 1
geo = [LineString(l[3]) for l in L]; T = STRtree(geo); par = list(range(len(L)))
def root(a):
    while par[a] != a: par[a] = par[par[a]]; a = par[a]
    return a
for i in range(len(L)):
    for j in T.query(geo[i].buffer(6)):
        if geo[i].distance(geo[j]) < max(.5, min(3, min(L[i][1], L[j][1]) / 2)): par[root(i)] = root(j)
grp = collections.defaultdict(list)
for i in range(len(L)): grp[root(i)].append(i)
GS = sorted(grp.values(), key=lambda g: -sum(geo[i].length for i in g)); main = list(GS[0]); far = []; links = 0
for g in sorted(GS[1:], key=lambda g: min(geo[i].distance(shapely.MultiLineString([geo[j] for j in main])) for i in g)):
    MT = STRtree([geo[j] for j in main]); best = []
    for i in g:
        for s in {0, geo[i].length, *np.arange(8, geo[i].length, 25)}:
            p = geo[i].interpolate(s); k = MT.nearest(p); best.append((geo[main[k]].distance(p), i, p, k))
    best.sort(key=lambda b: b[0]); ok = None
    for d, i, p, k in best[:12]:
        if d > 260: break
        q = geo[main[k]].interpolate(geo[main[k]].project(p)); v = np.array([q.x - p.x, q.y - p.y]); v /= np.hypot(*v) or 1
        ok = joint((p.x, p.y), v, [geo[main[j]] for j in MT.query(p.buffer(max(60, d * 1.6)))], max(60, d * 1.6), 3)
        if ok: break
    if ok: w = min(4., max(2.4, max(L[i][1] for i in g))); L.append(['trail' if all(L[i][0] == 'trail' for i in g) else 'lane', w if any(L[i][0] != 'trail' for i in g) else 1.6, '', [list(q) for q in ok]]); geo.append(LineString(ok)); main += g + [len(L) - 1]; links += 1
    else: far.append((round(best[0][0]), round(sum(geo[i].length for i in g)), L[g[0]][0], [round(q) for q in best[0][2].coords[0]]))
print('接上斷頭路', joined, '把分開的路網接起來', links, '還分開的', len(far), sorted(far, key=lambda q: -q[1])[:25])
# 剩下沒碰到路的巷口：差幾公尺的接過去；兩旁沒有房子的空巷拿掉（無尾巷底一定要有人家）
PH = STRtree([Point(h[0], h[1]) for h in houses]); gone = set(); fixed = 0
for _ in range(2):
    geo = [LineString(l[3]) for l in L]; T = STRtree(geo)
    for i, l in enumerate(L):
        if l[0] != 'lane' or i in gone: continue
        for e in (0, -1):
            p = Point(l[3][e]); q = [(geo[j].distance(p) - L[j][1] / 2, j) for j in T.query(p.buffer(30)) if j != i and j not in gone and L[j][0] not in ('trail', 'stair', 'path')]; d, j = min(q, default=(99, -1))
            if d < .3: continue
            if d < 9: r = geo[j].interpolate(geo[j].project(p)); l[3].insert(0, [r.x, r.y]) if e == 0 else l[3].append([r.x, r.y]); fixed += 1
            elif geo[i].length < 130 and len(PH.query(geo[i].buffer(22), predicate='intersects')) < 2: gone.add(i); break
nplain -= sum(i < nplain for i in gone); L[:] = [l for i, l in enumerate(L) if i not in gone]; print('巷口接過去', fixed, '空巷拿掉', len(gone))

geo = [LineString(l[3]) for l in L]; T = STRtree(geo)
WALL = unary_union([g.buffer(w / 2 + 3) for g, w in water]); shapely.prepare(WALL)
# ---- 離路遠的房子：從大門沿空地走到最近的路，繞開房子和水；轉彎越少越好
ROAD = [l for l in L if l[0] not in ('trail',)]; rg = [LineString(l[3]) for l in ROAD]; aprons = []; todo = []
RTREE = STRtree(rg)
def nearest(p, R=140):
    best = (1e9, None)
    for j in RTREE.query(p.buffer(R)):
        d = rg[j].distance(p) - ROAD[j][1] / 2
        if d < best[0]: best = (d, j)
    return best
for i, (x, z, t, a, w, d, _, _) in enumerate(houses):
    if i in plan.LOT: continue
    c, s = math.cos(a), math.sin(a); front = Point(x + c * d / 2, z + s * d / 2); gap, j = nearest(front); any_gap = min((rg[k].distance(FP[i]) - ROAD[k][1] / 2 for k in RTREE.query(FP[i].buffer(8))), default=99)
    if t in ('tw', 'shed'): 
        if any_gap > 40: continue
    if t in ('shy', 'shy2', 'farm', 'bar', 'tem') and gap > 2.5: k = d * .58 if t[:3] == 'shy' else 0; aprons.append([x + c * (d / 2 + 2.6 - k / 2), z + s * (d / 2 + 2.6 - k / 2), a, w * (.96 if t != 'tem' else 1.1), 5.6 + k])   # 三合院連中間的埕一起鋪
    if gap < .6: continue
    q = rg[j].interpolate(rg[j].project(front)) if j is not None else None
    if gap < 7 and q is not None:
        dx, dz = q.x - front.x, q.y - front.y; r = math.hypot(dx, dz) or 1
        if (c * dx + s * dz) / r > .8: aprons.append([x + c * (d / 2 + gap / 2), z + s * (d / 2 + gap / 2), a, min(w * .94, 9.), gap + .8]); continue
    if any_gap < .8: continue
    todo.append((gap, i))
todo.sort(); added = []; lost = 0; LOST = []; done = []
for gap, i in todo:
    x, z, t, a, w, d = houses[i][:6]; c, s = math.cos(a), math.sin(a); R = 75 if gap < 50 else 150; n = int(2 * R / S); px = lambda X, Z: ((Z - z + R) / S, (X - x + R) / S)
    for pad in (1.5, .5, .1):   # 先留一公尺半的邊，走不通再貼近一點
        im = Image.new('L', (n, n)); dr = ImageDraw.Draw(im); win = Point(x, z).buffer(R * 1.42)
        for k in HT.query(win): dr.polygon([px(*p) for p in FP[k].buffer(pad, join_style=2).exterior.coords], fill=1)
        for k in WT.query(win): dr.line([px(*p) for p in water[k][0].coords], fill=1, width=int(water[k][1] * (2 if pad > .6 else 1) / S) + 1)
        if pad > .2: [dr.line([px(*p) for p in g.intersection(win).coords], fill=1, width=int(10 / S)) for g in RAIL if g.intersects(win) and g.intersection(win).geom_type == 'LineString']
        gm = Image.new('L', (n, n)); gd = ImageDraw.Draw(gm)
        for k in RTREE.query(win): gd.line([px(*p) for p in rg[k].coords], fill=1, width=max(1, int(ROAD[k][1] * .6 / S)))
        for l in done:
            if l.distance(win.centroid) < R: gd.line([px(*p) for p in l.coords], fill=1, width=1)
        block = np.array(im).astype(bool); goal = np.array(gm).astype(bool)
        o = d / 2 + 2.2; sx, sz = x + c * o, z + s * o; si, sj = int((sx - x + R) / S), int((sz - z + R) / S); block[si - 1:si + 2, sj - 1:sj + 2] = False
        for e in range(1, 4): block[int((sx + c * e * S - x + R) / S), int((sz + s * e * S - z + R) / S)] &= False if e < 2 else True
        path = route(block, goal, si, sj, int(round(a / (math.pi / 4))) % 8)
        if path[0][0] >= 0: break
    if path[0][0] < 0:   # 大門前真的沒有縫：從離路最近的牆邊直接接出去
        k = min(RTREE.query(win), key=lambda k: rg[k].distance(FP[i]), default=None); q = None if k is None else rg[k].interpolate(rg[k].project(Point(x, z))); e = None if q is None else FP[i].exterior.interpolate(FP[i].exterior.project(q)); g = None if q is None else LineString([e, q])
        if g is None or g.length > 60 or any(j != i and g.intersects(FP[j]) for j in HT.query(g)): lost += 1; LOST.append(houses[i])
        elif g.length > .5: done.append(g); added.append(g.length); L.append(['path', fit(g.coords, 2.6, i), '', [list(p) for p in g.coords]])
        continue
    P = [(x + (p[0] + .5) * S - R, z + (p[1] + .5) * S - R) for p in pull(path, block)]; end = Point(P[-1]); near = min([(rg[k].distance(end), rg[k]) for k in RTREE.query(end.buffer(20))] + [(l.distance(end), l) for l in done if l.distance(end) < 20], key=lambda q: q[0])[1]; q = near.interpolate(near.project(end))
    g = LineString([(x + c * (d / 2 + .2), z + s * (d / 2 + .2))] + P + [(q.x, q.y)]).simplify(1.3); C = np.array(g.coords)
    C = np.array(fillet(C, 7, 1.8))
    g = LineString(C).simplify(.12); done.append(g); added.append(g.length); L.append(['path', fit(C, 3. if t in ('fac', 'sch', 'pub', 'tem', 'bar', 'shed') else 2.6, i), '', [list(p) for p in g.coords]])
print('補小路', len(added), '條，中位 %.0f、最長 %.0f 公尺；找不到路 %d；門前水泥地 %d' % (np.median(added), max(added), lost, len(aprons)))

if os.environ.get('LOST'): print([h[:3] + h[7:] for h in LOST])

# 大路最後再磨圓一次：看得出來的折角都換成大半徑的弧（離原來的線不到 0.8 公尺，路口不會跑掉）
for l in L:
    if l[0] in ('p', 'c', 'x', 'st', 'main') and len(l[3]) > 2: l[3] = [list(map(float, p)) for p in fillet(l[3], 120, .8, step=3)]
# 小路的兩頭都要有東西：路、房子或門前的水泥地。沒有的先找 45 公尺內的路接上，接不到就縮回最後一個有東西的地方
geo = [LineString(l[3]) for l in L]; T = STRtree(geo); YD = STRtree([f.buffer(3.2) for f in FP] + [Point(a_[:2]).buffer(max(a_[3:5]) / 2 + 1) for a_ in aprons]); cutp = linkp = 0
def held(p, i): return any(j != i and L[j][0] != 'trail' and geo[j].distance(p) < L[j][1] / 2 + .6 for j in T.query(p.buffer(8))) or len(YD.query(p, predicate='intersects')) > 0
for i, l in enumerate(L):
    if l[0] != 'path': continue
    for rev in (0, 1):
        P = l[3][::-1] if rev else l[3]
        if len(P) < 2 or held(Point(P[-1]), i): continue
        e = Point(P[-1]); c = sorted((geo[j].distance(e), j) for j in T.query(e.buffer(45)) if j != i and L[j][0] not in ('trail', 'stair')); ok = False
        for d_, j in c[:4]:
            if d_ > 45: break
            q = geo[j].interpolate(geo[j].project(e)); g = LineString([e, q]); v = np.subtract(P[-1], P[-2]); u = np.array([q.x - e.x, q.y - e.y])
            if v @ u < 0 or len(HT.query(g.buffer(2), predicate='intersects')) or RAILGU.distance(g) < 8 or any(water[k][1] > 2 and water[k][0].intersects(g) for k in WT.query(g)): continue
            P = [list(map(float, p)) for p in fillet(list(P) + [(q.x, q.y)], 8, 2)]; ok = True; linkp += 1; break
        if not ok:
            g = LineString(P); t = g.length
            while t > 0 and not held(g.interpolate(t), i): t -= 2
            P = [list(p) for p in shapely.ops.substring(g, 0, max(t, 0)).coords] if t > 4 else []; cutp += 1
        l[3] = P[::-1] if rev else P; geo[i] = LineString(l[3]) if len(l[3]) > 1 else LineString([(1e6, 1e6), (1e6 + 1, 1e6)])
gone_ = [i for i, l in enumerate(L) if len(l[3]) < 2]; nplain -= sum(1 for i in gone_ if i < nplain); L = [l for l in L if len(l[3]) > 1]; print('小路斷頭：接上', linkp, '縮短', cutp, '拿掉', len(gone_))

# ---- 路口
geo = [LineString(l[3]) for l in L]; T = STRtree(geo); BIG = ('p', 'c', 'x', 'st', 'main'); SMALL = ('lane', 'farm'); inter = []
for i, l in enumerate(L):
    if l[0] not in BIG + SMALL: continue
    for j in T.query(geo[i].buffer(1.5)):
        if j <= i or L[j][0] not in BIG + SMALL: continue
        x = geo[i].intersection(geo[j].buffer(1.2))
        for g in getattr(x, 'geoms', [x]):
            if g.is_empty or g.length > 30: continue
            inter.append((g.centroid.x, g.centroid.y, i, j))
used = np.zeros(len(inter), bool); A = np.array([q[:2] for q in inter]); cross = []
from scipy.spatial import cKDTree
KT = cKDTree(A)
for k in range(len(inter)):
    if used[k]: continue
    m = [q for q in KT.query_ball_point(A[k], 9) if not used[q]]; used[m] = True; cross.append((A[m].mean(0), sorted({inter[q][2] for q in m} | {inter[q][3] for q in m})))
cuts = []; stops = []; signs = []
def heading(i, p, out):
    """路 i 在路口 p 附近往外的方向（可能一個或兩個）"""
    g = geo[i]; s = g.project(Point(p)); r = []
    for d in (out, -out):
        if 0 <= s + d <= g.length: q = g.interpolate(s + d); v = np.array([q.x - p[0], q.y - p[1]]); r.append((v / (np.hypot(*v) or 1), np.sign(d), s))
    return r
free = lambda x, z, m=.5: not any(FP[k].distance(Point(x, z)) < m for k in HT.query(Point(x, z).buffer(m + .1)))
def clear(x, z, skip=()):   # 空著的路邊
    p = Point(x, z); return free(x, z) and not rails.contains(p) and all(geo[k].distance(p) > L[k][1] / 2 + .25 for k in T.query(p.buffer(7)) if L[k][0] != 'trail')
def post(i, s, d, kind, data, tries=(0, 8, -8, 16, 24, -16)):
    for t in tries:
        if not 0 <= s + t * d <= geo[i].length: continue
        x, z, h = side(i, s + t * d, d)
        gap = 4 if kind in 'KS' else 16
        if clear(x, z) and not any(q[3] not in ('B', 'K') and math.hypot(q[0] - x, q[1] - z) < (30 if kind in 'DMT' or q[3] in 'DMT' else gap) and math.cos(q[2] - h) > .5 for q in signs[-400:]): signs.append([round(x, 1), round(z, 1), round(h, 3), kind, data]); return True
    return False

# ---- 路口的路面：幾條路的柏油連成一片，轉角是圓弧。小路接大路時只補接口那一側，大路自己的標線照樣通過
ALLFP = unary_union([FP[i].buffer(.25, join_style=2) for i in range(0)]) if 0 else None; FLATB = [g.buffer(l[1] / 2, cap_style='flat') for g, l in zip(geo, L)]; RANK = {'p': 0, 'c': 1, 'x': 2, 'main': 2, 'st': 3, 'lane': 4, 'farm': 5, 'path': 6, 'stair': 9, 'trail': 9}; pads = []; PADG = []
def pad(p, ids):
    c = Point(p); ids = [i for i in ids if geo[i].distance(c) < 9]
    if len(ids) < 1: return
    rk = [RANK[L[i][0]] for i in ids]; top = min(rk); wm = max(L[i][1] for i in ids); r = 6 if max(rk) < 4 and top < 3 else 4 if max(rk) < 4 else 3. if top < 4 else 2.6; R = wm / 2 + r * 2 + 2.5; disc = c.buffer(R, quad_segs=12); U = unary_union([FLATB[i].intersection(disc.buffer(14)) for i in ids] + [c.buffer(min(L[i][1] for i in ids) / 2)])
    C = U.buffer(r, quad_segs=5).buffer(-r, quad_segs=5).union(U).intersection(disc); near = [FP[j].buffer(.15, join_style=2) for j in HT.query(C, predicate='intersects')]
    if near: C = C.difference(unary_union(near)).union(U.intersection(disc))
    big = [i for i in ids if RANK[L[i][0]] < 4]; cross2 = len(big) > 1 and len({L[i][2] for i in big}) > 1 and min(rk) < 4
    if not cross2 and top < 4:   # 大路照樣通過：只留接口
        maj = [i for i in ids if RANK[L[i][0]] == top]; C = C.difference(unary_union([geo[i].buffer(L[i][1] / 2 - .62, cap_style='flat') for i in maj])); side_ = unary_union([geo[i] for i in ids if i not in maj]); C = unary_union([q for q in getattr(C, 'geoms', [C]) if q.geom_type == 'Polygon' and q.distance(side_) < .01]) if not side_.is_empty else Polygon()
    for q in getattr(C, 'geoms', [C]):
        if q.geom_type != 'Polygon' or q.area < 3: continue
        q = q.simplify(.04); PADG.append(q); k = min((L[i] for i in ids), key=lambda l: RANK[l[0]])[0]; pads.append([round(float(p[0]), 1), round(float(p[1]), 1), k, [int(round((c[a] - p[a]) * 100)) for c in q.exterior.coords[:-1] for a in (0, 1)]])   # 公分，以路口中心為準
for p, ids in cross: pad(p, ids)
for i, l in enumerate(L):   # 小路接上大路的地方
    if l[0] != 'path': continue
    for e in (0, -1):
        q = Point(l[3][e]); j = min((j for j in T.query(q.buffer(7)) if j != i and RANK[L[j][0]] < 6 and geo[j].distance(q) < L[j][1] / 2 + .4), key=lambda j: geo[j].distance(q), default=None)
        if j is not None: pad(geo[j].interpolate(geo[j].project(q)).coords[0], [i, j])
print('路口路面', len(pads))
# ---- 水溝先粗排一次，讓桿子和牌子避開；真正的水溝最後由 ditches.py 排。田邊的路兩側都有，路口、門口、過水溝的地方斷開（上面是路或水泥板）
dit = []; FARM = unary_union([f[0] for f in plan.FACES if f[1] == 'farm']).buffer(.4); shapely.prepare(FARM); BL = [g.buffer(l[1] / 2 + .42, cap_style='flat') for g, l in zip(geo, L)]; BLT = STRtree(BL); PT = STRtree(PADG); AG = [foot(a[0], a[1], a[2], a[3] + .6, a[4] + 2.4) for a in aprons]; AGT = STRtree(AG); WG = [g.buffer(w / 2 + 1.6) for g, w in water] + [g.buffer(7.5) for g in RAIL]; WGT = STRtree(WG)
for i, l in enumerate(L):
    if l[0] not in ('p', 'c', 'x', 'farm', 'lane') or i >= nplain or geo[i].length < 12: continue
    for d in (1, -1):
        g = geo[i].offset_curve(d * (l[1] / 2 + .78), join_style=2, mitre_limit=2)
        if g.is_empty: continue
        ob = [BL[j] for j in BLT.query(g, predicate='intersects') if j != i and L[j][0] != 'trail'] + [PADG[j].buffer(.45) for j in PT.query(g, predicate='intersects')] + [AG[j] for j in AGT.query(g, predicate='intersects')] + [FP[j].buffer(.75) for j in HT.query(g.buffer(.8), predicate='intersects')] + [WG[j] for j in WGT.query(g, predicate='intersects')] + [BOX.buffer(8)]
        g = g.difference(unary_union(ob)).intersection(FARM)
        for q in getattr(g, 'geoms', [g]):
            if q.geom_type != 'LineString' or q.length < 5: continue
            q = q.simplify(.05); m = max(1, round(q.length / 110))
            for t in range(m): dit.append([round(float(v), 2) for c in shapely.ops.substring(q, t / m, (t + 1) / m, normalized=True).coords for v in c])
DG = [LineString(np.array(d).reshape(-1, 2)) for d in dit]; DT = STRtree(DG); print('水溝', len(dit), '段', round(sum(g.length for g in DG) / 1000), '公里')
def ditch(x, z, m=.75): return any(DG[j].distance(Point(x, z)) < m for j in DT.query(Point(x, z).buffer(m)))

# 地名：往哪裡去。數字越大越常寫在牌子上
CEN = {k.split('（')[0]: v for k, v in D['places']['centres'].items()}; town = {'斗安': [4.3, 5.72]}
PL = {'斗安': (town['斗安'], 5), '福尾': (CEN['福尾'], 3), '吳厝': (CEN['吳厝'], 3), '渡頭': (CEN['渡頭'], 4), '羅灣': (CEN['羅灣'], 3), '里亞': (CEN['里亞'], 3), '若葉': (CEN['若葉'], 2), '十字路': (CEN['十字路'], 2), '芎蕉寮': (CEN['芎蕉寮'], 3), '中興': (CEN['中興中部落'], 2), '卡拉洛安': (CEN['卡拉洛安'], 2), '溫泉街': (CEN['磺水嶺溫泉街'], 3), '新屋下': (CEN['新屋下'], 1), '南埔': (CEN['南埔'], 2), '頂溝': (CEN['頂溝'], 1), '十股': (CEN['十股'], 2), '海口': (CEN['海口'], 2), '石門坑': (CEN['石門坑'], 2), '和尚崙': (CEN['和尚崙'], 2), '西福尾': (CEN['西福尾'], 2), '伯公崗': (CEN['伯公崗'], 1), '金港': ([4.95, 0], 5), '南溪': ([6.4, 10], 5), '崇仁': ([-3.4, 4.5], 3), '斗灣潭': ([4.5, 7.08], 3)}
EN = {'里亞': 'Riyar', '卡拉洛安': 'Calaloan', '斗安': "Dou'an", '溫泉街': 'Hot Spring St.', '斗灣潭': 'Douwan Lake', '十字路': 'Shizilu'}
NUM = {c: i for i, c in enumerate('〇一二三四五六七八九')}
def cn(s): return (NUM.get(s, 0) if len(s) == 1 and s != '十' else (NUM[s[0]] if s[0] != '十' else 1) * 10 + (NUM[s[-1]] if s[-1] != '十' else 0))
py = lambda s: ''.join(a if k == 0 or a[0] not in 'aeo' else "'" + a for k, a in enumerate(lazy_pinyin(s))).capitalize()
def en(name):
    if name in EN: return EN[name]
    m = re.match(r'^(.+?)(路|街)(?:([〇一二三四五六七八九十]+)巷)?(?:([〇一二三四五六七八九十]+)弄)?$', name)
    if not m: return py(name)
    r = py(m[1]) + (' Rd.' if m[2] == '路' else ' St.'); r = 'Ln. %d, %s' % (cn(m[3]), r) if m[3] else r; return 'Aly. %d, %s' % (cn(m[4]), r) if m[4] else r
# 幹線的圖，算每個路口往各方向最近的地方
node = {}; on = {}
for k, (p, ids) in enumerate(cross):
    for i in ids:
        if L[i][0] in BIG: on.setdefault(i, []).append((geo[i].project(Point(p)), k))
E = []; N = len(cross)
for i in on:
    a = sorted(on[i]); ends = [(0., N), (geo[i].length, N + 1)]; node[i] = (N, N + 1); N += 2; a = [ends[0]] + a + [ends[1]]; on[i] = a
    for (s, u), (t, v) in zip(a, a[1:]): E += [(u, v, max(.1, t - s)), (v, u, max(.1, t - s))]
E = np.array(E); M = coo_matrix((E[:, 2], (E[:, 0].astype(int), E[:, 1].astype(int))), (N, N)).tocsr(); XY = np.zeros((N, 2)); XY[:len(cross)] = [c[0] for c in cross]
for i, (u, v) in node.items(): XY[u] = L[i][3][0]; XY[v] = L[i][3][-1]
live = np.unique(E[:, :2].astype(int)); names = list(PL); src = [int(live[np.hypot(*(XY[live] - G(PL[n][0])).T).argmin()]) for n in names]; DIST = dijkstra(M, indices=src)
def toward(u, v, d, skip=()):
    """從路口 u 走到 v（相距 d）這個方向，去得到哪些地方：[(名, 公里)]，近的重要的在前"""
    r = []
    for n, di in zip(names, DIST):
        if n in skip or not np.isfinite(di[u]) or abs(di[v] + d - di[u]) > 1.5 or di[u] < 350: continue
        r.append((di[u] / 1000 / PL[n][1] ** 1.3, n, di[u] / 1000))
    return [(n, max(1, round(k))) for _, n, k in sorted(r)]
rt = lambda i: [L[i][0]] if L[i][0] in 'pcx' else ['']
shown = lambda s: re.sub('[一二三四五六七八九十]+(?=[巷弄])', lambda m: str(cn(m[0])), s)
for k, (p, ids) in enumerate(cross):
    big = [i for i in ids if L[i][0] in BIG]; cls = {L[i][0] for i in ids}; wide = {i: L[i][1] / 2 for i in ids}
    for i in big:
        o = [j for j in big if j != i and L[j][2] != L[i][2]]
        if o: cuts.append([round(p[0], 1), round(p[1], 1), round(max(wide[j] for j in o) + 2.2, 1)])
    # 支線路口：停止線、停字、停車再開
    rank = {'p': 0, 'c': 1, 'x': 2, 'main': 2, 'st': 3, 'lane': 4, 'farm': 5}; top = min(rank[L[i][0]] for i in ids)
    major = [i for i in ids if rank[L[i][0]] == top]
    for i in ids:
        if rank[L[i][0]] == top or L[i][1] < 3.4 or top > 2 or L[i][0] in ('lane', 'path') or L[i][0] == 'farm' and not L[i][2]: continue
        for v, d, s in heading(i, p, 14):
            o = max(wide[j] for j in major) + 2.5; x, z = p + v * o; h = math.atan2(-v[1], -v[0])
            if any(math.hypot(q[0] - x, q[1] - z) < 22 and math.cos(q[2] - h) > .3 for q in stops[-60:]): continue
            stops.append([round(x, 1), round(z, 1), round(h, 3), L[i][1]])
            if L[i][0] in ('c', 'x', 'st'): post(i, s + d * (o + .5), -d, 'S', '', (0, 2, 4, 7))
    # 大路口前的地名方向牌
    if len(big) >= 2 and len({L[i][2] for i in big}) >= 2 and cls & {'p', 'c'} or sum(L[i][0] == 'x' for i in big) >= 2:
        arms = []
        for i in big:
            if L[i][0] not in 'pcx' and geo[i].length < 250: continue
            a = on[i]; w = [q for q, (s, u) in enumerate(a) if u == k]
            if not w: continue
            for v, d, s in heading(i, p, 20):
                q = w[0] + int(d); 
                if 0 <= q < len(a): arms.append((v, i, d, s, a[q][1], abs(a[q][0] - a[w[0]][0])))
        for v, i, d, s, u, r in arms:
            if L[i][0] not in 'pcx' or len(arms) < 3: continue
            row = {}; M2 = M.tolil(); M2[k, :] = 0; d0 = dijkstra(M2.tocsr(), indices=u); back = {n for n, q, di in zip(names, src, DIST) if d0[q] + r < di[k] * 1.5}   # 從那裡來的，不再指回去
            for v2, j, d2, s2, u2, r2 in arms:
                if v2 is v: continue
                h = -v; ang = math.degrees(math.atan2(h[0] * v2[1] - h[1] * v2[0], h @ v2)); way = '^' if abs(ang) < 40 else '>' if ang > 0 else '<'; to = toward(k, u2, r2, back)
                if way in row or not to: continue
                row[way] = [way, to[0][0], en(to[0][0]), L[j][2] if L[j][0] in 'pcx' else '']
            if len(row) >= 2: post(i, s + d * 55, -d, 'D', [row[q] for q in '^<>' if q in row], (0, 10, -12, 20, 32, -22, 45))
    if 'p' in cls and len(big) >= 2:   # 省道的岔路口前 130 公尺：岔路警告
        for i in big:
            if L[i][0] == 'p':
                for v, d, s in heading(i, p, 20): post(i, s + d * 130, -d, 'W', '+')
    # 路名牌
    nm = {}
    for i in ids:
        if L[i][2] and (L[i][0] in BIG + ('lane',) or (L[i][0] == 'farm' and cls & set(BIG))): nm.setdefault(L[i][2], i)
    if len(nm) >= 2 and (cls & set(BIG) or len(nm) >= 2 and 'lane' in cls):
        two = sorted(nm.items(), key=lambda q: rank[L[q[1]][0]])[:2]; (n1, i1), (n2, i2) = two; v1 = heading(i1, p, 8); v2 = heading(i2, p, 8)
        if v1 and v2:
            for a, _, _ in v1:
                hit = False
                for b, _, _ in v2:
                    c = abs(a[0] * b[1] - a[1] * b[0])
                    if c < .5: continue
                    q = p + a * (wide[i2] + .9) / c + b * (wide[i1] + .9) / c
                    if clear(*q): signs.append([round(q[0], 1), round(q[1], 1), 0, 'B', [[shown(n), en(n), round(math.atan2(v[0][0][1], v[0][0][0]), 3)] for (n, i), v in ((two[0], v1), (two[1], v2))]]); hit = True; break
                if hit: break

# ---- 沿線：路線編號、里程碑、地名里程、彎路、速限
def bend(i, s, d):
    g = geo[i]; q = [g.interpolate(min(max(s + d * t, 0), g.length)) for t in (-25, 0, 0, 25)]; a = math.atan2(q[1].y - q[0].y, q[1].x - q[0].x); b = math.atan2(q[3].y - q[2].y, q[3].x - q[2].x); return math.degrees((b - a + math.pi) % (2 * math.pi) - math.pi)
chain = {}
for i, l in enumerate(L):
    if l[0] not in 'pcx' or l[2] not in ROUTE: continue
    cls, num, km0 = ROUTE[l[2]]; base = km0 + chain.get(l[2], 0) / 1000; n = geo[i].length; chain[l[2]] = chain.get(l[2], 0) + n
    for km in range(math.ceil(base), int(base + n / 1000) + 1):
        for d in (1, -1): post(i, (km - base) * 1000, d, 'K', [l[2], km], (0, 2, -2, 5))
    for s in np.arange(260, n - 60, 1900 if cls == 'p' else 2400):
        for d in (1, -1):
            g = geo[i]; a = side(i, s, d)[2]; way = ['北', '東', '南', '西'][int(round(a / (math.pi / 2))) % 4]; post(i, s, d, 'R', [l[2], way, {'北': 'NORTH', '南': 'SOUTH', '東': 'EAST', '西': 'WEST'}[way]])
            post(i, s + d * 130, d, 'L', {'p': 60, 'c': 50}.get(cls, 40))
    for s in np.arange(700, n - 300, 3200 if cls == 'p' else 3800):
        for d in (1, -1):
            a = on[i]; q = [(t, u) for t, u in a if (t - s) * d > 5]; r = [(t, u) for t, u in a if (t - s) * d <= 5]
            if not q or not r: continue
            v = min(q, key=lambda o: abs(o[0] - s)); u = max(r, key=lambda o: o[0] * d)
            to = [(n_, max(1, round(k_ - abs(u[0] - s) / 1000))) for n_, k_ in toward(u[1], v[1], abs(v[0] - u[0]))][:3]
            if len(to) >= 2: post(i, s, d, 'M', [[n_, en(n_), k_] for n_, k_ in sorted(to, key=lambda o: o[1])])
    last = {1: -999, -1: 99999}; s = 30.
    while s < n - 30:
        b = bend(i, s, 1)
        if abs(b) > 24:
            post(i, s - 80, 1, 'W', 'r' if b > 0 else 'l'); post(i, s + 80, -1, 'W', 'l' if b > 0 else 'r'); s += 160
        s += 10
# 鄉界與聚落地名
for i, l in enumerate(L):
    if l[0] not in 'pc': continue
    g = geo[i]
    for s, d, here, there in ((0, 1, '斗安鄉', None), (g.length, -1, '斗安鄉', None)):
        x, z = g.interpolate(s).coords[0]; other = '金港鎮' if x > 7800 else '南溪鎮' if x < -2000 else None
        if other: post(i, s + d * 40, d, 'T', ['竹石縣 ' + here, "Dou'an Township"]); post(i, s + d * 70, -d, 'T', ['竹石縣 ' + other, py(other[:-1]) + ' Township'])
for n in names:
    if n in ('金港', '南溪', '崇仁', '斗灣潭', '溫泉街'): continue
    c = Point(G(PL[n][0]))
    for i, l in enumerate(L):
        if l[0] not in 'pcx' or geo[i].distance(c) > 260: continue
        s = geo[i].project(c)
        for d in (1, -1): post(i, s - d * (420 if n == '斗安' else 260), d, 'T', [n, en(n)])

# ---- 電線桿：沿路左側，約 42 公尺一支；街上和省道的桿上有路燈。雙向分開畫的路，兩條中間就是分隔島，桿子改立在外側
def island(i, x, z, h, d, reach=22):
    """(x, z) 在路 i 行進方向 d 的右邊；再往外 reach 公尺內若又是同方向的路面，這裡就是分隔島"""
    n = (-math.sin(h), math.cos(h)); ray = LineString([(x, z), (x + n[0] * reach, z + n[1] * reach)])
    for j in T.query(ray):
        if j == i or L[j][0] not in ('p', 'c', 'x', 'st', 'main') or not geo[j].intersects(ray): continue
        q = geo[j].intersection(ray).centroid; s = geo[j].project(q); a, b = geo[j].interpolate(max(0, s - 3)), geo[j].interpolate(min(geo[j].length, s + 3))
        v = math.hypot(b.x - a.x, b.y - a.y)
        if v and abs((b.x - a.x) * math.cos(h) + (b.y - a.y) * math.sin(h)) / v > .9 and (L[j][2] == L[i][2] or L[i][0] in 'pcx' and L[j][0] in 'pcx'): return True
    return False
# 大路和街兩側都有：行進方向右邊是台電的電桿，左邊是電信桿和路燈。同一條路離路邊的距離固定、間隔固定，所以一排筆直；立不下的那一支就跳過，線直接牽到下一支。
# 最後一格 0＝電桿、1＝電桿帶路燈、2＝借用別串的桿子（只牽線）、3＝電信桿（只有兩條細線）
poles = []; lamps = []; PP = {}; SG = cKDTree(np.array([q[:2] for q in signs])); TOWNF = unary_union([f[0] for f in plan.FACES if f[1] != 'farm']).buffer(3); shapely.prepare(TOWNF); ND = cKDTree(np.array([c[0] for c in cross]))
def near_p(x, z, m):
    c = (int(x // 12), int(z // 12)); return any(math.hypot(q[0] - x, q[1] - z) < m for a in (-1, 0, 1) for b in (-1, 0, 1) for q in PP.get((c[0] + a, c[1] + b), ()))
def stand(i, s, d, off, m=3.):
    x, z, h = side(i, s, d, off); return (x, z, h) if clear(x, z) and not ditch(x, z, .6) and SG.query([x, z])[0] > 1.6 and not near_p(x, z, m) and not island(i, x, z, h, d) and not plan.WATB.contains(Point(x, z)) else None
def keep(q): PP.setdefault((int(q[0] // 12), int(q[1] // 12)), []).append(q)
def built(s, i, r=32): p = geo[i].interpolate(s); return TOWNF.contains(p) or len(HKD.query_ball_point([p.x, p.y], r)) > 2
HKD = cKDTree(np.array([h[:2] for h in houses])); ORDR = {k: n for n, k in enumerate(('p', 'c', 'x', 'main', 'st', 'lane', 'farm'))}
for i in sorted((i for i in range(len(L)) if L[i][0] in ORDR and geo[i].length > 24), key=lambda i: (ORDR[L[i][0]], -geo[i].length)):
    k, w, nm = L[i][:3]; n = geo[i].length; farm = k == 'farm'
    if farm and not nm and not built(n / 2, i) and hash((round(geo[i].coords[0][0]), 7)) % 5: continue   # 田裡的路，五條有一條牽線（抽水機用）
    for d, tel in ((1, 0), (-1, 1)):
        if tel and k in ('lane', 'farm'): continue
        run = []; gap = 46 if k in 'pcx' or farm else 36; m = max(1, round((n - 12) / gap))
        for s in np.linspace(6, n - 6, m + 1):
            p = geo[i].interpolate(s); intown = TOWNF.contains(p); off = .45 if intown or k in ('st', 'main', 'lane') else 1.95; got = None
            for t in (0, 3, -3, 6, -6, 10, -10):
                if 2 < s + t < n - 2:
                    got = stand(i, s + t, d, off)
                    if got: break
            if not got: continue
            x, z, h = got; q = [round(x, 2), round(z, 2), round(h, 3), 3 if tel else 1 if k == 'lane' and len(run) % 2 == 0 or k in ('x', 'farm') and intown and len(run) % 2 == 0 else 0]; keep(q); run.append(q)
        if len(run) > 1 or run and not tel: poles.append(run)
# 路燈：省道、縣道、街兩側交錯，鄉道單側；燈桿自己一支，燈伸到路中間。巷子裡的燈掛在電桿上
for i, l in enumerate(L):
    k = l[0]; n = geo[i].length
    if k not in ('p', 'c', 'x', 'st', 'main') or n < 20: continue
    step = {'p': 20, 'st': 17, 'main': 16, 'c': 24}.get(k, 30); e = 1
    for s in np.arange(9, n - 4, step):
        intown = TOWNF.contains(geo[i].interpolate(s)); e = -e
        if k == 'x' and not intown and int(s / step) % 2: continue
        for t in (0, 3, -3, 6, -6):
            if not 2 < s + t < n - 2: continue
            for d in (e, -e) if k != 'x' else (-1, 1):
                q = stand(i, s + t, d, .45 if intown or k in ('st', 'main') else 1.95, 4.)
                if q: break
            if q: break
        if q: q = [round(q[0], 2), round(q[1], 2), round(q[2], 3), 1 if l[1] > 7 else 0]; lamps.append(q); keep(q)
print('路燈', len(lamps))
def tie():
    """每串的兩頭：附近有別串的電桿就牽過去，線路才會連成網"""
    n = 0
    for tel in (0, 1):
        own = [p for r in poles for p in r if p[3] != 2 and (p[3] == 3) == bool(tel)]
        if not own: continue
        KP = cKDTree(np.array([p[:2] for p in own]))
        for r in poles:
            if (r[0][3] == 3) != bool(tel): continue
            mine = {tuple(p[:2]) for p in r}
            for e in (0, -1):
                if r[e][3] == 2: continue
                for d, j in zip(*KP.query(r[e][:2], 6)):
                    if d > 48: break
                    q = own[j]; w = LineString([r[e][:2], q[:2]])
                    if tuple(q[:2]) in mine or sum(FP[a].intersection(w).length for a in HT.query(w)) > 2: continue
                    r.insert(0, q[:3] + [2]) if e == 0 else r.append(q[:3] + [2]); n += 1; break
    return n
seen = set(); S2 = []
for s in signs:
    c = (round(s[0] / 3), round(s[1] / 3))
    if c in seen: continue
    seen.add(c); S2.append(s)
# ---- 紅綠燈和斑馬線：省道、縣道、大街互相交會的路口。方向 phase 0 是主要的那條路，1 是另一條
lights = []; zebra = []; sig = []
for k, (p, ids) in enumerate(cross):
    big = [i for i in ids if L[i][0] in BIG and L[i][1] >= 6]; nm = {L[i][2] for i in big}
    if len(nm) < 2 or not ({L[i][0] for i in big} & {'p', 'c'} or sum(L[i][1] >= 7.2 for i in big) >= 2) or any(math.hypot(p[0] - q[0], p[1] - q[1]) < 150 for q in sig): continue
    if not any(math.hypot(h[0] - p[0], h[1] - p[1]) < 130 for h in houses): continue
    big.sort(key=lambda i: (rank[L[i][0]], -L[i][1])); arms = []
    for i in big:
        for v, d, s in heading(i, p, 16):
            if not any(v @ a[0] > .8 for a in arms) and (geo[i].length - s if d > 0 else s) > 25: arms.append((v, i))
    if len(arms) < 3: continue
    n = len(sig); main = arms[0][0]; sig.append([round(float(p[0]), 1), round(float(p[1]), 1)])
    for v, i in arms:
        o = [L[j][1] / 2 for u, j in arms if abs(u @ v) < .8] or [5]; R = max(o) + 3.4; w = L[i][1]; h = math.atan2(-v[1], -v[0]); ph = 0 if abs(v @ main) > .75 else 1; r = np.array([v[1], -v[0]])   # r＝開進路口的人的右手邊
        x, z = p + v * (R + 1.7); zebra.append([round(x, 1), round(z, 1), round(h, 3), round(w, 1)]); cuts.append([round(p[0], 1), round(p[1], 1), round(R + 6.6, 1)])
        for a, b in ((-R - .6, w / 2 + .9), (-R - .6, w / 2 + 2), (-R - 3.5, w / 2 + 1), (R + 4.2, w / 2 + 1), (R + 4.2, w / 2 + 2.2)):   # 燈在路口對面的右邊；放不下就放在這一邊
            q = p + v * a + r * b
            if clear(*q): lights.append([round(q[0], 1), round(q[1], 1), round(h, 3), ph, n, round(min(4.5, b + .2 - 1.2), 1)]); break
ns_ = len(zebra)
for k, (p, ids) in enumerate(cross):   # 沒有紅綠燈的街口也有斑馬線
    big = [i for i in ids if RANK[L[i][0]] < 4]
    if len({L[i][2] or i for i in big}) < 2 or any(math.hypot(p[0] - q[0], p[1] - q[1]) < 45 for q in sig) or len(HKD.query_ball_point(p, 42)) < 4: continue
    arms = []
    for i in big:
        for v, d, s in heading(i, p, 16):
            if not any(v @ a[0] > .8 for a in arms) and (geo[i].length - s if d > 0 else s) > 25: arms.append((v, i))
    if len(arms) < 3: continue
    for v, i in arms:
        o = [L[j][1] / 2 for u, j in arms if abs(u @ v) < .8] or [5]; R = max(o) + 3.2; x, z = p + v * (R + 1.7); zebra.append([round(x, 1), round(z, 1), round(math.atan2(-v[1], -v[0]), 3), round(L[i][1], 1)]); cuts.append([round(p[0], 1), round(p[1], 1), round(R + 6.6, 1)])
    stops = [q for q in stops if math.hypot(q[0] - p[0], q[1] - p[1]) > 16]
# ---- 地上的標線（marks）：[種類, x, z, 行進方向, 寬, 長]。0 黃網格、1 慢、2 直行、3 左轉、4 右轉、5 直行加右轉、6 速限、7 機車停等區、8 汽車格、9 機車格一排、10 公車停靠區、11 左轉待轉區
marks = []; ZK = cKDTree(np.array([q[:2] for q in zebra])) if zebra else None
# 黃網格：有號誌的路口照規定不畫，只畫在平交道前後
for q in zebra[:ns_]:   # 有紅綠燈的路口：停止線後面機車停等區，再後面箭頭
    x, z, h, w = q; c, s = math.cos(h), math.sin(h); at = lambda b, u: [round(x - c * b - s * u, 2), round(z - s * b + c * u, 2)]; lw = w / 2 - (1.35 if w >= 9.5 else .45); lanes = 2 if lw >= 5.6 else 1; u0 = lw / 2; lw /= lanes
    marks.append([7, *at(6.6, u0 + .05), h, round(u0 * 2 - .35, 2), 3.4])
    for j in range(lanes): marks.append([(3 if j == 0 else 5) if lanes > 1 else 2, *at(13.5, lw * (j + .5)), h, 1.1, 3.2])
for i, l in enumerate(L):
    n = geo[i].length; intown = lambda s: TOWNF.contains(geo[i].interpolate(s))
    if l[0] in 'pcx' and l[1] > 6:
        for s in np.arange(60, n - 60, 10.):   # 進村子前：慢、速限
            for d in (1, -1):
                if intown(s + d * 12) and not intown(s - d * 12): 
                    for kk, o in ((1, 22), (6, 44)):
                        x, z, h = side(i, s - d * o, d, -l[1] / 4)
                        if ND.query([x, z])[0] > 20: marks.append([kk, round(x, 2), round(z, 2), round(h, 3), 1.5, 3.4])
    if l[0] in ('x', 'c') or l[0] == 'farm' and l[2]:
        for p, ids in [(c[0], c[1]) for c in (cross[q] for q in ND.query_ball_point(geo[i].interpolate(n / 2).coords[0], n / 2 + 5)) if i in c[1] and min(RANK[L[j][0]] for j in c[1]) < RANK[l[0]]]:
            for v, d, s in heading(i, p, 20):
                x, z, h = side(i, s + d * 34, -d, -l[1] / 4)
                if 30 < s + d * 34 < n - 5 and ND.query([x, z])[0] > 15: marks.append([1, round(x, 2), round(z, 2), round(h, 3), 1.4, 3.2])
# 平交道前：停止線、黃網格；兩旁的翼牆和限高門在 furn 裡
RX = []; gear = []; RXT = STRtree(geo)
for i, l in enumerate(L):
    if l[0] == 'trail' or RAILGU.distance(geo[i]) > 1: continue
    for r_ in RAILG:
        x = r_.intersection(geo[i])
        for q in getattr(x, 'geoms', [x]):
            if q.is_empty or q.geom_type != 'Point': continue
            t = geo[i].project(q); RX.append((i, t, q.x, q.y))
for i, t, x0_, z0_ in RX:
    w = L[i][1]; others = [q[1] for q in RX if q[0] == i and abs(q[1] - t) < 30]
    for d in (1, -1):
        if (t != max(others)) if d > 0 else (t != min(others)): continue
        if not 0 < t + d * 14 < geo[i].length: continue
        x, z, h = side(i, t + d * 5.6, -d, -w / 2); marks.append([0, round(x, 2), round(z, 2), round(h, 3), round(w - .7, 1), 3.6])
        x, z, h = side(i, t + d * 8.3, -d, -w / 4 if w >= 5 else -w / 2); marks.append([12, round(x, 2), round(z, 2), round(h, 3), round(w / 2 - .3 if w >= 5 else w - .6, 2), .35])
        for e_ in (1, -1):   # 兩邊的護欄，把圍籬和路口之間封起來
            a_ = side(i, t + d * 2.3, e_, .35); b_ = side(i, t + d * 6., e_, .35); gear.append(['g', round((a_[0] + b_[0]) / 2, 2), round((a_[1] + b_[1]) / 2, 2), round(math.atan2(b_[1] - a_[1], b_[0] - a_[0]), 3), round(math.hypot(b_[0] - a_[0], b_[1] - a_[1]), 1)])
        if 4.4 <= w < 9 and d * e_:   # 限高門
            for u_ in (17, 22, 13):
                if not 0 < t + d * u_ < geo[i].length: continue
                pp = [side(i, t + d * u_, e, .5) for e in (1, -1)]
                if all(min([geo[j].distance(Point(q[:2])) - L[j][1] / 2 for j in RXT.query(Point(q[:2]).buffer(9))] + [9]) > .35 and not len(HT.query(Point(q[:2]), predicate='intersects')) for q in pp): gear.append(['h', round((pp[0][0] + pp[1][0]) / 2, 2), round((pp[0][1] + pp[1][1]) / 2, 2), round(pp[0][2], 3), round(w + 1, 1)]); break
        cuts.append([round(x0_, 1), round(z0_, 1), 9.5])
near_sig = lambda q, m: any(math.hypot(q[0] - s[0], q[1] - s[1]) < m for s in sig)
S2 = [s for s in S2 if not (s[3] == 'S' and near_sig(s, 26))]; stops = [s for s in stops if not near_sig(s, 20)]
lamps = [p for p in lamps if not any(math.hypot(p[0] - q[0], p[1] - q[1]) < 5 for q in lights)]; poles = [[p for p in r if not any(math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5 for q in lights)] for r in poles]; poles = [r for r in poles if r]; print('電線', len(poles), '串，路口牽起來', tie())
# ---- 車子走的路網：點和點之間一段一段
net = [[], []]; NI = {}
def nid(u):
    if u not in NI: NI[u] = len(net[0]); q = XY[u]; net[0].append([round(float(q[0]), 1), round(float(q[1]), 1), next((n for n, s in enumerate(sig) if u < len(cross) and math.hypot(q[0] - s[0], q[1] - s[1]) < 12), -1)])
    return NI[u]
for i in on:
    if L[i][1] < 5.8: continue
    for (s, u), (t, v) in zip(on[i], on[i][1:]):
        if t - s < 3: continue
        g = shapely.ops.substring(geo[i], s, t).simplify(.15); net[1].append([nid(u), nid(v), L[i][1], L[i][0], [[round(a, 1), round(b, 1)] for a, b in g.coords]])
# ---- 路邊停車：鄉下不畫停車格（2027-01-02 齋主），車靠著白線停；下面的 8、9 只用來排位置，寫檔時拿掉（路口 11 公尺內是紅線），只停有房子的那一側，門口、平交道、橋上不停
park = []; PKT = []
import random; RN = random.Random(7)
BR = [LineString([G(p) for p in q]) for q in [b.get('P', []) for b in D.get('bridges', [])] if len(q) > 1] if isinstance(D.get('bridges'), list) and D.get('bridges') and isinstance(D['bridges'][0], dict) else []
WTB = unary_union([g.buffer(w + 6) for g, w in water]); CK = cKDTree(np.array([c[:2] for c in cuts])); AP = cKDTree(np.array([a[:2] for a in aprons])) if aprons else None; railb = unary_union([g.buffer(16) for g in RAIL])
for i, l in enumerate(L):
    if l[0] not in ('p', 'c', 'x', 'st', 'main') or l[1] < 5.8 or geo[i].length < 40: continue
    one = l[1] < 8.6; lim = .62 if l[0] in ('st', 'main') else .3; s = 8.
    while s < geo[i].length - 8:
        s += 6.1; sd = (1 if (int(s // 90) + i) % 2 else -1,) if one else (1, -1)
        for d in sd:
            if RN.random() > lim: continue
            off = -1.05 if l[0] != 'p' else -.55; x, z, h = side(i, s, d, off); q = Point(x, z)
            if not any(FP[j].distance(q) < 16 for j in HT.query(q.buffer(16))) or any(FP[j].distance(q) < 1.5 for j in HT.query(q.buffer(2))): continue
            if any(math.hypot(cuts[j][0] - x, cuts[j][1] - z) < cuts[j][2] + 12 for j in CK.query_ball_point([x, z], 40)) or any(math.hypot(c[0] - x, c[1] - z) < 14 for c, _ in cross): continue
            if WTB.contains(q) or railb.contains(q) or AP is not None and AP.query([x, z])[0] < 5 or ZK is not None and ZK.query([x, z])[0] < 9 or any(geo[j].distance(q) < L[j][1] / 2 + 1.5 for j in T.query(q.buffer(6)) if j != i and L[j][0] != 'trail'): continue
            mo = RN.random() < .28; marks.append([9 if mo else 8, round(x, 2), round(z, 2), round(h, 3), 2., 5.9]); (RN.random() < .62) and park.append([round(x, 1), round(z, 1), round(h, 2), 1 if mo else 0])
def mbox(x, z, h, w, n):
    c, s_ = math.cos(h), math.sin(h); return Polygon([(x + c * b * n - s_ * u * w, z + s_ * b * n + c * u * w) for u, b in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))])
ORDER = {12: 0, 0: 1, 7: 2, 3: 3, 4: 3, 5: 3, 2: 3, 1: 5, 6: 6, 9: 8, 8: 9}; KEEP = [mbox(q[0] - math.cos(q[2]) * 1.5, q[1] - math.sin(q[2]) * 1.5, q[2], q[3], 7) for q in zebra]; n0_ = len(marks); out = []; SB = [mbox(q[0] - math.cos(q[2]) * 2.4, q[1] - math.sin(q[2]) * 2.4, q[2], q[3], 6) for q in stops]; GR = {}
def hits(b):
    c = b.centroid; k0, k1 = int(c.x // 20), int(c.y // 20); return any(b.intersects(o) for a_ in (-1, 0, 1) for b_ in (-1, 0, 1) for o in GR.get((k0 + a_, k1 + b_), ()))
def put_(b): c = b.centroid; GR.setdefault((int(c.x // 20), int(c.y // 20)), []).append(b)
for b in KEEP + SB: put_(b)
for m in sorted(marks, key=lambda m: ORDER.get(m[0], 7)):
    b = mbox(*m[1:6]).buffer(.15 if m[0] in (8, 9) else .8 if m[0] in (1, 6) else 0)
    if m[0] in (8, 9): b = mbox(m[1], m[2], m[3], m[4], m[5] - .3)
    if m[0] in (1, 6, 8, 9) and any(math.hypot(c[0] - m[1], c[1] - m[2]) < (10 if m[0] > 7 else 16) + 3 for c, _ in cross): continue
    if m[0] not in (0, 12, 7) and hits(b): continue
    out.append(m); put_(b)
print('標線', n0_, '拿掉', n0_ - len(out)); marks = out; MK = {(round(m[1], 1), round(m[2], 1)) for m in marks if m[0] in (8, 9)}; park = [q for q in park if (q[0], q[1]) in MK]
stops = [q for k, q in enumerate(stops) if not any(mbox(q[0], q[1], q[2], q[3], 2).intersects(z) for z in KEEP)]
# 圳：平地上的水泥溝。過路的地方是涵洞（路兩邊有矮欄杆），聚落裡加蓋
canal = []; culv = []; RBF = [(g.buffer(l[1] / 2 + .3, cap_style='flat'), g, l) for g, l in zip(geo, L) if l[0] != 'trail']; RBT = STRtree([q[0] for q in RBF]); PBT = STRtree(PADG)
for c, hw in plan.CANALS:
    wide = c.buffer(hw + .5); ob = [RBF[j][0].buffer(hw + .45) if RBF[j][1].distance(c) > .01 else RBF[j][0].buffer(.25) for j in RBT.query(wide, predicate='intersects')] + [PADG[j].buffer(.5) for j in PBT.query(wide, predicate='intersects')] + [FP[j].buffer(hw + .6) for j in HT.query(wide, predicate='intersects')] + [q.buffer(6.5) for q in RAIL]
    g = c.difference(unary_union(ob + [plan.Z.buffer(4), plan.big_w.buffer(-11), BOX.buffer(20)]))
    for q in getattr(g, 'geoms', [g]):
        if q.geom_type == 'LineString' and q.length > 6:
            n_ = max(1, round(q.length / 90)); canal += [[hw] + [round(float(v), 2) for p in shapely.ops.substring(q, k / n_, (k + 1) / n_, normalized=True).simplify(.08).coords for v in p] for k in range(n_)]
    for j in RBT.query(c, predicate='intersects'):
        _, g, l = RBF[j]; x = g.intersection(c)
        for q in getattr(x, 'geoms', [x]):
            if q.is_empty or q.geom_type != 'Point' or plan.Z.contains(q): continue
            t = g.project(q); v = tang(g, t); u = tang(c, c.project(q)); sn = max(.35, abs(u[0] * v[1] - u[1] * v[0])); n = np.array([-v[1], v[0]])
            for d in (1, -1):
                e = np.array([q.x, q.y]) + n * d * (l[1] / 2 + .12); k = (u @ v) / (u @ n) if abs(u @ n) > .3 else 0; e = e + v * k * d * (l[1] / 2); pe = Point(e)
                if any(PADG[a].distance(pe) < .1 for a in PBT.query(pe)) or any(RBF[a][0].contains(pe) and RBF[a][1] is not g for a in RBT.query(pe)): continue
                culv.append([round(float(e[0]), 2), round(float(e[1]), 2), round(math.atan2(v[1], v[0]), 3), round((2 * hw + 1.6) / sn, 1)])
print('圳', len(canal), '段', '涵洞欄杆', len(culv))
CB_ = unary_union([c.buffer(hw + .55) for c, hw in plan.CANALS]); shapely.prepare(CB_); d2_ = []   # 路邊的小溝碰到圳就停
for d in dit:
    g = LineString(np.array(d).reshape(-1, 2))
    if not CB_.intersects(g): d2_.append(d); continue
    x = g.difference(CB_); d2_ += [[round(float(v), 2) for p in q.coords for v in p] for q in getattr(x, 'geoms', [x]) if q.geom_type == 'LineString' and q.length > 3]
dit = d2_
# 鐵道兩旁：0 水泥護欄（聚落、路旁）、1 綠色網籬（車站前後）、2 矮水泥樁（田間）；平交道空出來
fence = []; STN = [Point(G([q[1], q[2]])) for q in D['rail']['stations']]; RALL = unary_union([b for b, g, l in RBF if RAILGU.distance(g) < 30]); SETT = plan.Z.buffer(22); shapely.prepare(SETT); NRF = unary_union([g for b, g, l in RBF if RAILGU.distance(g) < 30]); shapely.prepare(NRF)
for r_ in RAILG:
    for o in (5.8, -5.8):
        ln = r_.offset_curve(o).difference(RALL.buffer(.9)).difference(BOX)
        for q in getattr(ln, 'geoms', [ln]):
            if q.geom_type != 'LineString' or q.length < 4: continue
            n = max(1, round(q.length / 24)); run = None
            for k in range(n):
                c = shapely.ops.substring(q, k / n, (k + 1) / n, normalized=True); m = c.interpolate(.5, normalized=True); st_ = min(m.distance(s_) for s_ in STN); ty = -1 if st_ < 64 else 1 if st_ < 190 else 0 if SETT.contains(m) or NRF.distance(m) < 17 else 2
                if run and run[0] == ty: run[1] += list(c.coords)[1:]
                else:
                    if run and run[0] >= 0: fence.append(run)
                    run = [ty, list(c.coords)]
            if run and run[0] >= 0: fence.append(run)
fence = [[t] + [round(float(v), 1) for p in LineString(P).simplify(.1).coords for v in p] for t, P in fence]; print('鐵道圍籬', collections.Counter(f[0] for f in fence), round(sum(LineString(np.array(f[1:]).reshape(-1, 2)).length for f in fence)))
# ---- 變電箱：台電放在路邊的配電箱（k=0 大的變壓器箱、1 小的開關箱），背對房子、面向路；不擋門口、路口、停車位和牌子
elec = []; EP = cKDTree(np.array([s[:2] for s in S2] + [q[:2] for r in poles for q in r] + [q[:2] for q in park] + [q[:2] for q in lights] + [q[:2] for q in lamps]))
for i, l in enumerate(L):
    if l[0] not in ('p', 'c', 'x', 'st', 'main') or geo[i].length < 50: continue
    for s0 in np.arange(35, geo[i].length - 15, 150 if l[0] in ('st', 'main') else 190):
        hit = False
        for t in (0, 6, -6, 12, -12, 18, 24, -18):
            for d in (1, -1) if int(s0) % 2 else (-1, 1):
                x, z, h = side(i, s0 + t, d, 1.35); q = Point(x, z)
                if not any(FP[j].distance(q) < 28 for j in HT.query(q.buffer(28))) or not free(x, z, 1.25) or not clear(x, z) or any(geo[j].distance(q) < L[j][1] / 2 + 1.05 for j in T.query(q.buffer(6)) if j != i and L[j][0] != 'trail'): continue
                if EP.query([x, z])[0] < 2.6 or island(i, x, z, h, d) or AP.query([x, z])[0] < 4.5 or any(math.hypot(c[0] - x, c[1] - z) < 11 for c, _ in cross) or WTB.contains(q) and l[0] != 'x' or railb.contains(q) or any(math.hypot(e[0] - x, e[1] - z) < 90 for e in elec): continue
                elec.append([round(x, 1), round(z, 1), round(h, 2), 1 if RN.random() < .3 else 0]); hit = True; break
            if hit: break
# ---- 鄉鎮的路邊：公車站、反射鏡、護欄、消防栓、郵筒、土地公廟（旁邊一棵大榕樹）、溫室、抽水寮
furn = {k: [] for k in ('bus', 'mirror', 'rail', 'hyd', 'post', 'shrine', 'gh', 'pump')}; busy = [tuple(e[:2]) for e in elec]
def spot(i, s, d, off, m, apart, lst, road_m=.5):
    """路邊一個空位：離房子 m 公尺、不在別條路上、不擋門口和牌子；和同類隔 apart 公尺"""
    if not 1 < s < geo[i].length - 1: return None
    x, z, h = side(i, s, d, off); q = Point(x, z)
    if not free(x, z, m) or not clear(x, z) or any(geo[j].distance(q) < L[j][1] / 2 + m + road_m - .5 for j in T.query(q.buffer(8 + m)) if j != i and L[j][0] != 'trail'): return None
    if EP.query([x, z])[0] < m + .9 or AP.query([x, z])[0] < m + 2.2 or island(i, x, z, h, d) or WTB.contains(q) and m > .8 or railb.contains(q) or q.within(BOX) or any(math.hypot(b[0] - x, b[1] - z) < m + 1.5 for b in busy) or any(math.hypot(b[0] - x, b[1] - z) < apart for b in lst): return None
    return [round(x, 1), round(z, 1), round(h, 2)]
TAG = [h[6] for h in houses]; rows = lambda i, a, b: np.arange(a, geo[i].length - a / 2, b)
HK = cKDTree(np.array([h[:2] for h in houses])); near_house = lambda x, z, r: [j for j in HK.query_ball_point([x, z], r + 7)]; shapely.prepare(WTB); shapely.prepare(railb); shapely.prepare(BOX)
for i, l in enumerate(L):
    if l[0] in ('p', 'c', 'x'):
        for s in rows(i, 60, 45):
            p = geo[i].interpolate(s); nb = near_house(p.x, p.y, 55)
            if len(nb) < 4: continue
            for d in (1, -1):
                q = spot(i, s, d, 1.5, 1.1, 420, [b for b in furn['bus'] if b[4] == d]); nm = next((TAG[j] for j in nb if TAG[j]), '')
                if q and nm: big = free(q[0], q[1], 2.4) and sum(b[3] for b in furn['bus']) < len(furn['bus']) * .6 + 1; furn['bus'].append(q + [1 if big else 0, d, re.sub('（.*?）', '', nm)]); busy.append(tuple(q[:2]))
    if l[0] in ('st', 'main', 'x', 'p', 'c', 'lane'):
        for s in rows(i, 18, 30):
            p = geo[i].interpolate(s)
            if len(near_house(p.x, p.y, 30)) < 5: continue
            for d in (1, -1):
                q = spot(i, s, d, .7, .35, 130, furn['hyd'])
                if q: furn['hyd'].append(q); busy.append(tuple(q[:2])); break
                q = spot(i, s, d, .8, .6, 700, furn['post']) if l[0] != 'lane' else None
                if q: furn['post'].append(q); busy.append(tuple(q[:2])); break
    if l[0] in ('farm', 'x', 'lane') and geo[i].length > 50:
        for s in rows(i, 20, 24):
            for d in (1, -1):
                x, z, h = side(i, s, d, 4.6)
                if lu_at(x, z) not in CROP or len(near_house(x, z, 130)) < 3 or any(FP[j].distance(Point(x, z)) < 8 for j in HT.query(Point(x, z).buffer(8))): continue
                q = spot(i, s, d, 4.6, 3.6, 640, furn['shrine'], 1)
                if q: furn['shrine'].append(q); busy += [tuple(q[:2]), (q[0] + math.cos(h) * 5, q[1] + math.sin(h) * 5)]; break
RQ = random.Random(66)
for p, ids in cross:   # 巷口看不到來車的地方立反射鏡
    if any(L[i][0] in ('p', 'c', 'main') for i in ids) or len(near_house(p[0], p[1], 16)) < 2: continue
    i = ids[0]; s = geo[i].project(Point(p)); ok = None
    for t in (4.5, -4.5, 6, -6):
        for d in (1, -1):
            x, z, h = side(i, s + t, d, .5)
            if 0 < s + t < geo[i].length and free(x, z, .2) and clear(x, z) and EP.query([x, z])[0] > 1 and not any(math.hypot(m[0] - x, m[1] - z) < 45 for m in furn['mirror']): ok = [round(x, 1), round(z, 1), round(math.atan2(p[1] - z, p[0] - x), 2)]; break
        if ok: break
    if ok: furn['mirror'].append(ok)
EDGE = [(g, w) for g, w in water if w > 4]; ET = STRtree([g for g, _ in EDGE]); WE = unary_union([g.buffer(w / 2 + 14) for g, w in EDGE]); shapely.prepare(WE)
for i, l in enumerate(L):   # 護欄：大路貼著溪溝的那一側
    if l[0] not in ('p', 'c', 'x', 'farm') or not WE.intersects(geo[i]): continue
    for d in (1, -1):
        for s in np.arange(2, geo[i].length - 2, 4.):
            x, z, h = side(i, s, d, .45); q = Point(x, z)
            if not WE.contains(q): continue
            o = Point(x - math.sin(h) * 7, z + math.cos(h) * 7)
            if not clear(x, z) or not any(EDGE[j][0].distance(o) < EDGE[j][1] / 2 + 5 for j in ET.query(o.buffer(14))) or any(EDGE[j][0].distance(q) < EDGE[j][1] / 2 + .3 for j in ET.query(q.buffer(12))): continue
            furn['rail'].append([round(x, 1), round(z, 1), round(h, 2)])
RG_ = np.random.default_rng(88)
for c in D['places']['centres'].values():   # 溫室、網室：村子外圍的田裡，順著路排，一組三到六座
    for _ in range(26):
        a, r = RG_.uniform(0, 6.28), RG_.uniform(160, 620); x, z = G(c); x += r * math.cos(a); z += r * math.sin(a); q = Point(x, z)
        if lu_at(x, z) not in CROP or q.within(BOX) or any(math.hypot(g[0] - x, g[1] - z) < 260 for g in furn['gh']): continue
        j = T.nearest(q); s = geo[j].project(q); x1, z1, h = side(j, s, 1, 0); n = int(RG_.integers(3, 7)); ln = float(RG_.choice([24, 30, 40])); f = foot(x, z, h, n * 7.4, ln, 2)
        if any(FP[k].intersects(f) for k in HT.query(f)) or any(geo[k].distance(f) < L[k][1] / 2 + 1.5 for k in T.query(f.buffer(5))) or f.intersects(WALL) or f.distance(rails) < 10: continue
        furn['gh'].append([round(x, 1), round(z, 1), round(h, 2), n, ln, int(RG_.random() < .35)])
for i, l in enumerate(L):
    if l[0] != 'farm': continue
    for s in rows(i, 40, 90):
        q = spot(i, s, 1, 2.2, 1.4, 520, furn['pump'])
        if q and lu_at(q[0], q[1]) in CROP: furn['pump'].append(q); break
print('路邊', {k: len(v) for k, v in furn.items()}); print('變電箱', len(elec)); print('紅綠燈路口', len(sig), '燈', len(lights), '斑馬線', len(zebra), '路網', len(net[0]), len(net[1]), '路邊停車', len(park))
json.dump({'lights': lights, 'zebra': zebra, 'sig': sig, 'net': net, 'park': park, 'elec': elec, 'furn': furn}, open('/tmp/douan-traffic.json', 'w'), separators=(',', ':'))

print('路口', len(cross), '標線缺口', len(cuts), '停止線', len(stops), '路牌', collections.Counter(s[3] for s in S2), '電線桿', sum(p[3] != 2 for r in poles for p in r))
# 小路畫到大路的路邊為止，不從大路底下穿過去
RK = {'p': 0, 'c': 1, 'x': 2, 'main': 3, 'st': 4, 'lane': 5, 'farm': 5, 'path': 6, 'stair': 7, 'trail': 7}; BF = [g.buffer(max(.5, l[1] / 2 - .05), cap_style='flat') for g, l in zip(geo, L)]; BT = STRtree(BF); DRAW = []
for i, (k, w, n, P) in enumerate(L):
    hit = [BF[j] for j in BT.query(geo[i], predicate='intersects') if RK[L[j][0]] < RK[k]]; g = geo[i].difference(unary_union(hit)) if hit else geo[i]
    if k == 'path' and not g.is_empty:   # 擠不過去的牆縫不畫路
        near_ = [FP[j].buffer(w / 2 - .02, join_style=2) for j in HT.query(g.buffer(w))]; g = g.difference(unary_union(near_)) if near_ else g
    for q in getattr(g, 'geoms', [g]):
        if q.length > 1: DRAW.append([k, w, n, list(q.coords)])
rnd = lambda v, k=1: [round(float(q), k) for q in v]
# 最後檢查：桿子、路燈、路牌不能立在路面上（路口的圓角常常蓋過去），往最近的路邊挪；挪不開就不要
SURF = [q[0].buffer(-.3) for q in RBF] + PADG; SFT = STRtree(SURF); nmv = ndl = 0
def nudge(x, z):
    p = Point(x, z); hit = SFT.query(p, predicate='intersects')
    if not len(hit): return x, z
    u = unary_union([SURF[j] for j in SFT.query(p.buffer(14), predicate='intersects')]); best = None
    for q in getattr(u, 'geoms', [u]):
        if not q.contains(p): continue
        for r in [q.exterior] + list(q.interiors):
            a = r.interpolate(r.project(p)); d = a.distance(p)
            if d < 6.5 and (best is None or d < best[0]): best = (d, a)
    if not best: return None
    k = (best[0] + .6) / max(best[0], .01); q = Point(x + (best[1].x - x) * k, z + (best[1].y - z) * k)
    return None if len(SFT.query(q, predicate='intersects')) or len(HT.query(q, predicate='intersects')) else (round(q.x, 1), round(q.y, 1))
def sweep(Q):
    global nmv, ndl; out = []
    for q in Q:
        r = nudge(q[0], q[1])
        if r is None: ndl += 1; continue
        if r[0] != q[0] or r[1] != q[1]: nmv += 1; q = [*r, *q[2:]]
        out.append(q)
    return out
poles = [r for r in map(sweep, poles) if len(r) > 1]; lamps = sweep(lamps); S2 = sweep(S2); print('桿子、路燈、路牌離開路面：挪', nmv, '拿掉', ndl)
import housestyle; houses = [[*h[:8], q] if q else list(h[:8]) for h, q in zip(houses, housestyle.style(houses, DRAW))]   # 每一棟蓋成哪一種
WJ = {'lines': [[k, w, n, [rnd(p) for p in P]] for k, w, n, P in DRAW], 'houses': houses, 'aprons': [rnd(a, 2) for a in aprons], 'cuts': cuts, 'stops': stops, 'signs': S2, 'poles': poles, 'n0': n0, 'pads': pads, 'dit': dit, 'lamps': lamps, 'marks': marks, 'canal': canal, 'gear': gear, 'culv': culv, 'fence': fence, 'cansrc': [rnd(c.coords[:] and [v for p in c.coords for v in p]) for c in plan.CANSRC], 'faces': [[[round(float(v), 1) for c in f[0].exterior.coords[:-1] for v in c], f[1], round(float(f[2]), 4)] for f in plan.FACES]}
import ditches; WJ['marks'] = [m for m in marks if m[0] not in (8, 9)]; LJ = '/tmp/douan-lots.json'; WJ['dit'], g_ = ditches.build(WJ, {'furn': furn, 'elec': elec}, json.load(open(LJ)) if os.path.exists(LJ) else {'lots': [], 'schools': []}); WJ['gear'] = gear + g_
json.dump(WJ, open('/tmp/douan-ways.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if os.environ.get('VIEW'):   # VIEW=x0,z0,公尺,檔名：畫一塊來檢查
    x0, z0, R, fn = os.environ['VIEW'].split(','); x0, z0, R = float(x0), float(z0), float(R); q = 1100 / R; im = Image.new('RGB', (1100, 1100), '#a9b27a'); dr = ImageDraw.Draw(im); P = lambda p: ((p[1] - z0) * q, (x0 + R - p[0]) * q)
    for a in aprons: dr.polygon([P(p) for p in foot(a[0], a[1], a[2], a[3], a[4]).exterior.coords], fill='#c9c4b4')
    for l in sorted(L, key=lambda l: l[1]): dr.line([P(p) for p in l[3]], fill={'path': '#77706a', 'trail': '#8a6a40', 'farm': '#6a6a6a'}.get(l[0], '#4a4a4c'), width=max(1, int(l[1] * q)), joint='curve')
    for f in FP: dr.polygon([P(p) for p in f.exterior.coords], fill='#b5533c')
    for r in poles: [dr.ellipse([P(p)[0] - 2, P(p)[1] - 2, P(p)[0] + 2, P(p)[1] + 2], fill='black') for p in r]
    for s in S2: dr.rectangle([P(s)[0] - 3, P(s)[1] - 3, P(s)[0] + 3, P(s)[1] + 3], fill={'B': '#0a8a3a', 'D': '#00ff66', 'S': 'red', 'W': 'yellow', 'L': 'orange', 'K': 'white', 'R': 'blue', 'M': 'cyan', 'T': 'magenta'}[s[3]])
    im.save(fn)
