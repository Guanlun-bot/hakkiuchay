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
# 店原來在哪一棟（推定圖的位置），就跟著那一棟搬到新的街廓；棟的順序和推定圖相同
D = json.load(open(os.path.join(ROOT, 'vr/douan/data.json'))); O = []
for b in D['buildings']:
    if b[6] == '學鳩齋': continue
    a = math.atan2(math.cos(b[3]), -math.sin(b[3])); c, s = math.cos(a), math.sin(a); w, d, x, z = b[4] * 500, b[5] * 500, gx(b[1]), gz(b[0]); O.append(Polygon([(x + c * v - s * u, z + s * v + c * u) for v, u in ((d, w), (d, -w), (-d, -w), (-d, w))]))
OT = STRtree(O)
# 招牌只掛在臨街的房子上：店原來的那一棟如果不臨大路、街或庄頭的主路，就搬到最近、還有空位的臨街店屋
BIGR = [(LineString(l[3]), l[1], l[0]) for l in W['lines'] if l[0] in ('p', 'c', 'x', 'st', 'main') and len(l[3]) > 1]; BT = STRtree([b[0] for b in BIGR])
def front(h): return Point(h[0] + math.cos(h[3]) * h[5] / 2, h[1] + math.sin(h[3]) * h[5] / 2)
def onroad(h):
    f = front(h); m = 11 if h[2] in ('farm', 'shy', 'ami', 'pub', 'st') else 5.2; return any(BIGR[j][0].distance(f) < BIGR[j][1] / 2 + m for j in BT.query(f.buffer(20)))
SIDE = [i for i, h in enumerate(H) if h[2] in ('shop', 'row', 'farm') and onroad(h)]; SS = set(SIDE); ST = STRtree([Point(H[i][0], H[i][1]) for i in SIDE]); moved = 0
def roadside(i):
    global moved
    if i in SS or H[i][2] in ('pub', 'tem', 'ch', 'st', 'sch', 'fac') and onroad(H[i]): return i
    p = Point(H[i][0], H[i][1])
    for r in (60, 150, 400, 900):
        c = [SIDE[j] for j in ST.query(p.buffer(r))]; c = [j for j in c if len(shops.get(j, [])) < max(1, int(H[j][4] // 5))]
        if c: moved += 1; return min(c, key=lambda j: p.distance(Point(H[j][0], H[j][1])) + (40 if H[j][2] == 'farm' else 0))
    return i
for cat, ch, name, mx, my, e in F:
    x, z = gx(my), gz(mx)
    if e.get('w') and not e.get('camp'):   # 新蓋的：整塊基地，前面 lot 是停車場
        w, d, lot = e['w'] * 1000, e['d'] * 1000, e['lot'] * 1000; a = math.atan2(math.cos(e['a']), -math.sin(e['a'])); a = math.atan2(-math.sin(e['a']), math.cos(e['a']))
        bld.append([x, z, a, w, d, lot, name, e['c'], cat]); continue
    if not (cat in '商醫農' or '菸酒' in name) or SKIP.search(name) or cat == '農' and not re.search('農會|藥|茶|米廠|機|植物醫院|魚市', name): continue
    i = min(OT.query(Point(x, z).buffer(30)), key=lambda i: O[i].distance(Point(x, z)) + O[i].centroid.distance(Point(x, z)) * .05 + (8 if H[i][2] in ('tem', 'ch', 'shed') else 0), default=None)
    if i is None or O[i].distance(Point(x, z)) > 24: miss.append(name); continue
    i0 = i; i = roadside(i); h = H[i]; u = (x - O[i].centroid.x) * -math.sin(h[3]) + (z - O[i].centroid.y) * math.cos(h[3]) if i == i0 else 0; shops.setdefault(i, []).append([u, cat, ch, name])
out = []; n = 0
for i, L in shops.items():
    h = H[i]; w = h[4]; L.sort(); k = max(1, min(len(L), int(w // 3.6))); L = sorted(L, key=lambda q: not CHAIN.search(q[3]))[:k]; L.sort(); m = len(L)
    big = h[2] in ('shop', 'row', 'back'); ww = min(7.5, w / m * .92) if big else min(4.2, w * .5); row = []
    for j, (u, cat, ch, name) in enumerate(L):
        u = max(-w / 2 + ww / 2 + .1, min(w / 2 - ww / 2 - .1, u if m == 1 else (j + .5 - m / 2) * w / m)); row.append([round(-u, 1), round(ww, 1), ch, name]); n += 1
    out.append([h[:6] + [0, 0, h[8] if len(h) > 8 else ''], row])
# 臨大路、臨街的房子一間一間都是店：店號和行業記號碼，網頁再從後台的 road.names 湊出來
import random; RS = random.Random(23); g0 = n
import housestyle as HS; TAG = [h for h in H if h[6]]; TGT = STRtree([Point(h[0], h[1]) for h in TAG]); RATE = {'斗安': (.88, .5, .07), '老街': (.9, .5, .1), '渡頭': (.78, .42, .06), '福尾': (.6, .28, .04), '': (.5, .18, .03)}   # 大路和街上、巷口、巷子裡，有招牌的比例
for i, h in enumerate(H):
    if i in shops or h[2] not in ('shop', 'row', 'farm', 'shy'): continue
    p = Point(h[0], h[1]); r = RATE[HS.zone(h[6] or TAG[TGT.nearest(p)][6])]; single = h[2] in ('farm', 'shy'); big = i in SS or h[2] == 'shy' and onroad(h); gap = 0 if big else min((BIGR[j][0].distance(p) - BIGR[j][1] / 2 for j in BT.query(p.buffer(45))), default=99)
    q = r[0] * (.6 if single else 1) if big else 0 if single else r[1] if gap < 24 else r[2]; m = 1 if single else HS.units(h); w = h[4] / m   # 巷口還有幾家店，巷子裡多半是住家
    row = [[round(-((j + .5 - m / 2) * w), 1), round(min(w, 7.5) * .92, 1), '店', '~%d,%d' % (RS.randrange(997), RS.randrange(997))] for j in range(m) if RS.random() < q]
    if row: out.append([h[:6] + [0, 0, h[8] if len(h) > 8 else ''], row]); n += len(row)
print('補一般小店', n - g0, '搬到路旁', moved)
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
# 公家機關和車站：有自己房子的（推定圖裡那一棟的編號）掛在正面；沒有的掛在最近的臨街房子，只換掉補上去的小店。牆上的中英文在後台 road.pub
PUB = {0: '舊斗安驛', 1: '斗安分局', 3: '客運站', 4: '斗安郵局', 5: '市場', 6: '鄉公所', 7: '農會', 26: '台糖斗安農場工作站', 27: '纜車山下站', 28: '纜車山上站', 29: '芎蕉寮站', 30: '吳厝站', 31: '福尾站', 33: '渡頭站', 34: '羅灣站', 45: '部落聚會所・活動中心', 49: '里亞部落聚會所・活動中心', 61: '漁會魚市', 65: '漁港安檢所', 71: '中興派出所', 73: '斗安站', 90: '變電所', 91: '自來水淨水場', 92: '公路局道班', 94: '福尾派出所', 96: '農會福尾辦事處', 99: '水利會工作站', 102: '吳厝村辦公處・活動中心', 103: '垃圾掩埋場', 105: '林務局工作站', 107: '芎寮村辦公處・活動中心', 108: '中興衛生室', 109: '中興村辦公處・活動中心', 110: '納骨塔', 122: '農會育苗中心', 126: '福尾郵局', 128: '卡拉洛安衛生室', 154: '斗安鄉農會芎寮辦事處・比賽茶評鑑會場', 155: '藤谷入山檢查哨', 156: '農會代耕中心', 160: '里亞衛生室', 161: '茶業改良場東部工作站・芎寮試驗茶園'}
assert all(H[i][2] in ('pub', 'st', 'fac') for i in PUB); pubs = [H[i][:6][:2] + H[i][3:6] + [PUB[i], H[i][2]] for i in PUB]; own = set(PUB.values()); FP = {f[2]: Point(gx(f[4]), gz(f[3])) for f in F}; near_ = {'衛生室': [Point(H[i][0], H[i][1]) for i in (108, 128)]}
for s in out: s[1] = [q for q in s[1] if q[3] not in own and not (q[3] in near_ and any(math.hypot(s[0][0] - p.x, s[0][1] - p.y) < 60 for p in near_[q[3]]))]
out = [s for s in out if s[1]]; got = []
for name in ('戶政事務所', '鄉立圖書館', '老人會館', '鄉民代表會', '消防分隊', '鄉公所清潔隊', '渡頭派出所', '西福派出所', '斗安村辦公處・活動中心', '渡頭村辦公處・活動中心', '福尾村辦公處・活動中心', '西福村辦公處・活動中心'):
    p = FP[name]; c = [s for s in out if s[0][2] in ('shop', 'row') and all(q[3][0] == '~' for q in s[1]) and id(s) not in got]; s = min(c, key=lambda s: p.distance(Point(s[0][0], s[0][1]))); h = s[0]; got.append(id(s)); w = min(h[4] - .4, 9); s[1] = [[0, round(w, 1), '', name]]; print(name, '離原來的位置', round(p.distance(Point(h[0], h[1]))))
Q = json.load(open('/tmp/douan-lots.json')); J = {'shops': out, 'bld': bld, 'pubs': pubs, **T, **Q}; p = os.path.join(ROOT, 'vr/douan/life.json'); json.dump(J, open(p, 'w'), ensure_ascii=False, separators=(',', ':'))
print('招牌', n, '棟', len(out), '新蓋', len(bld), [b[6] for b in bld], '放不下', miss, os.path.getsize(p))
# 推定圖要畫的：重排過的路、全部的房子（單位公里；前面 n0 棟的順序和推定圖相同）
mx = lambda x, z: [round((z - 9.8) / 1000 + 6.5, 4), round(7.84 - (x - 19) / 1000, 4)]
E = {'n0': W['n0'], 'roads': [[l[0], l[1], [mx(*q) for q in l[3]], l[2] or 0] for l in W['lines'] if l[0] not in ('path', 'trail', 'stair') or l[0] == 'path' and LineString(l[3]).length > 25], 'houses': [[*mx(h[0], h[1]), round(h[4] / 1000, 4), round(h[5] / 1000, 4), round(math.atan2(-math.cos(h[3]), math.sin(h[3])) + math.pi / 2, 2), {'shed': 2, 'row': 1, 'shop': 1}.get(h[2], 0)] for h in H]}
p = os.path.join(ROOT, 'vr/douan/map-extra.js'); open(p, 'w').write('window.MAPX=' + json.dumps(E, separators=(',', ':')) + ';\n'); print('推定圖補充', len(E['roads']), len(E['houses']), os.path.getsize(p))
