#!/usr/bin/env python3
"""LG닷컴 품목 목록 페이지 → LG 행사 대상 모델의 이름 · 사진 · 품목 · 닷컴 가격 (test/data/lg-info.js)
   (LG닷컴 검색 결과는 화면에서 그려서 못 읽음 → 품목 · 세부 품목 목록 페이지를 0.8초 간격으로 차례로 읽음 · 막히면 멈춤)
   전자랜드 판매가가 아님: 계산기에서 '닷컴가(참고)'로만 씀"""
import json, os, re, sys, time, urllib.request, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': 'text/html'}
DRY = '--dry' in sys.argv
def get(u):
    for k in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=40) as r: return r.read().decode('utf-8', 'replace')
        except Exception as e:
            c = getattr(e, 'code', 0)
            if c == 404: return ''
            if c in (403, 429) or c >= 500: print('  막힘', c, u, '→ 쉬었다 다시'); time.sleep(30 * (k + 1)); continue
            return ''
    print('계속 막혀서 멈춰요'); return None
ITEM = re.compile(r'\\"modelName\\":\\"([^"\\]+)\\",\\"modelDisplayName\\":\\"((?:[^"\\]|\\\\.)*)\\",\\"modelUrlPath\\":\\"([^"\\]+)\\",\\"sku\\":\\"([^"\\]+)\\"(.{0,1500}?)\\"mediumImageAddr\\":\\"([^"\\]+)', re.S)
def num(k, t):
    m = re.search(r'\\"' + k + r'\\":(\d+)', t); return int(m.group(1)) if m else 0
def targets():
    L = lambda p, k: json.loads(open(os.path.join(ROOT, p), encoding='utf-8').read().split(k + '=')[1].rstrip(';\n'))
    cs = set()
    for P in L('test/data/lg-lump.js', 'window.LG_LUMP_POL')['pols']:
        if P['kind'] == 'lgmulti': cs |= set(P['big']) | set(P['small'])
        elif P['kind'] in ('landonly',): cs |= set(P['models'])
    for P in L('test/data/lg-lump-img.js', 'window.LG_LUMP_IMG')['pols']:
        if P['kind'] == 'hon': cs |= set(P['models'])
        if P['kind'] == 'tvsbm': cs |= set(P['tv']) | set(P['sbm'])
    return {c for c in cs if '.' in c}
PATHS = [(r'김치', ['kimchi-refrigerators', 'refrigerators']), (r'모던엣지|냉장고', ['refrigerators']), (r'^TV|OLED|QNED|MRGB', ['tvs']), (r'스탠바이미', ['stan-by-me', 'tvs']),
         (r'세탁|워시|건조', ['washing-machines', 'dryers', 'all-in-one-laundry']), (r'에어컨', ['air-conditioners']), (r'정수기', ['water-purifiers']), (r'PC|노트북', ['notebook', 'notebooks']),
         (r'모니터', ['monitors']), (r'전기레인지', ['electric-stoves', 'electric-ranges']), (r'공청|공기청정|에어로|에어케어', ['air-purifiers']), (r'스타일러|슈케어', ['lg-styler', 'shoecare']),
         (r'로봇|A9|청소기|Stick', ['vacuum-cleaners']), (r'식세기|식기', ['dishwashers']), (r'바스에어', ['bath-air-system']), (r'광파오븐|오븐', ['microwaves-and-ovens']),
         (r'와인셀러', ['wine-cellars', 'refrigerators']), (r'시네빔', ['projectors']), (r'오디오|사운드', ['home-audio'])]
def cats():
    L = lambda p, k: json.loads(open(os.path.join(ROOT, p), encoding='utf-8').read().split(k + '=')[1].rstrip(';\n'))
    c = {}
    for P in L('test/data/lg-lump.js', 'window.LG_LUMP_POL')['pols']:
        if P['kind'] == 'lgmulti': c.update(P['big']); c.update(P['small'])
        if P['kind'] == 'landonly': c.update({k: v[0] for k, v in P['models'].items()})
    for P in L('test/data/lg-lump-img.js', 'window.LG_LUMP_IMG')['pols']:
        if P['kind'] == 'hon': c.update({k: v[1] for k, v in P['models'].items()})
        if P['kind'] == 'tvsbm': c.update({k: 'TV' for k in P['tv']}); c.update({k: '스탠바이미' for k in P['sbm']})
    return c
def main():
    want = sorted(targets()); C = cats(); lim = int(os.environ.get('LIM') or 0)
    if lim: want = want[::max(1, len(want) // lim)][:lim]
    print('행사 대상 코드', len(want)); got, tried = {}, 0
    for code in want:
        lab = C.get(code, '') + ' ' + code; ps = [x for r, xs in PATHS if re.search(r, lab) for x in xs][:3]
        b = code.split('.')[0].lower(); cand = [p + '/' + b for p in ps] + (['tvs/' + b + '-stand', 'tvs/' + b + '-wall'] if 'tvs' in ps else [])
        for u in dict.fromkeys(cand):
            t = get('https://www.lge.co.kr/' + u); tried += 1; time.sleep(0.8)
            if t is None: print('멈춤'); break
            if not t or len(t) < 1000: continue
            sk = re.findall(r'\\"sku\\":\\"([^"\\]+)', t)
            mc = re.search(r'\\"modelCode\\":\\"([^"\\]+)', t)
            if code not in sk and not (mc and mc.group(1) == code): continue
            nm = re.search(r'\\"modelDisplayName\\":\\"((?:[^"\\]|\\\\.)*?)\\"', t); img = re.search(r'\\"smallImageAddr\\":\\"([^"\\]+)', t)
            cat = re.search(r'\\"category\\":\\{\\"superCategoryId\\":\\"[^"\\]*\\",\\"superCategoryName\\":\\"[^"\\]*\\",\\"categoryId\\":\\"[^"\\]*\\",\\"categoryName\\":\\"([^"\\]+)', t)
            got[code] = [img.group(1) if img else '', nm.group(1) if nm else '', '/' + u, num('obsOriginalPrice', t), num('obsSellingPrice', t), cat.group(1) if cat else '']
            break
        print('%-24s %-22s %s' % (code, C.get(code, '')[:20], got.get(code, ['', '없음'])[1][:30] + (' ' + str(got[code][4]) if code in got else '')))
    print('대상 %d 중 찾음 %d (요청 %d)' % (len(want), len(got), tried))
    if DRY: return
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y-%m-%d')
    s = '/* LG닷컴 모델 페이지에서 받은 LG 행사 대상 모델 정보 [사진, 이름, 주소, 정가, 닷컴 판매가, 품목] (' + now + ') · 전자랜드 판매가 아님 */\nwindow.LG_INFO=' + json.dumps({'at': now, 'm': got}, ensure_ascii=False, separators=(',', ':')) + ';\n'
    open(os.path.join(ROOT, 'test/data/lg-info.js'), 'w', encoding='utf-8').write(s)
if __name__ == '__main__': main()
