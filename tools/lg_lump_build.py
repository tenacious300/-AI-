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
  (LG 원본 엑셀도 바로 읽어요: 'LGE N월 다품목 캐시백 운영안' · '구독 Festival 모델LIST')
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


# ── LG가 보내는 원본 엑셀 그대로 읽기 (2026-12 양식) ─────────────────────────
MODEL_RX = re.compile(r'^[0-9A-Z][0-9A-Z\-]+\.[A-Z0-9]+$')
def per(text, year=None):
    """'26/12/1(화)~ 26/12/31(목)' · '‘26/12/1 ~ 12/31' → ('2026-12-01','2026-12-31')"""
    t = re.sub(r'\([^)]*\)', '', text).replace('‘', '').replace("'", '').replace('’', '')
    m = re.search(r'(\d{2,4})\s*[/.]\s*(\d{1,2})\s*[/.]\s*(\d{1,2})\s*~\s*(?:(\d{2,4})\s*[/.]\s*)?(\d{1,2})\s*[/.]\s*(\d{1,2})', t)
    if not m: return '', ''
    y1 = int(m.group(1)); y1 = y1 + 2000 if y1 < 100 else y1
    y2 = int(m.group(4)) if m.group(4) else y1; y2 = y2 + 2000 if y2 < 100 else y2
    return '%d-%02d-%02d' % (y1, int(m.group(2)), int(m.group(3))), '%d-%02d-%02d' % (y2, int(m.group(5)), int(m.group(6)))
def man(v):
    m = re.search(r'([\d.]+)\s*만', tx(v)); return int(round(float(m.group(1)) * 10000)) if m else (num(v) * 10000 if isinstance(v, (int, float)) and v < 1000 else num(v))
def code(v): return tx(v).upper().replace('/LD', '').strip()

def read_lg_multi(wb, src):
    """LGE 다품목 캐시백 운영안: '다품목 캐시백 List' (대형, 품목 = 칸 묶음 제목) · '소형가전 List' (품목당 3만) · 운영안 문구 'N품목↑M만/대'"""
    isList = lambda ws: any('다품목 캐시백 List' in tx(c) for r in ws.iter_rows(max_row=5, values_only=True) for c in r) and any([tx(c) for c in r][:4] == ['', '구분', '모델', '금액'] or [tx(c) for c in r][1:4] == ['구분', '모델', '금액'] for r in ws.iter_rows(max_row=8, values_only=True))
    lst = next((ws for ws in wb.worksheets if isList(ws)), None)
    if not lst: return None
    rows = [list(r) for r in lst.iter_rows(values_only=True)]
    def grab(hi, end):
        h = {j: re.sub(r'\s+', ' ', tx(c)) for j, c in enumerate(rows[hi]) if tx(c)}; out = {}; amt = set()
        for r in rows[hi + 2:end]:
            for j, g in h.items():
                m = code(r[j + 1]) if j + 1 < len(r) else ''
                if MODEL_RX.match(m): out[m] = g; amt.add(man(r[j + 2]) if j + 2 < len(r) else 0)
        return out, amt
    si = next((i for i, r in enumerate(rows) if any('소형가전 List' in tx(c) for c in r)), len(rows))
    big, ab = grab(next(i for i, r in enumerate(rows) if any('다품목 캐시백 List' in tx(c) for c in r)) + 1, si)
    small, asm = grab(si + 1, len(rows)) if si < len(rows) else ({}, set())
    if len(asm) > 1: raise SystemExit('소형가전 금액이 여러 개예요: %s' % asm)
    tiers, start, end, rules = [], '', '', []
    for ws in wb.worksheets:
        for r in ws.iter_rows(values_only=True):
            for c in r:
                t = tx(c)
                if '적용 기간' in t and not start: start, end = per(t)
                if re.search(r"월 운영안\s*:", t) and not tiers:
                    tiers = [[int(a), man(b + '만')] for a, b in re.findall(r'(\d+)\s*품목\s*↑\s*([\d.]+)\s*만', t)]
                if t.startswith('※') and ('동일 품목' in t or '구독건' in t): rules.append(t.lstrip('※ ').strip())
    if not tiers: raise SystemExit("다품목 운영안에서 'N월 운영안 : 2품목↑5만/대 …' 문구를 못 찾았어요")
    return {'name': 'LGE 다품목 캐시백', 'kind': 'lgmulti', 'pay': '', 'start': start, 'end': end, 'big': big, 'small': small,
            'bigBase': sorted(ab), 'smallAmt': sorted(asm)[0] if asm else 0, 'tiers': tiers, 'rules': rules, 'src': src}

def read_lg_fest(wb, src):
    """LG 구독 Festival: '요약' 시트 (기간 · 구독 품목 수 → 대당 캐시백) + 모델리스트 시트 (품목군 · 모델명/LD)"""
    sm = next((ws for ws in wb.worksheets if any('구독 Festival' in tx(c) for r in ws.iter_rows(max_row=3, values_only=True) for c in r)), None)
    if not sm: return None
    rows = [list(r) for r in sm.iter_rows(values_only=True)]; start = end = ''; tiers = []; rules = []
    for i, r in enumerate(rows):
        for c in r:
            t = tx(c)
            if t.startswith('기간') and not start: start, end = per(t)
            if re.match(r'^\d\)\s*조건', t) or (re.match(r'^②', t) and '필수' in t): rules.append(re.sub(r'\s+', ' ', t))
        if any(tx(c) == '구독 품목 수' for c in r):
            nxt = rows[i + 1]; js = [j for j, c in enumerate(r) if re.search(r'(\d+)\s*품목', tx(c))]
            for j in js:
                n = int(re.search(r'(\d+)', tx(r[j])).group(1)); a = man(nxt[j]) if '만' in tx(nxt[j]) else 0
                if a: tiers.append([n, a])
    models = {}
    for ws in wb.worksheets:
        if ws is sm: continue
        for r in ws.iter_rows(values_only=True):
            for j, c in enumerate(r):
                m = code(c)
                if j and MODEL_RX.match(m) and isinstance(r[j - 1], str) and tx(r[j - 1]) not in ('모델명',): models[m] = tx(r[j - 1])
    if not tiers or not models: raise SystemExit('구독 Festival 엑셀에서 구간 · 모델을 못 찾았어요')
    return {'name': 'LG 구독 Festival', 'kind': 'subfest', 'pay': '', 'start': start, 'end': end, 'models': models, 'tiers': tiers, 'needLump': 1, 'rules': rules, 'src': src}

def universe():
    """알려진 LG 모델 코드 (일시불 단가표 LG 줄 · 구독 단가표) — '/' 로 줄여 쓴 코드를 풀 때 실제 있는 코드만 남기려고 씀"""
    u = set()
    for f in ('lump.js', 'lg.js'):
        t = open(os.path.join(ROOT, 'test', 'data', f), encoding='utf-8').read()
        u |= set(re.findall(r'"([0-9A-Z][0-9A-Z\-]+\.[A-Z0-9]+)"', t))
    return u
def expand(raw, U):
    """'FQ18GV5EA(K)2(M).AKOR' · 'WA2525GEP6R/YMP6R.AKOR' · 'FX24WN.AKOR(2)' · 'W2520WHM.AKOR(2,3)' · '(K)FX25EF-5GS.AKOR' → 실제 코드들"""
    t = re.sub(r'\s+', '', tx(raw).upper()); amt = None; only = ''
    m = re.search(r'\(([\d.]+)만\)', t)
    if m: amt = int(round(float(m.group(1)) * 10000)); t = t.replace(m.group(0), '')
    m = re.search(r'\((구독ONLY|구독전용)\)', t)
    if m: only = 'sub'; t = t.replace(m.group(0), '')
    outs = ['']; parts = re.split(r'(\([^)]*\))', t)
    for pi, part in enumerate(parts):
        if part.startswith('('):
            opts = part[1:-1].split(',')
            mid = '.' in ''.join(parts[:pi]) and pi + 1 < len(parts) and parts[pi + 1]   # 'A(C)KOR' = AKOR 또는 CKOR (점 뒤 가운데 괄호 = 앞 글자 대신)
            outs = [x for o in outs for x in ([o] + [o[:-1] + y for y in opts] if mid else [o] + [o + y for y in opts])]
        else: outs = [o + part for o in outs]
    res = []
    for o in outs:
        if '/' in o:
            head, _, suf = o.partition('.'); a, b = head.split('/', 1); suf = '.' + suf if suf else ''
            cand = {a + suf}
            for k in range(0, len(b) + 1):
                cand.add(a[:max(0, len(a) - k)] + b + suf); cand.add(a + b[k:] + suf)
            res += [c for c in cand if c in U] or [a + suf]
        else: res.append(o)
    return sorted(set(res)), amt, only

def read_lg_landonly(wb, src):
    """랜드온리 판촉 (주차별): [LG대상모델] 대형가전 · 소형가전 블록 — 품목 칸 · 캐시백 줄 · 대상모델 줄, 코드 옆 (3만) 은 그 모델 금액"""
    ws = next((w for w in wb.worksheets if any('랜드온리판촉' in tx(c) for r in w.iter_rows(max_row=4, values_only=True) for c in r)), None)
    if not ws: return None
    rows = [list(r) for r in ws.iter_rows(values_only=True)]; U = universe()
    start = end = ''; rules = []; title = ''
    for r in rows[:14]:
        c = [tx(x) for x in r]
        if any('랜드온리판촉' in x for x in c): title = next(x for x in c if '랜드온리판촉' in x).lstrip('□')
        if '행사기간' in c: start, end = per(' '.join(c))
        if '품목조건' in c or (c[2:3] == [''] and c[3:4] and c[3].startswith('*동일')): rules += [x for x in c[3:] if x]
        if '대상카드' in c: rules.append('대상카드: ' + ' '.join(x for x in c[3:] if x))
    li = next(i for i, r in enumerate(rows) if any('[LG대상모델]' in tx(c) for c in r))
    models, raw = {}, []
    i = li + 1
    while i < len(rows):
        c = [tx(x) for x in rows[i]]
        if c[2:3] in (['대형가전'], ['소형가전']):
            big = c[2] == '대형가전'
            for x in c[10:]:
                if x: rules.append(x)
            hdr = [tx(x) for x in rows[i + 1]]; amtr = [tx(x) for x in rows[i + 2]]
            for x in [tx(x) for x in rows[i + 1]][10:] + [tx(x) for x in rows[i + 2]][10:]:
                if x: rules.append(x)
            k = i + 3
            while k < len(rows) and any(tx(x) for x in rows[k][3:9]):
                for x in [tx(y) for y in rows[k]][10:]:
                    if x: rules.append(x)
                for j in range(3, 10):
                    v = tx(rows[k][j]) if j < len(rows[k]) else ''
                    if not v or not hdr[j]: continue
                    codes, a, only = expand(v, U); a = a or man(amtr[j])
                    raw.append([v, codes, hdr[j], a])
                    for cd in codes: models[cd] = [hdr[j], a, 1 if big else 0] + ([only] if only else [])
                k += 1
            i = k
        else: i += 1
    rules = [re.sub(r'^\d\.', '', x).strip() for x in dict.fromkeys(rules) if x and x != '※주의']
    return {'name': 'LG 랜드온리 판촉' + (' (' + re.sub(r".*_'?(\d+\.)?", '', title) + ')' if '주차' in title else ''), 'kind': 'landonly', 'pay': '', 'tiers': [], 'pays': ['samsung', 'lotte', 'shw', 'nh'],
            'start': start, 'end': end, 'models': models, 'minCat': 2, 'needBig': 1, 'rules': rules, 'raw': raw, 'src': src}

def read_lg(path):
    import openpyxl
    wb = openpyxl.load_workbook(path, data_only=True); src = os.path.basename(path)
    return [x for x in (read_lg_multi(wb, src), read_lg_fest(wb, src), read_lg_landonly(wb, src)) if x]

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
    rows, lgp = [], []
    for p in a:
        got = read_lg(p)
        if got: lgp += got; continue
        rows += read(p)
    pols, errs = build(rows)
    for P in lgp:
        if not P['start'] or not P['end']: errs.append('%s: 기간을 못 읽었어요' % P['name'])
    pols = lgp + pols
    # 세트코드 (담당자 확인 목록 tools/lg_set_alias.json): 다품목 리스트에 세트코드가 없으면 구성 모델과 같은 품목으로
    AL = {k: v for k, v in json.load(open(os.path.join(ROOT, 'tools', 'lg_set_alias.json'), encoding='utf-8')).items() if not k.startswith('_')}
    for P in pols:
        if P['kind'] != 'lgmulti': continue
        for st, cm in AL.items():
            for k in ('big', 'small'):
                if st not in P[k] and cm in P[k]: P[k][st] = P[k][cm]; print('     세트코드 %s → %s (%s)' % (st, cm, P[k][cm]))
    for e in errs: print('  ❌', e)
    if errs: print('고칠 곳이 있어서 저장하지 않았어요'); sys.exit(1)
    lump = open(os.path.join(ROOT, 'test', 'data', 'lump.js'), encoding='utf-8').read()
    lgm = set(re.findall(r'"b":"LG","m":"([^"]+)"', lump.replace(' ', '')))
    for P in pols:
        ms = P.get('models') or []; ms = list(ms.keys()) if isinstance(ms, dict) else ms
        if P['kind'] == 'lgmulti': ms = list(P['big']) + list(P['small'])
        miss = [m for m in ms if m not in lgm]
        print('  ✅ %s · %s%s · %s~%s · 모델 %d%s' % (P['name'], P['kind'], ' · ' + P['pay'] + ' 결제만' if P['pay'] else '', P['start'], P['end'], len(ms), ' · 구간 ' + ', '.join('%s→%s' % (t[0], t[1]) for t in P['tiers']) if P['tiers'] else ''))
        if miss and P['kind'] not in ('lgmulti', 'subfest'): print('     ⚠ 일시불 단가표에 없는 모델 (직접 넣기로 담으면 적용돼요):', ', '.join(miss[:10]) + (' …' if len(miss) > 10 else ''))
        if P['kind'] == 'lgmulti': print('     대형 %d모델 · 소형 %d모델 · 일시불 단가표 LG 모델 중 대상 %d개 · 구간 %s · 소형 %s' % (len(P['big']), len(P['small']), len([m for m in ms if m in lgm]), P['tiers'], P['smallAmt']))
        if P['kind'] == 'subfest': print('     구독 모델 %d개 · 구간 %s' % (len(P['models']), P['tiers']))
        if P['kind'] == 'landonly':
            for v, cs, g, a in P.pop('raw'): print('     %-28s → %-60s %s %s' % (v, ', '.join(cs), g, a))
    head = open(OUT, encoding='utf-8').read().split('window.LG_LUMP_POL=')[0] if os.path.exists(OUT) else ''
    src = ' · '.join(sorted(set([r['src'] for r in rows] + [P.pop('src') for P in lgp])))
    data = {'label': datetime.date.today().strftime('%Y.%m'), 'src': src, 'pols': pols}
    open(OUT, 'w', encoding='utf-8').write(head + 'window.LG_LUMP_POL=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('저장 →', OUT, '(행사 %d개)' % len(pols))
