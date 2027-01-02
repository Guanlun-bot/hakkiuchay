#!/usr/bin/env python3
"""田塊（vr/douan/fields.bin）：plan.py 切好的每一區田，記下方向和田塊的寬、深；網頁照這些數字現場畫田埂。
格式（gzip）：u32 區數 n、u32 寬、u32 高、f32 x0 z0 s；n×8 個 f32（原點 x z、方向 cos sin、田寬、田深、作物、亂數）；寬×高 個 u16（每 5 公尺一格，屬於哪一區，0＝沒有）。
每一區還記了三種作物（CROP 的號碼，c1＋16×c2＋256×c3）：依推定圖的土地種類、離水和離山多遠挑，相近的地方常種一樣的；網頁再依田塊的號碼分給每一塊。
也寫 vr/douan/map-fields.js 給推定圖畫同一批田塊。先跑 make-roads.py。用法：python3 vr/_parts/tools/make-fields.py"""
import gzip, json, math, os, struct
import numpy as np, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely import Polygon
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); W = json.load(open('/tmp/douan-ways.json')); D = json.load(open(os.path.join(ROOT, 'vr/douan/data.json')))
G = lambda p: ((7.84 - p[1]) * 1000 + 19, (p[0] - 6.5) * 1000 + 9.8); R = np.random.default_rng(1961)
x0, z0, x1, z1, S = -2260., -9980., 7920., 1480., 5.; nx, nz = int((x1 - x0) / S), int((z1 - z0) / S); im = Image.new('I', (nz, nx)); dr = ImageDraw.Draw(im); par = [(0,) * 8]; MF = []; px = lambda c: ((c[1] - z0) / S, (c[0] - x0) / S); P = []
# ---- 作物：0 稻（冬天是油菜、稻樁、剛翻的土、秧苗） 4 蔬菜 5 玉米 6 甘蔗 7 鳳梨 8 香蕉 9 果園 10 休耕
import sys; sys.path.insert(0, os.path.join(ROOT, 'vr/_parts/tools')); import collections; from planlib import LUN, LUG, lu_at; from shapely import LineString, Point, unary_union
LUK = list(LUN); NS = {c: nd.gaussian_filter(R.random((40, 46)), 1.1) for c in (0, 4, 5, 6, 7, 8, 9, 10)}; NS = {c: (a - a.min()) / np.ptp(a) for c, a in NS.items()}
CANU = unary_union([LineString(np.array(c[1:]).reshape(-1, 2)) for c in W['canal']]); HOMES = shapely.STRtree([Point(h[0], h[1]) for h in W['houses']]); CROPS = collections.Counter(); HILL = {LUK.index(k) for k in ('hill', 'mtn', 'tea', 'hdry')}
def crops(p):
    c = p.centroid; x, z = c.x, c.y; lu = lu_at(x, z); k = LUK[lu] if lu < len(LUK) else ''; wet = c.distance(CANU) < 450; hill = any(lu_at(x + d * math.cos(a), z + d * math.sin(a)) in HILL for d in (150, 300) for a in np.arange(0, 6.28, .785)); town = len(HOMES.query(c.buffer(160))) > 12
    w = {0: .95, 4: .44, 5: .36, 6: .4, 7: .24, 8: .36, 9: .38, 10: .32}
    if k in ('canal', 'spring', 'terrace', 'tannan', 'minor'): w[0] += .28
    if k in ('dry', 'east'): w[0] -= .35; w[5] += .2; w[6] += .18; w[4] += .1
    if k == 'pine': w[0] -= .55; w[7] += .75; w[9] += .2
    if wet: w[0] += .18
    if hill: w[0] -= .4; w[9] += .5; w[7] += .25; w[8] += .32
    if town: w[4] += .3; w[10] += .08
    f = {c_: v * (.45 + nd.map_coordinates(NS[c_], [[(x - x0) / 280], [(z - z0) / 280]], order=1, mode='nearest')[0] * 1.1) for c_, v in w.items()}; o = sorted(f, key=lambda c_: -f[c_])[:3]; CROPS[o[0]] += p.area * .6; CROPS[o[1]] += p.area * .28; CROPS[o[2]] += p.area * .12; return float(o[0] + 16 * o[1] + 256 * o[2])
# 田區和街廓就是 plan.py 切好的那些：方向跟著路，田塊短邊臨路、深度是田區寬的一半（每一塊都碰得到路），寬 22～46 公尺。聚落的街廓田寬記成負的（−1 街、−2 村），地面畫成水泥地
for c, mode, a in sorted(W['faces'], key=lambda f: -Polygon(np.array(f[0]).reshape(-1, 2)).area):
    C = np.array(c).reshape(-1, 2); p = Polygon(C); P.append(p); u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); U, V = C @ u, C @ v
    if np.ptp(U) < np.ptp(V): u, v = v, -u; U, V = C @ u, C @ v
    if mode != 'farm': par.append((*C[0], *u, -1. if mode == 'town' else -2., 1., 0., 0.))
    else: m = max(1, round(np.ptp(V) / 100)); dv = np.ptp(V) / m; o = U.min() * u + V.min() * v; par.append((*o, *u, R.choice([24, 28, 32, 38, 44]), dv, crops(p), float(R.integers(1, 97))))
    dr.polygon([px(q) for q in C], fill=len(par) - 1); q = np.array(p.simplify(1.).exterior.coords)[:-1]; o = np.array(par[-1][:2]); m2 = lambda t: [round(float(t[1] - 9.8) / 1000 + 6.5, 4), round(7.84 - float(t[0] - 19) / 1000, 4)]; MF.append([[t for r in q for t in m2(r)], *m2(o), round(math.atan2(-u[0], u[1]), 4), round(par[-1][4] / 1000, 4), round(par[-1][5] / 1000, 4), int(par[-1][7]), int(par[-1][6])])
I = np.array(im)   # (x 向北, z 向東)
miss = I == 0; d, k = nd.distance_transform_edt(miss, return_indices=True); J = I[tuple(k)]; flat = np.array([p[4] < 0 for p in par]); I = np.where(d < 3, J, np.where(flat[J], 0, J)).astype('<u2')   # 聚落外面不再是水泥地
b = struct.pack('<III', len(par), nz, nx) + np.array([x0, z0, S], '<f4').tobytes() + np.array(par, '<f4').tobytes() + I.tobytes(); f = os.path.join(ROOT, 'vr/douan/fields.bin'); open(f, 'wb').write(gzip.compress(b, 9))
t_ = sum(CROPS.values()); print('作物佔的面積 %', {{0: '稻', 4: '蔬菜', 5: '玉米', 6: '甘蔗', 7: '鳳梨', 8: '香蕉', 9: '果園', 10: '休耕'}[c]: round(100 * v / t_) for c, v in CROPS.most_common()}); A = np.array([p.area for p in P]); print('區', len(par) - 1, '面積中位 %.1f 公頃' % (np.median(A) / 1e4), '檔案', os.path.getsize(f))
# 推定圖的田塊（同一份，單位公里）：[外框, 原點 x y, 方向, 田寬（負的是聚落）, 田深, 亂數]
open(os.path.join(ROOT, 'vr/douan/map-fields.js'), 'w').write('window.MAPF=' + json.dumps(MF, separators=(',', ':')) + ';\n')
