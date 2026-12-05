#!/usr/bin/env python3
"""세트 · 원바디 · 패키지 모델 → 구성 단품 모델 매핑표 → data/set-parts.js, test/data/set-parts.js
   (동욱 2026-12-05: 세트코드를 치면 단품 모델과 삼스패 대상 여부를 바로 보여 주기)
   대상 코드: 일시불 단가표 · 삼스패 · 삼세판 · BESPOKE 리스트 · 구독 단가표 (test/data 기준)
   1) 삼성닷컴 검색으로 상품번호(goodsId)  2) 패키지면 스펙 탭 구성품 목록, 아니면 스펙 '기본정보'의 모델명 (세탁기) · 모델명 (건조기) …
   상품 페이지 '스펙' 탭이 쓰는 주소 (공식 공개 API 아님) · 이번에 못 받은 코드는 기존 값을 그대로 둠"""
import json, os, re, sys, time, html, datetime, urllib.request, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SEARCH = 'https://sribsrch.ecom.samsung.com/estoresearch-api/v1/scom/sec/search'
XHR = 'https://www.samsung.com/sec/xhr/goods/'
HEAD = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36',
        'Accept': '*/*', 'Referer': 'https://www.samsung.com/sec/', 'X-Requested-With': 'XMLHttpRequest',
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8'}

def post(url, d):
    req = urllib.request.Request(url, data=urllib.parse.urlencode(d).encode(), headers=HEAD)
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode('utf-8', 'replace')

def clean(s):
    return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', s)).replace('\xa0', ' ')).strip()

def js_obj(path):
    t = open(os.path.join(ROOT, path), encoding='utf-8').read()
    return json.loads(t[t.index('{'):t.rindex('}') + 1])

def codes():
    o = set()
    L = js_obj('test/data/lump.js')
    for x in L.get('items', []): o.add(x.get('m'))
    for x in (L.get('smartPkg') or {}).get('models', []): o.add(x[2])
    for k in ('sam3', 'bespoke'):
        for x in (L.get(k) or {}).get('models', []): o.add(x[1])
    for p in ('test/data/price-2612.js', 'data/price.js'):
        try:
            for m in js_obj(p).get('models', []): o.add(m[0])
        except Exception as e: print('읽기 실패', p, e)
    return sorted(c.strip().upper() for c in o if c and isinstance(c, str))

def gid_of(code):
    t = post(SEARCH, {'clientCode': 'b2c', 'storeID': 1, 'countryCode': 'sec', 'startIndex': 0, 'requestCount': 30, 'clientName': 'scom',
                      'projection': '["*"]', 'keyword': code, 'siteCd': 'sec', 'version': 'v2', 'firstSearchYN': 'true'})
    for a in (json.loads(t) or {}).get('searchResults') or []:
        if str(a.get('modelCode') or '').upper() == code or str(a.get('id') or '').upper() == code:
            return a.get('goodsId') or ''
    return ''

def parts_of(code, g):
    t = post(XHR + 'goodsSpec', {'goodsId': g, 'goodsTpCd': '20'})
    ps = [[html.unescape(n).strip(), ''] for n in re.findall(r'data-disp-nm="([^"]*)"', t)]
    ps = [p for p in ps if p[0] and p[0].upper() != code]
    if ps: return ps
    time.sleep(0.15)
    t = post(XHR + 'getGoodsSpecList', {'goodsId': g})
    out = []
    for li in re.findall(r'<li>(.*?)</li>', t, re.S):
        k = re.search(r'class="spec-title"[^>]*>(.*?)</(?:button|strong)>', li, re.S)
        v = re.search(r'class="spec-desc"[^>]*>(.*?)</p>', li, re.S)
        if not k or not v: continue
        m = re.match(r'모델명\s*\(([^)]+)\)', clean(k.group(1)))
        val = clean(v.group(1)).split(' ')[0] if clean(v.group(1)) else ''
        if m and val: out.append([val, m.group(1)])
    return out

def main():
    path = os.path.join(ROOT, 'data/set-parts.js')
    old = {}
    if os.path.exists(path):
        try: old = js_obj('data/set-parts.js').get('m', {})
        except Exception: old = {}
    m, ok, none, fail = dict(old), 0, 0, 0
    cs = codes(); print('코드', len(cs))
    for c in cs:
        try:
            g = gid_of(c); time.sleep(0.15)
            if not g: none += 1; continue
            ps = parts_of(c, g); time.sleep(0.15)
            if ps: m[c] = ps
            else: m.pop(c, None)
            ok += 1
        except Exception as e:
            fail += 1; print('실패', c, e)
    now = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=9))).strftime('%Y-%m-%d %H:%M')
    body = ('/* 세트 · 원바디 · 패키지 → 구성 단품 모델 (삼성닷컴 스펙 기준 · .github/scripts/set_parts.py 가 매주 자동 갱신) '
            '· m[세트코드] = [[단품 모델, 구분(세탁기/건조기 · 패키지는 빈칸)], …] */\n'
            'window.SET_PARTS=' + json.dumps({'at': now, 'm': dict(sorted(m.items()))}, ensure_ascii=False, separators=(',', ':')) + ';\n')
    for p in ('data/set-parts.js', 'test/data/set-parts.js'):
        with open(os.path.join(ROOT, p), 'w', encoding='utf-8') as f: f.write(body)
    print('확인 %d · 세트 %d · 닷컴에 없음 %d · 실패 %d' % (ok, len(m), none, fail))
    if ok < 50: sys.exit(1)

if __name__ == '__main__':
    main()
