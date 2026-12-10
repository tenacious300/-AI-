#!/usr/bin/env python3
"""시스템에어컨(SAC) 계산기 데이터 만들기 → test/data/sac.js

  python3 tools/sac_build.py 엑셀1.xlsx 엑셀2.xlsx ...   (또는 엑셀이 든 폴더 하나)

엑셀은 파일 이름 · 시트 이름으로 알아봐요 (매달 같은 양식이면 엑셀만 바꿔 넣고 다시 돌리면 됨):
  - 12월 SAC 운영(삼성B2B 랜드설치)    → 삼성 · 랜드물류   (세트 상품가 + 시공비 표 + 개별단가 + 세트 구성)
  - B2C 삼성 DVM-H 가정용 SAC          → 삼성 · B2C        (직배 세트 · 물류배송 세트 · 물류 추가 세트 · 개별판가 · 기본 CB)
  - 12월 SAC 운영(삼성B2B 직배_턴키)   → 삼성 · 턴키       (제안가 = 기본설치 + 부분도배 포함)
  - 12월 SAC 운영(LG B2B 랜드설치)     → LG · 랜드물류     (세트 · 시공비 · 개별단가 · AI/UV 라인)
  - 12월 SAC 운영(캐리어B2B 랜드설치)  → 캐리어 · 랜드물류 (멀티S 개별 · 추천 조합)
엑셀끼리 금액 검산(설치비 포함가 = 상품가 + 비거주 설치 + 부분도배)이 안 맞으면 경고를 찍어요.
"""
import sys, os, re, json, glob, warnings
warnings.filterwarnings('ignore')
import openpyxl

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WARN = []
PY_KW = {5: 2.0, 6: 2.3, 8: 3.2, 10: 4.0, 13: 5.2, 15: 6.0, 18: 7.2}   # 실내기 평형 → kW (조합 가이드 PDF · 개별단가 시트 공통)
BOYANG = {}


def warn(m):
    WARN.append(m)
    print('⚠', m)


def num(v):
    if v is None or v == '':
        return None
    if isinstance(v, (int, float)):
        return int(round(v))
    s = re.sub(r'[^0-9.\-]', '', str(v))
    try:
        return int(round(float(s)))
    except ValueError:
        return None


def txt(v):
    return '' if v is None else str(v).strip()


def rows(ws):
    """[(행번호, {열글자: 값})]"""
    out = []
    for r in ws.iter_rows():
        d = {}
        for c in r:
            if c.value not in (None, ''):
                d[c.column_letter] = c.value
        if d:
            out.append((r[0].row, d))
    return out


def find_ws(wb, *keys):
    for ws in wb.worksheets:
        n = ws.title.replace(' ', '')
        if all(k.replace(' ', '') in n for k in keys):
            return ws
    return None


def col_of(d, pred):
    for k, v in d.items():
        if isinstance(v, str) and pred(v.replace('\n', '').replace(' ', '')):
            return k
    return None


def strip_sfx(code):
    return re.sub(r'/(EJ|HK|E)/B2B$', '', txt(code))


# ── 세트 설명 → 마력 · 실 · 평 구성 · 배관
def parse_desc(desc):
    s = txt(desc).replace('\n', ' ')
    hp = re.search(r'([0-9.]+)\s*HP', s, re.I) or re.search(r'([0-9.]+)\s*마력', s)
    rm = re.search(r'([0-9]+)\s*실', s)
    pipe = '단' if '단배관' in s else ('다' if '다배관' in s else '')
    tail = s.split('*')[0]
    combo = [int(x) for x in re.findall(r'(?:^|/)\s*([0-9]{1,2})(?=\s*(?:/|$|평))', tail.split('실', 1)[-1])] if '실' in tail else []
    return dict(hp=float(hp.group(1)) if hp else None, rooms=int(rm.group(1)) if rm else None, pipe=pipe, combo=combo)


# ── 시공비 포함 시트 (삼성 B2B · B2C 물류 · LG) : 헤더 '설치(비거주)' 줄을 찾아 열 위치를 잡음
def parse_install_sheet(ws, code_hdr='모델코드'):
    R = rows(ws)
    hdr = None
    for i, (rn, d) in enumerate(R):
        if col_of(d, lambda v: v == '설치(비거주)'):
            hdr = (i, d)
            break
    if not hdr:
        raise SystemExit('시공비 표 머리(설치(비거주))를 못 찾았어요: ' + ws.title)
    i0, H = hdr
    for rn, d in R[:i0 + 1]:
        for v in d.values():
            m = re.search(r'34평\s*미만\s*([0-9]+)만\s*/\s*34평\s*이상\s*([0-9]+)만', txt(v))
            if m:
                b = dict(lt34=int(m.group(1)) * 10000, ge34=int(m.group(2)) * 10000)
                if BOYANG and BOYANG != b:
                    warn('보양비가 엑셀마다 달라요 %s / %s' % (BOYANG, b))
                BOYANG.update(b)
    c_code = col_of(H, lambda v: v == code_hdr)
    c_desc = col_of(H, lambda v: v == '내용')
    c_kind = col_of(H, lambda v: v == '구분')
    c_ref = col_of(H, lambda v: v.startswith('설치비포함가'))
    c_prod = col_of(H, lambda v: v.startswith('발주서') or v.startswith('단가'))
    lets = sorted(H.keys(), key=lambda k: openpyxl.utils.column_index_from_string(k))

    def nxt(c):
        return openpyxl.utils.get_column_letter(openpyxl.utils.column_index_from_string(c) + 1)
    c_bgj = nxt(col_of(H, lambda v: v == '설치(비거주)'))
    c_gj = nxt(col_of(H, lambda v: v == '설치(거주)'))
    c_sbg = nxt(col_of(H, lambda v: v == '설치(선배관)'))
    c_re = nxt(col_of(H, lambda v: v == '설치(리뉴얼)'))
    c_db = nxt(col_of(H, lambda v: v == '부분도배'))
    sets, inst, dobae, extra = [], {}, None, None
    for rn, d in R[i0 + 1:]:
        code = txt(d.get(c_code))
        if d.get(c_db) is not None and num(d.get(c_db)):
            dobae = dobae or num(d.get(c_db))
        if 'SAC_ADD' in txt(d.get(openpyxl.utils.get_column_letter(openpyxl.utils.column_index_from_string(c_bgj) - 1))):
            extra = dict(bgj=num(d.get(c_bgj)), gj=num(d.get(c_gj)), sbg=num(d.get(c_sbg)), re=num(d.get(c_re)), note=txt(d.get(c_kind)) or txt(d.get('B')))
            continue
        if not code or num(d.get(c_prod)) is None:
            continue
        p = parse_desc(d.get(c_desc))
        it = dict(code=code, desc=txt(d.get(c_desc)).split('\n')[0], memo=' '.join(txt(d.get(c_desc)).split('\n')[1:]).strip(' *'),
                  pipe=p['pipe'] or ('단' if '단' in txt(d.get(c_kind)) else '다'), hp=p['hp'], rooms=p['rooms'], combo=p['combo'],
                  price=num(d.get(c_prod)), ref=num(d.get(c_ref)) if c_ref else None, main=txt(d.get('A')) == '주력')
        sets.append(it)
        ins = dict(bgj=num(d.get(c_bgj)), gj=num(d.get(c_gj)), sbg=num(d.get(c_sbg)), re=num(d.get(c_re)))
        k = str(p['rooms'])
        if k in inst and inst[k] != ins:
            warn('%s: %s실 설치비가 줄마다 달라요 %s / %s' % (ws.title, k, inst[k], ins))
        inst.setdefault(k, ins)
    for k in [k for k in inst if k != 'None' and int(k) > 6]:
        del inst[k]   # 7실 이상 = 6실 + 1실 추가(SAC_ADD/HOME) 로 계산
    return sets, inst, dobae, extra


# ── 개별단가 시트 (삼성 B2B · B2C 개별판가 · LG 개별단가): 헤더 '코드' 줄
def parse_parts(ws):
    R = rows(ws)
    hdr = None
    for i, (rn, d) in enumerate(R):
        if col_of(d, lambda v: v == '코드') and col_of(d, lambda v: v.startswith('비고')):
            hdr = (i, d)
            break
    if not hdr:
        raise SystemExit('개별단가 표 머리(코드 · 비고)를 못 찾았어요: ' + ws.title)
    i0, H = hdr
    c_code = col_of(H, lambda v: v == '코드')
    ci = openpyxl.utils.column_index_from_string(c_code)
    L = lambda k: openpyxl.utils.get_column_letter(ci + k)
    c_grp, c_name, c_price, c_kw, c_py = L(-2), L(-1), L(1), L(2), L(3)
    c_cb = col_of(H, lambda v: v == '월정책')
    out = []
    for rn, d in R[i0 + 1:]:
        code = txt(d.get(c_code))
        pr = num(d.get(c_price))
        if not code or pr is None:
            continue
        grp, name = txt(d.get(c_grp)), txt(d.get(c_name))
        kwv = d.get(c_kw)
        n = name.replace(' ', '')
        if '실외기' in n:
            cat = 'out'
        elif '실내기' in n:
            cat = 'in'
        elif '판넬' in n:
            cat = 'panel'
        elif '리모컨' in n:
            cat = 'remote'
        elif 'Y-Joint' in name or '분지관' in n or '분기관' in n:
            cat = 'joint'
        else:
            cat = 'etc'
        it = dict(code=strip_sfx(code), erp=code, cat=cat, grp=grp, name=name, price=pr)
        if cat in ('out', 'in') and isinstance(kwv, (int, float)):
            it['kw'] = float(kwv)
        hpm = re.search(r'([0-9.]+)HP', name)
        if cat == 'out' and hpm:
            it['hp'] = float(hpm.group(1))
        pym = re.search(r'([0-9]+)\s*평', name)
        if cat == 'in':
            if pym:
                it['py'] = int(pym.group(1))
            elif isinstance(d.get(c_py), (int, float)):
                it['py'] = int(d.get(c_py))
        if cat == 'panel':
            sz = '대' if ('대' in name or '대형' in name) else '중'
            it['size'] = sz
            it['air'] = '공청' in name or '공기청정' in name
        if cat == 'joint':
            it['up'] = '↑' in txt(kwv) or '↑' in name
        if cat == 'out':
            it['pipe'] = '단' if '(단)' in name or '단배관' in grp or '/단/' in name else '다'
        if cat == 'in':
            it['pipe'] = '단' if ('단배관' in grp or '/단/' in name) else ('다' if ('다배관' in grp or '/다/' in name) else '')
        if cat == 'in' and it.get('py') in PY_KW and it.get('kw') != PY_KW[it['py']]:
            warn('%s %s %s평: kW %s 가 표준(%s)과 달라 표준값으로 계산 (조합 가이드 PDF 기준)' % (ws.title, it['erp'], it['py'], it.get('kw'), PY_KW[it['py']]))
            it['kwSheet'] = it.get('kw')
            it['kw'] = PY_KW[it['py']]
        if c_cb and d.get(c_cb):
            it['cbTag'] = txt(d.get(c_cb))
        out.append(it)
    return out


# ── 세트 구성 시트 (순번 · 타입 · 코드 · 수량)
def parse_bom(ws):
    R = rows(ws)
    sets, cur = {}, None
    for rn, d in R:
        typ = txt(d.get('C'))
        if typ == '세트':
            cur = dict(desc=txt(d.get('F')) or txt(d.get('E')), code=txt(d.get('E')), parts=[])
            key = parse_desc(cur['desc'])
            cur['key'] = '%s|%s|%s' % (key['pipe'], key['hp'], '/'.join(map(str, key['combo'])))
            sets[cur['key']] = cur
        elif cur and typ in ('실외기', '실내기', '판넬', '리모컨', '분기관'):
            cur['parts'].append([strip_sfx(d.get('E')), num(d.get('G')) or 1, typ])
    return sets


def load(paths):
    F = {}
    for p in paths:
        n = os.path.basename(p)
        if '삼성B2B랜드' in n.replace(' ', ''):
            F['ss_land'] = p
        elif '턴키' in n:
            F['ss_tk'] = p
        elif 'B2C' in n and '삼성' in n:
            F['ss_b2c'] = p
        elif 'LG' in n and 'SAC' in n:
            F['lg'] = p
        elif '캐리어' in n:
            F['cr'] = p
    miss = [k for k in ('ss_land', 'ss_tk', 'ss_b2c', 'lg', 'cr') if k not in F]
    if miss:
        warn('엑셀이 없어요: ' + ', '.join(miss))
    return {k: openpyxl.load_workbook(v, data_only=True) for k, v in F.items()}, F


def check_ref(ch, sets, inst, dobae, room_add=None):
    for s in sets:
        if not s.get('ref'):
            continue
        ins = inst.get(str(s['rooms']))
        if not ins:
            continue
        add = (room_add or {}).get('bgj', 0) if s['rooms'] and s['rooms'] > 6 else 0
        calc = s['price'] + ins['bgj'] + (dobae or 0) + add
        if calc != s['ref']:
            warn('%s %s: 설치비 포함가 %s ≠ 상품가+비거주+도배 %s' % (ch, s['code'], s['ref'], calc))


def build(paths):
    W, F = load(paths)
    CH = []
    BOMS = {}
    # ── 삼성 랜드물류 (B2B 랜드설치)
    if 'ss_land' in W:
        wb = W['ss_land']
        sets, inst, dobae, _ = parse_install_sheet(find_ws(wb, '시공비'))
        ws_set = find_ws(wb, 'SAC상품')
        sums = {}
        for rn, d in rows(ws_set):
            if num(d.get('F')) and txt(d.get('C')):
                sums[txt(d.get('C'))] = num(d.get('F'))
            if num(d.get('E')) and txt(d.get('C')) in [s['code'] for s in sets]:
                for s in sets:
                    if s['code'] == txt(d.get('C')) and s['price'] != num(d.get('E')):
                        warn('삼성 랜드: %s 상품 시트 %s ≠ 시공비 시트 %s' % (s['code'], num(d.get('E')), s['price']))
        for s in sets:
            s['sum'] = sums.get(s['code'])
        parts = parse_parts(find_ws(wb, '개별단가'))
        bom = parse_bom(find_ws(wb, '셋트모델'))
        check_ref('삼성 랜드', sets, inst, dobae)
        notes = [txt(c.value) for c in find_ws(wb, '공지')['A'] if c.value] + [txt(find_ws(wb, '공지')['R1'].value)]
        CH.append(dict(id='ss_land', brand='ss', name='랜드물류', full='삼성 B2B 랜드설치', kind='land', sets=sets, install=inst, dobae=dobae,
                       parts=parts, bom='ss', ratio=1.3, cb=None, file=os.path.basename(F['ss_land']), notes=notes))
        BOMS['ss'] = bom
    # ── 삼성 B2C (직배 · 물류배송)
    if 'ss_b2c' in W:
        wb = W['ss_b2c']
        notice = txt(find_ws(wb, '공지')['A1'].value)
        m = re.search(r'3마력\s*이하[^0-9]*([0-9]+)만\s*/\s*4마력\s*이상[^0-9]*([0-9]+)만', notice)
        cb = dict(le3=int(m.group(1)) * 10000, ge4=int(m.group(2)) * 10000) if m else None
        if not cb:
            warn('B2C 기본 CB 문구(3마력 이하 / 4마력 이상)를 못 읽었어요')
        direct = []
        for key, line in (('직배_DVM-H일반', '일반'), ('직배_DVM-H인피니티', '인피니티')):
            ws = find_ws(wb, key)
            R = rows(ws)
            H = next(d for rn, d in R if col_of(d, lambda v: v == '모델'))
            c_model = col_of(H, lambda v: v == '모델')
            c_pipe = col_of(H, lambda v: v == '배관')
            c_hp = col_of(H, lambda v: v.startswith('용량'))
            c_rm = col_of(H, lambda v: v.startswith('실내기(개수)'))
            c_cmb = col_of(H, lambda v: v == '실내기구성')
            c_ln = col_of(H, lambda v: v.startswith('구분('))
            c_pr = col_of(next(d for rn, d in R if col_of(d, lambda v: v.startswith('판매가'))), lambda v: v.startswith('판매가'))
            for rn, d in R:
                code = txt(d.get(c_model))
                if not re.match(r'^A[A-Z0-9]{8,}$', code) or num(d.get(c_pr)) is None:
                    continue
                cmb = [int(x) for x in re.findall(r'([0-9]+)\s*평', txt(d.get(c_cmb)))]
                direct.append(dict(code=code, pipe='단' if '단' in txt(d.get(c_pipe)) else '다', hp=float(re.sub('[^0-9.]', '', txt(d.get(c_hp)))),
                                   rooms=num(d.get(c_rm)), combo=cmb, line=txt(d.get(c_ln)) if c_ln else line, size=txt(d.get('B')),
                                   desc='%s/%s실/%s배관/%s' % (txt(d.get(c_hp)), num(d.get(c_rm)), '단' if '단' in txt(d.get(c_pipe)) else '다', '/'.join(map(str, cmb))),
                                   price=num(d.get(c_pr))))
        CH.append(dict(id='ss_b2c_d', brand='ss', name='B2C 직배', full='삼성 B2C 직배 (메이커 배송)', kind='direct', sets=direct, cb=cb,
                       file=os.path.basename(F['ss_b2c']), notes=[notice, '※ 삼성 추가설치비 조견표 게시판 공지 확인 운영 必']))
        sets, inst, dobae, _ = parse_install_sheet(find_ws(wb, '물류배송DVM-H일반'))
        for s in sets:
            s['line'] = '일반'
        sets2, inst2, _, add = parse_install_sheet(find_ws(wb, '물류배송_DVM-H추가'))
        for s in sets2:
            s['line'] = '스타일업' if s['desc'].startswith('(스)') else ('인피니티' if s['desc'].startswith('(인)') else '일반')
            s['extra'] = True
        for k, v in inst2.items():
            if k in inst and inst[k] != v:
                warn('B2C 물류: 추가 시트 %s실 설치비 다름' % k)
            inst.setdefault(k, v)
        check_ref('B2C 물류', sets + sets2, inst, dobae, add)
        parts = parse_parts(find_ws(wb, '개별판가'))
        ws_n = find_ws(wb, '물류배송DVM-H일반')
        guide = [txt(d.get('A')) for rn, d in rows(ws_n) if txt(d.get('A')).startswith(('가정용', '공지'))]
        CH.append(dict(id='ss_b2c_l', brand='ss', name='B2C 물류배송', full='삼성 B2C 랜드 물류배송', kind='land', sets=sets + sets2, install=inst, dobae=dobae,
                       roomAdd=add, parts=parts, bom='ss', ratio=1.3, cb=cb, file=os.path.basename(F['ss_b2c']), notes=[notice] + guide))
    # ── 삼성 턴키
    if 'ss_tk' in W:
        wb = W['ss_tk']
        ws = find_ws(wb, '턴키운영')
        R = rows(ws)
        tk = []
        for rn, d in R:
            code = txt(d.get('C'))
            if re.match(r'^[0-9]DAN?_', code) and num(d.get('F')):
                p = parse_desc(d.get('D'))
                tk.append(dict(code=code, desc=txt(d.get('D')), pipe=p['pipe'], hp=p['hp'], rooms=p['rooms'], combo=p['combo'], price=num(d.get('F')), main=txt(d.get('A')) == '주력'))
        g4 = txt(ws['G4'].value)
        rm = re.search(r'모델:\s*(\S+)\s*대당:\s*([0-9]+)만', g4.replace('\n', ' '))
        notes = [txt(find_ws(wb, '공지')['B1'].value), g4]
        CH.append(dict(id='ss_tk', brand='ss', name='턴키', full='삼성 B2B 직배 턴키 (삼성ENG)', kind='turnkey', sets=tk, cb=None,
                       remote=dict(code=rm.group(1), price=int(rm.group(2)) * 10000) if rm else None, file=os.path.basename(F['ss_tk']), notes=notes))
    # ── LG 랜드물류
    if 'lg' in W:
        wb = W['lg']
        sets, inst, dobae, _ = parse_install_sheet(find_ws(wb, '시공비'))
        ws_set = find_ws(wb, 'SAC상품')
        sums = {txt(d.get('C')): num(d.get('F')) for rn, d in rows(ws_set) if num(d.get('F')) and txt(d.get('C'))}
        for s in sets:
            s['sum'] = sums.get(s['code'])
        check_ref('LG', sets, inst, dobae)
        parts = parse_parts(find_ws(wb, '개별단가'))
        # AI/UV 라인
        ws = find_ws(wb, 'AI_UV')
        cur_pipe = '다'
        for rn, d in rows(ws):
            if '단배관_AI' in txt(d.get('B')):
                cur_pipe = '단'
            code = txt(d.get('E'))
            if not re.search(r'/HK/B2B$', code) or num(d.get('I')) is None:
                continue
            nm = txt(d.get('F'))
            if '실외기' in nm:
                parts.append(dict(code=strip_sfx(code), erp=code, cat='out', grp='AI', name=nm, price=num(d.get('I')), kw=float(d.get('G')), hp=float(d.get('H')), pipe=cur_pipe))
            else:
                parts.append(dict(code=strip_sfx(code), erp=code, cat='in', grp='UV', name=nm, price=num(d.get('I')), kw=float(d.get('G')), py=int(d.get('D')), pipe=cur_pipe,
                                  opt=dict(radar=num(d.get('J')), air=num(d.get('K')), both=num(d.get('L')))))
        kit = []
        for rn, d in rows(ws):
            if txt(d.get('O')) and num(d.get('Q')):
                kit.append(dict(name=txt(d.get('N')), code=txt(d.get('O')), price=num(d.get('Q'))))
        f4 = txt(find_ws(wb, '시공비')['F4'].value)
        rm = re.search(r'([A-Z0-9]+)/HK/B2B.*?대당\s*([0-9]+)만', f4.replace('\n', ' '))
        notes = [txt(find_ws(wb, '발주서')['B1'].value), txt(ws_set['B22'].value) if ws_set['B22'].value else '']
        CH.append(dict(id='lg_land', brand='lg', name='랜드물류', full='LG B2B 랜드설치 (한강 HK SYSTEM)', kind='land', sets=sets, install=inst, dobae=dobae,
                       parts=parts, uvKit=kit, bom='lg', ratio=1.3, cb=None, remote=dict(code=rm.group(1), price=int(rm.group(2)) * 10000) if rm else None,
                       file=os.path.basename(F['lg']), notes=[n for n in notes if n]))
        BOMS['lg'] = parse_bom(find_ws(wb, '셋트모델'))
    # ── 캐리어 랜드물류
    if 'cr' in W:
        wb = W['cr']
        ws = find_ws(wb, '시스템(멀티S)')
        parts = []
        for rn, d in rows(ws):
            code = txt(d.get('B'))
            if not re.match(r'^(DABC|AABC|T-MBQ)', code) or num(d.get('H')) is None:
                continue
            nm = txt(d.get('C'))
            it = dict(code=code, erp=code, name=nm, price=num(d.get('H')), grp='멀티S')
            if '실외기' in nm:
                it.update(cat='out', kw=float(d.get('F')), hp=float(re.search(r'([0-9.]+)HP', nm).group(1)), pipe='다')
            elif '실내기' in nm:
                it.update(cat='in', kw=float(d.get('F')), py=num(d.get('E')), panel=txt(d.get('D')), pipe='')
            else:
                it.update(cat='panel', size='대' if '대' in nm else '중', air=False)
            parts.append(it)
        ws2 = find_ws(wb, '캐리어추천조합')
        sets, inst = [], {}
        dob = None
        for rn, d in rows(ws2):
            if txt(d.get('B')) == '개별등록' and num(d.get('F')):
                p = parse_desc(d.get('C'))
                sets.append(dict(code='CR-' + txt(d.get('C')).replace('/', '-'), desc=txt(d.get('C')), pipe=p['pipe'], hp=p['hp'], rooms=p['rooms'], combo=p['combo'],
                                 price=num(d.get('F')), ref=num(d.get('D'))))
                inst.setdefault(str(p['rooms']), dict(bgj=num(d.get('I'))))
                dob = dob or num(d.get('K'))
        ws3 = find_ws(wb, '추천조합상세')
        bom, cur = {}, None
        for rn, d in rows(ws3):
            if txt(d.get('C')) == '세트':
                cur = []
                bom[txt(d.get('F'))] = cur
            elif cur is not None and txt(d.get('C')) in ('실외기', '실내기', '판넬'):
                cur.append([txt(d.get('E')), num(d.get('G')) or 1, txt(d.get('C'))])
        for s in sets:
            s['parts'] = bom.get(s['desc'], [])
            calc = sum(next((p['price'] for p in parts if p['code'] == c), 0) * q for c, q, t in s['parts'])
            if calc != s['price']:
                warn('캐리어 %s: 추천 조합 상품가 %s ≠ 개별 합 %s' % (s['desc'], s['price'], calc))
        notice = txt(find_ws(wb, '공지')['A1'].value)
        spec_out = [txt(c.value) for c in find_ws(wb, '기본SPEC')[40] if txt(c.value).startswith('AABC')]
        for p in parts:
            if p['cat'] == 'out' and p['code'] not in spec_out:
                warn('캐리어 실외기 %s: 기본SPEC 시트 모델명(%s)과 달라요' % (p['code'], ', '.join(spec_out)))
        CH.append(dict(id='cr_land', brand='cr', name='랜드물류', full='캐리어 멀티S B2B 랜드설치', kind='land', sets=sets, install=inst, dobae=dob,
                       parts=parts, ratio=1.2, ratioLe=True, cb=None, file=os.path.basename(F['cr']),
                       notes=[notice, txt(ws['B22'].value), txt(ws2['H1'].value), txt(ws2['B14'].value)]))
    # 세트 구성(BOM)을 세트에 붙임 — 같은 배관 · 마력 · 평 구성이면 같은 구성
    for ch in CH:
        b = BOMS.get(ch.get('bom'))
        if not b:
            continue
        for s in ch['sets']:
            k = '%s|%s|%s' % (s['pipe'], s['hp'], '/'.join(map(str, s['combo'])))
            if k in b and not s.get('parts'):
                s['parts'] = b[k]['parts']
    return CH


def main():
    args = sys.argv[1:]
    if len(args) == 1 and os.path.isdir(args[0]):
        args = sorted(glob.glob(os.path.join(args[0], '*.xlsx')))
    if not args:
        print(__doc__)
        sys.exit(1)
    CH = build(args)
    # 시공비 표 (랜드물류) — 삼성 B2B 랜드 표를 기준으로, 다른 채널이 다르면 경고
    base = next((c['install'] for c in CH if c['id'] == 'ss_land'), None)
    for c in CH:
        if c['kind'] == 'land' and base:
            for k, v in c['install'].items():
                b = base.get(k)
                if b and any(v.get(t) is not None and v.get(t) != b.get(t) for t in v):
                    warn('%s %s실 시공비가 삼성 랜드 표와 달라요' % (c['id'], k))
    data = dict(month='2026-12', label='12월', built=os.popen('date +%Y-%m-%d').read().strip(), channels=CH,
                boyang=dict(BOYANG, code='SAC_ADD/HOME'),
                warn=WARN)
    if not BOYANG:
        warn('보양비(34평 미만 / 이상) 문구를 못 읽었어요')
    out = os.path.join(ROOT, 'test', 'data', 'sac.js')
    with open(out, 'w', encoding='utf-8') as f:
        f.write('/* 시스템에어컨(SAC) 12월 운영 — tools/sac_build.py 가 엑셀에서 만든 파일 (손으로 고치지 말고 엑셀로 다시 만들기) */\n')
        f.write('window.SAC_DATA=' + json.dumps(data, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print('→', out, ' · '.join('%s %d세트 %d부품' % (c['id'], len(c['sets']), len(c.get('parts', []))) for c in CH))


if __name__ == '__main__':
    main()
