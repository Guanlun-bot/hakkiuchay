#!/usr/bin/env python3
"""街上招牌的字體 → vr/fonts/sign/*.woff2、list.json。只留招牌上用得到的字，十二種合起來約一兩 MB。
要 fonttools、brotli，會上網抓 Google Fonts 的原檔（放 /tmp/signfonts，抓過就不再抓）。
後台加了新的店名之後重跑一次，新的字才有這些字體；沒重跑的店整塊用系統的黑體，不會一塊牌子混兩種字。
字體都是 SIL OFL 1.1，可以改和散布；隸書是 vr/fonts 原有的青柳隸書。"""
import glob, json, os, re, urllib.request
from concurrent.futures import ProcessPoolExecutor
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.cu2quPen import Cu2QuPen
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../..'); OUT = os.path.join(ROOT, 'vr/fonts/sign'); TMP = '/tmp/signfonts'; os.makedirs(OUT, exist_ok=True); os.makedirs(TMP, exist_ok=True)
SRC = {'hei': 'Noto+Sans+TC:wght@900', 'round': 'Chiron+GoRound+TC:wght@900', 'ming': 'Noto+Serif+TC:wght@900', 'kai': 'LXGW+WenKai+TC:wght@700', 'lubri': 'WDXL+Lubrifont+TC', 'marker': 'LXGW+Marker+Gothic',
       'iansui': 'Iansui', 'brush': 'Yuji+Boku', 'dela': 'Dela+Gothic+One', 'reggae': 'Reggae+One', 'potta': 'Potta+One', 'lishu': None}


def words():
    L = json.load(open(os.path.join(ROOT, 'vr/douan/life.json'))); t = ''.join(q[3] + q[2] for _, s in L['shops'] for q in s) + ''.join(b[6] for b in L['bld']) + ''.join(p[5] for p in L.get('pubs', []))
    for v in re.split(r'\n  - key: ', open(os.path.join(ROOT, '_data/vr.yml')).read()):
        if v.startswith('road.'): t += v
    t += open(os.path.join(ROOT, 'vr/_parts/19f-signs.js')).read()
    return sorted({c for c in t if '\u3400' <= c <= '\u9fff'}), sorted({c for c in t if c in '・，。、「」（）：％' or ' ' <= c <= '~'})


def lishu(path, C):   # 原有的隸書拆成十九個檔，把用得到的字併成一個
    b = FontBuilder(1000, isTTF=True); g = {'.notdef': TTGlyphPen(None).glyph()}; m = {}; w = {'.notdef': (1000, 0)}
    for f in glob.glob(os.path.join(ROOT, 'vr/fonts/lishu-aoyagi-*.woff2')):
        T = TTFont(f); cm = T.getBestCmap(); S = T.getGlyphSet(); k = 1000 / T['head'].unitsPerEm; assert k == 1
        for c in C:
            if ord(c) in cm and ord(c) not in m: p = TTGlyphPen(None); S[cm[ord(c)]].draw(Cu2QuPen(p, 1, reverse_direction=True)); n = 'u%X' % ord(c); g[n] = p.glyph(); m[ord(c)] = n; w[n] = (round(S[cm[ord(c)]].width), 0)
    b.setupGlyphOrder(list(g)); b.setupCharacterMap(m); b.setupGlyf(g); b.setupHorizontalMetrics({n: (w[n][0], getattr(g[n], 'xMin', 0) or 0) for n in g}); b.setupHorizontalHeader(ascent=880, descent=-120); b.setupOS2(sTypoAscender=880, sTypoDescender=-120); b.setupNameTable({'familyName': 'Sign lishu', 'styleName': 'Regular'}); b.setupPost(); b.save(path)


def one(a):
    k, q, C, P = a; src = f'{TMP}/{k}.ttf'
    if q is None: lishu(src, C + P)
    elif not os.path.exists(src):
        css = urllib.request.urlopen(f'https://fonts.googleapis.com/css2?family={q}').read().decode(); urllib.request.urlretrieve(re.search(r'https://[^)]+', css)[0], src)
    f = TTFont(src); cm = f.getBestCmap(); o = subset.Options(); o.flavor = 'woff2'; o.layout_features = []; o.hinting = False; o.desubroutinize = True; o.name_IDs = [0, 13, 14]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=[ord(c) for c in C + P if ord(c) in cm]); s.subset(f); f.flavor = 'woff2'; f.save(f'{OUT}/{k}.woff2')
    return k, ''.join(c for c in C if ord(c) not in cm), os.path.getsize(f'{OUT}/{k}.woff2')


if __name__ == '__main__':
    C, P = words()
    with ProcessPoolExecutor(4) as ex: R = list(ex.map(one, [(k, q, C, P) for k, q in SRC.items()]))
    json.dump({'has': ''.join(C), 'miss': {k: m for k, m, _ in R}}, open(f'{OUT}/list.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    for k, m, n in R: print(k, n // 1024, 'KB 缺', len(m))
    print('字', len(C), '合計', sum(n for _, _, n in R) // 1024, 'KB')
