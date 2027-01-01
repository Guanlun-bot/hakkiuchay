#!/usr/bin/env python3
"""書齋周邊的地形（vr/douan/near.bin、near.json、far.bin）。

讀：專案檔案「地景高度圖」（全鄉 10 公尺、遠景 50 公尺高度）與 vr/douan/ 的推定圖資料。
山坡不是直接用那張 10 公尺圖（山腳有直立的接縫），而是以它的山勢為目標，讓雨水沖刷出溪溝和支稜再用。
用法：python3 vr/_parts/tools/make-near.py <地景高度圖資料夾>     （需要 numpy、scipy、numba、pillow）

遊戲座標（公尺）：+x 朝北、+z 朝東；宅子 (6.50, 7.84) 在遊戲的 (19, 9.8)。y＝海拔 − E0。
"""
import json, math, os, sys
import numpy as np
from numba import njit
from scipy import ndimage as nd

SRC = sys.argv[1]
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'))
OUT = os.path.join(ROOT, 'vr/douan')
HX, HY, CX, CZ, E0 = 6.50, 7.84, 19., 9.8, 19.5
gx = lambda y: (HY - y) * 1000 + CX          # 推定圖 y → 遊戲 x（北）
gz = lambda x: (x - HX) * 1000 + CZ          # 推定圖 x → 遊戲 z（東）
D = json.load(open(os.path.join(OUT, 'data.json')))
LU = [q[0] for q in D['meta']['lu']]

# ---- 推定圖座標、10 公尺格，列由北往南
X0, Y0, NX, NY = 4.6, 5.9, 330, 360
src = np.fromfile(os.path.join(SRC, '全鄉_10m_地面.i16'), '<i2').reshape(1000, 1130) * .1
j0, i0 = round(Y0 * 100), round((X0 + 3.4) * 100)
T = src[j0:j0 + NY, i0:i0 + NX].copy()
g = np.frombuffer(open(os.path.join(OUT, 'grid.bin'), 'rb').read(), 'u1').reshape(500, 565, 5)[:, :, 0].astype(int) - 1
lu = np.repeat(np.repeat(g, 2, 0), 2, 1)[j0:j0 + NY, i0:i0 + NX]
is_ = lambda *k: np.isin(lu, [LU.index(q) for q in k])
yy, xx = np.mgrid[0:NY, 0:NX]; mx = X0 + (xx + .5) * .01; my = Y0 + (yy + .5) * .01
hill = is_('hill', 'mtn', 'tea', 'hdry', 'vterr'); sea = is_('sea')
hill = nd.gaussian_filter(hill.astype(float), 2.2) > .5      # 20 公尺的鋸齒邊磨順
hill &= ~sea

def sample(a, x, y):
    return nd.map_coordinates(a, [(np.asarray(y) - Y0) * 100 - .5, (np.asarray(x) - X0) * 100 - .5], order=1, mode='nearest')
def dens(P, step=.004):
    o = []
    for a, b in zip(P, P[1:]):
        n = max(1, math.ceil(math.dist(a[:2], b[:2]) / step)); o += [[a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n] for k in range(n)]
    return np.array(o + [list(P[-1][:2])])
def inside(P, m=0.):
    return any(X0 + m < p[0] < X0 + NX * .01 - m and Y0 + m < p[1] < Y0 + NY * .01 - m for p in P)

# 平地的高度，伸進山腳底下（山坡從這裡往上長）
plain = T.copy(); near_hill = nd.binary_dilation(hill, iterations=5)
idx = nd.distance_transform_edt(near_hill, return_distances=False, return_indices=True); plain = nd.gaussian_filter(T[tuple(idx)], 4)
base = np.where(near_hill, plain, T)

# 山裡的路和溫泉街是谷底：高度先定，水往那裡流
LINES = []
for r in D['roads']: LINES.append((r['P'], 7.5 if r['cls'] == 'p' else 6., r['cls'], r['name']))
for s in D['streets']: LINES.append((s['P'], s['w'] * 1000, s['kind'], s['name']))
for f in D['farm']: LINES.append((f['P'], 3.4, 'farm', f['name']))
for t in D['trails']: LINES.append((t, 1.6, 'trail', ''))
LINES = [l for l in LINES if inside(l[0])]
fixed = np.zeros_like(hill); fz = np.zeros_like(T)
for P, w, k, n in LINES:
    if k == 'trail': continue
    q = dens(P); q = q[[X0 + .01 < a < X0 + NX * .01 - .01 and Y0 + .01 < b < Y0 + NY * .01 - .01 for a, b in q]]
    if len(q) < 2: continue
    ii, jj = ((q[:, 0] - X0) * 100).astype(int), ((q[:, 1] - Y0) * 100).astype(int)
    if not hill[jj, ii].any(): continue
    z = nd.minimum_filter1d(nd.gaussian_filter1d(sample(T, q[:, 0], q[:, 1]), 20), 9); z = nd.gaussian_filter1d(z, 14)
    for a, b, c in zip(ii, jj, z):
        if hill[b, a]: fixed[b, a] = True; fz[b, a] = c

# ---- 沖刷：抬升（照目標山勢）＋河流下切＋坡面崩塌，到接近穩定
@njit(cache=True)
def order_flow(z, free):
    """每格流向最低的鄰格；回傳接收格與由低到高的次序"""
    ny, nx = z.shape; rec = np.arange(ny * nx); ds = np.ones(ny * nx)
    for j in range(1, ny - 1):
        for i in range(1, nx - 1):
            if not free[j, i]: continue
            best = 0.; k = j * nx + i
            for a in (-1, 0, 1):
                for b in (-1, 0, 1):
                    if a or b:
                        d = 1.41421 if a and b else 1.; s = (z[j, i] - z[j + a, i + b]) / d
                        if s > best: best = s; rec[k] = (j + a) * nx + i + b; ds[k] = d
    return rec, ds
@njit(cache=True)
def step(z, rec, ds, order, free, U, K, dx, tmax):
    n = z.size; A = np.ones(n); f = z.ravel(); fr = free.ravel(); u = U.ravel()
    for q in range(n - 1, -1, -1):
        k = order[q]
        if rec[k] != k: A[rec[k]] += A[k]
    for q in range(n):
        k = order[q]
        if not fr[k]: continue
        r = rec[k]; h = f[k] + u[k]
        if r != k:
            c = K * (A[k] * dx * dx) ** .45 / (dx * ds[k]); h = (h + c * f[r]) / (1 + c)
            h = min(h, f[r] + tmax * dx * ds[k])
        f[k] = h
    return A

free = hill & ~fixed; free[[0, -1], :] = False; free[:, [0, -1]] = False
start = base.copy(); start[fixed] = fz[fixed]
goal = np.maximum(nd.gaussian_filter(T, 9), base)                    # 目標山勢：只取大形
toe = nd.gaussian_filter(np.minimum(goal, base + 6. * nd.distance_transform_edt(hill)), 2)
rim = np.minimum.reduce([xx, yy, NX - 1 - xx, NY - 1 - yy]) * 10.
rng = np.random.default_rng(20270101)
z = np.where(free, base + 2 + rng.random(T.shape) * 3 + .25 * np.maximum(0, goal - base), start)
U = np.where(free, .020 * np.maximum(4, goal - base), 0.)
for it in range(600):
    rec, ds = order_flow(z, free); order = np.argsort(z, axis=None, kind='stable')
    A = step(z, rec, ds, order, free, U, .05, 10., .85)
    z = np.where(free, z + .055 * nd.laplace(z), z)
    if it % 60 == 59:    # 讓大形跟著目標，細的溪溝由水決定
        want = nd.gaussian_filter(np.maximum(0, goal - base), 12); have = nd.gaussian_filter(np.maximum(.5, z - base), 12); U = np.where(free, U * np.clip(want / have, .7, 1.4), 0.)
rise = np.maximum(0, z - base); want = nd.gaussian_filter(np.maximum(0, goal - base), 14); have = nd.gaussian_filter(rise, 14)
z = np.where(free, base + rise * np.clip(want / np.maximum(have, 1), .6, 1.5), z)
z = np.where(hill, .8 * nd.gaussian_filter(z, .9) + .2 * np.where(fixed, z, toe), z)
edge = np.clip((rim - 20) / 220, 0, 1); edge = edge * edge * (3 - 2 * edge)
z = z * edge + T * (1 - edge)
print('山：目標最高 %.0f，做出 %.0f；坡度中位 %.0f 度' % (T[hill].max(), z[hill].max(), np.degrees(np.arctan(np.median(np.hypot(*np.gradient(z, 10))[hill])))))

# ---- 換到遊戲座標：全區 5 公尺
S = 5.; x0, z0, nx, nz = -1240., -1560., 569, 629                       # x −1240…1600，z −1560…1580
GX, GZ = np.meshgrid(x0 + S * np.arange(nx), z0 + S * np.arange(nz), indexing='ij')
mY = HY - (GX - CX) / 1000; mX = HX + (GZ - CZ) / 1000; P2 = [(mY - Y0) * 100 - .5, (mX - X0) * 100 - .5]
H = nd.map_coordinates(z, P2, order=3, mode='nearest') - E0
Hh = nd.map_coordinates(hill.astype(float), P2, order=1, mode='nearest')
n1 = nd.gaussian_filter(rng.standard_normal(H.shape), 2.2); n1 /= n1.std(); n2 = nd.gaussian_filter(rng.standard_normal(H.shape), 7); n2 /= n2.std()
H += np.clip(Hh * 1.3 - .3, 0, 1) * (n1 * .45 + n2 * 1.1)
bed = np.clip(nd.map_coordinates(is_('bed').astype(float), P2, order=1), 0, 1); H += bed * (n1 * .12 + n2 * .16)

# 大陂溪：推定圖的主流與分流往下挖出河槽，水面由上游往下游緩降
ww = np.fromfile(os.path.join(SRC, '全鄉_10m_水面.i16'), '<i2').reshape(1000, 1130)[j0:j0 + NY, i0:i0 + NX] * .1
wet = ww > -3000; wi = nd.distance_transform_edt(~wet, return_distances=False, return_indices=True); level = nd.gaussian_filter(ww[tuple(wi)], 3)
def linedist(Q, R):
    """每格到折線的距離與最近點的序號（只算 R 公尺內）"""
    d = np.full(H.shape, 1e9); who = np.zeros(H.shape, int)
    for k, (a, b) in enumerate(Q):
        i, j = (a - x0) / S, (b - z0) / S; r = int(R / S) + 1; i1, i2, k1, k2 = max(0, int(i) - r), min(nx, int(i) + r + 2), max(0, int(j) - r), min(nz, int(j) + r + 2)
        if i1 >= i2 or k1 >= k2: continue
        q = np.hypot(GX[i1:i2, k1:k2] - a, GZ[i1:i2, k1:k2] - b); s = q < d[i1:i2, k1:k2]; d[i1:i2, k1:k2][s] = q[s]; who[i1:i2, k1:k2][s] = k
    return d, who
rivers = []
for n, P in enumerate(D['water']['main']):
    q = dens(P, .006); q = q[(q[:, 0] > X0 + .02) & (q[:, 0] < X0 + NX * .01 - .02) & (q[:, 1] > Y0 + .02) & (q[:, 1] < Y0 + NY * .01 - .02)]
    G = np.c_[gx(q[:, 1]), gz(q[:, 0])]; ok = (G[:, 0] > x0 - 60) & (G[:, 0] < x0 + S * nx + 60) & (G[:, 1] > z0 - 60) & (G[:, 1] < z0 + S * nz + 60); q, G = q[ok], G[ok]
    if len(G) < 6: continue
    hw = 15. if n == 0 else 7.; y = sample(level, q[:, 0], q[:, 1]) - E0; y = np.minimum.accumulate(nd.gaussian_filter1d(y, 8, mode='nearest'))
    d, who = linedist(G, 60); t = np.clip((d - hw * .35) / (hw * .9), 0, 1); t = t * t * (3 - 2 * t); cut = y[who] - (1.7 if n == 0 else 1.1) * (1 - t) + 1.0 * t
    H = np.where(d < hw * 1.25, np.minimum(H, cut), H)
    bank = np.clip((d - hw * 1.25) / 14, 0, 1); H = np.where((d >= hw * 1.25) & (d < hw * 1.25 + 14), np.maximum(H, (y[who] + .35) * (1 - bank) + H * bank), H)
    rivers.append({'hw': hw, 'P': [[round(a, 1), round(b, 1), round(float(c), 2)] for (a, b), c in list(zip(G, y))[::2]]})
H = np.where(H + E0 < 0, np.minimum(H, -E0 - 1.2), H)

# 宅子四周的田：一整片平的（遊戲裡這一塊另外鋪田埂、稻子、水塘），往外 90 公尺順到真的地面
FIELD = dict(x0=-140, x1=250, z0=-84, z1=205)
out = np.hypot(np.maximum(np.maximum(FIELD['x0'] - GX, 0), GX - FIELD['x1']), np.maximum(np.maximum(FIELD['z0'] - GZ, 0), GZ - FIELD['z1']))
k = np.clip((out - 12) / 90, 0, 1); k = k * k * (3 - 2 * k); H = H * k + -.18 * (1 - k)

# 路：路面順著走，兩旁的地削平或填高
BR = D['bridges'][0]; ba, bb = BR['a'], BR['b']; lines = []
for P, w, kind, name in LINES:
    q = dens(P); G = np.c_[gx(q[:, 1]), gz(q[:, 0])]; ok = (G[:, 0] > x0 + 2) & (G[:, 0] < x0 + S * (nx - 1) - 2) & (G[:, 1] > z0 + 2) & (G[:, 1] < z0 + S * (nz - 1) - 2)
    lab, m = nd.label(ok)
    for s in range(1, m + 1):
        Q = G[lab == s]
        if len(Q) < 3: continue
        y = nd.map_coordinates(H, [(Q[:, 0] - x0) / S, (Q[:, 1] - z0) / S], order=1); sg = {'p': 12, 'x': 9, 'farm': 5, 'trail': 2}.get(kind, 4)
        y = nd.gaussian_filter1d(y, sg, mode='nearest') if len(Q) > 3 * sg else nd.gaussian_filter1d(y, 1.5, mode='nearest')
        if kind != 'trail':
            d, who = linedist(Q, w / 2 + 16); sh = 5. if kind in 'px' else 2.5; t = np.clip((d - w / 2 - 1.5) / (sh * 2 + 2), 0, 1); t = t * t * (3 - 2 * t); H = np.where(d < w / 2 + sh * 2 + 3, (y[who] - .12) * (1 - t) + H * t, H)
        lines.append({'k': kind, 'w': round(w, 1), 'n': name, 'Q': Q, 's': max(1, round({'p': 2, 'x': 2}.get(kind, 2)))})
def ground(a, b): return nd.map_coordinates(H, [(np.atleast_1d(a) - x0) / S, (np.atleast_1d(b) - z0) / S], order=1)
k = out <= 12; H[k] = -.18

# ---- 存檔
def simp(Q, e):
    """折線化簡"""
    if len(Q) < 3: return [0, len(Q) - 1]
    a, b = Q[0], Q[-1]; v = b - a; L = np.hypot(*v) or 1; d = np.abs(v[0] * (Q - a)[:, 1] - v[1] * (Q - a)[:, 0]) / L if np.hypot(*v) > 1e-6 else np.hypot(*(Q - a).T); m = int(d.argmax())
    return [0, len(Q) - 1] if d[m] < e else simp(Q[:m + 1], e)[:-1] + [m + i for i in simp(Q[m:], e)]
import warnings; warnings.filterwarnings('ignore')
J = {'E0': E0, 'x0': x0, 'z0': z0, 's': S, 'nx': nx, 'nz': nz, 'unit': .01, 'field': FIELD, 'kinds': LU, 'rivers': rivers}
J['lines'] = [[l['k'], l['w'], l['n'], [[round(float(v), 1) for v in l['Q'][i]] for i in simp(l['Q'], .25)]] for l in lines]
J['bridge'] = [round(gx(ba[1]), 1), round(gz(ba[0]), 1), round(gx(bb[1]), 1), round(gz(bb[0]), 1)]
inn = lambda x, y, m=8: x0 + m < gx(y) < x0 + S * (nx - 1) - m and z0 + m < gz(x) < z0 + S * (nz - 1) - m
# 角度：推定圖 [cos, sin]（x 東、y 南）→ 遊戲的正面方向 [dx 北, dz 東]
J['houses'] = [[round(gx(b[1]), 1), round(gz(b[0]), 1), b[2], round(math.atan2(math.cos(b[3]), -math.sin(b[3])), 3), round(b[4] * 1000, 1), round(b[5] * 1000, 1), b[6]] for b in D['buildings'] if inn(b[0], b[1]) and b[6] != '學鳩齋']
# 店屋、街屋、平房的門面朝最近的路：推定圖只畫平面，街兩邊的正反不一定對
SEG = [(p, q) for l in J['lines'] if l[0] != 'trail' for p, q in zip(l[3], l[3][1:]) if p != q]
for h in J['houses']:
    if h[2] not in ('shop', 'row', 'ami', 'j', 'back', 'ch', 'pub', 'sch'): continue
    best = (25, 0, 0)
    for p, q in SEG:
        dx, dz = q[0] - p[0], q[1] - p[1]; u = max(0, min(1, ((h[0] - p[0]) * dx + (h[1] - p[1]) * dz) / (dx * dx + dz * dz))); ex, ez = p[0] + u * dx - h[0], p[1] + u * dz - h[1]; r = math.hypot(ex, ez)
        if r < best[0]: best = (r, ex, ez)
    if math.cos(h[3]) * best[1] + math.sin(h[3]) * best[2] < -.7 * best[0]: h[3] = round(h[3] - math.pi if h[3] > 0 else h[3] + math.pi, 3)
J['trees'] = [[round(gx(t[1]), 1), round(gz(t[0]), 1), round(t[2] * 1000, 1), t[3]] for t in D['trees'] if inn(t[0], t[1])]
J['bamboo'] = [[round(gx(a[1]), 1), round(gz(a[0]), 1), round(gx(b[1]), 1), round(gz(b[0]), 1)] for a, b in [(q[0], q[1]) if isinstance(q[0], list) else ((q[0], q[1]), (q[0], q[1])) for q in D['bamboo']] if inn(a[0], a[1]) and inn(b[0], b[1])]
J['pv'] = [[round(gx(p[1]), 1), round(gz(p[0]), 1)] for p in D.get('pv', []) if inn(p[0], p[1], 20)]
json.dump(J, open(os.path.join(OUT, 'near.json'), 'w'), ensure_ascii=False, separators=(',', ':'))
ki = nd.map_coordinates(np.arange(NY * NX).reshape(NY, NX), P2, order=0, mode='nearest'); kind = lu.ravel()[ki]
kind = np.where((Hh > .5) & ~np.isin(kind, [LU.index(q) for q in ('hill', 'mtn', 'tea', 'hdry', 'vterr')]), LU.index('hill'), kind)
h16 = np.round(H * 100).clip(-32000, 32000).astype('<i2')
with open(os.path.join(OUT, 'near.bin'), 'wb') as f: f.write(h16.tobytes()); f.write(kind[::2, ::2].astype('u1').tobytes())
far = np.fromfile(os.path.join(SRC, '遠景_50m_地面.i16'), '<i2').reshape(296, 380) * .1; far = nd.zoom(nd.gaussian_filter(far, .8), .5, order=1)   # 100 公尺
np.round(far).astype('<i2').tofile(os.path.join(OUT, 'far.bin'))
print('near', H.shape, kind[::2, ::2].shape, 'far', far.shape, {k: len(J[k]) for k in ('lines', 'rivers', 'houses', 'trees', 'bamboo')}, {f: os.path.getsize(os.path.join(OUT, f)) for f in ('near.bin', 'near.json', 'far.bin')})
if os.environ.get('SHADE'):
    from PIL import Image
    a, b = np.gradient(H, S); l = np.clip(.62 + (a * .5 - b * .5) * .6, 0, 1); im = np.stack([l * 255] * 3, -1); im[bed > .5] *= [.95, .92, .82]; im[Hh > .5] *= [.8, .95, .75]
    for r in rivers:
        for p in r['P']: im[int(np.clip((p[0] - x0) / S, 0, nx - 1)), int(np.clip((p[1] - z0) / S, 0, nz - 1))] = [60, 110, 190]
    for l in lines:
        for p in l['Q'][::1]: im[int((p[0] - x0) / S), int((p[1] - z0) / S)] = [230, 190, 80] if l['k'] in 'px' else [225, 225, 225]
    for b in J['houses']: im[int((b[0] - x0) / S), int((b[1] - z0) / S)] = [170, 60, 50]
    im[int((CX - x0) / S) - 3:int((CX - x0) / S) + 4, int((CZ - z0) / S) - 3:int((CZ - z0) / S) + 4] = [255, 0, 0]
    Image.fromarray(im.clip(0, 255).astype('u1')[::-1]).resize((nz * 2, nx * 2)).save(os.environ['SHADE'])
