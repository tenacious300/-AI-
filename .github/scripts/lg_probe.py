#!/usr/bin/env python3
"""LG닷컴 조회 방법 확인용 (검색 페이지가 부르는 주소 찾기)"""
import re, time, urllib.request
H = {'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', 'Accept': '*/*'}
def get(u):
    try:
        with urllib.request.urlopen(urllib.request.Request(u, headers=H), timeout=40) as r: return r.status, r.read().decode('utf-8', 'replace')
    except Exception as e: return getattr(e, 'code', 0), str(e)
s, t = get('https://www.lge.co.kr/search?keyword=OLED65C6FNA')
js = sorted(set(re.findall(r'(/_next/static/[^"\'\\ ]+\.js)', t)))
print('js', len(js))
pat = re.compile(r'["\'`]([^"\'`\s]{0,80}(?:search|Search)[^"\'`\s]{0,80})["\'`]')
seen = set()
for j in js:
    time.sleep(0.4); s2, c = get('https://www.lge.co.kr' + j)
    for m in pat.findall(c):
        if ('/' in m) and m not in seen and len(seen) < 150: seen.add(m); print(j.split('/')[-1][:30], '|', m)
i = t.find('OLED65C6FNA', t.find('<body'))
print('body snippets:', [t[k-80:k+120].replace('\n', ' ') for k in [m.start() for m in re.finditer('OLED65C6FNA', t)][:6]])
