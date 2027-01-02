#!/usr/bin/env python3
"""田邊的水溝和小水門（2027-01-02 齋主：道路和田地中間要有水溝；路邊不畫停車格）。
省道、縣道、鄉道兩側都有，田間小路和巷子多半只有一側。路口、門口、過河過圳的地方斷開，看起來就是溝從下面過去；田口蓋水泥板，路口蓋鐵格柵，立著桿子、牌子、站牌的地方也蓋起來。
輸出 dit：[x,z,x,z,…,大小×10＋蓋子]。大小 0 省道、1 縣道、2 鄉道、3 小路，[路肩, 溝緣, 溝寬] 和 19c-ways.js 的 DSIZE 一樣；蓋子 0 沒蓋、1 水泥板、2 鐵格柵。線的左手邊是路。
make-roads.py 最後會呼叫 build()。只想重排水溝、不動路和房子：python3 vr/_parts/tools/ditches.py，再跑 make-near.py、make-town.py。"""
import collections, json, math, os, random, sys
import numpy as np, shapely, shapely.ops
from shapely import LineString, Point, Polygon, STRtree, unary_union
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
DSIZE = [[.5, .12, 1.], [.45, .12, .9], [.4, .12, .8], [.3, .1, .6]]; DKIND = {'p': 0, 'c': 1, 'x': 2, 'farm': 3, 'lane': 3}
rim = lambda z: DSIZE[z][2] / 2 + DSIZE[z][1]   # 中線到溝緣外側
line = lambda v: LineString(np.array(v).reshape(-1, 2))
def build(W, life, lots):
    from planlib import BOX, D, G, RAIL, foot
    R = random.Random(1909); L = [l for l in W['lines'] if l[0] != 'trail' and len(l[3]) > 1]; geo = [LineString(l[3]) for l in L]; sub = shapely.ops.substring
    road = [g.buffer(l[1] / 2 + .42, cap_style='flat') for g, l in zip(geo, L)]; pad = [Polygon([(q[0] + q[3][i] / 100, q[1] + q[3][i + 1] / 100) for i in range(0, len(q[3]), 2)]).buffer(0) for q in W['pads']]
    wet = [line([v for p in P for v in G(p)]).buffer(w / 2 + 1.6) for P, w in [(P, 9) for P in D['water']['main']] + [(D['water']['nc'], 5)]] + [line(c[1:]).buffer(c[0] + .55) for c in W['canal']] + [g.buffer(7.5) for g in RAIL] + [BOX.buffer(8)]
    hard = [road, [p.buffer(.1) for p in pad], [foot(a[0], a[1], a[2], a[3] + .6, a[4] + 2.4) for a in W['aprons']], [foot(h[0], h[1], h[3], h[4], h[5]) for h in W['houses']], wet]; HT = [STRtree(h) for h in hard]
    F = unary_union([Polygon(np.array(f[0]).reshape(-1, 2)).buffer(0) for f in W['faces'] if f[1] == 'farm']).buffer(1.2); shapely.prepare(F)
    fu = life['furn']; stand = [Point(p[:2]).buffer(r) for r, P in ((.9, [q for r_ in W['poles'] for q in r_] + W['lamps'] + fu['mirror'] + fu['hyd']), (1., W['signs'] + fu['post']), (1.4, life['elec']), (3., fu['bus'])) for p in P] + [foot(*q[:5]).buffer(3) for q in lots['lots']] + [Point(q[7]).buffer(5) for q in lots['schools']]; ST = STRtree(stand); NP = STRtree([p.buffer(.5) for p in pad]); dit = []; gate = []
    for i, l in enumerate(L):
        if l[0] not in DKIND or geo[i].length < 4: continue
        z = DKIND[l[0]]; off = l[1] / 2 + sum(DSIZE[z][:2]) + DSIZE[z][2] / 2; cand = [[], []]
        for s, d in enumerate((1, -1)):
            g = geo[i].offset_curve(d * off, join_style=2, mitre_limit=2)
            if g.is_empty: continue
            big = g.buffer(rim(z) + .1); ob = [hard[k][j] if k in (1, 2, 4) else hard[k][j].buffer(rim(z) - (.42 if k == 0 else -.15)) for k in range(5) for j in HT[k].query(big, predicate='intersects') if not (k == 0 and j == i)]
            g = g.difference(unary_union(ob)).intersection(F)
            for q in getattr(g, 'geoms', [g]):
                if q.geom_type != 'LineString' or q.length < 2.5: continue
                q = q.simplify(.05); a, b = q.interpolate(q.length / 2), q.interpolate(q.length / 2 + .1); nx, nz = -(b.y - a.y) * 5, (b.x - a.x) * 5
                cand[s].append(q.reverse() if geo[i].distance(Point(a.x + nx, a.y + nz)) < geo[i].distance(Point(a.x - nx, a.y - nz)) else q)
        n0, n1 = (sum(q.length for q in c) for c in cand)
        if z == 3 and n0 and n1 and R.random() > .2: cand[0 if n0 < n1 else 1] = []
        for q in cand[0] + cand[1]:
            n = q.length; C = []
            if n > 6: C += [[0, 1.2, 2] if e == 0 else [n - 1.2, n, 2] for e in (0, n) if len(NP.query(q.interpolate(e), predicate='intersects'))]
            b = q.buffer(rim(z))
            for j in ST.query(b, predicate='intersects'):
                x = stand[j].intersection(q); m = q.project(stand[j].centroid); h = max(.6, x.length / 2); C.append([max(0, m - h), min(n, m + h), 1])
            t = R.uniform(9, 30)
            while t < n - 7:
                C.append([t, t + 3.2, 1])
                if R.random() < .45 and not any(c[0] - .5 < t + 4.1 < c[1] + .5 for c in C): p, r = q.interpolate(t + 4.1), q.interpolate(t + 4.2); gate.append(['s', round(p.x, 2), round(p.y, 2), round(math.atan2(r.y - p.y, r.x - p.x), 3), DSIZE[z][2]])
                t += R.uniform(48, 92)
            at = 0; runs = []
            for a, b, c in sorted(C):
                a = max(a, at)
                if b < a + .1: continue
                if a > at + .3: runs.append([at, a, 0])
                elif a > at: a = at
                runs.append([a, b, c]); at = b
            if n > at + .05: runs.append([at, n, 0])
            for a, b, c in runs:
                m = max(1, round((b - a) / 110)); dit += [[round(float(v), 2) for p in sub(q, a + (b - a) * k / m, a + (b - a) * (k + 1) / m).coords for v in p] + [z * 10 + c] for k in range(m)]
    print('水溝', len(dit), '段', round(sum(line(d[:-1]).length for d in dit) / 1000), '公里，水門', len(gate), '蓋子', dict(collections.Counter(d[-1] % 10 for d in dit)))
    return dit, gate
if __name__ == '__main__':
    W = json.load(open('/tmp/douan-ways.json')); life = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../douan/life.json')))
    W['dit'], g = build(W, life, life); W['gear'] = [q for q in W['gear'] if q[0] != 's'] + g; W['marks'] = [m for m in W['marks'] if m[0] not in (8, 9)]; json.dump(W, open('/tmp/douan-ways.json', 'w'), ensure_ascii=False, separators=(',', ':'))
