"""教室東牆的斗安鄉掛圖：讀 vr/douan/（推定圖匯出的資料），畫成一張沒有字的彩色地圖 vr/cls-map.jpg。
地名不畫在圖上，由 13a-classroom-decor.js 依 _data/vr.yml 的 cls.map 寫上去。推定圖改了、重新匯出 vr/douan/ 之後再跑一次。
用法：python3 vr/_parts/tools/make-cls-map.py（需要 numpy、Pillow）"""
import json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

VR = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
D = json.load(open(os.path.join(VR, 'douan', 'data.json'), encoding='utf-8'))
M, G = D['meta'], D['meta']['grid']
NX, NY, X0, WK, HK = G['nx'], G['ny'], M['x0'], M['wk'], M['hk']
raw = np.fromfile(os.path.join(VR, 'douan', 'grid.bin'), dtype=np.dtype([('lu', 'u1'), ('e', '<i2'), ('r', '<i2')]), count=NX * NY).reshape(NY, NX)

# 顏色：把推定圖的用地顏色併成舊式掛圖的幾種淡彩
TINT = {'canal': '#d3dba9', 'spring': '#c3d6ae', 'terrace': '#cddab0', 'tannan': '#c3d6ae', 'minor': '#d9dfb4', 'east': '#d6ddb0', 'dry': '#e9ddb2',
        'pine': '#e0d9a6', 'wet': '#b9d3c4', 'landfill': '#d8cfb8', 'bed': '#ebe5d3', 'bedfarm': '#dde0b6', 'quarry': '#d9cfb9', 'scrub': '#cfd6ae',
        'hill': '#b9c795', 'mtn': '#a9ba86', 'sand': '#f0e6c4', 'wind': '#a3b98c', 'vterr': '#cbd9a4', 'tea': '#bccb92', 'hdry': '#d3d3a0',
        'pond': '#a5c6d2', 'water': '#a5c6d2', 'sea': '#b4d0d8'}
rgb = lambda h: tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
codes = [c[0] for c in M['lu']]
lut = np.array([rgb('#e6dfc4')] + [rgb(TINT.get(c, '#e6dfc4')) for c in codes] + [rgb('#e6dfc4')] * (255 - len(codes)), np.uint8)
SEA = codes.index('sea') + 1

S = 2                      # 先放大兩倍畫，再縮小
W, H = 1536, round(1536 * HK / WK)
k = W * S / WK
base = Image.fromarray(lut[raw['lu']]).filter(ImageFilter.ModeFilter(5)).resize((W * S, H * S), Image.BICUBIC).filter(ImageFilter.GaussianBlur(3))

# 山的陰影：光從西北來
z = np.where(raw['e'] == -32768, raw['r'], raw['e'] / 10).astype(np.float32)
for _ in range(3):         # 磨平格子
    q = np.pad(z, 1, mode='edge'); z = (q[:-2, 1:-1] + q[2:, 1:-1] + q[1:-1, :-2] + q[1:-1, 2:] + 2 * q[1:-1, 1:-1]) / 6
gy, gx = np.gradient(z, 20.0)
s = np.clip(1 + (gx + gy) * .55, .74, 1.1)
s[raw['lu'] == SEA] = 1
shade = Image.fromarray((np.clip(s / 1.1, 0, 1) * 255).astype(np.uint8)).resize(base.size, Image.BICUBIC).filter(ImageFilter.GaussianBlur(2))
img = Image.fromarray(np.clip(np.asarray(base, np.uint16) * np.asarray(shade, np.uint16)[..., None] // 232, 0, 255).astype(np.uint8))

d = ImageDraw.Draw(img)
P = lambda L: [((x - X0) * k, y * k) for x, y in L]
line = lambda L, c, w: d.line(P(L), fill=rgb(c), width=max(1, round(w * S)), joint='curve')
water = D['water']
for L in water['canals']: line(L, '#8db4c2', 1.4)
for st in water['streams']: line(st['P'], '#86afc0', 1.6)
for key in ('kc', 'ht', 'qz', 'nc', 'sc'): line(water[key], '#7ba8bb', 2.4)
for L in water['main']: line(L, '#7ba8bb', 4)
for r in D['roads']:
    if r['cls'] == 'f': line(r['P'], '#c3a884', 1)
for r in D['roads']:
    if r['cls'] == 'x': line(r['P'], '#b98f68', 1.6)
for r in D['streets']: line(r['P'], '#c79a7c', 1.2)
for r in D['roads']:
    if r['cls'] == 'c': line(r['P'], '#fbf3dc', 5); line(r['P'], '#c98a4e', 3)
for r in D['roads']:
    if r['cls'] == 'p': line(r['P'], '#fbf3dc', 7); line(r['P'], '#b9523c', 4.4)
for b in D['buildings']:
    x, y = (b[0] - X0) * k, b[1] * k
    d.rectangle([x - 2, y - 2, x + 2, y + 2], fill=rgb('#9a4f3b'))


def railway(L, w):         # 黑白相間的鐵路線
    pts = P(L); line(L, '#3a332c', w)
    step, on, left = 11 * S, True, 11 * S
    for a, b in zip(pts, pts[1:]):
        n = ((b[0] - a[0]) ** 2 + (b[1] - a[1]) ** 2) ** .5; t = 0
        while t < n:
            m = min(left, n - t); p = [(a[0] + (b[0] - a[0]) * u / n, a[1] + (b[1] - a[1]) * u / n) for u in (t, t + m)]
            if on: d.line(p, fill=rgb('#f6eeda'), width=round((w - 2) * S))
            t += m; left -= m
            if left <= 1e-6: on, left = not on, step


railway(D['rail']['trunk'], 5)
railway(D['rail']['shanhai'], 4.2)
if D['rail'].get('shanhaiB'): railway(D['rail']['shanhaiB'], 4.2)
for st in D['rail']['stations']:
    x, y = (st[1] - X0) * k, st[2] * k
    d.ellipse([x - 13, y - 13, x + 13, y + 13], fill=rgb('#f6eeda'), outline=rgb('#3a332c'), width=5)
img.resize((W, H), Image.LANCZOS).save(os.path.join(VR, 'cls-map.jpg'), quality=84, optimize=True)
print('vr/cls-map.jpg', W, H, os.path.getsize(os.path.join(VR, 'cls-map.jpg')) // 1024, 'KB')
