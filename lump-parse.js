/* 삼성 일시불 엑셀 읽기 (관리자 '🛒 삼성 일시불' 탭) — tools/lump_build.py 의 read_xl 과 같은 규칙
   올린 엑셀의 시트 내용으로 종류를 알아봐요 (파일 이름 상관없음):
   - 삼스패(스마트 패키지) 대상모델 : '스마트패키지 품목 수 혜택 대상모델' 문구 → smartPkg.models · lite · tiers
   - 新 삼.세.판 모델별            : '삼.세.판' + '모델별' 문구 → sam3.models
   - BESPOKE 패키지                : 'N월 대상모델' 칸 → bespoke.models · exclude
   - 일시불 단가표 (양식)          : '모델명' + '판매가' 칸 → items (관리자 화면 '지금 단가표 엑셀로 받기' 양식)
   - 카드 특별캐시백 (양식)        : '카드' + '모델명' + '추가 캐시백' 칸 → cardSpecial
   금액은 원 단위. 단가표 양식의 금액도 원 단위로 적어요. */
(function (root) {
  var up = function (v) { return String(v == null ? '' : v).trim().toUpperCase(); };
  var tx = function (v) { return String(v == null ? '' : v).trim(); };
  var num = function (v) { if (typeof v === 'number') return Math.round(v); var n = +String(v == null ? '' : v).replace(/[^0-9.-]/g, ''); return isFinite(n) ? Math.round(n) : 0; };
  var yes = function (v) { v = tx(v); return !!v && v !== 'X' && v !== 'x' && v !== '0' && v !== '-'; };
  function ymd(v) {
    if (typeof v === 'number' && v > 30000) { var d = new Date(Math.round((v - 25569) * 864e5)); return d.toISOString().slice(0, 10); }
    var m = tx(v).match(/(\d{4})[.\-\/년\s]+(\d{1,2})[.\-\/월\s]+(\d{1,2})/); if (m) return m[1] + '-' + ('0' + m[2]).slice(-2) + '-' + ('0' + m[3]).slice(-2);
    return '';
  }
  function hdrRow(aoa, test) { for (var i = 0; i < Math.min(aoa.length, 40); i++) if (test((aoa[i] || []).map(tx))) return i; return -1; }
  function col(h, re) { for (var j = 0; j < h.length; j++) if (re.test(h[j])) return j; return -1; }

  function smart(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.indexOf('품목') >= 0 && r.indexOf('모델명') >= 0; }); if (hi < 0) throw new Error('삼스패 엑셀에서 \'품목 · 모델명\' 칸을 못 찾았어요');
    var h = aoa[hi].map(tx), kc = h.indexOf('품목'), gc = h.indexOf('모델군'), mc = h.indexOf('모델명');
    var lk = -1; for (var j = mc + 1; j < h.length; j++) if (h[j] === '품목') { lk = j; break; }
    var models = [], lite = [], tiers = {};
    aoa.slice(hi + 1).forEach(function (r) { r = r || [];
      if (tx(r[kc]) && tx(r[mc]) && tx(r[kc]) !== '필터') models.push([tx(r[kc]), tx(r[gc]), up(r[mc])]);
      if (lk >= 0 && tx(r[lk]) && tx(r[lk + 2]) && tx(r[lk]) !== '필터') lite.push([tx(r[lk]), tx(r[lk + 1]), up(r[lk + 2])]); });
    for (var i = 0; i < aoa.length; i++) { var r = (aoa[i] || []).map(tx), c = r.indexOf('품목수'); if (c < 0) continue;
      for (var k = i + 1; k < aoa.length; k++) { var a = (aoa[k] || [])[c], b = (aoa[k] || [])[c + 1]; if (typeof a === 'number' && typeof b === 'number') tiers[String(a)] = Math.round(b * 10000); else if (a == null || a === '') break; }
      break; }
    if (!models.length) throw new Error('삼스패 대상모델이 0개예요');
    return { models: models, lite: lite, tiers: tiers };
  }
  function sam3(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.indexOf('모델명') >= 0; }); var h = aoa[hi].map(tx), kc = h.indexOf('품목'), mc = h.indexOf('모델명'), ac = col(h, /정책/);
    if (ac < 0) throw new Error('삼세판 엑셀에서 \'정책\' 금액 칸을 못 찾았어요');
    return aoa.slice(hi + 1).filter(function (r) { return r && tx(r[mc]) && typeof r[ac] === 'number'; }).map(function (r) { return [tx(r[kc]), up(r[mc]), Math.round(r[ac])]; });
  }
  function bespoke(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.some(function (v) { return /^\d+월 대상모델$/.test(v); }); }); if (hi < 0) return null;
    var h = aoa[hi].map(tx), kc = h.indexOf('품목'), mc = h.indexOf('모델'), oc = col(h, /^\d+월 대상모델$/), mo = h[oc].replace(' 대상모델', ''), ac = h.indexOf(mo);
    var inc = [], exc = [];
    aoa.slice(hi + 1).forEach(function (r) { r = r || []; if (!tx(r[mc]) || !tx(r[kc])) return;
      if (tx(r[oc]) === 'O' && typeof r[ac] === 'number') inc.push([tx(r[kc]), up(r[mc]), Math.round(r[ac])]); else if (tx(r[oc]) === 'X') exc.push(up(r[mc])); });
    return { models: inc, exclude: exc, month: mo };
  }
  var PCOLS = [['g', /^품목$/], ['s', /^(세부|종류|구분)/], ['b', /^브랜드/], ['m', /^모델명?$/], ['p', /^판매가/], ['mcb', /^월\s*C\/?B|^월 캐시백/], ['acb', /^추가\s*C\/?B|^추가 캐시백/], ['scb', /^동시/], ['sc', /^스마트\s*체인지/], ['mu', /^다품목/], ['la', /^랜드\s*온리/], ['sp', /^시상금/], ['sold', /^소진|빨간/], ['hot', /^⚡|^강조|^주력/], ['card', /^제휴카드|^카드 추가/], ['note', /^비고/]];
  function price(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.some(function (v) { return /^모델명?$/.test(v); }) && r.some(function (v) { return /^판매가/.test(v); }); });
    var h = aoa[hi].map(tx), c = {}; PCOLS.forEach(function (x) { c[x[0]] = col(h, x[1]); });
    var out = [], seen = {}, bad = [];
    aoa.slice(hi + 1).forEach(function (r, k) { r = r || []; var m = up(r[c.m]); if (!m || seen[m]) return; seen[m] = 1;
      var o = { g: tx(r[c.g]) || '기타', s: tx(r[c.s]), b: (c.b >= 0 && tx(r[c.b])) || '삼성', m: m, p: num(r[c.p]) };
      if (!o.p) bad.push(m);
      ['mcb', 'acb', 'scb', 'sc'].forEach(function (k2) { var v = c[k2] >= 0 ? num(r[c[k2]]) : 0; if (v) o[k2] = v; });
      var ben = (o.mcb || 0) + (o.acb || 0) + (o.scb || 0) + (o.sc || 0); if (ben) o.ben = ben; o.fin = o.p - ben;
      if (c.mu >= 0 && yes(r[c.mu])) o.mu = 1; if (c.la >= 0 && yes(r[c.la])) o.la = 1; if (c.sp >= 0 && num(r[c.sp])) o.sp = num(r[c.sp]); if (c.sold >= 0 && yes(r[c.sold])) o.sold = 1; if (c.hot >= 0 && yes(r[c.hot])) o.hot = 1;
      if (c.card >= 0 && tx(r[c.card])) { var cs = []; tx(r[c.card]).replace(/(삼성|롯데|NH|농협|신한|우리)\D*([\d,.]+)\s*(만)?/g, function (_, k3, a, man) { cs.push([k3 === '농협' ? 'NH' : k3, Math.round(parseFloat(a.replace(/,/g, '')) * (man ? 10000 : 1))]); }); if (cs.length) o.card = cs; }
      if (c.note >= 0 && tx(r[c.note])) o.note = tx(r[c.note]);
      out.push(o); });
    if (!out.length) throw new Error('단가표에서 모델을 못 찾았어요');
    return { items: out, noPrice: bad };
  }
  function cardSpecial(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.indexOf('카드') >= 0 && r.some(function (v) { return /^모델명?$/.test(v); }) && r.some(function (v) { return /캐시백|금액/.test(v); }); });
    var h = aoa[hi].map(tx), kc = h.indexOf('카드'), mc = col(h, /^모델명?$/), ac = col(h, /캐시백|금액/), sc = col(h, /^시작/), ec = col(h, /^(끝|종료)/), rc = col(h, /^조건|^비고/);
    var by = {};
    aoa.slice(hi + 1).forEach(function (r) { r = r || []; var m = up(r[mc]), a = num(r[ac]); if (!m || !a) return; var k = tx(r[kc]).replace(/제휴|카드/g, '').trim() || '롯데'; if (k === '농협') k = 'NH';
      var st = ymd(r[sc]), en = ymd(r[ec]), key = k + '|' + st + '|' + en;
      var X = by[key] = by[key] || { card: k, name: k + '제휴카드 특별캐시백', start: st, end: en, rules: [], models: {} }; X.models[m] = a;
      if (rc >= 0 && tx(r[rc]) && X.rules.indexOf(tx(r[rc])) < 0) X.rules.push(tx(r[rc])); });
    return Object.keys(by).map(function (k) { return by[k]; });
  }

  /* wbs: [{name, wb}] → { parts: {smart, sam3, bespoke, price, cardSpecial}, found: ['…'], warn: [] } */
  /* 세트 구성 (동욱 2026-12-05): 세트코드 | 세탁기 | 건조기 | … — 세트코드 칸 + 오른쪽 칸마다 단품 모델 (칸 제목이 구분) */
  function setParts(aoa) {
    var hi = hdrRow(aoa, function (r) { return r.some(function (v) { return /^세트\s*(코드|모델)/.test(v); }); }); var h = aoa[hi].map(tx), sc = col(h, /^세트\s*(코드|모델)/), o = {};
    aoa.slice(hi + 1).forEach(function (r) { r = r || []; var c = up(r[sc]).replace(/\s+/g, ''); if (!c) return; var ps = [];
      h.forEach(function (t, j) { if (j === sc || !t || /비고|메모/.test(t)) return; up(r[j]).split(/[\s,\/+]+/).forEach(function (m) { if (m && m !== c) ps.push([m, t.replace(/^(단품|구성)\s*\d*\s*/, '')]); }); });
      if (ps.length) o[c] = ps; });
    return o;
  }
  function read(XLSX, wbs) {
    var parts = {}, found = [], warn = [];
    wbs.forEach(function (f) {
      f.wb.SheetNames.forEach(function (n) {
        var aoa = XLSX.utils.sheet_to_json(f.wb.Sheets[n], { header: 1, raw: true, defval: null });
        var flat = aoa.slice(0, 12).map(function (r) { return (r || []).map(tx).join(' '); }).join(' ');
        var heads = aoa.slice(0, 40).map(function (r) { return (r || []).map(tx); });
        var has = function (test) { return heads.some(test); };
        try {
          if (has(function (r) { return r.some(function (v) { return /^세트\s*(코드|모델)/.test(v); }); })) { parts.setParts = setParts(aoa); found.push(f.name + ' › ' + n + ' = 세트 구성 ' + Object.keys(parts.setParts).length + '개'); }
          else if (flat.indexOf('스마트패키지 품목 수 혜택 대상모델') >= 0) { parts.smart = smart(aoa); found.push(f.name + ' › ' + n + ' = 삼스패 대상모델 ' + parts.smart.models.length + '개'); }
          else if (flat.indexOf('삼.세.판') >= 0 && flat.indexOf('모델별') >= 0) { parts.sam3 = sam3(aoa); found.push(f.name + ' › ' + n + ' = 삼세판 ' + parts.sam3.length + '개'); }
          else if (has(function (r) { return r.some(function (v) { return /^\d+월 대상모델$/.test(v); }); })) { var b = bespoke(aoa); if (b) { parts.bespoke = b; found.push(f.name + ' › ' + n + ' = BESPOKE ' + b.models.length + '개 (제외 ' + b.exclude.length + ')'); } }
          else if (has(function (r) { return r.indexOf('카드') >= 0 && r.some(function (v) { return /^모델명?$/.test(v); }) && r.some(function (v) { return /캐시백|금액/.test(v); }); })) { parts.cardSpecial = cardSpecial(aoa); found.push(f.name + ' › ' + n + ' = 카드 특별캐시백 ' + parts.cardSpecial.map(function (x) { return x.card + ' ' + Object.keys(x.models).length + '개 (' + (x.start || '?') + '~' + (x.end || '?') + ')'; }).join(', ')); }
          else if (has(function (r) { return r.some(function (v) { return /^모델명?$/.test(v); }) && r.some(function (v) { return /^판매가/.test(v); }); })) { parts.price = price(aoa); found.push(f.name + ' › ' + n + ' = 일시불 단가표 ' + parts.price.items.length + '개'); if (parts.price.noPrice.length) warn.push('판매가가 비어 있는 모델: ' + parts.price.noPrice.slice(0, 10).join(', ')); }
        } catch (e) { warn.push(f.name + ' › ' + n + ': ' + (e.message || e)); }
      });
    });
    return { parts: parts, found: found, warn: warn };
  }
  /* 지금 데이터(base)에 읽은 것만 덮어써요. 안 올린 부분은 그대로 */
  function merge(base, parts, meta) {
    var D = JSON.parse(JSON.stringify(base || {})), diff = [];
    if (parts.smart) { var sp = D.smartPkg = D.smartPkg || {}; var t = sp.tiers || {}; Object.keys(parts.smart.tiers).forEach(function (k) { if (t[k] !== parts.smart.tiers[k]) diff.push('스마트 패키지 ' + k + '품목: ' + (t[k] || 0) + ' → ' + parts.smart.tiers[k]); t[k] = parts.smart.tiers[k]; }); sp.tiers = t;
      sp.models = parts.smart.models; if (parts.smart.lite.length) { sp.lite = sp.lite || { each: 30000, max: 3 }; sp.lite.models = parts.smart.lite; } }
    if (parts.sam3) { D.sam3 = D.sam3 || { minCat: 3 }; D.sam3.models = parts.sam3; D.sam3.src = '엑셀'; }
    if (parts.bespoke) { D.bespoke = D.bespoke || { minModels: 2 }; D.bespoke.models = parts.bespoke.models; D.bespoke.exclude = parts.bespoke.exclude; D.bespoke.src = '엑셀'; }
    if (parts.price) { var old = {}; (D.items || []).forEach(function (x) { old[x.m] = x; }); var nw = 0, ch = 0;
      parts.price.items.forEach(function (x) { var o = old[x.m]; if (!o) nw++; else if (o.p !== x.p || (o.fin || 0) !== (x.fin || 0)) ch++; });
      diff.push('단가표: 신규 ' + nw + ' · 금액 바뀜 ' + ch + ' · 빠짐 ' + Object.keys(old).filter(function (m) { return !parts.price.items.some(function (x) { return x.m === m; }); }).length);
      D.items = parts.price.items; }
    if (parts.cardSpecial) { var keep = (D.cardSpecial || []).filter(function (x) { return !parts.cardSpecial.some(function (y) { return y.card === x.card; }); }); D.cardSpecial = keep.concat(parts.cardSpecial); }
    if (parts.setParts) { var n0 = Object.keys(D.setParts || {}).length; D.setParts = parts.setParts; diff.push('세트 구성: ' + n0 + ' → ' + Object.keys(parts.setParts).length + '개'); }
    D.upload = Object.assign({}, D.upload || {}, meta || {});
    return { data: D, diff: diff };
  }
  /* 지금 단가표 · 카드 특별캐시백을 양식 엑셀로 (관리자가 고쳐서 다시 올려요) */
  function template(XLSX, D) {
    var H = ['품목', '세부', '브랜드', '모델명', '판매가', '월 C/B', '추가 C/B', '동시구매 C/B', '스마트체인지 C/B', '다품목', '랜드온리', '시상금 (직원용)', '소진', '⚡', '제휴카드 추가 C/B', '비고'];
    var rows = [H].concat((D.items || []).map(function (x) { return [x.g, x.s, x.b || '삼성', x.m, x.p, x.mcb || '', x.acb || '', x.scb || '', x.sc || '', x.mu ? '●' : '', x.la ? '●' : '', x.sp || '', x.sold ? '●' : '', x.hot ? '●' : '', (x.card || []).map(function (c) { return c[0] + ' ' + c[1]; }).join(', '), x.note || '']; }));
    var C = [['카드', '모델명', '추가 캐시백', '시작', '종료', '조건']];
    (D.cardSpecial || []).forEach(function (X) { Object.keys(X.models || {}).forEach(function (m, k) { C.push([X.card, m, X.models[m], X.start, X.end, k === 0 ? (X.rules || []).join(' · ') : '']); }); });
    var SP = Object.assign({}, ((typeof window !== 'undefined' && window.SET_PARTS) || {}).m || {}, D.setParts || {}), mx = 0;
    Object.keys(SP).forEach(function (k) { mx = Math.max(mx, SP[k].length); });
    var T = [['세트코드'].concat(Array.apply(null, Array(Math.max(mx, 2))).map(function (_, i) { return '구성' + (i + 1); })).concat(['비고'])];
    Object.keys(SP).sort().forEach(function (k) { var r = [k]; SP[k].forEach(function (p) { r.push(p[0]); }); while (r.length < T[0].length - 1) r.push(''); r.push(SP[k].map(function (p) { return p[1]; }).filter(Boolean).join(' / ')); T.push(r); });
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), '일시불 단가표');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(C), '카드 특별캐시백');
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(T), '세트 구성');
    return wb;
  }
  root.LumpParse = { read: read, merge: merge, template: template };
})(typeof window !== 'undefined' ? window : this);
