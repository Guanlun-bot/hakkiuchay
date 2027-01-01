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
def fillet(P, rmax, emax, keep=None):
    """折角換成圓弧：半徑最大 rmax，弧頂離原來的角最多 emax 公尺"""
    P = [np.array(p, float) for p in P]; out = [P[0]]
    for i in range(1, len(P) - 1):
        u, v = P[i - 1] - P[i], P[i + 1] - P[i]; lu, lv = np.hypot(*u), np.hypot(*v)
        if lu < .01 or lv < .01: continue
        u, v = u / lu, v / lv; phi = math.pi - math.acos(max(-1, min(1, float(u @ v))))
        if phi < .02 or phi > 3.0: out.append(P[i]); continue
        r = min(rmax, emax / (1 / math.cos(phi / 2) - 1), .49 * min(lu, lv) / math.tan(phi / 2)); t = r * math.tan(phi / 2)
        a, b = P[i] + u * t, P[i] + v * t; m = u + v; m /= np.hypot(*m); c = P[i] + m * r / math.cos(phi / 2); n = max(2, int(math.ceil(phi / math.radians(9)))); a0 = math.atan2(*(a - c)[::-1]); da = (math.atan2(*(b - c)[::-1]) - a0 + math.pi) % (2 * math.pi) - math.pi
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
