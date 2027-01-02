"""plan.py 和 make-roads.py 共用的座標、土地種類、圓弧轉彎"""
import collections, json, math, os, re, sys
import numpy as np, shapely, shapely.ops, shapely.affinity
from scipy.spatial import cKDTree
from shapely import LineString, MultiLineString, Point, Polygon, STRtree, unary_union

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); D = json.load(open(os.path.join(ROOT, 'vr/douan/data.json')))
HX, HY, CX, CZ = 6.50, 7.84, 19., 9.8
G = lambda p: ((HY - p[1]) * 1000 + CX, (p[0] - HX) * 1000 + CZ)
RJ = json.load(open(os.path.join(sys.argv[1] if len(sys.argv) > 1 else '/mnt/project-files/地景高度圖', '鐵道縱斷面.json'))); RAIL = [LineString([G(p) for p in RJ[k]]) for k in ('山海線', '縱貫線')]; rails = unary_union([g.buffer(6.2) for g in RAIL]); shapely.prepare(rails)
BOX = Polygon([(-200, -140), (310, -140), (310, 260), (-200, 260)]); LUN = [q[0] for q in D['meta']['lu']]
LUG = np.fromfile(os.path.join(ROOT, 'vr/douan/grid.bin'), 'u1').reshape(D['meta']['grid']['ny'], D['meta']['grid']['nx'], 5)[:, :, 0].astype(int) - 1   # 檔裡的土地編號從 1 起
def lu_at(x, z):
    i, j = int((HY - (x - CX) / 1000 - D['meta']['y0']) / .02), int(((z - CZ) / 1000 + HX - D['meta']['x0']) / .02); return LUG[i, j] if 0 <= i < LUG.shape[0] and 0 <= j < LUG.shape[1] else 255
CROP = {LUN.index(k) for k in ('canal', 'spring', 'terrace', 'tannan', 'minor', 'east', 'dry', 'pine')}; BAD = {LUN.index(k) for k in ('pond', 'tang', 'water', 'sea', 'bed', 'mtn', 'quarry', 'landfill')}
RN = np.random.default_rng(1970); ORD = ('row', 'shop', 'farm', 'shy', 'ami', 'back', 'j', 'shy2', 'dorm', 'shed')
def foot(x, z, a, w, d, m=0):
    c, s = math.cos(a), math.sin(a); w, d = w / 2 + m, d / 2 + m; return Polygon([(x + c * v - s * u, z + s * v + c * u) for v, u in ((d, w), (d, -w), (-d, -w), (-d, w))])

# ---------------------------------------------------------------- 線形：拉直、圓弧
def fillet(P, rmax, emax, keep=None, step=9):
    """折角換成圓弧：半徑最大 rmax，弧頂離原來的角最多 emax 公尺"""
    P = [np.array(p, float) for p in P]; out = [P[0]]
    for i in range(1, len(P) - 1):
        u, v = P[i - 1] - P[i], P[i + 1] - P[i]; lu, lv = np.hypot(*u), np.hypot(*v)
        if lu < .01 or lv < .01: continue
        u, v = u / lu, v / lv; phi = math.pi - math.acos(max(-1, min(1, float(u @ v))))
        if phi < .02 or phi > 3.0: out.append(P[i]); continue
        r = min(rmax, emax / (1 / math.cos(phi / 2) - 1), .49 * min(lu, lv) / math.tan(phi / 2)); t = r * math.tan(phi / 2)
        a, b = P[i] + u * t, P[i] + v * t; m = u + v; m /= np.hypot(*m); c = P[i] + m * r / math.cos(phi / 2); n = max(2, int(math.ceil(phi / math.radians(step)))); a0 = math.atan2(*(a - c)[::-1]); da = (math.atan2(*(b - c)[::-1]) - a0 + math.pi) % (2 * math.pi) - math.pi
        out += [c + r * np.array([math.cos(a0 + da * k / n), math.sin(a0 + da * k / n)]) for k in range(n + 1)]
    return [[round(float(q[0]), 2), round(float(q[1]), 2)] for q in out + [P[-1]]]
def clean(P):
    """推定圖有些線的頭尾會來回折：刪掉折角小於 70 度的點和太近的點"""
    P = [np.array(p, float) for p in P]; i = 1
    while i < len(P) - 1:
        u, v = P[i - 1] - P[i], P[i + 1] - P[i]; q = np.hypot(*u) * np.hypot(*v)
        if q < .01 or u @ v / q > math.cos(math.radians(70)): P.pop(i); i = max(1, i - 1)
        else: i += 1
    for _ in (0, 1):   # 頭尾的小鉤子
        while len(P) > 2:
            u, v = P[1] - P[0], P[2] - P[1]; n = np.hypot(*u)
            if n < 45 and u @ v / (n * np.hypot(*v)) < math.cos(math.radians(32)): P.pop(0)
            else: break
        P = P[::-1]
    return P

# ---------------------------------------------------------------- 先後：河、鐵道、路、田。鐵道旁的路要嘛平行、離軌道中心至少 8 公尺，要嘛盡量垂直穿過
def _ground():
    """平地上的那幾段鐵道（高架、隧道不算），從已經做好的 town.bin 讀"""
    import gzip, struct
    b = gzip.decompress(open(os.path.join(ROOT, 'vr/douan/town.bin'), 'rb').read()); n = struct.unpack('<I', b[:4])[0]; J = json.loads(b[4:4 + n]); out = []
    for r in J['rail']:
        run = []
        for q in r['P'] + [[0, 0, 0, 9]]:
            if q[3] == 0: run.append(q[:2])
            else:
                if len(run) > 1: out.append(LineString(run))
                run = []
    return out
RAILG = _ground(); RAILGU = unary_union(RAILG); shapely.prepare(RAILGU)
def dens(P, s=5.):
    g = LineString(P); n = max(1, int(math.ceil(g.length / s))); return np.array([g.interpolate(i / n, normalized=True).coords[0] for i in range(n + 1)])
def tang(g, t):
    a, b = g.interpolate(max(0, t - 2)), g.interpolate(min(g.length, t + 2)); v = np.array([b.x - a.x, b.y - a.y]); return v / (np.hypot(*v) or 1)
def shove(P, obs, pin=True):
    """把線從旁邊平行的東西推開。obs：[(線, 要離多遠)]；只是橫過去的不推"""
    from scipy import ndimage as nd
    g0 = LineString(P)
    if not any(o.distance(g0) < c for o, c in obs): return P, False
    Q = dens(P); D_ = np.zeros(Q.shape); ids = np.full(len(Q), -1); gl = LineString(Q)
    for i, q in enumerate(Q):
        pt = Point(q); best = None
        for k, (o, c) in enumerate(obs):
            d = o.distance(pt)
            if d < c and (best is None or c - d > best[0]): best = (c - d, k)
        if best:
            o = obs[best[1]][0]; u = tang(o, o.project(pt)); v = tang(gl, gl.project(pt))
            if abs(u[0] * v[1] - u[1] * v[0]) < .5: ids[i] = best[1]
    hit = False; i = 0
    while i < len(Q):
        if ids[i] < 0: i += 1; continue
        j = i
        while j < len(Q) and ids[j] == ids[i]: j += 1
        if (j - i) * 5 > 14:
            o, c = obs[ids[i]]; F = []
            for k in range(i, j):
                t = o.project(Point(Q[k])); f = np.array(o.interpolate(t).coords[0]); u = tang(o, t); F.append((k, f, np.array([-u[1], u[0]])))
            sd = np.sign(sum((Q[k] - f) @ n for k, f, n in F)) or 1
            for k, f, n in F: D_[k] = f + n * sd * c - Q[k]
            hit = True
        i = j
    if not hit: return P, False
    D_ = nd.gaussian_filter1d(nd.maximum_filter1d(np.maximum(D_, 0), 7, axis=0) + nd.minimum_filter1d(np.minimum(D_, 0), 7, axis=0), 1.6, axis=0, mode='nearest')
    return [[round(float(a), 2), round(float(b), 2)] for a, b in LineString(Q + D_).simplify(.25).coords], True
def square(P, w, far=30):
    """斜斜穿過鐵道的路：快到鐵道時先轉彎，盡量垂直通過"""
    for _ in range(4):
        g = LineString(P); X = []
        for r in RAILG:
            x = r.intersection(g)
            for q in getattr(x, 'geoms', [x]):
                if not q.is_empty and q.geom_type == 'Point': X.append((g.project(q), q, r))
        X.sort(key=lambda q: q[0]); done = True
        for t, q, r in X:
            u = tang(r, r.project(q)); v = tang(g, t); sn = abs(u[0] * v[1] - u[1] * v[0])
            if sn > .88: continue
            n = np.array([-u[1], u[0]]); a0, b0 = max(0, t - 60), min(g.length, t + 60); A_, B_ = np.array(g.interpolate(a0).coords[0]), np.array(g.interpolate(b0).coords[0]); c = np.array(q.coords[0]); sd = np.sign((B_ - c) @ n) or 1; D = min(170, far / max(.15, sn) + 45)
            a, b = t - D, t + D; near = [q_[0] for q_ in X if abs(q_[0] - t) < 25]; c = np.mean([np.array(g.interpolate(k).coords[0]) for k in near], axis=0)
            if a < 2 or b > g.length - 2: D = min(t, g.length - t) - 3; a, b = t - D, t + D
            if D < far * .8: continue
            h = min(far, D * .5); pa, pb = np.array(g.interpolate(a).coords[0]), np.array(g.interpolate(b).coords[0]); ins = [pa, c - n * sd * h, c + n * sd * h, pb]
            pre = [p for p in shapely.ops.substring(g, 0, a).coords][:-1]; post = [p for p in shapely.ops.substring(g, b, g.length).coords][1:]
            N = [list(map(float, p)) for p in pre] + fillet(ins, 45, 7) + [list(map(float, p)) for p in post]; P = [[round(x_, 2), round(y_, 2)] for x_, y_ in N]; done = False; break
        if done: break
    return P
