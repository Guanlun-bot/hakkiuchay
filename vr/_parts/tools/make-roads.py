#!/usr/bin/env python3
"""斗安的路（/tmp/douan-ways.json，中間檔，不進 git）：路面寬度、每棟房子通到路上的小路、門前水泥地、路口、電線桿、路牌的位置。

門牌用推定圖每棟房子原有的地址。make-near.py、make-town.py 都讀這個檔，所以順序是 make-roads → make-near → make-town。
用法：python3 vr/_parts/tools/make-roads.py        （需要 numpy、scipy、numba、shapely、pypinyin；約一分鐘）
依據：推定圖的路網；標線與標誌照《道路交通標誌標線號誌設置規則》。公路編號在 _data/vr.yml 的 road.routes（後台可改；改編號不用重跑，改起點公里才要）。
座標是遊戲座標（+x 北、+z 東，公尺）。
"""
import heapq, json, math, os, re, sys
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

# ---- 房子：店屋、街屋、平房的門面朝最近的路
raw = [LineString([G(p) for p in r['P']]) for r in D['roads']] + [LineString([G(p) for p in s['P']]) for s in D['streets'] if s['kind'] != 'stair'] + [LineString([G(p) for p in f['P']]) for f in D['farm']]
RT = STRtree(raw); houses = []; FP = []
def foot(x, z, a, w, d, m=0):
    c, s = math.cos(a), math.sin(a); w, d = w / 2 + m, d / 2 + m; return Polygon([(x + c * v - s * u, z + s * v + c * u) for v, u in ((d, w), (d, -w), (-d, -w), (-d, w))])
for b in D['buildings']:
    if b[6] == '學鳩齋': continue
    x, z = G(b); a = math.atan2(math.cos(b[3]), -math.sin(b[3])); w, d = b[4] * 1000, b[5] * 1000
    if b[2] in ('shop', 'row', 'ami', 'j', 'back', 'ch', 'pub', 'sch', 'st', 'dorm', 'farm'):
        p = Point(x, z); g = raw[RT.nearest(p)]; q = g.interpolate(g.project(p)); r = p.distance(q)
        if .1 < r < 40 and math.cos(a) * (q.x - x) + math.sin(a) * (q.y - z) < -.7 * r: a += math.pi if a <= 0 else -math.pi
    houses.append([round(x, 1), round(z, 1), b[2], round(a, 3), round(w, 1), round(d, 1), b[6], b[7]]); FP.append(foot(x, z, a, w, d))
HT = STRtree(FP)

# ---- 路：寬度照等級；街巷不壓到房子，巷弄到門口為止
L = []
def spikes(P):
    """推定圖有些巷子的頭尾先衝過頭再折回來，變成細長的三角形：折角小於 78 度的地方改成直接接過去"""
    for _ in range(4):
        for i in range(1, len(P) - 1):
            u, v = P[i - 1] - P[i], P[i + 1] - P[i]; q = np.hypot(*u) * np.hypot(*v)
            if q and u @ v / q < math.cos(math.radians(78)): continue
            if i > len(P) / 2: return spikes(P[::-1])[::-1] if len(P) - 1 - i < i else P
            rest = P[i + 1:]; P = np.vstack([P[:1], rest[int(np.hypot(*(rest - P[0]).T).argmin()):]]); break
        else: break
    return P
def put(P, w, k, name):
    P = spikes(np.array([G(p) for p in P]))
    if len(P) < 2: return
    g = LineString(P)
    if k in ('st', 'main', 'lane'):
        ds = [g.distance(FP[i]) for i in HT.query(g.buffer(w / 2 + 1)) if g.distance(FP[i]) > 1.6]
        if ds: w = max({'lane': 3.2}.get(k, 5.), min(w, 2 * float(np.percentile(ds, 8)) - .5))
    parts = [g]
    if k in ('path', 'lane', 'st', 'main', 'farm'):
        hit = [FP[i].buffer(.3) for i in HT.query(g.buffer(.5))]
        if hit: c = g.difference(unary_union(hit)); parts = list(c.geoms) if isinstance(c, MultiLineString) else [c]
    for q in parts:
        if q.length > 3 and not q.is_empty: L.append([k, round(w, 1), name, [list(p) for p in q.coords]])
for r in D['roads']: put(r['P'], {'p': 10., 'c': 7.5, 'x': 6.5, 'f': 4.5}[r['cls']], {'f': 'farm'}.get(r['cls'], r['cls']), r['name'])
for s in D['streets']: put(s['P'], max(2.6, s['w'] * 1000), s['kind'], s['name'])
for f in D['farm']: put(f['P'], 3.6, 'farm', f['name'])
for t in D['trails']: put(t, 1.6, 'trail', '')
# 差幾公尺沒接上的路頭接起來
geo = [LineString(l[3]) for l in L]; T = STRtree(geo); n = 0
for i, l in enumerate(L):
    if l[0] in ('trail', 'stair'): continue
    for e in (0, -1):
        p = Point(l[3][e]); best = None
        for j in T.query(p.buffer(16)):
            if j == i or L[j][0] in ('trail', 'stair'): continue
            d = geo[j].distance(p)
            if d > .8 and d < L[j][1] / 2 + (9 if l[0] in 'pcx' or l[0] in ('st', 'main', 'farm') else 3) and (best is None or d < best[0]): best = (d, j)
            if d <= .8: best = None; break
        if best:
            q = geo[best[1]].interpolate(geo[best[1]].project(p)); s = LineString([p, q])
            if not any(s.intersects(FP[k]) for k in HT.query(s)): l[3].insert(0, [q.x, q.y]) if e == 0 else l[3].append([q.x, q.y]); n += 1
print('路', len(L), '接上路頭', n)

# ---- 路為主：房子壓到路或鐵道就移開幾公尺，移不開才縮小
RJ = json.load(open(os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/地景高度圖', '鐵道縱斷面.json'))); RAIL = [LineString([G(p) for p in RJ[k]]) for k in ('山海線', '縱貫線')]; rails = unary_union([g.buffer(6.2) for g in RAIL]); shapely.prepare(rails)
EAVE = {'tem': .1, 'ch': .04}   # 屋簷、台階伸出去的比例
def body(h): return foot(h[0], h[1], h[3], h[4] * (1 + EAVE.get(h[2], .03)), h[5] * (1 + EAVE.get(h[2], .03)), .35)
HARD = [(LineString(l[3]).buffer(l[1] / 2, cap_style='flat'), l) for l in L if l[0] not in ('path', 'trail')]; HB = STRtree([q[0] for q in HARD]); moved = shrunk = 0; stuck = []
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
for l in L:
    if l[0] == 'path' and len(l[3]) > 1:
        g = LineString(l[3]); cut = unary_union([FP[j].buffer(.3) for j in HT.query(g.buffer(1))]); c = g.difference(cut) if not cut.is_empty else g; c = max(getattr(c, 'geoms', [c]), key=lambda q: q.length)
        if c.length > 2: l[3] = [list(p) for p in c.coords]; m = shapely.ops.substring(c, min(1.5, c.length / 3), max(c.length - 1.5, c.length * 2 / 3)); d = min([m.distance(FP[j]) for j in HT.query(c.buffer(l[1]))] + [99]); l[1] = round(max(.7, min(l[1], 2 * d - .15)), 1)

# ---- 離路遠的房子：從大門沿空地走到最近的路，繞開房子和水；轉彎越少越好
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
water = [(LineString([G(p) for p in P]), w) for P, w in [(P, 9) for P in D['water']['main']] + [(D['water']['nc'], 5)] + [(c, 2) for c in D['water']['canals']]]; WT = STRtree([w[0] for w in water])
ROAD = [l for l in L if l[0] not in ('trail',)]; rg = [LineString(l[3]) for l in ROAD]; aprons = []; todo = []
RTREE = STRtree(rg)
def nearest(p, R=140):
    best = (1e9, None)
    for j in RTREE.query(p.buffer(R)):
        d = rg[j].distance(p) - ROAD[j][1] / 2
        if d < best[0]: best = (d, j)
    return best
for i, (x, z, t, a, w, d, _, _) in enumerate(houses):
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
    P = [(x + (p[0] + .5) * S - R, z + (p[1] + .5) * S - R) for p in path[::-1]]; end = Point(P[-1]); near = min([(rg[k].distance(end), rg[k]) for k in RTREE.query(end.buffer(20))] + [(l.distance(end), l) for l in done if l.distance(end) < 20], key=lambda q: q[0])[1]; q = near.interpolate(near.project(end))
    g = LineString([(x + c * (d / 2 + .2), z + s * (d / 2 + .2))] + P + [(q.x, q.y)]).simplify(1.3); C = np.array(g.coords)
    for _ in range(2):   # 轉角磨圓
        if len(C) > 2: C = np.vstack([C[:1]] + [np.array([C[k] * .75 + C[k + 1] * .25, C[k] * .25 + C[k + 1] * .75]) for k in range(len(C) - 1)] + [C[-1:]])
    g = LineString(C).simplify(.12); done.append(g); added.append(g.length); L.append(['path', fit(C, 3. if t in ('fac', 'sch', 'pub', 'tem', 'bar', 'shed') else 2.6, i), '', [list(p) for p in g.coords]])
print('補小路', len(added), '條，中位 %.0f、最長 %.0f 公尺；找不到路 %d；門前水泥地 %d' % (np.median(added), max(added), lost, len(aprons)))

if os.environ.get('LOST'): print([h[:3] + h[7:] for h in LOST])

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
def clear(x, z, skip=()):
    p = Point(x, z); return free(x, z) and not rails.contains(p) and all(geo[k].distance(p) > L[k][1] / 2 + .25 for k in T.query(p.buffer(7)) if L[k][0] != 'trail')
def side(i, s, d, off=1.1):
    """沿路 i、里程 s、行進方向 d（±1）的右側路邊：座標與行進方向"""
    g = geo[i]; s = min(max(s, 0), g.length); a, b = g.interpolate(max(0, s - 2)), g.interpolate(min(g.length, s + 2)); v = np.array([b.x - a.x, b.y - a.y]) * d; v /= np.hypot(*v) or 1; p = g.interpolate(s); o = L[i][1] / 2 + off; return p.x - v[1] * o, p.y + v[0] * o, math.atan2(v[1], v[0])
def post(i, s, d, kind, data, tries=(0, 8, -8, 16, 24, -16)):
    for t in tries:
        if not 0 <= s + t * d <= geo[i].length: continue
        x, z, h = side(i, s + t * d, d)
        gap = 4 if kind in 'KS' else 16
        if clear(x, z) and not any(q[3] not in ('B', 'K') and math.hypot(q[0] - x, q[1] - z) < (30 if kind in 'DMT' or q[3] in 'DMT' else gap) and math.cos(q[2] - h) > .5 for q in signs[-400:]): signs.append([round(x, 1), round(z, 1), round(h, 3), kind, data]); return True
    return False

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
        if rank[L[i][0]] == top or L[i][1] < 3.4 or top > 2: continue
        for v, d, s in heading(i, p, 14):
            o = max(wide[j] for j in major) + 2.5; x, z = p + v * o; h = math.atan2(-v[1], -v[0]); stops.append([round(x, 1), round(z, 1), round(h, 3), L[i][1]])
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

# ---- 電線桿：沿路左側，約 42 公尺一支；街上和省道的桿上有路燈
poles = []; PK = {}; SG = cKDTree(np.array([q[:2] for q in signs]))
for i, l in enumerate(L):
    k = l[0]
    if k not in ('p', 'c', 'x', 'st', 'main', 'lane', 'farm') or k == 'farm' and not l[2].endswith('路') or geo[i].length < 60: continue
    run = []; step = 42.
    for s in np.arange(12, geo[i].length - 6, step):
        ok = False
        for t in (0, 5, -5, 9):
            x, z, h = side(i, s + t, -1, .75)
            c = (round(x / 14), round(z / 14))
            if clear(x, z) and SG.query([x, z])[0] > 4 and not any((c[0] + a, c[1] + b) in PK for a in (-1, 0, 1) for b in (-1, 0, 1)): ok = True; break
        if ok: PK[c] = 1; run.append([round(x, 1), round(z, 1), round(h, 2), 1 if k in ('st', 'main', 'p') or len(run) % 3 == 1 else 0])
        elif run: poles.append(run); run = []
    if run: poles.append(run)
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
        o = [L[j][1] / 2 for u, j in arms if abs(u @ v) < .8] or [5]; R = max(o) + 1.2; w = L[i][1]; h = math.atan2(-v[1], -v[0]); ph = 0 if abs(v @ main) > .75 else 1; r = np.array([v[1], -v[0]])   # r＝開進路口的人的右手邊
        x, z = p + v * (R + 1.7); zebra.append([round(x, 1), round(z, 1), round(h, 3), round(w, 1)]); cuts.append([round(p[0], 1), round(p[1], 1), round(R + 4.6, 1)])
        for a, b in ((-R - .6, w / 2 + .9), (-R - .6, w / 2 + 2), (-R - 3.5, w / 2 + 1), (R + 4.2, w / 2 + 1), (R + 4.2, w / 2 + 2.2)):   # 燈在路口對面的右邊；放不下就放在這一邊
            q = p + v * a + r * b
            if clear(*q): lights.append([round(q[0], 1), round(q[1], 1), round(h, 3), ph, n, round(min(4.5, b + .2 - 1.2), 1)]); break
near_sig = lambda q, m: any(math.hypot(q[0] - s[0], q[1] - s[1]) < m for s in sig)
S2 = [s for s in S2 if not (s[3] == 'S' and near_sig(s, 26))]; stops = [s for s in stops if not near_sig(s, 20)]
poles = [[p for p in r if not any(math.hypot(p[0] - q[0], p[1] - q[1]) < 1.5 for q in lights)] for r in poles]; poles = [r for r in poles if r]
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
# ---- 路邊停車：路邊畫白線的地方才停（路口 11 公尺內是紅線），只停有房子的那一側，門口、平交道、橋上不停
park = []; PKT = []
import random; RN = random.Random(7)
BR = [LineString([G(p) for p in q]) for q in [b.get('P', []) for b in D.get('bridges', [])] if len(q) > 1] if isinstance(D.get('bridges'), list) and D.get('bridges') and isinstance(D['bridges'][0], dict) else []
WTB = unary_union([g.buffer(w + 6) for g, w in water]); CK = cKDTree(np.array([c[:2] for c in cuts])); AP = cKDTree(np.array([a[:2] for a in aprons])) if aprons else None; railb = unary_union([g.buffer(16) for g in RAIL])
for i, l in enumerate(L):
    if l[0] not in ('p', 'c', 'x', 'st', 'main') or l[1] < 5.8 or geo[i].length < 40: continue
    one = l[1] < 8.6; lim = .3 if l[0] in ('st', 'main') else .2; s = 8.
    while s < geo[i].length - 8:
        s += 6.1; sd = (1 if (int(s // 90) + i) % 2 else -1,) if one else (1, -1)
        for d in sd:
            if RN.random() > lim: continue
            off = -1.05 if l[0] != 'p' else -.55; x, z, h = side(i, s, d, off); q = Point(x, z)
            if not any(FP[j].distance(q) < 16 for j in HT.query(q.buffer(16))) or any(FP[j].distance(q) < 1.5 for j in HT.query(q.buffer(2))): continue
            if any(math.hypot(cuts[j][0] - x, cuts[j][1] - z) < cuts[j][2] + 12 for j in CK.query_ball_point([x, z], 40)) or any(math.hypot(c[0] - x, c[1] - z) < 14 for c, _ in cross): continue
            if WTB.contains(q) or railb.contains(q) or AP is not None and AP.query([x, z])[0] < 5 or any(geo[j].distance(q) < L[j][1] / 2 + 1.5 for j in T.query(q.buffer(6)) if j != i and L[j][0] != 'trail'): continue
            park.append([round(x, 1), round(z, 1), round(h, 2), 1 if RN.random() < .28 else 0])
print('紅綠燈路口', len(sig), '燈', len(lights), '斑馬線', len(zebra), '路網', len(net[0]), len(net[1]), '路邊停車', len(park))
json.dump({'lights': lights, 'zebra': zebra, 'sig': sig, 'net': net, 'park': park}, open('/tmp/douan-traffic.json', 'w'), separators=(',', ':'))
import collections
print('路口', len(cross), '標線缺口', len(cuts), '停止線', len(stops), '路牌', collections.Counter(s[3] for s in S2), '電線桿', sum(map(len, poles)))
# 小路畫到大路的路邊為止，不從大路底下穿過去
RK = {'p': 0, 'c': 1, 'x': 2, 'main': 3, 'st': 4, 'lane': 5, 'farm': 5, 'path': 6, 'stair': 7, 'trail': 7}; BF = [g.buffer(max(.5, l[1] / 2 - .05), cap_style='flat') for g, l in zip(geo, L)]; BT = STRtree(BF); DRAW = []
for i, (k, w, n, P) in enumerate(L):
    hit = [BF[j] for j in BT.query(geo[i], predicate='intersects') if RK[L[j][0]] < RK[k]]; g = geo[i].difference(unary_union(hit)) if hit else geo[i]
    if k == 'path' and not g.is_empty:   # 擠不過去的牆縫不畫路
        near_ = [FP[j].buffer(w / 2 - .02, join_style=2) for j in HT.query(g.buffer(w))]; g = g.difference(unary_union(near_)) if near_ else g
    for q in getattr(g, 'geoms', [g]):
        if q.length > 1: DRAW.append([k, w, n, list(q.coords)])
rnd = lambda v, k=1: [round(float(q), k) for q in v]
json.dump({'lines': [[k, w, n, [rnd(p) for p in P]] for k, w, n, P in DRAW], 'houses': houses, 'aprons': [rnd(a, 2) for a in aprons], 'cuts': cuts, 'stops': stops, 'signs': S2, 'poles': poles}, open('/tmp/douan-ways.json', 'w'), ensure_ascii=False, separators=(',', ':'))
if os.environ.get('VIEW'):   # VIEW=x0,z0,公尺,檔名：畫一塊來檢查
    x0, z0, R, fn = os.environ['VIEW'].split(','); x0, z0, R = float(x0), float(z0), float(R); q = 1100 / R; im = Image.new('RGB', (1100, 1100), '#a9b27a'); dr = ImageDraw.Draw(im); P = lambda p: ((p[1] - z0) * q, (x0 + R - p[0]) * q)
    for a in aprons: dr.polygon([P(p) for p in foot(a[0], a[1], a[2], a[3], a[4]).exterior.coords], fill='#c9c4b4')
    for l in sorted(L, key=lambda l: l[1]): dr.line([P(p) for p in l[3]], fill={'path': '#77706a', 'trail': '#8a6a40', 'farm': '#6a6a6a'}.get(l[0], '#4a4a4c'), width=max(1, int(l[1] * q)), joint='curve')
    for f in FP: dr.polygon([P(p) for p in f.exterior.coords], fill='#b5533c')
    for r in poles: [dr.ellipse([P(p)[0] - 2, P(p)[1] - 2, P(p)[0] + 2, P(p)[1] + 2], fill='black') for p in r]
    for s in S2: dr.rectangle([P(s)[0] - 3, P(s)[1] - 3, P(s)[0] + 3, P(s)[1] + 3], fill={'B': '#0a8a3a', 'D': '#00ff66', 'S': 'red', 'W': 'yellow', 'L': 'orange', 'K': 'white', 'R': 'blue', 'M': 'cyan', 'T': 'magenta'}[s[3]])
    im.save(fn)
