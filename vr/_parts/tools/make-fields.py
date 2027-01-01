#!/usr/bin/env python3
"""田塊（vr/douan/fields.bin）：用路、水溝、鐵道把平地切成一區一區，每一區量出自己的方向，再記下田塊的寬、深、彎度；網頁照這些數字現場畫田埂。
台灣的田：重劃過的區田塊長方、短邊臨路，約 20～45 × 70～120 公尺；沒重劃的老田順著水路彎、大小不一。
格式（gzip）：u32 區數 n、u32 寬、u32 高、f32 x0 z0 s；n×8 個 f32（原點 x z、方向 cos sin、田寬、田深、彎度、亂數）；寬×高 個 u16（每 5 公尺一格，屬於哪一區，0＝沒有）。
先跑 make-roads.py。用法：python3 vr/_parts/tools/make-fields.py"""
import gzip, json, math, os, struct
import numpy as np, shapely
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from shapely import LineString, unary_union
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')); W = json.load(open('/tmp/douan-ways.json')); D = json.load(open(os.path.join(ROOT, 'vr/douan/data.json')))
G = lambda p: ((7.84 - p[1]) * 1000 + 19, (p[0] - 6.5) * 1000 + 9.8); R = np.random.default_rng(1961)
L = [LineString(l[3]) for l in W['lines'] if l[0] not in ('path', 'trail', 'stair')] + [LineString([G(p) for p in P]) for P in D['water']['main'] + D['water']['canals'] + [D['water']['nc']]] + [LineString([G(p) for p in P]) for P in (D['rail']['shanhai'], D['rail']['trunk'])]
x0, z0, x1, z1, S = -2260., -9980., 7920., 1480., 5.; nx, nz = int((x1 - x0) / S), int((z1 - z0) / S)
Q = shapely.box(x0, z0, x1, z1).difference(unary_union([g.buffer(1.3, quad_segs=2) for g in L])); P = [p for p in getattr(Q, 'geoms', [Q]) if p.area > 700]; im = Image.new('I', (nz, nx)); dr = ImageDraw.Draw(im); par = [(0,) * 8]
px = lambda c: ((c[1] - z0) / S, (c[0] - x0) / S)
for p in sorted(P, key=lambda p: -p.area):
    C = np.array(p.exterior.coords); E = np.diff(C, axis=0); n = np.hypot(*E.T); a4 = np.arctan2(E[:, 1], E[:, 0]) * 4; a = math.atan2((n * np.sin(a4)).sum(), (n * np.cos(a4)).sum()) / 4   # 四向平均：區裡路的主要方向
    if p.area > 4e5: a += R.normal(0, .25)
    u = np.array([math.cos(a), math.sin(a)]); v = np.array([-u[1], u[0]]); U, V = C @ u, C @ v
    if np.ptp(U) < np.ptp(V): u, v = v, -u; U, V = C @ u, C @ v   # u 沿長邊（路），田塊的深度朝 v
    old = R.random() < .38; dep = R.uniform(70, 115) if not old else R.uniform(38, 75); m = max(1, round(np.ptp(V) / dep)); dv = np.ptp(V) / m; du = R.uniform(20, 38) if not old else R.uniform(16, 48); o = U.min() * u + V.min() * v
    par.append((*o, *u, du, dv, R.uniform(3, 11) if old else R.uniform(0, 1.5), float(R.integers(1, 97)))); dr.polygon([px(c) for c in C], fill=len(par) - 1)
I = np.array(im)   # (x 向北, z 向東)
miss = I == 0; k = nd.distance_transform_edt(miss, return_distances=False, return_indices=True); I = I[tuple(k)].astype('<u2')
b = struct.pack('<III', len(par), nz, nx) + np.array([x0, z0, S], '<f4').tobytes() + np.array(par, '<f4').tobytes() + I.tobytes(); f = os.path.join(ROOT, 'vr/douan/fields.bin'); open(f, 'wb').write(gzip.compress(b, 9))
A = np.array([p.area for p in P]); print('區', len(par) - 1, '面積中位 %.1f 公頃' % (np.median(A) / 1e4), '檔案', os.path.getsize(f))
