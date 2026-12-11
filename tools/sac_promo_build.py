#!/usr/bin/env python3
"""시스템에어컨 주말 판촉 엑셀 → test/data/sac-promo.js

  python3 tools/sac_promo_build.py <엑셀.xlsx> [시작 YYYY-MM-DD] [끝 YYYY-MM-DD] [미리 보이기 시작 YYYY-MM-DD]

읽는 시트 (영업2본부 '입주대관 시스템에어컨 판가' 양식, 2026-12 2주차 기준):
  - 통합단가표1-1 : 4마력 4실 · 5마력 5실 × 다/단 × (B2C 메이커배송 세트 · B2C 물류 인피니티/일반 · B2B 인피니티/일반)
  - 삼성B2C(다) · 삼성B2B(다) · 삼성B2C(단) · 삼성B2B(단) : '혼합'(거실 18평 인피니티 + 나머지 일반) 줄만 추가
    (같은 시트의 일반/인피니티 줄은 통합단가표1-1과 같은지 대조만 함)
  - LG시스템(한강) (세트코드 · 일반) · LG AI UV nano (개별등록 · UV 라인): 설치비 포함가 · 지점포인트(점별 선택) · 금액대별 · 체감가 (동욱 12/10 "다 넣어")
  - 통합단가표1-2 (2~3실): 동욱 12/10 "체감가는 두고 판매가 기준으로" → 판매가 · 캐시백 · 금액대별만 쓰고 체감가는 계산값,
    모델코드가 마력 · 실 수와 안 맞으면(예: 3마력 3실에 AJ30CSS4P36SSY) 코드 대신 구성으로 붙임
엑셀에 적힌 줄(채널 · 배관 · 마력 · 실내기 구성 · 라인)에만 적용 — 다른 조합으로 넓히지 않음.
"""
import sys, re, json, os
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CH = {'메이커': 'ss_b2c_d', '물류': 'ss_b2c_l', 'B2B': 'ss_land'}


def num(v):
    return int(v) if isinstance(v, (int, float)) else (0 if v in (None, '') else None)


def hp_of(v):
    m = re.search(r'(\d+(?:\.\d)?)\s*마력', str(v or ''))
    return float(m.group(1)) if m else None


def combo_of(v):
    return [int(x) for x in re.findall(r'(\d+)\s*평', str(v or ''))]


def norm(x):
    return int(x) if isinstance(x, float) and x.is_integer() else x


def read_main(ws, warn):
    rows, cur = [], {}
    op = ''
    for r in ws.iter_rows(min_row=1, values_only=True):
        r = list(r) + [None] * 17
        B, C, F, G, H, I, J, K = r[1], r[2], r[5], r[6], r[7], r[8], r[9], r[10]
        if isinstance(B, str) and 'LINE' in B:
            cur = {'pipe': '다' if '다배관' in B else '단'}
            continue
        if isinstance(B, str) and B.strip() in ('삼성B2C', 'B2B'):
            op = B.strip()
        if not isinstance(K, (int, float)) or not F:
            continue
        if G:
            cur['pipe'] = '다' if '다' in str(G) else '단'
        if H:
            cur['hp'] = hp_of(H)
        if J:
            cur['combo'] = combo_of(J)
        f = str(F)
        if op == 'B2B':
            ch = 'ss_land'
        else:
            ch = 'ss_b2c_d' if '메이커' in str(C or '') else 'ss_b2c_l'
        code = f.strip() if re.match(r'^A[JNS]\d', f.strip()) else None
        line = '인피니티' if '인피니티' in f else '일반'
        pcb, icb, amt, f30, f70 = num(r[11]), num(r[12]), num(r[13]), num(r[14]), num(r[15])
        rows.append(dict(ch=ch, line=line, code=code, pipe=cur['pipe'], hp=norm(cur['hp']), combo=cur['combo'],
                         price=int(K), pcb=pcb or 0, icb=icb or 0, amt=amt or 0, f30=f30, f70=f70, src=ws.title))
    return rows


def read_detail(ws, ch, warn):
    out, blk = [], None
    for r in ws.iter_rows(min_row=1, values_only=True):
        r = list(r) + [None] * 16
        E, F, G, H, I, K = r[4], r[5], r[6], r[7], r[8], r[10]
        if isinstance(K, (int, float)) and E:
            blk = dict(kind=str(E), pipe='다' if '다' in str(G or '') else '단', hp=norm(hp_of(H)), price=int(K),
                       pcb=num(r[11]) or 0, amt=num(r[12]) or 0, f30=num(r[13]), f70=num(r[14]), rooms=[], src=ws.title)
            out.append(blk)
            continue
        if blk and H and re.search(r'\d+평형', str(H)) and isinstance(I, (int, float)):
            py = int(re.search(r'(\d+)평형', str(H)).group(1))
            ln = '인피니티' if '(인)' in str(F or '') else ('일반' if '(일)' in str(F or '') else None)
            blk['rooms'] += [(py, ln)] * int(I)
    rows = []
    for b in out:
        if '혼합' not in b['kind']:
            continue
        rooms = sorted(b['rooms'], key=lambda x: -x[0])
        rows.append(dict(ch=ch, line='혼합', code=None, pipe=b['pipe'], hp=b['hp'], combo=[p for p, _ in rooms],
                         lines=[l for _, l in rooms], price=b['price'], pcb=b['pcb'], icb=0, amt=b['amt'], f30=b['f30'], f70=b['f70'], src=b['src']))
    return rows, out


SUB_HP = {'18': 2.5, '20': 2.5, '23': 3, '30': 4, '40': 5, '50': 6}


def code_ok(code, hp, n):
    m = re.match(r'^A[JNS](\d\d)[ABC]S.(\d)P\d\d', code or '')
    return bool(m) and SUB_HP.get(m.group(1)) == hp and int(m.group(2)) == n


def read_lg(ws, line):
    rows = []
    for r in ws.iter_rows(min_row=7, values_only=True):
        r = list(r) + [None] * 12
        code, desc, price = r[2], r[3], r[4]
        if not isinstance(price, (int, float)) or not desc:
            continue
        m = re.match(r'([\d.]+)HP/(\d)실/(다|단)배관/([\d/]+)', str(desc).replace(' ', ''))
        if not m:
            continue
        combo = [int(x) for x in m.group(4).split('/')]
        rows.append(dict(ch='lg_land', line=line, code=code if str(code or '').startswith('LG') else None, pipe=m.group(3), hp=norm(float(m.group(1))),
                         combo=combo, price=int(price), pcb=0, icb=0, pt=num(r[6]) or 0, amt=num(r[8]) or 0, f30=num(r[9]), f70=num(r[10]), src=ws.title))
    return rows


def main():
    if len(sys.argv) < 2:
        print(__doc__)
        sys.exit(1)
    wb = openpyxl.load_workbook(sys.argv[1], data_only=True)
    start = sys.argv[2] if len(sys.argv) > 2 else '2026-12-11'
    end = sys.argv[3] if len(sys.argv) > 3 else '2026-12-13'
    opn = sys.argv[4] if len(sys.argv) > 4 else start   # 동욱 12/10 "오늘부터 보이게" → 엑셀 기간보다 먼저 열 수 있음
    warn = []
    rows = read_main(wb['통합단가표1-1'], warn)
    for name, ch in [('삼성B2C(다)', 'ss_b2c_l'), ('삼성B2B(다)', 'ss_land'), ('삼성B2C(단)', 'ss_b2c_l'), ('삼성B2B(단)', 'ss_land')]:
        mixed, allb = read_detail(wb[name], ch, warn)
        rows += mixed
        for b in allb:  # 대조: 같은 줄이 통합단가표에 있으면 금액이 같은지
            if '혼합' in b['kind']:
                continue
            ln = '인피니티' if '인피니티' in b['kind'] else '일반'
            m = [x for x in rows if x['ch'] == ch and x['line'] == ln and x['pipe'] == b['pipe'] and x['hp'] == b['hp'] and x['src'] == '통합단가표1-1']
            for x in m:
                for k in ('price', 'pcb', 'amt', 'f30', 'f70'):
                    if x[k] != b[k] and x['combo'][0] == 18 and len(x['combo']) == 4:
                        warn.append('%s %s %s %s마력 %s: 통합단가표 %s vs %s %s' % (name, ch, ln, b['hp'], k, x[k], name, b[k]))
    for x in read_main(wb['통합단가표1-2'], warn):
        x['f30'] = x['f70'] = None   # 체감가는 계산값으로 (아래에서 채움)
        if x['code'] and not code_ok(x['code'], x['hp'], len(x['combo'])):
            warn.append('통합단가표1-2 %s %s마력 %d실: 모델코드 %s 가 마력 · 실 수와 안 맞아 구성으로 붙임' % (x['pipe'], x['hp'], len(x['combo']), x['code']))
            x['code'] = None
        rows.append(x)
    # 동욱 12/10 "4번은 바꿔서 진행": 1-2 B2B 다 3마력 2실 인피니티 · 일반 판매가가 서로 바뀌어 있음 → 맞바꿈 (이 한 줄만)
    for ch, pipe, hp, combo in [('ss_land', '다', 3, [18, 8])]:
        pr = {x['line']: x for x in rows if x['src'] == '통합단가표1-2' and x['ch'] == ch and x['pipe'] == pipe and x['hp'] == hp and x['combo'] == combo}
        if '인피니티' in pr and '일반' in pr and pr['인피니티']['price'] < pr['일반']['price']:
            a, b = pr['인피니티'], pr['일반']
            a['price'], b['price'] = b['price'], a['price']
            warn.append('통합단가표1-2 %s %s %s마력 %s: 인피니티 · 일반 판매가 맞바꿈 → 인피니티 %s / 일반 %s' % (ch, pipe, hp, combo, a['price'], b['price']))
    rows += read_lg(wb['LG시스템(한강)'], '일반') + read_lg(wb['LG AI UV nano'], 'UV')
    for x in rows:
        for k, m in (('f30', 384000), ('f70', 576000)):
            calc = x['price'] - x['pcb'] - x['icb'] - x['amt'] - m
            if x[k] is None:
                x[k] = calc
            elif calc != x[k]:  # 엑셀 오타 → 계산값으로 고침 (동욱 12/10 "응 수정해줘")
                warn.append('%s %s %s %s %s마력 %s: 판매가−캐시백−금액대별−%s = %s 인데 엑셀 %s → 계산값으로 고침' % (x['src'], x['ch'], x['line'], x['pipe'], x['hp'], k, m, calc, x[k]))
                x[k] = calc
    # 입주박람회 도배비 (동욱 12/11 "삼성 B2B 기준 도배비 13만원"): 삼성 상세 시트의 SAC_ADD/HOME 단가 — 시트끼리 다르면 경고하고 B2B(다) 값
    dv = {}
    for name in ('삼성B2B(다)', '삼성B2B(단)', '삼성B2C(다)', '삼성B2C(단)'):
        ws = wb[name]
        for row in ws.iter_rows(min_row=1, max_row=ws.max_row):
            for cell in row:
                if str(cell.value or '').strip() == 'SAC_ADD/HOME':
                    v = ws.cell(cell.row, cell.column + 4).value
                    if isinstance(v, (int, float)):
                        dv.setdefault(name, set()).add(int(v))
    allv = set().union(*dv.values()) if dv else set()
    if len(allv) != 1:
        warn.append('삼성 도배비(SAC_ADD/HOME)가 시트마다 달라요: %s → 삼성B2B(다) 값 사용' % {k: sorted(v) for k, v in dv.items()})
    dobae = min(dv.get('삼성B2B(다)', allv)) if allv else None
    # 입주박람회 도배비 규칙 (동욱 12/11 "기본 33에서 실내기 대수당 5만원씩 할인", 삼성 · LG 같음): 33만 − 5만 × 실 수 (0 밑으로 X)
    #   엑셀 대조: 삼성 상세 시트 SAC_ADD/HOME (모두 4실) · LG 예시 글 'N실 … 도배비 = X만원'
    PER, BASE = 50000, 330000
    chk = {}
    if dobae:
        chk.setdefault('4', set()).add(dobae)
    for name in ('LG시스템(한강)', 'LG AI UV nano'):
        for row in wb[name].iter_rows():
            for cell in row:
                t = str(cell.value or '')
                m1 = re.search(r'(\d)\s*실', t); m2 = re.search(r'도배비\s*:\s*SAC_ADD/HOME\s*=\s*([\d,]+)\s*만원', t)
                if m1 and m2:
                    chk.setdefault(m1.group(1), set()).add(int(m2.group(1).replace(',', '')) * 10000)
    for n, vs in sorted(chk.items()):
        for v in vs:
            if v != max(0, BASE - PER * int(n)):
                warn.append('도배비 규칙과 엑셀이 달라요: %s실 엑셀 %s vs 규칙 %s' % (n, v, max(0, BASE - PER * int(n))))
    print('도배비 대조 (엑셀):', {k: sorted(v) for k, v in chk.items()})
    data = dict(id='sac-w' + start.replace('-', ''), name='입주대관 주말 판촉', start=start, end=end, open=opn, m30=384000, m70=576000, dobae={'per': PER, 'brands': ['ss', 'lg']},
                file=os.path.basename(sys.argv[1]), rows=rows)
    js = ('/* 시스템에어컨 주말 판촉 — tools/sac_promo_build.py 가 엑셀에서 만든 파일 (손으로 고치지 말고 엑셀로 다시 만들기)\n'
          '   판매가 = 비거주 기준 기본설치비 + 도배비 포함. rows 에 있는 줄(채널 · 배관 · 마력 · 실내기 구성 · 라인)에만 적용. */\n'
          'window.SAC_PROMO=' + json.dumps(data, ensure_ascii=False) + ';\n')
    open(os.path.join(ROOT, 'test/data/sac-promo.js'), 'w', encoding='utf-8').write(js)
    print('rows', len(rows))
    for w in warn:
        print('⚠️', w)


if __name__ == '__main__':
    main()
