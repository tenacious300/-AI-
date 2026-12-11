#!/usr/bin/env python3
"""삼성 행사표 (전자랜드 주간 · 주말 행사표, 붙여 넣은 표) → data/ss-event.js · test/data/ss-event.js

원본: tools/ss_event/*.tsv (동욱이 붙여 준 행사표에서 메이커 '삼성' 줄만 옮김)
  표1 (월간가 · 주말가 · 캐시백 · 최종혜택가): 품목 모델 월간가 주말가 캐시백 최종 비고
      결제가 = 주말가 (TV 는 주말가 칸이 없어 월간가)
  표2 (판매가 · 최종가 · 기간 · 카드 칸 · 캐시백): 품목 모델 판매가 최종가 기간 월카드 주말카드 캐시백 비고
      결제가 = 판매가
  캐시백 + 표2 '주말 5대카드' 칸 금액 (ccb, 5대카드 결제 시 · 동욱 확인 12/11). 금액이 빈 칸 (KU50MH70 '주말 (5대카드)')은 안 넣음.
  표2 월카드 칸은 안 넣음 (RK70F49F1ZG 20만 = 스마트체인지 몫).
  두 표에 다 있으면 표2 (기간이 적힌 표) 값을 써요. 표1 에만 있는 모델 기간 = T1_PERIOD.
계산기는 기간 안에만 판매가 · 행사 C/B 를 덮어쓰고, 기간이 끝나면 12월 일시불 단가표 값으로 돌아가요.
"""
import json, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'tools', 'ss_event')
T1_PERIOD = ('2026-12-11', '2026-12-14')   # 표1 은 기간이 안 적혀 있음 → 동욱 확인 필요
YEAR = 2026

# 행사표 품목 → 계산기 품목 (g, s) · 계산기에 이미 있는 모델은 원래 품목 그대로 (새 모델만 이 값)
CAT = {
 'TV': ('TV', '미니 LED'), '사운드바': ('오디오', '사운드바'),
 '세탁기악세서리': ('세탁기', '수납함 (세트코드로만)'), '의류관리기': ('의류관리기', '의류관리기'),
 '전자동': ('전자동', '전자동'), 'DRUM': ('세탁기', '콤보'), '건조기': ('건조기', '건조기'),
 'REF': ('냉장고', '1도어 · 냉동고'), 'SBS': ('냉장고', '프리스탠딩'), 'KREF': ('김치냉장고', '김치냉장고'),
 '전기레인지': ('소형가전', '전기레인지'), '청소기': ('소형가전', '로봇청소기'), 'PAC': ('에어컨', '에어컨'),
 'NPC': ('PC · 태블릿', '노트북'), 'TPC': ('PC · 태블릿', '태블릿'), 'MON': ('모니터', '모니터'), 'PRT': ('프린터', '프린터'),
}

def per(s):
    a, b = s.split('~')
    f = lambda x: '%d-%s-%s' % (YEAR, *x.split('/'))
    return f(a), f(b)

rows = {}
for l in open(os.path.join(SRC, '1211-표1.tsv'), encoding='utf-8'):
    g, m, mp, wp, cb, fin, note = l.rstrip('\n').split('\t')
    p = int(wp) if wp else int(mp)
    assert p - int(cb) == int(fin) or '제휴카드' in note, m   # KU50 · KU75 는 주말 5대카드 몫이 최종가에 빠져 있음
    rows[m] = dict(k=g, m=m, p=p, cb=int(cb), start=T1_PERIOD[0], end=T1_PERIOD[1], note=note, src='표1')
for l in open(os.path.join(SRC, '1211-표2.tsv'), encoding='utf-8'):
    g, m, p, fin, pr, c4, c5, cb, note = l.rstrip('\n').split('\t')
    p, cb = int(p), int(cb)
    assert p - cb - int(c4 or 0) - int(c5 or 0) == int(fin), m
    a, b = per(pr)
    old = rows.get(m)
    rows[m] = dict(k=g, m=m, p=p, cb=cb, ccb=int(c5 or 0), start=a, end=b, note=note, src='표2' + (' (표1과 다름: %s/%s)' % (old['p'], old['cb']) if old and (old['p'], old['cb']) != (p, cb) else ''))

# 동욱 확인 2026-12-11: RM70F64R1X · RQ33DB74B1EW 캐시백 0 · KQ77SH85 = 표2 (12/11~14) + 캐시백 15만 (표1 값) · KQ83SH90 = 670만 (표2) · 표1 에만 있는 모델 = 12/11~14
FIX = {'KQ77SH85AEXKR': {'cb': 150000, 'src': '표2 + 캐시백 15만 (동욱 확인)'},
       # 동욱 2026-12-11: 이 두 모델 캐시백은 없앰 (판매가는 표2 그대로)
       'RM70F64R1X': {'cb': 0, 'src': '표2 · 캐시백 없앰 (동욱 지시)'},
       'RQ33DB74B1EW': {'cb': 0, 'src': '표2 · 캐시백 없앰 (동욱 지시)'}}
for m, v in FIX.items():
    rows[m].update(v)
out = []
for r in rows.values():
    g, s = CAT[r.pop('k')]
    r.update(g=g, s=s)
    out.append(r)
D = {'label': '2026.12 2주차 행사', 'src': '전자랜드 행사표 2종 (동욱 붙여넣기 2026-12-11) · 메이커 삼성만', 'rows': out}
js = '/* 삼성 행사 모델 (기간 안에만 일시불 판매가 · 행사 C/B 덮어씀) — tools/ss_event_build.py 로 만듦 */\nwindow.SS_EVENT=' + json.dumps(D, ensure_ascii=False, separators=(',', ':')) + ';\n'
for f in ('test/data/ss-event.js',):   # 정식은 tools/promote.py 가 복사
    open(os.path.join(ROOT, f), 'w', encoding='utf-8').write(js)
print(len(out), 'rows')
