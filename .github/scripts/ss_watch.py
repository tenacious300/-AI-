#!/usr/bin/env python3
"""삼성닷컴 매일 변동 지킴이 (ss_rank.py 다음에 실행)
   - data/ss-hist.js  : 모델별 닷컴 판매가 · 월 구독료가 바뀐 날만 기록 (가격 변동 기록)
   - data/ss-watch.js : 계산기 단가표와 닷컴 월 구독료 대조 · 오늘 바뀐 가격 · 신규 · 사라진 모델 · 품절 요약
                        (관리자 화면 '닷컴 대조' 와 텔레그램 아침 요약이 이 파일을 읽어요)
   계산기 금액은 절대 바꾸지 않아요. 단가는 언제나 엑셀이 기준이고, 여기서는 '다른 곳'만 알려 줘요."""
import json, os, re, sys, glob, datetime

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
KST = datetime.timezone(datetime.timedelta(hours=9))
KEEP_GONE_DAYS = 400

# 닷컴 서비스 이름 → 계산기 케어 종류(types 번호) 후보. 닷컴은 가장 싼 조건 하나만 주므로 후보 중 같은 값이 있으면 일치로 봐요.
SVC = {
    '무상수리서비스': ['무상수리 서비스'],
    '무상수리서비스+파손보상': ['파손보험+무상보증'],
    '무상수리서비스+셀프케어': ['셀프케어 12개월주기', '셀프케어 4개월주기', '셀프케어 6개월주기'],
}


def load_js(path):
    try:
        t = open(path, encoding='utf-8').read()
    except FileNotFoundError:
        return None
    return json.loads(t[t.index('{'):t.rindex('}') + 1])


def write_js(rel, var, obj, head):
    body = '/* ' + head + ' */\nwindow.' + var + '=' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + ';\n'
    for p in ('data/' + rel, 'test/data/' + rel):
        with open(os.path.join(ROOT, p), 'w', encoding='utf-8') as f:
            f.write(body)


def stock_of(ST, code):
    """SS_RANK.stock[모델] = 닷컴 온라인 재고 (품절이면 0, 9999 이상은 '재고 많음'). 없으면 None = 모름"""
    v = (ST or {}).get(code)
    return int(v) if isinstance(v, (int, float)) and not isinstance(v, bool) else None


def price_file(today):
    """오늘 적용 중인 삼성 단가표: data/price-YYMM.js 중 이번 달 이하로 가장 최근 것, 없으면 price.js"""
    ym = today[2:4] + today[5:7]
    best = None
    for p in glob.glob(os.path.join(ROOT, 'data/price-*.js')):
        m = re.search(r'price-(\d{4})\.js$', p)
        if m and m.group(1) <= ym and (best is None or m.group(1) > best[0]):
            best = (m.group(1), p)
    return best[1] if best else os.path.join(ROOT, 'data/price.js')


def compare(info, cat_of, price):
    """닷컴 최저 월 구독료(약정 년수 · 서비스) vs 계산기 같은 년수 · 같은 케어 금액"""
    types = price['types']
    byc = {m[0]: m for m in price['models']}
    diff, nocalc, same, unk = [], [], 0, []
    for code, v in info.items():
        name, sale, mon, yr, svc = v[:5]
        if not mon or not yr:
            continue
        m = byc.get(code)
        if not m:
            nocalc.append(code); continue
        want = SVC.get(re.sub(r'\s+', '', svc or ''))
        if want is None:
            unk.append(code); continue
        tix = [types.index(t) for t in want if t in types]
        cells = [c[2] for c in m[3] if c[0] == yr and c[1] in tix]
        if mon in cells:
            same += 1
        else:
            diff.append([code, cat_of.get(code, ''), name, yr, svc, mon, min(cells) if cells else 0])
    diff.sort(key=lambda r: (r[1], r[0]))
    return {'same': same, 'diff': diff, 'nocalc': sorted(nocalc), 'unk': sorted(unk)}


def update_hist(hist, info, cats, fail, day):
    """바뀐 날만 기록: p[모델] = [[날짜, 판매가, 월 구독료, 약정 년수], ...]
       first[모델] = 처음 본 날, gone[모델] = 닷컴 목록에서 사라진 날 (받기 실패한 품목은 사라짐으로 보지 않음)"""
    P, F, G = hist.setdefault('p', {}), hist.setdefault('first', {}), hist.setdefault('gone', {})
    seed = not P
    for code, v in info.items():
        row = [day, int(v[1] or 0), int(v[2] or 0), int(v[3] or 0)]
        L = P.setdefault(code, [])
        if not L or L[-1][1:] != row[1:]:
            if L and L[-1][0] == day:
                L[-1] = row          # 같은 날 여러 번 돌면 마지막 값으로
            else:
                L.append(row)
        if code not in F:
            F[code] = '' if seed else day   # 첫 기록 날은 '신규'로 보지 않음
        if code in G:
            del G[code]
    failed_codes = set()
    for c in fail:
        failed_codes.update(hist.get('cats', {}).get(c, []))
    for code in list(P):
        if code not in info and code not in G and code not in failed_codes:
            G[code] = day
    cut = (datetime.date.fromisoformat(day) - datetime.timedelta(days=KEEP_GONE_DAYS)).isoformat()
    for code, d in list(G.items()):
        if d < cut:
            G.pop(code); P.pop(code, None); F.pop(code, None)
    hist['cats'] = {k: v for k, v in cats.items()}
    hist['at'] = day
    hist.setdefault('since', day)
    return hist


def won(n):
    return format(int(n), ',') + '원'


def summary(hist, info, cat_of, day, cmp, prev_stock, ST):
    P, F, G = hist['p'], hist['first'], hist['gone']
    chg = []
    for code, L in P.items():
        if code in info and len(L) >= 2 and L[-1][0] == day:
            a, b = L[-2], L[-1]
            chg.append([code, cat_of.get(code, ''), info[code][0], a[1], b[1], a[2], b[2], a[3], b[3], a[0]])
    chg.sort(key=lambda r: (r[1], r[0]))
    new = sorted([c for c, d in F.items() if d == day and c in info], key=lambda c: (cat_of.get(c, ''), c))
    gone = sorted([c for c, d in G.items() if d == day])
    gone_rows = [[c, (hist.get('name') or {}).get(c, '')] for c in gone]
    out, low = [], []
    for code, v in info.items():
        s = stock_of(ST, code)
        if s is None:
            continue
        if s <= 0:
            out.append(code)
        elif s <= 5:
            low.append([code, s])
    newout = [c for c in out if prev_stock.get(c, 1) > 0]
    return {'chg': chg, 'new': new, 'gone': gone_rows, 'soldout': sorted(out), 'newSoldout': sorted(newout), 'low': sorted(low)}


def tg_text(day, at, S, cmp, cat_of, info):
    L = ['🛒 삼성닷컴 변동 요약 (' + day[5:].replace('-', '.') + ' ' + at[11:] + ' 기준)']
    def nm(c):
        return c + (' (' + cat_of[c] + ')' if cat_of.get(c) else '')
    if S['chg']:
        L.append('\n💰 가격 변동 ' + str(len(S['chg'])) + '건')
        for r in S['chg'][:15]:
            parts = []
            if r[5] != r[6]:
                parts.append('월 ' + won(r[5]) + ' → ' + won(r[6]) + (' (약정 ' + str(r[8]) + '년)' if r[7] == r[8] else ' (약정 ' + str(r[7]) + '→' + str(r[8]) + '년)'))
            if r[3] != r[4]:
                parts.append('판매가 ' + won(r[3]) + ' → ' + won(r[4]))
            L.append('· ' + nm(r[0]) + ': ' + ' · '.join(parts))
        if len(S['chg']) > 15:
            L.append('· 외 ' + str(len(S['chg']) - 15) + '건은 관리자 화면에서')
    if S['new']:
        L.append('\n🆕 새로 생긴 구독 모델 ' + str(len(S['new'])) + '개')
        L += ['· ' + nm(c) + ' ' + info[c][0][:30] for c in S['new'][:15]]
    if S['gone']:
        L.append('\n👋 닷컴 구독 목록에서 사라진 모델 ' + str(len(S['gone'])) + '개')
        L += ['· ' + r[0] + (' ' + r[1][:30] if r[1] else '') for r in S['gone'][:15]]
    if S['newSoldout']:
        L.append('\n⛔ 오늘 품절 ' + str(len(S['newSoldout'])) + '개 (닷컴 온라인 재고)')
        L += ['· ' + nm(c) for c in S['newSoldout'][:15]]
    if cmp['diff']:
        L.append('\n⚠️ 계산기 단가표와 닷컴 월 구독료가 다른 모델 ' + str(len(cmp['diff'])) + '개 (계산기는 엑셀 기준 그대로예요)')
        for r in cmp['diff'][:10]:
            L.append('· ' + r[0] + ' ' + str(r[3]) + '년: 닷컴 ' + won(r[5]) + ' / 계산기 ' + (won(r[6]) if r[6] else '해당 조건 없음'))
        if len(cmp['diff']) > 10:
            L.append('· 외 ' + str(len(cmp['diff']) - 10) + '개는 관리자 화면에서')
    if len(L) == 1:
        L.append('\n어제와 달라진 점이 없어요. (계산기 단가표와도 모두 같아요)')
    return '\n'.join(L)


def run(snap, day=None, at=None, write=True):
    info, cats, fail = snap.get('info') or {}, snap.get('cats') or {}, snap.get('fail') or []
    at = at or snap.get('at') or datetime.datetime.now(KST).strftime('%Y-%m-%d %H:%M')
    day = day or at[:10]
    cat_of = {}
    for c, L in cats.items():
        for code in L:
            cat_of.setdefault(code, c)
    hist = load_js(os.path.join(ROOT, 'data/ss-hist.js')) or {}
    prev_watch = load_js(os.path.join(ROOT, 'data/ss-watch.js')) or {}
    prev_stock = prev_watch.get('stock', {}) if prev_watch.get('day') != day else prev_watch.get('stockPrev', {})
    names = hist.setdefault('name', {})
    for code, v in info.items():
        names[code] = v[0]
    update_hist(hist, info, cats, fail, day)
    for code in list(names):
        if code not in hist['p']:
            names.pop(code)
    pf = price_file(day)
    cmp = compare(info, cat_of, load_js(pf))
    ST = snap.get('stock') or {}
    S = summary(hist, info, cat_of, day, cmp, prev_stock, ST)
    stock = {c: stock_of(ST, c) for c in info if stock_of(ST, c) is not None}
    cut30 = (datetime.date.fromisoformat(day) - datetime.timedelta(days=30)).isoformat()
    rc = {}   # 최근 30일 안에 바뀐 모델: [바뀐 날, 이전 월, 지금 월, 이전 판매가, 지금 판매가] (계산기 모델 화면 안내용)
    for code, L in hist['p'].items():
        if code in info and len(L) >= 2 and L[-1][0] >= cut30:
            a, b = L[-2], L[-1]
            rc[code] = [b[0], a[2], b[2], a[1], b[1]]
    W = {'day': day, 'rc': rc, 'at': at, 'price': os.path.basename(pf), 'cmp': cmp, **S,
         'stock': stock, 'stockPrev': prev_stock, 'tg': tg_text(day, at, S, cmp, cat_of, info)}
    if write:
        write_js('ss-hist.js', 'SS_HIST', hist, '삼성닷컴 모델별 판매가 · 월 구독료 변동 기록 (바뀐 날만) · .github/scripts/ss_watch.py 가 매일 자동 갱신')
        write_js('ss-watch.js', 'SS_WATCH', W, '삼성닷컴 매일 변동 요약 · 계산기 단가표 대조 · .github/scripts/ss_watch.py 가 매일 자동 갱신')
    return W


def build_names(info):
    """상품명으로 찾기용: 모델 → 닷컴 상품명 (구독 목록 + 주간 스펙 파일) → data/ss-names.js"""
    N = {}
    for f in sorted(glob.glob(os.path.join(ROOT, 'data/spec/ss/*.json'))):
        try:
            j = json.load(open(f, encoding='utf-8'))
            if j.get('name'):
                N[os.path.basename(f)[:-5]] = j['name']
        except Exception:
            pass
    for code, v in info.items():
        if v and v[0]:
            N[code] = v[0]
    N = {k: re.sub(r'\s+', ' ', v).strip() for k, v in sorted(N.items())}
    write_js('ss-names.js', 'SS_NAMES', N, '삼성닷컴 상품명 (상품명으로 찾기용) · .github/scripts/ss_watch.py 가 매일 자동 갱신')
    return len(N)


def main():
    snap = load_js(os.path.join(ROOT, 'data/ss-rank.js'))
    if not snap or not snap.get('info'):
        print('ss-rank.js 에 info 가 없어요 → 건너뜀'); return
    W = run(snap)
    print(W['tg'])
    print('상품명', build_names(snap['info']), '개')


if __name__ == '__main__':
    main()
