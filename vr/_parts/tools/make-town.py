#!/usr/bin/env python3
"""斗安全鄉的地形（vr/douan/town.bin）：書齋周邊（make-near.py）以外、推定圖畫到的整塊地。

用法：先跑 make-near.py，再跑  python3 vr/_parts/tools/make-town.py <地景高度圖資料夾>   （約三分鐘；沖刷結果暫存在 /tmp/town-z.npy，只改路和房子時會直接用）
輸出：gzip 壓過的 [u32 JSON 長度][JSON][高度 Int16 差分，10 公尺一格，單位 0.05 公尺][地面種類 Uint8]
座標和 make-near.py 相同；書齋周邊那一塊的高度照抄 near.bin，交界往外 150 公尺順接。
"""
import gzip, json, math, os, struct, sys, time
import numpy as np
from scipy import ndimage as nd
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from landlib import dens, order_flow, simp, step

SRC = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); OUT = os.path.join(ROOT, 'vr/douan')
HX, HY, CX, CZ, E0 = 6.50, 7.84, 19., 9.8, 19.5
gx = lambda y: (HY - y) * 1000 + CX
gz = lambda x: (x - HX) * 1000 + CZ
D = json.load(open(os.path.join(OUT, 'data.json'))); NEAR = json.load(open(os.path.join(OUT, 'near.json'))); LU = [q[0] for q in D['meta']['lu']]
X0, Y0, NX, NY = -3.4, 0., 1130, 1000
T = np.fromfile(os.path.join(SRC, '全鄉_10m_地面.i16'), '<i2').reshape(NY, NX) * .1
WW = np.fromfile(os.path.join(SRC, '全鄉_10m_水面.i16'), '<i2').reshape(NY, NX) * .1
g = np.frombuffer(open(os.path.join(OUT, 'grid.bin'), 'rb').read(), 'u1').reshape(500, 565, 5)[:, :, 0].astype(int) - 1
lu = np.repeat(np.repeat(g, 2, 0), 2, 1); is_ = lambda *k: np.isin(lu, [LU.index(q) for q in k])
hill = nd.gaussian_filter(is_('hill', 'mtn', 'tea', 'hdry', 'vterr').astype(float), 2.2) > .5; hill &= ~is_('sea')

LINES = []
for r in D['roads']: LINES.append((r['P'], {'p': 7.5, 'f': 3.6}.get(r['cls'], 6.), {'c': 'x', 'f': 'farm'}.get(r['cls'], r['cls']), r['name']))
for s in D['streets']: LINES.append((s['P'], s['w'] * 1000, s['kind'], s['name']))
for f in D['farm']: LINES.append((f['P'], 3.4, 'farm', f['name']))
for t in D['trails']: LINES.append((t, 1.6, 'trail', ''))

def sample(a, x, y): return nd.map_coordinates(a, [(np.asarray(y) - Y0) * 100 - .5, (np.asarray(x) - X0) * 100 - .5], order=1, mode='nearest')
CACHE = '/tmp/town-z.npy'
if os.path.exists(CACHE): z = np.load(CACHE)
else:
    t0 = time.time(); near_hill = nd.binary_dilation(hill, iterations=5)
    idx = nd.distance_transform_edt(near_hill, return_distances=False, return_indices=True); plain = nd.gaussian_filter(T[tuple(idx)], 4); base = np.where(near_hill, plain, T)
    fixed = np.zeros_like(hill); fz = np.zeros_like(T)
    for P, w, k, n in LINES:
        if k == 'trail': continue
        q = dens(P); q = q[(q[:, 0] > X0 + .01) & (q[:, 0] < X0 + NX * .01 - .01) & (q[:, 1] > Y0 + .01) & (q[:, 1] < Y0 + NY * .01 - .01)]
        if len(q) < 2: continue
        ii, jj = ((q[:, 0] - X0) * 100).astype(int), ((q[:, 1] - Y0) * 100).astype(int); h = hill[jj, ii]
        if not h.any(): continue
        c = nd.gaussian_filter1d(nd.minimum_filter1d(nd.gaussian_filter1d(sample(T, q[:, 0], q[:, 1]), 20), 9), 14); fixed[jj[h], ii[h]] = True; fz[jj[h], ii[h]] = c[h]
    for P in [D['water'][k] for k in ('nc', 'kc', 'ht', 'qz', 'sc')] + [s['P'] for s in D['water']['streams']]:   # 推定圖畫的溪先定成谷底，山坡往它流
        q = dens(P); q = q[(q[:, 0] > X0 + .01) & (q[:, 0] < X0 + NX * .01 - .01) & (q[:, 1] > Y0 + .01) & (q[:, 1] < Y0 + NY * .01 - .01)]; ii, jj = ((q[:, 0] - X0) * 100).astype(int), ((q[:, 1] - Y0) * 100).astype(int); h = hill[jj, ii]
        if len(q) < 4 or not h.any(): continue
        c = nd.gaussian_filter1d(nd.minimum_filter1d(sample(nd.gaussian_filter(T, 2), q[:, 0], q[:, 1]), 9), 6)
        if c[:4].mean() < c[-4:].mean(): ii, jj, h, c = ii[::-1], jj[::-1], h[::-1], c[::-1]
        c = np.minimum.accumulate(c); new = h & ~fixed[jj, ii]; fixed[jj[new], ii[new]] = True; fz[jj[new], ii[new]] = c[new]
    wet = WW > -3000; fixed |= wet & hill; fz = np.where(wet & hill, T, fz)
    free = hill & ~fixed; free[[0, -1], :] = False; free[:, [0, -1]] = False
    start = base.copy(); start[fixed] = fz[fixed]; start[0], start[-1], start[:, 0], start[:, -1] = T[0], T[-1], T[:, 0], T[:, -1]
    goal = np.maximum(nd.gaussian_filter(T, 9), base); toe = nd.gaussian_filter(np.minimum(goal, base + 6. * nd.distance_transform_edt(hill)), 2)
    rng = np.random.default_rng(20270101); z = np.where(free, base + 2 + rng.random(T.shape) * 3 + .25 * np.maximum(0, goal - base), start); U = np.where(free, .020 * np.maximum(4, goal - base), 0.)
    N = 360
    for it in range(N):
        rec, ds = order_flow(z, free); order = np.argsort(z, axis=None, kind='stable'); step(z, rec, ds, order, free, U, .05, 10., .85); z = np.where(free, z + .055 * nd.laplace(z), z)
        if it % 40 == 39:
            want = nd.gaussian_filter(np.maximum(0, goal - base), 12); have = nd.gaussian_filter(np.maximum(.5, z - base), 12); U = np.where(free, U * np.clip(want / have, .7, 1.4), 0.); print(it + 1, '/', N, round(time.time() - t0), '秒', flush=True)
    rise = np.maximum(0, z - base); want = nd.gaussian_filter(np.maximum(0, goal - base), 14); have = nd.gaussian_filter(rise, 14)
    z = np.where(free, base + rise * np.clip(want / np.maximum(have, 1), .6, 1.5), z); z = np.where(hill, .8 * nd.gaussian_filter(z, .9) + .2 * np.where(fixed, z, toe), z)
    yy, xx = np.mgrid[0:NY, 0:NX]; e = np.clip((np.minimum.reduce([xx, yy, NX - 1 - xx, NY - 1 - yy]) * 10. - 20) / 220, 0, 1); e = e * e * (3 - 2 * e); z = z * e + T * (1 - e); np.save(CACHE, z)
print('山：目標最高 %.0f，做出 %.0f；坡度中位 %.0f 度' % (T[hill].max(), z[hill].max(), np.degrees(np.arctan(np.median(np.hypot(*np.gradient(z, 10))[hill])))))

# ---- 遊戲座標，10 公尺一格
S = 10.; x0, z0, nx, nz = -2120., -9880., 997, 1129
GX, GZ = np.meshgrid(x0 + S * np.arange(nx), z0 + S * np.arange(nz), indexing='ij'); mY = HY - (GX - CX) / 1000; mX = HX + (GZ - CZ) / 1000; P2 = [(mY - Y0) * 100 - .5, (mX - X0) * 100 - .5]
H = nd.map_coordinates(z, P2, order=1, mode='nearest') - E0; Hh = nd.map_coordinates(hill.astype(float), P2, order=1, mode='nearest')
rng = np.random.default_rng(7); n1 = nd.gaussian_filter(rng.standard_normal(H.shape), 1.3); n1 /= n1.std(); n2 = nd.gaussian_filter(rng.standard_normal(H.shape), 4); n2 /= n2.std()
bed = np.clip(nd.map_coordinates(is_('bed').astype(float), P2, order=1), 0, 1); H += np.clip(Hh * 1.3 - .3, 0, 1) * (n1 * .4 + n2 * 1.1) + bed * n2 * .18
kind = lu[np.clip(np.round(P2[0]).astype(int), 0, NY - 1), np.clip(np.round(P2[1]).astype(int), 0, NX - 1)]
kind = np.where((Hh > .5) & ~np.isin(kind, [LU.index(q) for q in ('hill', 'mtn', 'tea', 'hdry', 'vterr')]), LU.index('hill'), kind)

def around(Q, R):
    """每格到折線的距離與最近點（只算 R 公尺內）：回傳格子索引、距離、序號"""
    best = {}
    Q = np.asarray(Q); i = np.round((Q[:, 0] - x0) / S).astype(int); j = np.round((Q[:, 1] - z0) / S).astype(int); r = int(R / S) + 1
    oi, oj = [a.ravel() for a in np.meshgrid(np.arange(-r, r + 1), np.arange(-r, r + 1), indexing='ij')]
    I = (i[:, None] + oi).ravel(); J = (j[:, None] + oj).ravel(); K = np.repeat(np.arange(len(Q)), len(oi)); ok = (I >= 0) & (I < nx) & (J >= 0) & (J < nz); I, J, K = I[ok], J[ok], K[ok]
    d = np.hypot(x0 + I * S - Q[K, 0], z0 + J * S - Q[K, 1]); ok = d < R; I, J, K, d = I[ok], J[ok], K[ok], d[ok]; o = np.lexsort((d, I * nz + J)); c = (I * nz + J)[o]; f = np.r_[True, c[1:] != c[:-1]] if len(c) else np.zeros(0, bool); o = o[f]
    return (I[o], J[o]), d[o], K[o]
def hat(G): return nd.map_coordinates(H, [(G[:, 0] - x0) / S, (G[:, 1] - z0) / S], order=1, mode='nearest')
smooth = lambda t: (lambda c: c * c * (3 - 2 * c))(np.clip(t, 0, 1))
NR = (NEAR['x0'], NEAR['x0'] + NEAR['s'] * (NEAR['nx'] - 1), NEAR['z0'], NEAR['z0'] + NEAR['s'] * (NEAR['nz'] - 1))
innear = lambda G, m=0: (G[:, 0] > NR[0] + m) & (G[:, 0] < NR[1] - m) & (G[:, 1] > NR[2] + m) & (G[:, 1] < NR[3] - m)
inmap = lambda G: (G[:, 0] > x0 + 12) & (G[:, 0] < x0 + S * (nx - 1) - 12) & (G[:, 1] > z0 + 12) & (G[:, 1] < z0 + S * (nz - 1) - 12)
def runs(ok):
    lab, m = nd.label(ok); return [np.flatnonzero(lab == s) for s in range(1, m + 1)]
def game(P, st=.004): q = dens(P, st); return np.c_[gx(q[:, 1]), gz(q[:, 0])]

# ---- 水：溪、北溝、乾溝、小水路、圳。水面由上游往下游緩降，河槽往下挖
W = D['water']; wet = WW > -3000; wi = nd.distance_transform_edt(~wet, return_distances=False, return_indices=True); level = nd.gaussian_filter(WW[tuple(wi)], 3)
from shapely import LineString, Point, STRtree
WAYS = json.load(open('/tmp/douan-ways.json')); RL = [l for l in WAYS['lines'] if l[0] not in ('trail', 'stair')]; RGEO = [LineString(l[3]) for l in RL]; RTR = STRtree(RGEO)
def aside(G, hw):
    """路為主：小溪和圳跟路疊在一起走的那幾段，推到路邊去（只是橫過的不動，那是涵洞或橋）"""
    G = G.copy(); D = np.zeros(G.shape); hit = np.full(len(G), -1)
    for i, p in enumerate(G):
        q = Point(p); c = [(RGEO[j].distance(q) - RL[j][1] / 2, j) for j in RTR.query(q.buffer(14))]
        if c and min(c)[0] < hw + .8: hit[i] = min(c)[1]
    for j in set(hit[hit >= 0]):
        for run in runs(nd.binary_closing(hit == j, iterations=2)):
            if len(run) * 6 < RL[j][1] + 2 * hw + 18: continue
            g = RGEO[j]; S_ = []
            for i in run:
                t = g.project(Point(G[i])); a, b = g.interpolate(max(0, t - 2)), g.interpolate(min(g.length, t + 2)); v = np.array([b.x - a.x, b.y - a.y]); v /= np.hypot(*v) or 1; f = g.interpolate(t); S_.append((i, np.array([f.x, f.y]), np.array([-v[1], v[0]])))
            sd = np.sign(sum((G[i] - f) @ n for i, f, n in S_)) or 1
            for i, f, n in S_: D[i] = f + n * sd * (RL[j][1] / 2 + hw * 1.25 + 1.5) - G[i]
    return G + nd.gaussian_filter1d(nd.maximum_filter1d(np.maximum(D, 0), 5, axis=0) + nd.minimum_filter1d(np.minimum(D, 0), 5, axis=0), 1, axis=0) if (D != 0).any() else G
rivers = []; WATER = [(P, 15. if n == 0 else 7., 'main') for n, P in enumerate(W['main'])] + [(W['nc'], 4., 'nc'), (W['kc'], 2.6, 'up'), (W['ht'], 2.6, 'up'), (W['qz'], 2.6, 'up')] + [(s['P'], max(.7, s['w'] * .8), 'st') for s in W['streams']] + [(c, 1.3, 'canal') for c in W['canals']] + [(W['sc'], 5., 'dry')]
RP = []; from shapely.ops import unary_union, linemerge; import shapely
CSRC = unary_union([LineString(np.array(c).reshape(-1, 2)) for c in WAYS['cansrc']]).buffer(4); culv = list(WAYS['culv'])
WG_ = []
for P, hw, t in WATER:   # 平地上的圳和小溪改成水泥溝（WAYS['canal']），這裡只留山邊的
    G = game(P, .006); G = G[inmap(G)]
    if len(G) < 6: continue
    if t not in ('st', 'canal'): WG_.append((G, hw, t)); continue
    g = LineString(G).difference(CSRC)
    for q in getattr(g, 'geoms', [g]):
        if q.length > 30: n_ = max(6, int(q.length / 6)); WG_.append((np.array([q.interpolate(i / n_, normalized=True).coords[0] for i in range(n_ + 1)]), hw, t))
for G, hw, t in WG_:
    if t != 'main': G = aside(G, hw)
    if t == 'st':   # 山邊的小溪過路：涵洞，路兩邊矮欄杆
        gl = LineString(G)
        for j in RTR.query(gl, predicate='intersects'):
            x = RGEO[j].intersection(gl)
            for q in getattr(x, 'geoms', [x]):
                if q.geom_type != 'Point': continue
                f = RGEO[j].project(q); a, b = RGEO[j].interpolate(max(0, f - 1.5)), RGEO[j].interpolate(f + 1.5); v = np.array([b.x - a.x, b.y - a.y]); v /= np.hypot(*v) or 1
                for d in (1, -1): e = np.array([q.x, q.y]) + np.array([-v[1], v[0]]) * d * (RL[j][1] / 2 + .12); culv.append([round(float(e[0]), 2), round(float(e[1]), 2), round(math.atan2(v[1], v[0]), 3), round(2 * hw + 2.4, 1)])
    if t == 'main': mx, my = HX + (G[:, 1] - CZ) / 1000, HY - (G[:, 0] - CX) / 1000; y = sample(level, mx, my) - E0
    else:
        y = nd.gaussian_filter1d(nd.minimum_filter1d(hat(G), 5), 6, mode='nearest') - (.35 if t in ('canal', 'st') else .9)
    if y[:5].mean() < y[-5:].mean(): G, y = G[::-1], y[::-1]
    y = np.minimum.accumulate(nd.gaussian_filter1d(y, 8, mode='nearest')); y = np.maximum(y, -E0 + .05)
    dep = {'main': 1.7 if hw > 10 else 1.1, 'nc': .9, 'up': .7, 'dry': .2}.get(t, .45)
    c, d, k = around(G, hw * 1.25 + 22); a = smooth((d - hw * .35) / (hw * .9)); cut = y[k] - dep * (1 - a) + .9 * a; h = H[c]
    e = hw * 1.25 + 4; inside = d < e; b = np.clip((d - e) / 16, 0, 1); H[c] = np.where(inside, np.minimum(h, cut), np.maximum(h, (y[k] + .35) * (1 - b) + h * b) if t != 'st' else h)
    if t == 'dry': continue
    for q in runs(~innear(G, 30)):
        if len(q) > 5: rivers.append({'hw': hw, 'P': [[round(u, 1), round(v, 1), round(float(w), 2)] for (u, v), w in list(zip(G[q], y[q]))[::2 if t == 'main' else 3]]})
    if hw > 2: RP.append((G, y, hw))
ponds = [[round(gx(p[1]), 1), round(gz(p[0]), 1), round(p[2] * 1000, 1)] for p in W['ponds']]
for p in ponds:
    for _ in range(3):   # 水塘讓開路
        q = Point(p[:2]); d, j = min([(RGEO[j].distance(q) - RL[j][1] / 2, j) for j in RTR.query(q.buffer(p[2] + 20))] + [(99, 0)])
        if d < p[2] + 4: f = RGEO[j].interpolate(RGEO[j].project(q)); v = np.array([p[0] - f.x, p[1] - f.y]); v /= np.hypot(*v) or 1; p[0], p[1] = [round(float(a + b * (p[2] + 4.5 - d)), 1) for a, b in zip(p[:2], v)]
    q = Point(p[:2]); p[2] = round(max(4., min([p[2]] + [RGEO[j].distance(q) - RL[j][1] / 2 - 4 for j in RTR.query(q.buffer(p[2] + 20))])), 1)   # 還擠就縮小
    c, d, k = around([p[:2]], p[2] + 14); R_ = max(p[2], float(d.min()) + .1); y = float(np.median(H[c][d < R_])); H[c] = np.where(d < R_, y - .9, np.maximum(H[c], np.where(d < p[2] + 8, y + .1, -99))); p.append(round(y - .25, 2))
lake = (kind == LU.index('pond')); LY = float(np.median(WW[(lu == LU.index('pond')) & wet])) - E0; near_lake = nd.binary_dilation(lake, iterations=2) & ~lake
H[lake] = np.minimum(H[lake], LY - .8); H[near_lake] = np.maximum(H[near_lake], LY + .25)
H = np.where(H + E0 < 0, np.minimum(H, -E0 - 1.2), H)

# 從這裡起用 make-roads.py 整理過的路（含補上的小路）和房子
WG = STRtree([LineString(l[3]).buffer(l[1] / 2 + 1.2) for l in WAYS['lines'] if l[0] != 'trail']); offroad = lambda p: not len(WG.query(Point(p[0], p[1]), predicate='intersects')); LINES = [([[HX + (q[1] - CZ) / 1000, HY - (q[0] - CX) / 1000] for q in P], w, k, n) for k, w, n, P in WAYS['lines']]
# ---- 路：過溪的地方架橋，其餘把地削平或填高
RG = np.vstack([np.c_[G, y, np.full(len(y), hw)] for G, y, hw in RP]); from scipy.spatial import cKDTree; tree = cKDTree(RG[:, :2]); lines = []; spans = []
R = json.load(open(os.path.join(SRC, '鐵道縱斷面.json'))); UNDER = []   # 高架下的路：淨高不到 4.2 公尺就往下挖
for name in ('山海線', '縱貫線'):
    A = np.array(R[name]); G = np.c_[gx(A[:, 1]), gz(A[:, 0])]; ok = inmap(G); G = G[ok]; y = A[ok][:, 3] - E0; hi = y - hat(G) > 2.6
    for a in range(len(G) - 1):
        if hi[a] or hi[a + 1]: UNDER.append((LineString([G[a], G[a + 1]]), min(y[a], y[a + 1]) - 1.5 - 5.))
UT = STRtree([u[0] for u in UNDER])
for P, w, k, name in LINES:
    Q = game(P); ok = inmap(Q) & ~innear(Q, 4)
    for r in runs(ok):
        if len(r) < 3: continue
        q = Q[r]; y = hat(q); sg = {'p': 12, 'c': 10, 'x': 9, 'farm': 5, 'trail': 2}.get(k, 4); y = nd.gaussian_filter1d(y, sg, mode='nearest') if len(q) > 3 * sg else nd.gaussian_filter1d(y, 1.5, mode='nearest'); keep = np.ones(len(q), bool)
        for i in UT.query(LineString(q), predicate='intersects') if len(q) > 1 and k != 'trail' else ():
            c = LineString(q).intersection(UNDER[i][0]).centroid; y = np.minimum(y, UNDER[i][1] + .08 * np.maximum(0, np.hypot(q[:, 0] - c.x, q[:, 1] - c.y) - w))
        if k != 'trail':
            d, n = tree.query(q); over = nd.binary_closing(np.r_[[False] * 4, d < RG[n, 3] * 1.25 + 3, [False] * 4], iterations=3)[4:-4]
            for b in runs(over):
                a, e = max(0, b[0] - 1), min(len(q) - 1, b[-1] + 1)
                if a == 0 or e == len(q) - 1 or (e - a > 14 and RG[n[a:e + 1], 3].max() < 6): continue   # 沿著溪走的路不是橋
                top = float(RG[n[a:e + 1], 2].max()) + 2.2; L = np.hypot(*(q[e] - q[a])); ya, yb = max(y[a], top), max(y[e], top); keep[a + 1:e] = False
                up = np.arange(len(q)); y = np.maximum(y, np.where(up <= a, ya - (a - up) * 4 * .07, np.where(up >= e, yb - (up - e) * 4 * .07, -99)))
                spans.append([*[round(float(v), 1) for v in (*q[a], *q[e])], round(float(ya), 2), round(float(yb), 2), round(w / 2 + .6, 1), {'p': 0, 'c': 0, 'x': 0}.get(k, 1)]); q[a:e + 1] = q[a] + (q[e] - q[a]) * np.linspace(0, 1, e - a + 1)[:, None]
            sh = 5. if k in 'pcx' else 2.5; R = w / 2 + sh * 2 + 3
            if keep.any(): c, d, m = around(q[keep], R + 4); a = smooth((d - w / 2 - 5) / (sh * 2 + 2)); H[c] = (y[keep][m] - .12) * (1 - a) + H[c] * a
        lines.append([k, round(w, 1), name, [[round(float(v), 1) for v in q[i]] for i in simp(q, .08 if k in ('p', 'c', 'x', 'st') else .2)]])

# 過溪卻沒架橋的小路：當成涵洞，兩邊矮欄杆
SPT = STRtree([LineString([s_[:2], s_[2:4]]).buffer(s_[6] + 4) for s_ in spans])
for G, y, hw in RP:
    gl = LineString(G)
    for j in RTR.query(gl, predicate='intersects'):
        x = RGEO[j].intersection(gl)
        for q in getattr(x, 'geoms', [x]):
            if q.geom_type != 'Point' or len(SPT.query(q, predicate='intersects')): continue
            f = RGEO[j].project(q); a, b = RGEO[j].interpolate(max(0, f - 1.5)), RGEO[j].interpolate(f + 1.5); v = np.array([b.x - a.x, b.y - a.y]); v /= np.hypot(*v) or 1
            for d in (1, -1): e = np.array([q.x, q.y]) + np.array([-v[1], v[0]]) * d * (RL[j][1] / 2 + .12); culv.append([round(float(e[0]), 2), round(float(e[1]), 2), round(math.atan2(v[1], v[0]), 3), round(2 * hw + 2.4, 1)])

# ---- 鐵道：照縱斷面的軌面高；低路堤、淺路塹整地，高的架橋，深的過隧道
R = json.load(open(os.path.join(SRC, '鐵道縱斷面.json'))); rail = []
for name in ('山海線', '縱貫線'):
    A = np.array(R[name]); G = np.c_[gx(A[:, 1]), gz(A[:, 0])]; y = A[:, 3] - E0; ok = inmap(G); G, y = G[ok], y[ok]; t = np.arange(len(G)); u = np.arange(0, len(G) - 1 + 1e-9, .5); G = np.c_[np.interp(u, t, G[:, 0]), np.interp(u, t, G[:, 1])]; y = np.interp(u, t, y)
    dy = y - hat(G); mode = np.where(dy > 3.2, 1, np.where(dy < -11, 2, 0)); mode = nd.median_filter(mode, 5)
    for m in (1, 2):   # 太短的橋、隧道併回路堤路塹
        for r in runs(mode == m):
            if len(r) < 4: mode[r] = 0
    s = mode == 0; GG = dens(np.c_[G, y], .5) if False else G
    f = np.linspace(0, len(G) - 1, (len(G) - 1) * 3 + 1); F = np.c_[np.interp(f, np.arange(len(G)), G[:, 0]), np.interp(f, np.arange(len(G)), G[:, 1])]; fy = np.interp(f, np.arange(len(G)), y); fm = mode[np.round(f).astype(int)]
    for r in runs(fm == 0):
        c, d, m = around(F[r], 34); h = H[c]; yy = fy[r][m] - .55; o = np.maximum(0, d - 7.5) * .62; H[c] = np.clip(h, yy - o, yy + o)
    rail.append({'n': name, 'P': [[round(float(a), 1), round(float(b), 1), round(float(c), 2), int(m)] for (a, b), c, m in zip(G, y, mode)]}); print(name, {m: int((mode == m).sum()) * 10 for m in (0, 1, 2)}, '公尺（平、高架、隧道）')
stations = [[s[0], round(gx(s[2]), 1), round(gz(s[1]), 1)] for s in D['rail']['stations']]

# ---- 接上書齋周邊：照抄 near.bin，交界往外順
b = open(os.path.join(OUT, 'near.bin'), 'rb').read(); NN = NEAR['nx'] * NEAR['nz']; HN = np.frombuffer(b[:NN * 2], '<i2').reshape(NEAR['nx'], NEAR['nz'])[::2, ::2] * .01
i0, j0 = int((NR[0] - x0) / S), int((NR[2] - z0) / S); a1, b1 = HN.shape; b1 = min(b1, nz - j0); delta = np.zeros(H.shape); m = np.ones(H.shape, bool); m[i0:i0 + a1, j0:j0 + b1] = False; delta[i0:i0 + a1, j0:j0 + b1] = HN[:, :b1] - H[i0:i0 + a1, j0:j0 + b1]
d, ix = nd.distance_transform_edt(m, return_indices=True); print('交界高差 %.1f' % np.abs(delta[ix[0], ix[1]][(d > 0) & (d < 2)]).max()); H = H + delta[ix[0], ix[1]] * np.where(d > 0, 1 - smooth(d * S / 150), 1)

# ---- 房子、樹
inn = lambda x, y, m=14: x0 + m < gx(y) < x0 + S * (nx - 1) - m and z0 + m < gz(x) < z0 + S * (nz - 1) - m and not (NR[0] + 8 < gx(y) < NR[1] - 8 and NR[2] + 8 < gz(x) < NR[3] - 8)
here = lambda p, m=14: x0 + m < p[0] < x0 + S * (nx - 1) - m and z0 + m < p[1] < z0 + S * (nz - 1) - m and not (NR[0] + 8 < p[0] < NR[1] - 8 and NR[2] + 8 < p[1] < NR[3] - 8)
houses, aprons, stops, signs = [[q for q in WAYS[k] if here(q)] for k in ('houses', 'aprons', 'stops', 'signs')]; more = {k: [q for q in WAYS[k] if here(q[1:] if k in ('marks', 'canal', 'gear') else q)] for k in ('pads', 'dit', 'lamps', 'marks', 'canal')}; more['culv'] = [q for q in culv if here(q)]; more['gear'] = [q for q in WAYS['gear'] if here(q[1:])]; more['fence'] = WAYS['fence']; cuts = WAYS['cuts']; poles = [r for r in ([p for p in l if here(p)] for l in WAYS['poles']) if r]
# 平交道：路和平地上的鐵道交會的地方，兩邊立交叉標誌、警示燈和柵欄，前面六十公尺立警告標誌
from shapely import LineString, STRtree
RG2 = [LineString([a[:2], b[:2]]) for r in rail for a, b in zip(r['P'], r['P'][1:]) if a[3] == 0 and b[3] == 0]; RT = STRtree(RG2); nx0 = len(signs); xing = []; HT2 = STRtree([Point(h[0], h[1]).buffer(min(h[4], h[5]) / 2) for h in houses])
for k, w, _, P in lines:
    if k == 'trail': continue
    g = LineString([p[:2] for p in P])
    for i in RT.query(g):
        q = g.intersection(RG2[i])
        if q.is_empty or q.geom_type != 'Point': continue
        t = g.project(q); c0, c1 = RG2[i].coords; e = np.array([c1[0] - c0[0], c1[1] - c0[1]]); e /= np.hypot(*e); ry = next(a[2] + (b[2] - a[2]) * math.hypot(q.x - a[0], q.y - a[1]) / math.hypot(b[0] - a[0], b[1] - a[1]) for r_ in rail for a, b in zip(r_['P'], r_['P'][1:]) if a[0] == c0[0] and a[1] == c0[1] and b[0] == c1[0]); xing.append([round(q.x, 1), round(q.y, 1), round(-e[1], 3), round(e[0], 3), round(ry - .18, 2), round(w, 1)])
        for d in (1, -1):
            for off, kk in ((6.5, 'X'), (60, 'W')):
                u = t - d * off
                if not 0 < u < g.length or kk == 'W' and k not in ('p', 'c', 'x', 'st', 'main'): continue
                a, b = g.interpolate(u), g.interpolate(u + d * 2); v = np.array([b.x - a.x, b.y - a.y]); v /= np.hypot(*v) or 1; o = next((o for o in (w / 2 + 1, w / 2 + 1.8, w / 2 + 2.8) if not any(RGEO[j].distance(Point(a.x - v[1] * o, a.y + v[0] * o)) < RL[j][1] / 2 + .3 for j in RTR.query(Point(a.x - v[1] * o, a.y + v[0] * o).buffer(6))) and not len(HT2.query(Point(a.x - v[1] * o, a.y + v[0] * o), predicate='intersects'))), None)
                if o is None: continue
                signs.append([round(a.x - v[1] * o, 1), round(a.y + v[0] * o, 1), round(math.atan2(v[1], v[0]), 3), kk, [round(w, 1)] if kk == 'X' else 'x'])
print('平交道的標誌', len(signs) - nx0)
from shapely import points, Polygon   # 房子四周是院子空地，不是水田
FT = STRtree([Point(h[0], h[1]).buffer(math.hypot(h[4], h[5]) / 2 + 3) for h in WAYS['houses']]); m = np.zeros(kind.size, bool); m[FT.query(points(GX.ravel(), GZ.ravel()), predicate='intersects')[0]] = True; m = m.reshape(kind.shape); TF = STRtree([Polygon(np.array(f[0]).reshape(-1, 2)) for f in WAYS['faces'] if f[1] != 'farm']); t_ = np.zeros(kind.size, bool); t_[TF.query(points(GX.ravel(), GZ.ravel()), predicate='intersects')[0]] = True; m |= t_.reshape(kind.shape)
kind[m & np.isin(kind, [LU.index(q) for q in ('canal', 'spring', 'terrace', 'tannan', 'minor', 'east', 'dry', 'pine', 'vterr', 'hdry', 'tea')])] = len(LU)
RGB_ = unary_union([LineString([p[:2] for p in r['P']]) for r in rail]).buffer(15); shapely.prepare(RGB_); t_ = shapely.contains_xy(RGB_, GX.ravel(), GZ.ravel()).reshape(kind.shape); kind[t_ & (kind == len(LU))] = LU.index('scrub')   # 鐵道兩邊是草，不是水泥地
LOTS = [q[:5] for k in ('lots', 'schools') for q in json.load(open('/tmp/douan-lots.json'))[k] if k == 'schools' or q[5] != 1]
def inlot(x, z): return any(abs((x - a) * math.cos(h) + (z - b) * math.sin(h)) < d / 2 + .5 and abs((x - a) * math.sin(h) - (z - b) * math.cos(h)) < w / 2 + .5 for a, b, h, w, d in LOTS)   # 停車場、堆置場、學校裡不種樹
trees = [[round(gx(t[1]), 1), round(gz(t[0]), 1), round(t[2] * 1000, 1), t[3]] for t in D['trees'] if inn(t[0], t[1]) and offroad([gx(t[1]), gz(t[0])]) and not inlot(gx(t[1]), gz(t[0]))]
bamboo = [[round(gx(t[1]), 1), round(gz(t[0]), 1), round(t[2] * 1000, 1)] for t in D['bamboo'] if inn(t[0], t[1]) and offroad([gx(t[1]), gz(t[0])])]
pv = [[round(gx(p[1]), 1), round(gz(p[0]), 1)] for p in D['pv'] if inn(p[0], p[1], 20)]
from shapely import box   # 光電板不跨在路上、不壓到房子
pv = [p for p in pv if not any(len(t.query(box(p[0] - 3.5, p[1] - 19, p[0] + 3.5, p[1] + 19), predicate='intersects')) for t in (WG, FT))]
J = {'x0': x0, 'z0': z0, 's': S, 'nx': nx, 'nz': nz, 'unit': .05, 'rivers': rivers, 'ponds': ponds, 'lake': round(LY, 2), 'lines': lines, 'spans': spans, 'rail': rail, 'xing': xing, 'stations': stations, 'houses': houses, 'aprons': aprons, 'stops': stops, 'signs': signs, 'cuts': cuts, 'poles': poles, 'trees': trees, 'bamboo': bamboo, 'pv': pv, **more}
js = json.dumps(J, allow_nan=False, ensure_ascii=False, separators=(',', ':')).encode(); js += b' ' * (-(len(js) + 4) % 4); h = np.round(H / .05).clip(-32000, 32000).astype('<i2'); dl = h.copy(); dl[:, 1:] = h[:, 1:] - h[:, :-1]
raw = struct.pack('<I', len(js)) + js + dl.tobytes() + kind.astype('u1').tobytes()
with open(os.path.join(OUT, 'town.bin'), 'wb') as f: f.write(gzip.compress(raw, 9, mtime=0))
print('town', H.shape, {k: len(J[k]) for k in ('rivers', 'lines', 'spans', 'houses', 'trees', 'bamboo', 'pv')}, 'JSON', len(js), '壓縮後', os.path.getsize(os.path.join(OUT, 'town.bin')))
if os.environ.get('SHADE'):
    from PIL import Image
    a, b = np.gradient(H, S); l = np.clip(.62 + (a * .5 - b * .5) * .6, 0, 1); im = np.stack([l * 255] * 3, -1); im[bed > .5] *= [.95, .92, .82]; im[Hh > .5] *= [.8, .95, .75]; im[lake] = [60, 110, 190]; im[H < -E0] = [60, 110, 170]
    def put(P, c):
        for p in P: im[int(np.clip(round((p[0] - x0) / S), 0, nx - 1)), int(np.clip(round((p[1] - z0) / S), 0, nz - 1))] = c
    for r in rivers: put(dens(r['P'], 5), [60, 110, 190])
    for l in lines: put(dens(l[3], 5), [230, 190, 80] if l[0] in 'pcx' else [215, 215, 215])
    for r in rail: put([p for p in r['P'] if p[3] != 2], [20, 20, 20])
    for s in spans: put([s[:2], s[2:4]], [255, 0, 255])
    put(houses, [170, 60, 50]); Image.fromarray(im.clip(0, 255).astype('u1')[::-1]).save(os.environ['SHADE'])
