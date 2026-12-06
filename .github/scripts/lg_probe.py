#!/usr/bin/env python3
"""LG닷컴 조회 방법 확인용 (몇 페이지만 · 0.8초 간격)"""
import re, time, urllib.request
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': 'text/html'}
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=40) as r: return r.status, r.read().decode('utf-8', 'replace')
    except Exception as e: return getattr(e, 'code', 0), str(e)
SKU = re.compile(r'\\"sku\\":\\"([^"\\]+)')
s, t = get('https://www.lge.co.kr/category/tvs'); a = SKU.findall(t)
print('tvs', len(a), a[:3])
print('cat paths', sorted(set(re.findall(r'\\"categoryUrlPath\\":\\"(/[^"\\]+)', t)))[:200])
for k in ['totalCount', 'totalCnt', 'pageSize', 'totalPage', 'page', 'pageNo', 'currentPage', 'hasNext', 'lastPage']:
    m = re.findall(r'.{0,50}\\"' + k + r'\\":.{0,50}', t)
    if m: print(k, len(m), m[0])
for q in ['?page=2', '?pageNo=2', '?page=2&size=60', '?sort=newest&page=2']:
    time.sleep(0.8); s, t2 = get('https://www.lge.co.kr/category/tvs' + q); b = SKU.findall(t2)
    print(q, s, len(b), len(set(b) - set(a)), b[:2])
for u in ['/category/refrigerators', '/category/kimchi-refrigerators', '/category/wine-cellars', '/category/electric-stoves', '/category/microwaves-and-ovens', '/category/vacuum-cleaners', '/category/washing-machines', '/category/washing_machines']:
    time.sleep(0.8); s, t3 = get('https://www.lge.co.kr' + u); print(u, s, len(SKU.findall(t3)), re.findall(r'\\"totalCount\\":(\d+)', t3)[:3])
