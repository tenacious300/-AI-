#!/usr/bin/env python3
"""LG 일시불 행사 DB 만들기 → test/data/lg-lump.js (테스트 먼저 · 정식은 promote 로)

  python3 tools/lg_lump_build.py 행사엑셀.xlsx [엑셀 ...]
  python3 tools/lg_lump_build.py --template 양식.xlsx      # 빈 양식 만들기

읽는 곳: '행사명' · '종류' 칸이 있는 시트 (파일 · 시트 이름 상관없음). 한 줄 = 행사 하나의 모델 1개 또는 구간 1개.
  행사명    : 같은 이름끼리 한 행사로 묶어요
  종류      : 모델별  → 모델명 + 캐시백 (그 모델을 담으면 그 금액)
              다품목  → 모델명(대상 모델, 캐시백 비움) 줄 + 기준(품목 수) · 캐시백 줄 — 대상 모델의 서로 다른 품목 수로 구간
              결제금액대 → 기준(결제 금액, 원) · 캐시백 줄 (+ 모델명을 적으면 그 모델 결제액만 합산)
  결제수단  : 비우면 모든 결제 · '삼성' '롯데' 'NH' 를 적으면 그 제휴카드 결제만
  시작일 · 종료일 : 행사 기간 (지나면 화면에서 자동으로 빠짐) — 행사의 첫 줄에만 적어도 돼요
  비고      : 조건 문구 (화면에 그대로 보여줌)
금액은 원 단위. 손으로 금액을 코드에 넣지 않아요 (CLAUDE.md '엑셀 기준').
판매가 · 모델 캐시백 · 스마트체인지 · 카드 추가 CB 는 일시불 단가표 (data/lump.js 의 브랜드 LG 줄)에서 와요.
LG 쪽 자료가 다른 양식으로 오면 데이터만 고치지 말고 이 파일의 read() 를 그 양식에 맞게 고쳐요.
"""
import json, os, re, sys, datetime, warnings
warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'test', 'data', 'lg-lump.js')
COLS = [('name', r'^행사\s*명'), ('kind', r'^종류'), ('pay', r'^결제\s*수단|^카드'), ('start', r'^시작'), ('end', r'^종료|^마감'),
        ('m', r'^모델'), ('at', r'^기준|^품목\s*수|^결제\s*금액'), ('amt', r'^캐시백|^금액|^C/?B'), ('note', r'^비고|^조건')]
KIND = {'모델별': 'model', '모델': 'model', '다품목': 'multi', '품목수': 'multi', '결제금액대': 'pay', '금액대': 'pay', '결제금액': 'pay'}
PAY = {'': '', '전체': '', '삼성': '삼성', '삼성제휴': '삼성', '삼성제휴카드': '삼성', '롯데': '롯데', '롯데제휴': '롯데', '롯데제휴카드': '롯데', 'NH': 'NH', 'NH농협': 'NH', 'NH농협카드': 'NH', '농협': 'NH'}

def tx(v): return '' if v is None else str(v).strip()
def num(v):
    if isinstance(v, (int, float)): return int(round(v))
    s = re.sub(r'[^0-9.]', '', tx(v)); return int(round(float(s))) if s else 0
def ymd(v):
    if isinstance(v, (datetime.date, datetime.datetime)): return v.strftime('%Y-%m-%d')
    m = re.search(r'(\d{4})[.\-/년\s]+(\d{1,2})[.\-/월\s]+(\d{1,2})', tx(v))
    return '%s-%02d-%02d' % (m.group(1), int(m.group(2)), int(m.group(3))) if m else ''

def read(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, data_only=True); out = []
    for ws in wb.worksheets:
        rows = [list(r) for r in ws.iter_rows(values_only=True)]
        hi = next((i for i, r in enumerate(rows[:40]) if any(re.match(COLS[0][1], tx(c)) for c in r) and any(re.match(COLS[1][1], tx(c)) for c in r)), -1)
        if hi < 0: continue
        h = [tx(c) for c in rows[hi]]; ci = {}
        for k, rx in COLS:
            j = next((j for j, c in enumerate(h) if re.match(rx, c)), -1)
            if j >= 0: ci[k] = j
        last = {}
        for r in rows[hi + 1:]:
            g = lambda k: r[ci[k]] if k in ci and ci[k] < len(r) else None
            name = tx(g('name')) or last.get('name', '')
            if not any(tx(c) for c in r) or not name: continue
            row = {'name': name, 'kind': tx(g('kind')) or (last.get('kind', '') if name == last.get('name') else ''), 'pay': tx(g('pay')),
                   'start': ymd(g('start')), 'end': ymd(g('end')), 'm': tx(g('m')).upper(), 'at': num(g('at')), 'amt': num(g('amt')), 'note': tx(g('note')), 'src': '%s/%s' % (os.path.basename(path), ws.title)}
            last = row; out.append(row)
    return out

def build(rows):
    pols, errs = {}, []
    for r in rows:
        k = KIND.get(r['kind'].replace(' ', ''))
        if not k: errs.append('%s: 종류 \'%s\'를 모르겠어요 (모델별 · 다품목 · 결제금액대)' % (r['name'], r['kind'])); continue
        if r['pay'].replace(' ', '') not in PAY: errs.append('%s: 결제수단 \'%s\'를 모르겠어요' % (r['name'], r['pay'])); continue
        P = pols.setdefault(r['name'], {'name': r['name'], 'kind': k, 'pay': '', 'start': '', 'end': '', 'models': {} if k == 'model' else [], 'tiers': [], 'rules': []})
        if P['kind'] != k: errs.append('%s: 한 행사에 종류가 섞여 있어요' % r['name']); continue
        for f in ('start', 'end'):
            if r[f]: P[f] = P[f] or r[f]
        if r['pay']: P['pay'] = PAY[r['pay'].replace(' ', '')]
        if r['note'] and r['note'] not in P['rules']: P['rules'].append(r['note'])
        if k == 'model':
            if r['m'] and r['amt']: P['models'][r['m']] = r['amt']
            elif r['m']: errs.append('%s: %s 캐시백 금액이 비었어요' % (r['name'], r['m']))
        else:
            if r['m'] and r['m'] not in P['models']: P['models'].append(r['m'])
            if r['at'] and r['amt']: P['tiers'].append([r['at'], r['amt']])
    out = []
    for P in pols.values():
        if not P['end']: errs.append('%s: 종료일이 없어요' % P['name'])
        if P['kind'] != 'model' and not P['tiers']: errs.append('%s: 기준 · 캐시백 구간이 없어요' % P['name'])
        if P['kind'] == 'multi' and not P['models']: errs.append('%s: 다품목 대상 모델이 없어요 (모델이 적힌 것만 적용)' % P['name'])
        P['tiers'].sort()
        if P['kind'] == 'pay' and not P['models']: P.pop('models')
        if not P['rules']: P.pop('rules')
        out.append(P)
    return out, errs

def template(path):
    import openpyxl
    from openpyxl.styles import Font, PatternFill
    wb = openpyxl.Workbook(); ws = wb.active; ws.title = '행사'
    ws.append(['행사명', '종류', '결제수단', '시작일', '종료일', '모델명', '기준 (품목 수 · 결제 금액)', '캐시백 (원)', '비고'])
    for c in ws[1]: c.font = Font(bold=True); c.fill = PatternFill('solid', fgColor='FCE7F3')
    for col, w in zip('ABCDEFGHI', [28, 12, 12, 12, 12, 22, 22, 14, 40]): ws.column_dimensions[col].width = w
    g = wb.create_sheet('작성 방법')
    for line in ['한 줄 = 행사 하나의 모델 1개 또는 구간 1개. 같은 행사명끼리 묶어요.',
                 '종류: 모델별 (모델명 + 캐시백) · 다품목 (대상 모델 줄 + 품목 수 · 캐시백 구간 줄) · 결제금액대 (결제 금액 · 캐시백 구간 줄)',
                 '결제수단: 비우면 모든 결제, 삼성 / 롯데 / NH 를 적으면 그 제휴카드 결제만.',
                 '시작일 · 종료일: 2026-12-01 처럼. 종료일이 지나면 계산기에서 자동으로 빠져요.',
                 '다품목은 모델명이 적힌 모델만 품목 수에 들어가요 (예시로 다른 모델에 넓혀 적용하지 않아요).',
                 '금액은 원 단위 (예: 100000).']:
        g.append([line])
    g.column_dimensions['A'].width = 120
    wb.save(path)

if __name__ == '__main__':
    a = sys.argv[1:]
    if a[:1] == ['--template']: template(a[1]); print('양식 →', a[1]); sys.exit(0)
    if not a: print(__doc__); sys.exit(1)
    rows = []
    for p in a: rows += read(p)
    pols, errs = build(rows)
    for e in errs: print('  ❌', e)
    if errs: print('고칠 곳이 있어서 저장하지 않았어요'); sys.exit(1)
    lump = open(os.path.join(ROOT, 'test', 'data', 'lump.js'), encoding='utf-8').read()
    lgm = set(re.findall(r'"b":"LG","m":"([^"]+)"', lump.replace(' ', '')))
    for P in pols:
        ms = P.get('models') or []; ms = list(ms.keys()) if isinstance(ms, dict) else ms
        miss = [m for m in ms if m not in lgm]
        print('  ✅ %s · %s%s · %s~%s · 모델 %d%s' % (P['name'], P['kind'], ' · ' + P['pay'] + ' 결제만' if P['pay'] else '', P['start'], P['end'], len(ms), ' · 구간 ' + ', '.join('%s→%s' % (t[0], t[1]) for t in P['tiers']) if P['tiers'] else ''))
        if miss: print('     ⚠ 일시불 단가표에 없는 모델 (직접 넣기로 담으면 적용돼요):', ', '.join(miss[:10]) + (' …' if len(miss) > 10 else ''))
    head = open(OUT, encoding='utf-8').read().split('window.LG_LUMP_POL=')[0] if os.path.exists(OUT) else ''
    src = ' · '.join(sorted(set(r['src'] for r in rows)))
    data = {'label': datetime.date.today().strftime('%Y.%m'), 'src': src, 'pols': pols}
    open(OUT, 'w', encoding='utf-8').write(head + 'window.LG_LUMP_POL=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('저장 →', OUT, '(행사 %d개)' % len(pols))
