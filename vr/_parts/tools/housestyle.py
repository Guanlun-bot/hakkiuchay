"""房子的樣式：每一棟蓋成哪一種、什麼顏色（19d-near.js 的 FORM、TONE）。一間兩個字：種類、顏色 0～7。
街屋照地方的年代分配；同一種不連續超過三間，只有整批蓋的販厝一模一樣；靠路口的那一間切街角。鄉下是三合院（抹灰、磚、土角、改建過的）、平房、獨棟透天和別墅。"""
import math, random
from shapely import LineString, Point, STRtree
MIX = {  # A 老街屋 B、C 五十～七十年代 L、D、E、F、P 八十、九十年代 I 鐵皮店面 J 蓋到一半
    '老街': dict(A=24, B=16, C=16, D=14, F=12, L=6, E=5, I=4, J=1), '斗安': dict(A=4, B=12, C=18, D=20, F=16, E=10, P=7, L=5, I=6, J=1.5),
    '渡頭': dict(A=18, B=18, C=17, D=14, F=10, L=9, E=3, I=9, J=1.5), '福尾': dict(A=10, B=20, L=18, C=13, D=13, F=8, I=14, J=3), '': dict(A=5, B=20, C=14, L=18, D=16, F=10, E=3, I=11, J=3)}
def zone(n):
    if '老街' in n: return '老街'
    for k in ('斗安', '渡頭', '福尾'):
        if k in n: return k
    return '斗安' if n in ('十字路', '廟') else ''
def units(h): return max(1, math.floor(h[4] / (6.5 if h[2] == 'back' else 6) + .5))
def style(houses, lines):
    """houses 每一棟 [x,z,種類,朝向,寬,深,地名,門牌]；回傳每一棟的字串"""
    R = random.Random(41); tag = [h for h in houses if h[6]]; TT = STRtree([Point(h[0], h[1]) for h in tag]); out = [''] * len(houses)
    road = [(LineString(l[3]), l[1], l[0]) for l in lines if l[0] in ('p', 'c', 'x', 'st', 'main', 'lane') and len(l[3]) > 1]; RT = STRtree([r[0] for r in road])
    def near(x, z, m, big=False): p = Point(x, z); return any(road[j][0].distance(p) < road[j][1] / 2 + m and (not big or road[j][2] != 'lane') for j in RT.query(p.buffer(14)))
    def pick(W, bad=()): W = {k: v for k, v in W.items() if k not in bad}; return R.choices(list(W), list(W.values()))[0]
    U = []   # 街屋一間一間攤開：[棟, 第幾間, x, z, 寬]
    for i, h in enumerate(houses):
        if h[2] not in ('shop', 'row', 'back'): continue
        m = units(h); w = h[4] / m; ex, ez = math.sin(h[3]), -math.cos(h[3])
        for j in range(m): o = (j + .5 - m / 2) * w; U.append([i, j, h[0] + ex * o, h[1] + ez * o, w])
    UT = STRtree([Point(u[2], u[3]) for u in U]); left = [None] * len(U); right = [None] * len(U)
    for n, (i, j, x, z, w) in enumerate(U):   # 左右隔壁：緊貼著、朝同一邊
        a = houses[i][3]; ex, ez = math.sin(a), -math.cos(a)
        for s, L in ((-1, left), (1, right)):
            b = None
            for k in UT.query(Point(x, z).buffer(w + 6)):
                if k == n: continue
                q = U[k]; u = ((q[2] - x) * ex + (q[3] - z) * ez) * s; v = abs((q[2] - x) * ez - (q[3] - z) * ex)
                if u > .5 and u - (w + q[4]) / 2 < 1.6 and v < 6 and math.cos(houses[q[0]][3] - a) > .9 and (b is None or u < b[0]): b = (u, k)
            L[n] = b and b[1]
    F = [None] * len(U); seen = set()
    for s0 in sorted(range(len(U)), key=lambda n: (left[n] is not None, n)):
        ch = []; n = s0
        while n is not None and n not in seen: seen.add(n); ch.append(n); n = right[n]
        k = 0
        while k < len(ch):
            i, j, x, z, w = U[ch[k]]; h = houses[i]; z0 = zone(h[6] or tag[TT.nearest(Point(x, z))][6]); W = dict(MIX[z0]); a = h[3]; fx, fz = x + math.cos(a) * h[5] / 2, z + math.sin(a) * h[5] / 2
            if not near(fx, fz, 7, True): W['I'] = W.get('I', 0) * .25
            if w < 4.6: W.pop('D', 0); W.pop('F', 0)
            if w > 8.2: W['K'] = 24 if z0 in ('斗安', '老街') else 8
            if len(ch) - k >= 4 and R.random() < (.1 if z0 == '斗安' else .05):   # 一批販厝
                c = R.choice('01257'); q = R.choices('GHDPEL' if z0 == '斗安' else 'GDLFCB', (5, 2, 4, 3, 2, 1) if z0 == '斗安' else (1, 4, 4, 2, 2, 2))[0]; m = min(len(ch) - k, R.randint(4, 8))
                for e in range(m): F[ch[k + e]] = q + c
                k += m; continue
            p = [F[ch[k - e]] for e in (1, 2) if k >= e]; bad = [p[0][0]] if p and (len(p) > 1 and p[0][0] == p[1][0] or R.random() < .6) else []
            q = pick(W, bad); c = R.randrange(8)
            while p and c == int(p[0][1]): c = R.randrange(8)
            if c in (3, 7) and R.random() < .5: c = R.choice([0, 1, 2, 5]) if not p or p[0][1] not in '0125' else c   # 深色少一點
            ex, ez = math.sin(a), -math.cos(a)
            for sd, e, key in ((1, k == len(ch) - 1, 'M'), (-1, k == 0, 'N')):   # 街角
                if e and q not in 'IJA' and near(x + ex * sd * (w / 2 + 2.5), z + ez * sd * (w / 2 + 2.5), 2.5) and near(fx, fz, 5) and R.random() < .6: q = key
            F[ch[k]] = q + str(c); k += 1
    for n, (i, j, *_) in enumerate(U): out[i] += F[n]
    for i, h in enumerate(houses):
        t = h[2]; w, d = h[4], h[5]; c = str(R.randrange(8))
        if t in ('shy', 'shy2', 'farm'):
            if w < 9.5 or d < 9.5: W = dict(t=14, g=8, s=18, k=16, B=14, L=16, D=6) if w > 5.5 and d > 7 else dict(t=3, g=2, s=3, k=3)
            elif t == 'farm': W = dict(a=14, b=15, c=5, x=7, y=6, v=9, D=12, L=12, B=8, C=5, t=5, J=2)
            else: W = dict(a=28, b=30, c=9, x=13, y=11, L=5, D=4)
            out[i] = pick(W) + c
        elif t == 'ami': out[i] = pick(dict(t=28, g=22, s=10, L=18, B=12, D=6, k=4) if w > 5.5 and d > 7 else dict(t=3, g=2)) + c
        elif t in ('pub', 'st'): out[i] = 'a' + c
    return out
