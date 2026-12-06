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
def main():
    want = targets(); print('행사 대상 코드', len(want))
    seen, todo, got = set(), ['/category/tvs'], {}
    while todo and len(seen) < 220:
        u = todo.pop(0)
        if u in seen: continue
        seen.add(u); t = get('https://www.lge.co.kr' + u); time.sleep(0.8)
        if t is None: break
        for p in re.findall(r'\\"categoryUrlPath\\":\\"(/category/[^"\\]+)', t) + re.findall(r'\\"categoryLink\\":\\"(/category/[^"\\]+)', t) + re.findall(r'href="(/category/[^"#]+)"', t):
            p = p.replace('\\\\u0026', '&').replace('&amp;', '&')
            if 'care-solutions' in p or 'subscribe' in p: continue
            if p not in seen and p not in todo: todo.append(p)
        n0 = len(got)
        for mn, dn, url, sku, mid, img in ITEM.findall(t):
            if sku in got: continue
            cat = re.search(r'\\"categoryName\\":\\"([^"\\]+)', mid)
            got[sku] = [img, dn.encode().decode('unicode_escape') if '\\\\u' in dn else dn, url, num('obsOriginalPrice', mid), num('obsSellingPrice', mid), cat.group(1) if cat else '']
        print('%-60s +%d (모두 %d · 대상 %d)' % (u[:60], len(got) - n0, len(got), len(want & set(got))))
    hit = {c: got[c] for c in want if c in got}
    print('대상 %d 중 찾음 %d' % (len(want), len(hit)))
    print('못 찾음 예:', sorted(want - set(got))[:40])
    if DRY: return
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y-%m-%d')
    s = '/* LG닷컴 목록 페이지에서 받은 LG 행사 대상 모델 정보 [사진, 이름, 주소, 정가, 닷컴 판매가, 품목] (' + now + ') · 전자랜드 판매가 아님 */\nwindow.LG_INFO=' + json.dumps({'at': now, 'm': hit}, ensure_ascii=False, separators=(',', ':')) + ';\n'
    for p in ('test/data/lg-info.js',): open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)
if __name__ == '__main__': main()
