#!/usr/bin/env python3
"""街上的東西 → vr/douan/life.json：店招、2026 年新蓋的店面（超市、速食店、加油站）、紅綠燈、斑馬線、路邊停的車、車子走的路網。
先跑 shops-export.mjs（店名，來自推定圖）和 make-roads.py（路網）。招牌的樣子在 19f-signs.js，這裡只決定掛在哪一棟、多寬。"""
import json, math, os, re, sys
from shapely import Point, Polygon, LineString, STRtree
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..')
W = json.load(open('/tmp/douan-ways.json')); F = json.load(open('/tmp/douan-shops.json')); T = json.load(open('/tmp/douan-traffic.json')); H = W['houses']
gx = lambda y: (7.84 - y) * 1000 + 19; gz = lambda x: (x - 6.5) * 1000 + 9.8
# 賣葷食和酒的店也掛招牌（2027-01-01 齋主決定）；招牌上只有店名和標誌，沒有食物圖
CHAIN = re.compile('麥當勞|肯德基|胖老爹|八方雲集|全家便利|萊爾富|7-ELEVEN')
SKIP = re.compile('竹架|曬|碎|舊址|遺址|停車|寄放|小米田|水門|抽水站|取水口|掩埋|溼地|防空壕|停工|竹筏|露營|菜攤|彈珠攤|夾娃娃機店x|巡迴|夜市|早市|籃球場|船台|風呂|直銷攤|Gogoro|學校|神社')
fp = []
for h in H:
    c, s = math.cos(h[3]), math.sin(h[3]); w, d = h[4] / 2, h[5] / 2; fp.append(Polygon([(h[0] + c * v - s * u, h[1] + s * v + c * u) for v, u in ((d, w), (d, -w), (-d, -w), (-d, w))]))
HT = STRtree(fp); ROAD = [(LineString(l[3]), l[1]) for l in W['lines'] if l[0] != 'trail' and len(l[3]) > 1]; RT = STRtree([r[0] for r in ROAD])
shops = {}; bld = []; miss = []
for cat, ch, name, mx, my, e in F:
    x, z = gx(my), gz(mx)
    if e.get('w') and not e.get('camp'):   # 新蓋的：整塊基地，前面 lot 是停車場
        w, d, lot = e['w'] * 1000, e['d'] * 1000, e['lot'] * 1000; a = math.atan2(math.cos(e['a']), -math.sin(e['a'])); a = math.atan2(-math.sin(e['a']), math.cos(e['a']))
        bld.append([x, z, a, w, d, lot, name, e['c'], cat]); continue
    if not (cat in '商醫農' or '菸酒' in name) or SKIP.search(name) or cat == '農' and not re.search('農會|藥|茶|米廠|機|植物醫院|魚市', name): continue
    i = min(HT.query(Point(x, z).buffer(30)), key=lambda i: fp[i].distance(Point(x, z)) + math.hypot(H[i][0] - x, H[i][1] - z) * .05 + (8 if H[i][2] in ('tem', 'ch', 'shed') else 0), default=None)
    if i is None or fp[i].distance(Point(x, z)) > 24: miss.append(name); continue
    h = H[i]; u = (x - h[0]) * -math.sin(h[3]) + (z - h[1]) * math.cos(h[3]); shops.setdefault(i, []).append([u, cat, ch, name])
out = []; n = 0
for i, L in shops.items():
    h = H[i]; w = h[4]; L.sort(); k = max(1, min(len(L), int(w // 3.6))); L = sorted(L, key=lambda q: not CHAIN.search(q[3]))[:k]; L.sort(); m = len(L)
    big = h[2] in ('shop', 'row', 'back'); ww = min(7.5, w / m * .92) if big else min(4.2, w * .5); row = []
    for j, (u, cat, ch, name) in enumerate(L):
        u = max(-w / 2 + ww / 2 + .1, min(w / 2 - ww / 2 - .1, u if m == 1 else (j + .5 - m / 2) * w / m)); row.append([round(-u, 1), round(ww, 1), ch, name]); n += 1
    out.append([h[:6], row])
# 新蓋的店面：往外挪到不壓房子和路為止
used = []
for b in bld:
    x0, z0, a, w, d, lot, name, c, cat = b; best = None
    for k in (1, .85, .7):
        for r in range(0, 60, 4):
            for t in range(12 if r else 1):
                x, z = x0 + r * math.cos(t * math.pi / 6), z0 + r * math.sin(t * math.pi / 6); ca, sa = math.cos(a), math.sin(a); p = Polygon([(x + ca * v - sa * u, z + sa * v + ca * u) for v, u in ((d * k / 2, w * k / 2), (d * k / 2, -w * k / 2), (-d * k / 2, -w * k / 2), (-d * k / 2, w * k / 2))])
                if any(fp[i].intersects(p) for i in HT.query(p)) or any(ROAD[i][0].distance(p) < ROAD[i][1] / 2 + .2 for i in RT.query(p.buffer(6))) or any(q.intersects(p) for q in used): continue
                best = (x, z, k, p); break
            if best: break
        if best: break
    if not best: miss.append('新蓋 ' + name); continue
    x, z, k, p = best; used.append(p); near = min((ROAD[i][0].interpolate(ROAD[i][0].project(Point(x, z))) for i in RT.query(p.buffer(40))), key=lambda q: q.distance(Point(x, z)), default=None)
    if near is not None:   # 停車場那一面朝路
        v = (near.x - x, near.y - z); q = [a + t * math.pi / 2 for t in ((0, 2) if abs(w - d) > 3 else (0, 1, 2, 3))]; a = max(q, key=lambda q: math.cos(q) * v[0] + math.sin(q) * v[1])
    drive = None
    if near is not None:
        e = (x + math.cos(a) * d * k / 2, z + math.sin(a) * d * k / 2); q = LineString([e, (near.x, near.y)]); drive = [round(v, 1) for v in (e[0] - math.cos(a), e[1] - math.sin(a), near.x, near.y)] if 1 < q.length < 45 else None
    b[:6] = [round(x, 1), round(z, 1), round(math.atan2(math.sin(a), math.cos(a)), 3), round(w * k, 1), round(d * k, 1), round(lot * k, 1)]; b += [drive, 1]
bld = [b[:8] + [b[9]] for b in bld if len(b) > 10]
T['furn'] = {k: [p for p in v if k == 'rail' or not any(q.distance(Point(p[0], p[1])) < 2.5 for q in used)] for k, v in T['furn'].items()}; T['elec'] = [p for p in T['elec'] if not any(q.distance(Point(p[0], p[1])) < 2 for q in used)]; T['park'] = [p for p in T['park'] if not any(q.distance(Point(p[0], p[1])) < 2.5 for q in used)]
J = {'shops': out, 'bld': bld, **T}; p = os.path.join(ROOT, 'vr/douan/life.json'); json.dump(J, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print('招牌', n, '棟', len(out), '新蓋', len(bld), [b[6] for b in bld], '放不下', miss, os.path.getsize(p))
# 推定圖要畫的：彎過的農路、補上的房子（單位公里）
mx = lambda x, z: [round((z - 9.8) / 1000 + 6.5, 4), round(7.84 - (x - 19) / 1000, 4)]
E = {'farm': [[mx(*q) for q in l[3]] for l in W['lines'] if l[0] == 'farm'], 'houses': [[*mx(h[0], h[1]), round(h[4] / 1000, 4), round(h[5] / 1000, 4), round(math.atan2(-math.cos(h[3]), math.sin(h[3])) + math.pi / 2, 2), {'shed': 2, 'row': 1, 'shop': 1}.get(h[2], 0)] for h in H[W['n0']:]]}
p = os.path.join(ROOT, 'vr/douan/map-extra.js'); open(p, 'w').write('window.MAPX=' + json.dumps(E, separators=(',', ':')) + ';\n'); print('推定圖補充', len(E['farm']), len(E['houses']), os.path.getsize(p))
