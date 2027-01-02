"""斗安的路網、街廓和房子排法：make-roads.py 匯入這個檔，拿到 L（路）、houses（房子）、n0（推定圖原有的房子數）、FACES（街廓與田區）。

作法照台灣鄉下的實況（參考關山、池上的道路與房屋圖、農地重劃的農路標準）：
  1. 幹道、縣道、鄉道、有名字的農路和街：位置照推定圖，拉直，轉彎一律改成圓弧。
  2. 這些路、鐵道、大溪把平地切成一區一區；每一區再用筆直的路對切，直到大小合適：田區約 200 × 400 公尺，聚落的街廓約 40 × 90 公尺。
     新的路兩頭都接在已經有的路上，所以路網一定相連；方向跟著那一區最長的路，所以田和路同向。
  3. 街廓四邊臨路的地方排滿房子：街上是連棟店屋，村裡是一戶一戶挨著。推定圖原有的房子（連同地址、住戶）先排，空位再補新房子，門牌編「幾之幾號」。
  4. 山上的部落和溫泉街照推定圖原有的小路，只把轉彎磨圓。
"""
import collections, json, math, os, re, sys
import numpy as np, shapely, shapely.ops, shapely.affinity
from scipy.spatial import cKDTree
from shapely import LineString, MultiLineString, Point, Polygon, STRtree, unary_union
from planlib import *
CURVE = {'vlane': (40, 5, 6), 'p': (400, 14, 12), 'c': (300, 14, 19), 'x': (200, 11, 9), 'f': (120, 8, 5), 'st': (40, 5, 2), 'main': (40, 5, 2), 'lane': (14, 3.5, 1.2), 'path': (6, 1.6, .8), 'farm': (30, 6, 3)}
WID = {'p': 10., 'c': 7.5, 'x': 6.5, 'f': 5., 'st': 7.2, 'main': 9.}
def smooth(P, k):
    r, e, tol = CURVE[k]; P = clean(P)
    if len(P) < 2: return None
    g = LineString(P); near = g.distance(BOX) < 90; return fillet(g.simplify(1. if near else tol).coords, r, e)
A = []   # 幹線
for r in D['roads']:
    P = smooth([G(p) for p in r['P']], r['cls']); A.append([r['cls'], WID[r['cls']], r['name'], P])
A.append(['x', 6.5, '藤谷路', [list(G(D['bridges'][1]['a'])), list(G(D['bridges'][1]['b']))]])   # 中興橋
for s in D['streets']:
    if s['kind'] in ('st', 'main'):
        P = smooth([G(p) for p in s['P']], s['kind'])
        if P and LineString(P).length > 25: A.append([s['kind'], round(max(6., min(WID[s['kind']], s['w'] * 1000)), 1), s['name'], P])
NLANE = len(A)
for q in D['streets']:   # 推定圖畫的村中巷子：夠長的當成村子的主巷，兩旁再切出小巷
    if q['kind'] == 'lane':
        P = smooth([G(p) for p in q['P']], 'vlane')
        if P and LineString(P).length > 105: A.append(['lane', 5.6, q['name'], P])
def snap(L, reach, first=0):
    """路頭沿著自己的方向伸到（或縮回）旁邊那條路的中心線，接成丁字路口"""
    n = 0
    for i in range(first, len(L)):
        for e in (0, -1):
            P = L[i][3] if e else L[i][3][::-1]; p = np.array(P[-1]); R = reach(L[i]); geo = [(j, LineString(L[j][3])) for j in range(len(L)) if j != i]; c = sorted((g.distance(Point(p)), j, g) for j, g in geo if g.distance(Point(p)) < R + L[j][1] / 2)
            if not c: continue
            d, j, g = c[0]; q = np.array(P[-2]); k = 2
            while np.hypot(*(p - q)) < 3 and k < len(P): k += 1; q = np.array(P[-k])
            v = (p - q) / (np.hypot(*(p - q)) or 1); ray = LineString([p - v * min(R, np.hypot(*(p - q)) * .9), p + v * (R * 1.5 + 8)]).intersection(g); best = None
            for o in getattr(ray, 'geoms', [ray]):
                if not o.is_empty:
                    o = np.array(o.coords[0]); best = o if best is None or np.hypot(*(o - p)) < np.hypot(*(best - p)) else best
            if best is None: o = g.interpolate(g.project(Point(p))); best = np.array(o.coords[0])
            while len(P) > 2 and np.hypot(*(np.array(P[-2]) - best)) < 2: P = P[:-1]
            P = P[:-1] + [[round(float(best[0]), 2), round(float(best[1]), 2)]]; L[i][3] = P if e else P[::-1]; n += 1
    return n
big_ = unary_union([LineString(a[3]).buffer(16) for a in A if a[0] in 'pc'])   # 街和幹道疊在一起的那一段只留幹道
for a in list(A):
    if a[0] in ('st', 'main'):
        g = LineString(a[3]); q = g.intersection(big_)
        if max([c.length for c in getattr(q, 'geoms', [q])] + [0]) > 70:
            A.remove(a); q = g.difference(big_); A += [[a[0], a[1], a[2], [list(p) for p in c.coords]] for c in getattr(q, 'geoms', [q]) if c.length > 60]
big2 = unary_union([LineString(a[3]).buffer(15) for a in A if a[0] != 'lane'])
for a in [a for a in A if a[0] == 'lane']:   # 和大路疊在一起、只差幾公尺的巷子不要
    A.remove(a); g = LineString(a[3]); q = g.difference(big2); long_ = [c for c in getattr(q, 'geoms', [q]) if c.length > 70]; A += [[a[0], a[1], a[2], [list(p) for p in c.coords]] for c in ([g] if q.length > g.length - 75 else long_)]
for _ in range(2): sn = snap(A, lambda l: 16 if l[0] in ('st', 'main') else 26 if l[0] in 'pc' else 40 if l[0] == 'lane' else 150)
# 鐵道先定：幹線離開鐵道，斜穿的改成垂直穿
OFFR = lambda w: [(g, w / 2 + 9.5) for g in RAILG]; nsh = nsq = 0
def offrail(L):
    global nsh, nsq
    for a in L:
        if a[0] in ('trail', 'stair') or len(a[3]) < 2 or RAILGU.distance(LineString(a[3])) > 20: continue
        P, h = shove(a[3], OFFR(a[1])); nsh += h; Q = square(P, a[1]); nsq += Q is not P; a[3] = Q
offrail(A)
GA = [LineString(a[3]) for a in A]; print('幹線', len(A), '接上', sn)

# ---------------------------------------------------------------- 平地、障礙、聚落範圍
water = [(LineString([G(p) for p in P]), w) for P, w in [(P, 9) for P in D['water']['main']] + [(D['water']['nc'], 5)] + [(c, 2) for c in D['water']['canals']]]
big_w = unary_union([g.buffer(w / 2 + 12) for g, w in water if w > 6] + [LineString([G(p) for p in D['water']['nc']]).buffer(12)])
cell = []
for i in range(LUG.shape[0]):
    row = np.isin(LUG[i], list(CROP)); j = 0
    while j < len(row):
        if row[j]:
            k = j
            while k < len(row) and row[k]: k += 1
            a = G((D['meta']['x0'] + j * .02, D['meta']['y0'] + i * .02)); b = G((D['meta']['x0'] + k * .02, D['meta']['y0'] + (i + 1) * .02)); cell.append(shapely.box(min(a[0], b[0]), min(a[1], b[1]), max(a[0], b[0]), max(a[1], b[1]))); j = k
        else: j += 1
FLAT = unary_union(cell).buffer(25).buffer(-45).buffer(20)
houses = []; raw = STRtree(GA)
for b in D['buildings']:
    if b[6] == '學鳩齋': continue
    x, z = G(b); houses.append([round(x, 1), round(z, 1), b[2], round(math.atan2(math.cos(b[3]), -math.sin(b[3])), 3), round(b[4] * 1000, 1), round(b[5] * 1000, 1), b[6], b[7]])
n0 = len(houses); HP = np.array([h[:2] for h in houses]); ordin = [i for i, h in enumerate(houses) if h[2] in ORD]
plaza = [Polygon([G((p[0] + c * p[2] / 2 * math.cos(p[4]) - s * p[3] / 2 * math.sin(p[4]), p[1] + c * p[2] / 2 * math.sin(p[4]) + s * p[3] / 2 * math.cos(p[4]))) for c, s in ((1, 1), (1, -1), (-1, -1), (-1, 1))]) for p in D['plazas']]; grave = [Point(G(p)).buffer(max(p[2], p[3]) * 600 + 8) for p in D['graves']]
fixed = [i for i, h in enumerate(houses) if h[2] not in ORD]
FIX = [foot(*houses[i][:2], *houses[i][3:6], 2.5) for i in fixed] + [foot(h[0] + math.cos(h[3]) * (h[5] / 2 + 8), h[1] + math.sin(h[3]) * (h[5] / 2 + 8), h[3], h[4], 16) for i in fixed for h in [houses[i]] if h[2] in ('tem', 'ch', 'sch', 'st')] + plaza + grave
NEWB = [foot(gz0[0], gz0[1], -math.atan2(math.cos(e['a']), -math.sin(e['a'])) if 0 else math.atan2(math.cos(e['a']), -math.sin(e['a'])), e['w'] * 1000, e['d'] * 1000, 2) for _, _, _, mx, my, e in json.load(open('/tmp/douan-shops.json')) if e.get('w') and not e.get('camp') for gz0 in [G((mx, my))]] if os.path.exists('/tmp/douan-shops.json') else []   # 2026 年新蓋的超市、速食店、加油站：先把地留下來
FIX += NEWB; FT = STRtree(FIX)
Z = unary_union([Point(houses[i][:2]).buffer(40) for i in ordin]); Z = unary_union([g for g in Z.buffer(-22).buffer(12).geoms if g.area > 4500]); Z = unary_union([g for g in Z.geoms if sum(Point(HP[i]).within(g) for i in ordin) >= 9]); shapely.prepare(Z)
# 圳和平地上的小溪：先拉順，再讓開幹線；聚落裡加蓋（看不到）。田和街廓都切到水邊為止
CANSRC = []; CANALS = []; FL2 = FLAT.union(Z).buffer(30); RD = [(LineString(a[3]), a[1] / 2 + 3.2) for a in A]; RDT = STRtree([q[0] for q in RD])
for P, hw in [(c, 1.3) for c in D['water']['canals']] + [(q['P'], min(1.3, max(.7, q['w'] * .8))) for q in D['water']['streams']]:
    g = LineString([G(p) for p in P]).intersection(FL2)
    for q in getattr(shapely.ops.linemerge(g) if g.geom_type == 'MultiLineString' else g, 'geoms', [shapely.ops.linemerge(g) if g.geom_type == 'MultiLineString' else g]):
        if q.geom_type != 'LineString' or q.length < 40: continue
        CANSRC.append(q); C = fillet(q.simplify(9).coords, 45, 5); C, _ = shove(C, [RD[j] for j in RDT.query(LineString(C).buffer(8))]); CANALS.append((LineString(C), hw))
water = [q for q in water if q[1] > 2] + [(c, 2 * hw) for c, hw in CANALS]; CANT = STRtree([c[0] for c in CANALS]); print('圳', len(CANALS), round(sum(c[0].length for c in CANALS)))
LAND = FLAT.union(Z.intersection(FLAT.buffer(120))).difference(unary_union([big_w, rails.buffer(6), BOX.buffer(25)] + [c.buffer(hw + 1.9).difference(Z) for c, hw in CANALS]))
LAND = unary_union([g for g in getattr(LAND, 'geoms', [LAND]) if g.area > 6000])
# ---------------------------------------------------------------- 路頭：每一條路的兩端都要接在別的路上；不然就是聚落裡短短的無尾巷
REACH = {'f': 190, 'p': 340, 'c': 340, 'x': 340, 'main': 260, 'st': 260, 'farm': 190, 'lane': 110}; EDGE = lambda p: p[0] > 7835 or p[1] < -9840 or p[1] > 1560 or p[0] < -2120
TANK = unary_union([Point(G(p)).buffer(p[2] * 1000 + 3) for p in D['water']['ponds']])
def tidy(L, early=False, final=False):
    """伸過去接（過鐵路只有大路可以，而且要夠直）、就近拐過去接、退回上一個路口、整條拿掉，照這個順序試"""
    st = collections.Counter()
    for turn in range(5):
        geo = [LineString(l[3]) for l in L]; T = STRtree(geo); ch = 0; dead = set(); badE = []
        def crossok(g, k, i):
            if any(FIX[j].distance(g) < L[i][1] / 2 for j in FT.query(g.buffer(4))) or g.intersects(BOX) or big_w.intersection(g).length > (0 if k in ('lane', 'farm', 'f') else 160) or TANK.intersects(g): return False
            for r in RAIL:
                x = r.intersection(g)
                if x.is_empty: 
                    if r.distance(g) < 7: return False
                    continue
                if k in ('lane', 'farm', 'f'): return False   # 巷子、農路不自己穿越鐵道，走側路到最近的平交道
                q = x if x.geom_type == 'Point' else x.geoms[0]; t = r.project(q); a, b = r.interpolate(t - 3), r.interpolate(t + 3); u = np.array([b.x - a.x, b.y - a.y]); c = np.array(g.coords); v = c[-1] - c[0]
                if abs(u @ v) / (np.hypot(*u) * np.hypot(*v)) > .82: return False
            for j in CANT.query(g, predicate='intersects'):   # 過圳要夠直，不然涵洞太長
                c = CANT.geometries[j]; x = c.intersection(g); q = x if x.geom_type == 'Point' else x.geoms[0]; u = tang(c, c.project(q)); v = tang(g, g.project(q))
                if not Z.contains(q) and abs(u @ v) > .86: return False
            return True
        for i, l in enumerate(L):
            if l[0] in ('trail', 'stair', 'path'): continue
            for e in (0, -1):
                P = l[3] if e else l[3][::-1]; p = np.array(P[-1], float); pt = Point(p); near = [(geo[j].distance(pt), j) for j in T.query(pt.buffer(12)) if j != i and j not in dead and L[j][0] not in ('trail', 'stair', 'path')]; near = [q for q in near if q[0] <= L[q[1]][1] / 2 + .8]
                if near:
                    d, j = min(near)
                    if d > .05:
                        o = geo[j].interpolate(geo[j].project(pt)); P = P[:-1] + [[round(o.x, 2), round(o.y, 2)]]; l[3] = P if e else P[::-1]; geo[i] = LineString(l[3]); st['貼齊'] += 1
                    continue
                if EDGE(p) or BOX.distance(pt) < 40: continue
                q = np.array(P[-2], float); k = 2
                while np.hypot(*(p - q)) < 6 and k < len(P): k += 1; q = np.array(P[-k], float)
                v = (p - q) / (np.hypot(*(p - q)) or 1); R = REACH[l[0]]; best = None; C = [j for j in T.query(pt.buffer(R)) if j != i and j not in dead and L[j][0] not in ('trail', 'stair', 'path')]
                for turn_ in ((0, .1, -.1) if l[0] in ('st', 'main') else (0, .12, -.12, .25, -.25, .45, -.45) if l[0] in 'pcx' else (0, .12, -.12, .25, -.25, .45, -.45, .7, -.7)):   # 先照原來的方向直直過去，再試微微轉彎
                    c, s_ = math.cos(turn_), math.sin(turn_); w = np.array([v[0] * c - v[1] * s_, v[0] * s_ + v[1] * c]); ray = LineString([p + w * .3, p + w * R]); hit = None
                    for j in C:
                        x = ray.intersection(geo[j])
                        for o in getattr(x, 'geoms', [x]):
                            if not o.is_empty:
                                o = np.array(o.coords[0]); d = np.hypot(*(o - p)); hit = (d, o, j) if hit is None or d < hit[0] else hit
                    if hit and hit[0] > .5 and crossok(LineString([p, hit[1]]), l[0], i):
                        z = hit[0] * (1 + abs(turn_)); best = (z, hit[1], hit[2], turn_) if best is None or z < best[0] else best
                        if turn_ == 0: break
                tail = None; js = [(g_, j) for g_ in [geo[i]] for j in T.query(geo[i].buffer(.7)) if j != i and j not in dead and geo[j].distance(geo[i]) < .6 and L[j][0] not in ('trail', 'stair', 'path')]; at = []
                for _, j in js:
                    x = geo[i].intersection(geo[j].buffer(.6))
                    for o in getattr(x, 'geoms', [x]):
                        if not o.is_empty: at.append(geo[i].project(o.centroid))
                n = geo[i].length
                if at: tail = min(n - t for t in at) if e else min(at)
                if l[0] == 'lane' and tail is not None and tail <= 46 and Z.contains(pt) and rails.distance(pt) > 14 and (final or not best or best[0] > 30): st['無尾巷'] += 1; continue
                if best is not None and (tail is None or best[0] < max(90, tail * 1.6) or l[0] in ('p', 'c', 'x')):
                    P = P + [[round(float(best[1][0]), 2), round(float(best[1][1]), 2)]]; l[3] = P if e else P[::-1]; geo[i] = LineString(l[3]); st['伸過去接'] += 1; ch += 1; continue
                if tail is not None and tail > 1 and n - tail > 8 and l[0] not in ('p', 'c'):
                    a, b = (0, n - tail) if e else (tail, n); l[3] = [[round(c[0], 2), round(c[1], 2)] for c in shapely.ops.substring(geo[i], a, b).coords]; geo[i] = LineString(l[3]); st['退回路口'] += 1; ch += 1; continue
                if not at and l[0] in ('lane', 'farm', 'f'):
                    if final and HT0.query([p[0], p[1]])[0] < 45: st['孤立但有房子'] += 1; continue
                    dead.add(i); st['拿掉'] += 1; ch += 1; break
                if tail is not None and n - tail <= 8 and l[0] in ('farm', 'f') and not (final and HT0.query([p[0], p[1]])[0] < 40): dead.add(i); st['拿掉'] += 1; ch += 1; break   # 只有一頭接著、盡頭什麼都沒有的農路
                if early and l[0] == 'lane': continue   # 村裡的主巷等切完小巷再看
                if tail is not None and l[0] == 'lane' and tail > 60 and n - tail <= 8: a, b = (0, 44) if e else (n - 44, n); l[3] = [[round(c[0], 2), round(c[1], 2)] for c in shapely.ops.substring(geo[i], a, b).coords]; geo[i] = LineString(l[3]); st['縮成無尾巷'] += 1; ch += 1; continue
                if final and l[0] in ('lane', 'farm') and tail is not None and tail <= 60: st['無尾巷'] += 1; continue
                st['沒辦法'] += 1
                badE.append((l[0], l[2], [round(float(c)) for c in p], None if tail is None else round(tail)))
        for i in sorted(dead, reverse=True): L.pop(i)
        if not ch: break
    print('路頭', dict(st), '還斷著', len(badE), badE[:25]); return L
HT0 = cKDTree(HP)
# 聚落裡的鐵道兩側各留一條沿線的路，巷子才不會撞到鐵軌就沒了
TWN = Z.buffer(30); front_ = 0
for r in RAIL:
    for o in (17, -17):
        g = r.offset_curve(o).intersection(TWN).difference(unary_union([LineString(a[3]).buffer(20) for a in A if a[0] in 'pcx' or a[0] == 'farm'] + [BOX])); g = shapely.ops.linemerge(g) if g.geom_type == 'MultiLineString' else g
        for c in getattr(g, 'geoms', [g]):
            if c.length > 70 and not any(f.distance(c) < 2.5 for f in FIX): A.append(['lane', 4.5, '', fillet(c.simplify(1.5).coords, 40, 5)]); front_ += 1
print('鐵道邊的路', front_); 
HAND = 1
for l in A:   # 手排的接法：大陂路直直過鐵路，接進斗安街西邊那條街
    if l[2] == '大陂路' and l[0] == 'c':
        e = -1 if abs(l[3][-1][0] - 1999) + abs(l[3][-1][1] + 2360) < 30 else 0
        if abs(l[3][e][0] - 1999) + abs(l[3][e][1] + 2360) < 30: P = (l[3] if e else l[3][::-1]) + [[2024., -2281.]]; n_ = len(P); P = P[:max(1, n_ - 3)] + fillet(P[max(0, n_ - 3):], 120, 9)[(1 if n_ > 3 else 0):] if n_ > 2 else P; l[3] = P if e else P[::-1]
offrail(A); A = tidy(A, early=True); GA = [LineString(a[3]) for a in A]
# 鐵道邊、溪邊、山邊的路：沿著平地的邊緣走，切進去的路才不會斷頭
RSIDE = []
for r in RAIL:   # 田間的鐵道側路：一側就好，每 700 公尺左右換邊
    g0 = r.simplify(1); k = 0
    for o in (17.5, -17.5):
        g = g0.offset_curve(o).intersection(FLAT.union(Z)).difference(unary_union([TWN, big_w, BOX.buffer(40)] + [LineString(a[3]).buffer(26) for a in A if a[0] in 'pc']))
        for c in getattr(shapely.ops.linemerge(g) if g.geom_type == 'MultiLineString' else g, 'geoms', [g]):
            if c.geom_type == 'LineString' and c.length > 130 and RAILGU.distance(c) < 25 and not any(f.distance(c) < 3 for f in FIX) and (o > 0 or not any(q.hausdorff_distance(c) < 60 or q.intersection(c.buffer(60)).length > .5 * c.length for q in RSIDE)): RSIDE.append(c)
A += [['farm', 4.5, '', fillet(c.simplify(1.2).coords, 60, 6)] for c in RSIDE]; print('鐵道側路', len(RSIDE), round(sum(c.length for c in RSIDE)))
MARG = [LineString(q.coords) for g in LAND.simplify(3).buffer(-4).geoms for q in [g.exterior, *g.interiors] if q.length > 300]; offm = unary_union([BOX.buffer(60)] + [g.buffer(34) for g in RAIL] + [g.buffer(38) for g in GA]); ne = 0
for g in MARG:
    g = g.simplify(28); g = g.difference(offm); parts = list(getattr(g, 'geoms', [g]))
    if len(parts) > 1:
        m = shapely.ops.linemerge(parts) if len(parts) > 1 else parts[0]; parts = list(getattr(m, 'geoms', [m]))
    for q in parts:
        q = unary_union([q]).intersection(LAND.buffer(-1))
        for c in getattr(q, 'geoms', [q]):
            if c.length > 120: A.append(['farm', 4.5, '', fillet(clean(c.coords), 60, 9)]); ne += 1
for _ in range(2): snap(A, lambda l: 60, len(GA))
GA = [LineString(a[3]) for a in A]; raw = STRtree(GA); print('邊緣的路', ne)
 
KT = cKDTree(HP[ordin])

# ---------------------------------------------------------------- 對切
def longer(g, e=.6):
    C = [np.array(c) for c in g.coords]; u, v = C[0] - C[1], C[-1] - C[-2]; return LineString([C[0] + u / (np.hypot(*u) or 1) * e] + C[1:-1] + [C[-1] + v / (np.hypot(*v) or 1) * e])
def frame(P):
    """街廓的主要方向：臨幹線的邊優先"""
    C = np.array(P.exterior.coords); E = np.diff(C, axis=0); n = np.hypot(*E.T); M = (C[1:] + C[:-1]) / 2; on = np.array([GA[raw.nearest(Point(m))].distance(Point(m)) < 1.5 for m in M]); n = n * (1 + 5 * on); a4 = np.arctan2(E[:, 1], E[:, 0]) * 4; a = math.atan2((n * np.sin(a4)).sum(), (n * np.cos(a4)).sum()) / 4
    best = max((float((n * (np.abs(np.cos(np.arctan2(E[:, 1], E[:, 0]) - t)) > .9995)).sum() + (n * (np.abs(np.sin(np.arctan2(E[:, 1], E[:, 0]) - t)) > .9995)).sum()), t) for t in [a] + list(np.arctan2(E[np.argsort(-n)[:6], 1], E[np.argsort(-n)[:6], 0])))
    return best[1]
def kind_of(P):
    """這個街廓附近是哪一種聚落：街（店屋、街屋）、村（伙房、農家、部落）"""
    c = P.representative_point(); d, k = KT.query([c.x, c.y], 9); t = collections.Counter(houses[ordin[q]][2] for q, e in zip(k, d) if e < 160); return 'town' if t['row'] + t['shop'] + t['back'] > sum(t.values()) * .55 else 'vill'
cutsL = []; leaves = []
def cut(P, depth=0):
    f = P.intersection(Z).area / P.area if P.intersects(Z) else 0; a = frame(P); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); C = np.array(P.exterior.coords); U, V = C @ u, C @ v
    if np.ptp(U) < np.ptp(V): u, v = v, -u; U, V = C @ u, C @ v
    lu, lv = np.ptp(U), np.ptp(V); ha = P.area / 1e4; mode = kind_of(P) if f > .5 or f > .22 and ha < 1.2 else 'farm'
    if depth > 14 or ha < (.16 if mode != 'farm' else 2.): leaves.append((P, mode)); return
    mixed = mode == 'farm' and f > .04 and ha > 2.2; mu, mv = {'town': (96, 47), 'vill': (88, 54), 'farm': (430, 225)}[mode]; tries = []
    def line(ax, o):   # ax 0：沿短邊切（垂直 u），1：沿長邊切
        n, t = (u, v) if ax == 0 else (v, u); return LineString([n * o + t * -9999, n * o + t * 9999]).intersection(P)
    if mixed:   # 村子和田混在一起：找一條把兩邊分開的線
        for ax, S in ((0, U), (1, V)):
            for r in np.arange(.14, .87, .06): tries.append((ax, S.min() + np.ptp(S) * r))
    else:
        ru, rv = lu / mu, lv / mv
        if max(ru, rv) <= 1.08: leaves.append((P, mode)); return
        ax = 0 if ru >= rv else 1; S, m = (U, mu) if ax == 0 else (V, mv); n = max(2, math.ceil(np.ptp(S) / m - .08)); k = n // 2
        for j in [RN.uniform(-.04, .04) if mode == 'farm' else 0] + [q * e for q in np.arange(.02, .36, .02) for e in (1, -1)]: tries.append((ax, S.min() + np.ptp(S) * (k / n + j)))
    if not mixed:
        for r in np.arange(.16, .85, .04): tries.append((1 - ax, (V if ax == 0 else U).min() + np.ptp(V if ax == 0 else U) * r))   # 切不動就換一個方向
    best = None
    for ax, o in tries:
      g = line(ax, o); allp = [q for q in getattr(g, 'geoms', [g]) if q.length > 12]
      if not allp: continue
      for parts in [allp] + ([[q] for q in sorted(allp, key=lambda q: -q.length)] if len(allp) > 1 else []):
        if any(FIX[j].distance(q) < 2.5 for q in parts for j in FT.query(q.buffer(3))): continue
        h = shapely.GeometryCollection(list(shapely.ops.polygonize(unary_union([P.boundary] + [shapely.affinity.scale(q, 1 + .02 / q.length, 1 + .02 / q.length) for q in parts]))))
        H = [q for q in h.geoms if q.area > 1 and q.representative_point().within(P)]
        if len(H) < 2 or min(q.area for q in H) < (600 if mode != 'farm' else 6000) or min(q.area for q in H) / sum(q.length for q in parts) * len(parts) < (17 if mode != 'farm' else 75) * (.5 if mixed else 1): continue
        s = 0
        if mixed: F = [q.intersection(Z).area / q.area for q in H]; s = sum(abs(q - f) * p.area for q, p in zip(F, H)) / P.area - .1 * sum(q.length for q in parts) / math.sqrt(P.area)
        if best is None or s > best[0]: best = (s, parts, H)
        break
      if best and not mixed: break
    if best is None or mixed and best[0] < .02 and max(lu / mu, lv / mv) <= 1.08: leaves.append((P, mode)); return
    for q in best[1]: cutsL.append([mode, q])
    for q in best[2]: cut(q.simplify(.02), depth + 1)
lines = unary_union([LAND.boundary] + [longer(g).intersection(LAND) for g in GA]); faces0 = [p for p in shapely.ops.polygonize(lines) if p.representative_point().within(LAND) and p.area > 400]
for p in faces0: cut(p)
print('大區', len(faces0), '對切', len(cutsL), '街廓', collections.Counter(m for _, m in leaves))

# ---------------------------------------------------------------- 切線變成路：碰到溪、鐵道、田區邊界的那一頭修掉，巷子留短的無尾巷
S_ = [[m, g.coords[0], g.coords[-1]] for m, g in cutsL]; B_ = [LineString(s[1:]) for s in S_]
def joints(i, geo, T):
    g = geo[i]; r = []
    for j in T.query(g.buffer(.6)):
        if j == i or geo[j].is_empty or geo[j].distance(g) > .5: continue
        x = g.intersection(geo[j].buffer(.5))
        for q in getattr(x, 'geoms', [x]):
            if not q.is_empty: r.append(g.project(q.centroid))
    return sorted(r)
for _ in range(6):
    geo = GA + B_; T = STRtree(geo); ch = 0
    for i in range(len(GA), len(geo)):
        g = geo[i]
        if g.is_empty: continue
        r = joints(i, geo, T); m = S_[i - len(GA)][0]; a, b = 0, g.length
        if not r: B_[i - len(GA)] = LineString(); ch += 1; continue
        tail = 1. if m == 'farm' else 46.
        if r[0] > 2 and r[0] > tail: a = r[0]
        if g.length - r[-1] > 2 and g.length - r[-1] > tail: b = r[-1]
        if b - a < 8: B_[i - len(GA)] = LineString(); ch += 1
        elif a > 0 or b < g.length: B_[i - len(GA)] = shapely.ops.substring(g, a, b); ch += 1
    if not ch: break
L = [[a[0] if a[0] != 'f' else 'farm', a[1], a[2], [list(p) for p in a[3]]] for a in A]
for s, g in zip(S_, B_):
    if g.is_empty: continue
    w = float(RN.choice([4., 4.5, 5.])) if s[0] == 'farm' else float(RN.choice([4.5, 5., 6.])) if s[0] == 'town' else float(RN.choice([4., 4.5, 5.])); L.append(['farm' if s[0] == 'farm' else 'lane', w, '', [[round(c[0], 2), round(c[1], 2)] for c in g.coords]])
print('平地的路', len(L), {k: round(sum(LineString(l[3]).length for l in L if l[0] == k) / 1000, 1) for k in ('p', 'c', 'x', 'st', 'main', 'farm', 'lane')}, '公里')
for i, l in enumerate(L):
    if l[0] in ('st', 'main') or l[0] == 'farm' and i < len(A) and not l[2]:
        geo = [LineString(q[3]) for q in L]; T = STRtree(geo); t = joints(i, geo, T); g = geo[i]
        if t:
            a = t[0] if 2 < t[0] < (48 if l[0] != 'farm' else 1e9) else 0; b = t[-1] if 2 < g.length - t[-1] < (48 if l[0] != 'farm' else 1e9) else g.length
            if b - a > 8 and (a or b < g.length): l[3] = [[round(c[0], 2), round(c[1], 2)] for c in shapely.ops.substring(g, a, b).coords]
L = tidy(L); NPL = len(L)
# 最後的街廓
geo = [LineString(l[3]) for l in L]; mods = STRtree([p for p, _ in leaves]); FACES = []
for p in shapely.ops.polygonize(unary_union([LAND.boundary] + [longer(g).intersection(LAND.buffer(.5)) for g in geo])):
    c = p.representative_point()
    if p.area < 200 or not c.within(LAND): continue
    f = p.intersection(Z).area / p.area if p.intersects(Z) else 0; ha = p.area / 1e4; FACES.append([p, kind_of(p) if f > .5 or f > .06 and ha < 1.2 else 'farm', frame(p)])
print('太大的田區', [(round(f[0].area / 1e4), [round(v) for v in f[0].representative_point().coords[0]]) for f in sorted(FACES, key=lambda f: -f[0].area)[:14] if f[1] == 'farm' and f[0].area > 1.3e5]); print('沒切的聚落區', [(round(f[0].area / 1e4, 1), [round(v) for v in f[0].representative_point().coords[0]]) for f in sorted(FACES, key=lambda f: -f[0].area) if f[1] != 'farm' and f[0].area > 9e3][:30])
print('最後的區', collections.Counter(f[1] for f in FACES), '田區面積中位 %.1f 公頃' % (np.median([f[0].area for f in FACES if f[1] == 'farm']) / 1e4))
# 山上、溪邊原有的小路
PL = LAND.buffer(6); shapely.prepare(PL); up = 0
for s in [(s['kind'], s['w'] * 1000, s['name'], s['P']) for s in D['streets'] if s['kind'] not in ('st', 'main')] + [('farm', 3.6, f['name'], f['P']) for f in D['farm']]:
    P = [G(p) for p in s[3]]
    if s[0] != 'stair': P = smooth(P, s[0])
    if not P or len(P) < 2: continue
    g = LineString(P).difference(PL).difference(BOX if s[0] == 'farm' else Polygon())
    for q in getattr(g, 'geoms', [g]):
        if q.length > (12 if s[0] != 'farm' else 60) and q.length > .3 * LineString(P).length and not (s[0] == 'path' and q.length < 6): L.append([s[0], round(max(3.2 if s[0] == 'lane' else 1.4, min(s[1], 6)), 1), s[2], [list(c) for c in q.coords]]); up += 1
for t in D['trails']: L.append(['trail', 1.6, '', [list(G(p)) for p in t]])
print('山上和溪邊的路', up)

offrail(L); print('推離鐵道', nsh, '改成垂直穿過', nsq)
nplain = sum(1 for l in L if not l[0] in ('trail', 'stair', 'path')) if 0 else NPL; L = tidy(L, final=True)
if os.environ.get('ROADS_ONLY'): import pickle; pickle.dump([L, houses, FACES, [g for g, w in water] + RAIL], open('/tmp/plan.pkl', 'wb')); sys.exit()   # 只看路網
# ---------------------------------------------------------------- 房子排進街廓
GL = [LineString(l[3]) for l in L]; LT = STRtree(GL); TF = [f for f in FACES if f[1] != 'farm']; TFT = STRtree([f[0] for f in TF]); WATB = unary_union([g.buffer(w / 2 + 1.5) for g, w in water if w > 3] + [c.buffer(hw + 1.6).difference(Z) for c, hw in CANALS]); shapely.prepare(WATB); SOLID = [foot(*houses[i][:2], *houses[i][3:6], .4) for i in fixed] + plaza + grave + NEWB; STS = STRtree(SOLID); dyn = {}; RB = rails.buffer(3); shapely.prepare(RB)
SOLID2 = [q.buffer(0) for q in FIX]
def put(f, *_):
    b = f.bounds
    for a in range(int(b[0] // 30), int(b[2] // 30) + 1):
        for c in range(int(b[1] // 30), int(b[3] // 30) + 1): dyn.setdefault((a, c), []).append(f)
def okay(f, gap, road=.45):
    if any(SOLID[j].intersects(f) for j in STS.query(f)) or WATB.intersects(f) or RB.intersects(f) or f.intersects(BOX): return False
    if any(GL[j].distance(f) < L[j][1] / 2 + road for j in LT.query(f.buffer(6)) if L[j][0] != 'trail'): return False
    b = f.bounds; seen = set()
    for a in range(int((b[0] - gap) // 30), int((b[2] + gap) // 30) + 1):
        for c in range(int((b[1] - gap) // 30), int((b[3] + gap) // 30) + 1):
            for q in dyn.get((a, c), ()):
                if id(q) not in seen:
                    seen.add(id(q))
                    if q.distance(f) < gap: return False
    return True
PLAIN = LAND.buffer(2); shapely.prepare(PLAIN); pool = {}; stay = []; scat = []
for i in ordin:
    p = Point(HP[i])
    if not PLAIN.contains(p): stay.append(i); continue
    k = [j for j in TFT.query(p) if TF[j][0].contains(p)]
    (pool if k or Z.contains(p) else scat).__setitem__(i, 1) if k or Z.contains(p) else scat.append(i)
for i in stay: put(foot(*houses[i][:2], *houses[i][3:6]))
yard = [i for i in pool if houses[i][2] in ('back', 'shed')]; front = [i for i in pool if houses[i][2] not in ('back', 'shed')]; FK = cKDTree(HP[front]); free_ = np.ones(len(front), bool); moved_ = []; SUB = collections.Counter(); addr = {h[7] for h in houses}; tot = 0
def number(x, z):
    d, k = ALLK.query([x, z], 12)
    for q in k:
        h = houses[ordin[q]]
        if re.search(r'\d+號$', h[7] or ''):
            b = re.sub(r'(之\d+)?號$', '', h[7])
            while True:
                SUB[b] += 1; a = f'{b}之{SUB[b]}號'
                if a not in addr: addr.add(a); return a
    return ''
ALLK = KT; RK = {'st': 0, 'main': 0, 'p': 1, 'c': 2, 'x': 3, 'lane': 4, 'farm': 5}
for i in sorted((i for i in range(len(L)) if L[i][0] in RK), key=lambda i: (RK[L[i][0]], -GL[i].length)):
    g = GL[i]; w0 = L[i][1] / 2; big = RK[L[i][0]] < 4
    for d in (1, -1):
        s = 1.5; left = 0
        while s < g.length - 3:
            a, b = g.interpolate(max(0, s - 1)), g.interpolate(min(g.length, s + 1)); v = np.array([b.x - a.x, b.y - a.y]) * d; v /= np.hypot(*v) or 1; n = np.array([-v[1], v[0]]); p = np.array(g.interpolate(s).coords[0]); q = Point(p + n * (w0 + 4)); k = [j for j in TFT.query(q) if TF[j][0].contains(q)]
            if not k: s += 6; continue
            if left <= 0 and not big and RN.random() < (.16 if TF[k[0]][1] == 'vill' else .0): s += float(RN.uniform(7, 13))   # 菜園、空地、停車的地方
            F, mode, _ = TF[k[0]]
            if left <= 0:   # 一段連棟：深度、退縮一樣，房子才會排成一線
                ray = LineString([p + n * (w0 + .2), p + n * (w0 + 70)]).intersection(F); ray = ray if ray.geom_type == 'LineString' else min(ray.geoms, key=lambda c: c.distance(Point(p))) if not ray.is_empty else None; dep = ray.length if ray is not None else 0; left = int(RN.integers(4, 8)); back = float(RN.uniform(.5, .9) if big and mode == 'town' else RN.uniform(.8, 1.7) if mode == 'town' else RN.uniform(1.4, 3.2)); dr = float(RN.uniform(14.5, 20))
            lim = dep / 2 - back - (.8 if mode == 'town' else 1.4) if dep < 62 else 40
            if lim < 5.5: lim = dep - back - 3
            if lim < 5: s += 5; continue
            nb = None; c0 = p + n * (w0 + 8); dd, kk = FK.query(c0, min(24, len(front)))
            for e, j in zip(dd, kk):
                if e < 95 and free_[j]: nb = j; break
            if nb is not None: h = houses[front[nb]]; kind, w, dp = h[2], min(h[4], 20), h[5]
            else:
                t = collections.Counter(houses[front[j]][2] for e, j in zip(dd, kk) if e < 200); r = RN.random(); kind, w, dp = None, 0, 0
                if mode == 'town': kind, w, dp = ('shop' if big and r < .75 or r < .12 else 'row'), float(RN.choice([5.6, 11.4, 11.6, 17., 22.6])), dr
                elif t['ami'] > sum(t.values()) * .4: kind, w, dp = 'ami', 8.5 + 4 * r, 8 + 3 * RN.random()
                else: kind, w, dp = ('row', float(RN.choice([5.4, 6., 11.])), 11.) if r < .5 else ('farm', 10 + 3 * RN.random(), 9 + 3 * RN.random()) if r < .85 else ('shy', 15., 13.)
            if mode == 'town' and kind in ('row', 'shop'): dp = dr
            dp = min(dp, lim); gap = .03 if mode == 'town' and kind in ('row', 'shop') else 1.1; done = False
            for ww in (w, w * .7, w * .45, 5.2) if w > 7 else (w,):
                o = w0 + back + dp / 2; m = p + v * d * 0 + n * o; t = np.array(g.interpolate(min(g.length, s + ww / 2)).coords[0]); m = t + n * o; f = foot(*m, math.atan2(-n[1], -n[0]), ww, dp)
                if s + ww > g.length + 2 or not F.buffer(-.2).contains(f.centroid) or not okay(f, gap, .35): continue
                put(f); tot += 1; done = True; rec = [round(float(m[0]), 1), round(float(m[1]), 1), kind, round(math.atan2(-n[1], -n[0]), 3), round(ww, 1), round(dp, 1)]
                if nb is not None: free_[nb] = False; houses[front[nb]][:6] = rec
                else: houses.append(rec + ['', number(*m)])
                left -= 1; s += ww + (gap if left > 0 else gap if mode == 'town' and RN.random() < .75 else 1.3 if mode == 'town' else 3.5) + .02; break
            if not done: s += .8 if mode == 'town' else 1.6
def near_free(i, R, gap, road=.5, cap=1.):
    """從原來的位置往外找一個空位"""
    x, z, k, a, w, d = houses[i][:6]
    for r in np.arange(0, R, 3.):
        for t in range(max(1, int(r * 2.1 / 3))):
            u = t * 2 * math.pi / max(1, int(r * 2.1 / 3)); q = (x + r * math.cos(u), z + r * math.sin(u)); f = foot(*q, a, w * cap, d * cap)
            if okay(f, gap, road): put(f); houses[i][0], houses[i][1], houses[i][4], houses[i][5] = round(q[0], 1), round(q[1], 1), round(w * cap, 1), round(d * cap, 1); return True
    return False
rest = [front[j] for j in np.nonzero(free_)[0]]; bad = [i for i in rest if not near_free(i, 90, .8) and not near_free(i, 160, .5, .5, .7)]; bad += [i for i in yard if not near_free(i, 45, .3) and not near_free(i, 120, .3, .4, .6)]
# 田間的散戶：靠到最近的路邊，面向路
ns = 0
for i in scat:
    x, z, k, a, w, d = houses[i][:6]; p = Point(x, z); j = min(LT.query(p.buffer(160)), key=lambda j: GL[j].distance(p) + (40 if L[j][0] == 'trail' else 0), default=None); hit = False
    if j is not None:
        g = GL[j]; s0 = g.project(p); q = g.interpolate(s0); sd = None
        for t in sorted(np.arange(-90, 91, 4), key=abs):
            s = s0 + t
            if not 4 < s < g.length - 4: continue
            A_, B_2 = g.interpolate(s - 2), g.interpolate(s + 2); v = np.array([B_2.x - A_.x, B_2.y - A_.y]); v /= np.hypot(*v); c = np.array(g.interpolate(s).coords[0]); n = np.array([-v[1], v[0]]); n = n if n @ (np.array([x, z]) - c) >= 0 else -n
            for e in (1, -1):
                m = c + n * e * (L[j][1] / 2 + (4.5 if k != 'row' else 3) + d / 2); aa = math.atan2(-n[1] * e, -n[0] * e); f = foot(*m, aa, w, d)
                if okay(f, 1.5, 1.2): put(f); houses[i][0], houses[i][1], houses[i][3] = round(float(m[0]), 1), round(float(m[1]), 1), round(aa, 3); hit = True; break
            if hit: break
    if not hit and not near_free(i, 120, 1.5, 1.2): bad.append(i)
    ns += hit
print('排進街廓', tot, '棟，原有的排不進', int(free_.sum()), '棟（就近安置）；新補', len(houses) - n0, collections.Counter(h[2] for h in houses[n0:]), '；散戶靠到路邊', ns, '/', len(scat), '；真的沒位置', len(bad), [houses[i][6:] for i in bad[:8]])
LOT = set(range(n0, len(houses))) | {i for j, i in enumerate(front) if not free_[j]} | set(rest) | set(yard)   # 在街廓裡的房子：門口就是路，不必另外接小路
