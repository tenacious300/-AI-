#!/usr/bin/env python3
"""LG닷컴 조회 방법 확인용 (한 번씩 몇 페이지만 · 0.8초 간격)"""
import re, time, urllib.request, sys
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': 'text/html,application/json'}
def get(u, h=None):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=dict(H, **(h or {}))), timeout=40) as r: return r.status, r.read().decode('utf-8', 'replace')
    except Exception as e: return getattr(e, 'code', 0), str(e)
for u in ['https://www.lge.co.kr/tvs/oled65c6fna', 'https://www.lge.co.kr/category/tvs', 'https://www.lge.co.kr/search?keyword=OLED65C6FNA', 'https://www.lge.co.kr/water-purifiers/wd722re', 'https://www.lge.co.kr/wine-cellars/w0812gg']:
    s, t = get(u); time.sleep(0.8)
    print('\n=====', u, s, len(t))
    print('title:', (re.search(r'<title>([^<]*)', t) or [None, ''])[1][:120])
    for k in ['sku', 'modelUrlPath', 'obsSellingPrice', 'obsOriginalPrice', 'sellingPrice', 'originalPrice', 'price', 'modelName', 'superCategoryName', 'categoryName', 'subCategoryName', 'imageUrl', 'mediumImageAddr', 'smallImageAddr']:
        m = re.findall(r'.{0,60}\\?"' + k + r'\\?"\s*:\s*.{0,80}', t)
        if m: print(' %-18s %4d  %s' % (k, len(m), m[0].replace('\n', ' ')[:200]))
    ep = sorted(set(re.findall(r'["\'](/[A-Za-z0-9_/\-]*(?:\.lgajax|/api/)[A-Za-z0-9_/\-\.]*)', t)))[:40]
    print(' endpoints:', ep)
