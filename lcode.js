/* 🔢 LG전자 모델명 채번표 — LG 계산기 오른쪽 '채번 규칙' 탭을 처음 열 때만 불러와요
   원본: 'LG전자 모델명 체번표' (lge.co.kr 판매 모델 2025~2026 비교로 정리, 2026-12-03 기준)
   LG는 채번 규칙을 공식 공개하지 않아 판매 모델로 추론한 표 · 패턴으로만 추론한 자리는 '추정' 표시 */
(function(){
const E='<span class="lc-est">추정</span>',N='<span class="lc-new">2026</span>';
const S=[
{id:'year',t:'연식 코드 한눈에',sub:'품목마다 연식 표기 방식이 다름',note:'LG는 삼성처럼 전 품목 공통 연식 문자를 쓰지 않아요. 품목별로 자리와 문자가 달라요.',
tb:[['품목별 연식 자리',[['OLED TV','숫자 1자리: 5 = 2025, 6 = 2026 (OLED65C<b>6</b>KNA)'],['LED/QNED TV','문자 1자리: A = 2025, B = 2026 (65QNED80<b>B</b>…)'],['에어컨','평형 뒤 문자: F = 2025, G = 2026 (FQ18<b>G</b>V3EE2)'+E],['그램 노트북','숫자 뒤 문자: T = 2025, U = 2026 (16Z90<b>U</b>)'],['공기청정기·제습기','숫자 3자리 중 끝자리: 5 = 2025, 6 = 2026'+E]]],
['에너지 등급이 드러나는 자리',[['냉장고·김치냉장고','맨 끝 숫자 = 에너지효율 등급 (…111 → 1등급)'],['식기세척기','끝의 E = 1등급 신모델 (DUE6BG → DUE6BG<b>E</b>)'],['인덕션','끝의 E = 1등급'+E]]]]},
{id:'tv',t:'TV',sub:'OLED evo · QNED · 나노 · UHD',
seg:[['OLED','패널'],['65','인치'],['C','시리즈'],['6','연식 2026'],['K','변형'],['NA','지역/유통']],
tb:[['OLED 시리즈',[['B','엔트리'],['C','주력 evo'],['G','갤러리 (벽밀착)'],['W','SIGNATURE 무선 (OLED83W6KNA)'+N]]],
['LED·QNED 라인 (인치 뒤)',[['MRGB96','Micro RGB'+N],['MRGB83/86','Mini RGB'+N],['QNED90/91/92','QNED 미니LED 상위'],['QNED80/85/86','QNED 중급'],['QNED65/70/75','QNED 보급'],['NANO80','나노셀'],['NU850/NU810','UHD'],['UA7500','UHD 보급'],['LX7','갤러리 LED'],['LB650','일반 LED']]],
['접미사',[['A / B','연식 2025 / 2026'],['…S / …W','스탠드형 / 벽걸이형 설치 SKU'],['…S30A','사운드바 포함 패키지 (75QNED65BBSAS30A)'],['K/Q/S/E/B/N','OLED 연식 뒤 변형(유통·옵션)'+E]]]]},
{id:'monitor',t:'모니터',sub:'울트라기어 · 울트라HD · 스마트모니터',
seg:[['32','인치'],['GX','라인'],['8','등급'],['70','세부'],['B','변형']],
tb:[['라인',[['G','울트라기어 게이밍 (G4/G5/G6/G9)'],['GX','울트라기어 evo 올레드 (32GX870B, 45GX950B)'+N],['GM','울트라기어 evo 미니LED (27GM950B)'+E],['U','PC·울트라HD·울트라와이드 (U4/U5/U6/U7)'],['UP','이전 세대 4K (32UP830K)']]],
['예시',[['39GX950B','39″ OLED 5K 게이밍'],['52G930B','52″ 5K2K 게이밍'],['32U501SBW','32″ 스마트모니터 화이트'],['34U620B','34″ 울트라와이드 WQHD']]]]},
{id:'gram',t:'그램 노트북',sub:'gram Pro · 그램북',
seg:[['16','인치'],['Z','그램 (U=그램북)'],['90','플랫폼'],['U','연식 2026'],['-K','국내'],['S5','CPU'],['W','색상'],['K','구성']],
tb:[['자리별',[['Z / U','그램 / 그램북'],['90 / 95','인텔 / AMD (16Z95U = 라이젠 AI 5)'],['T / U','2025 / 2026'],['S5 · U7','코어 Ultra 5 · Ultra X7'],['A5 · R3','코어 5 · 코어 3 (그램북)'],['W · H · Z','색상 (화이트 등)'+E]]],
['예시',[['16Z90U-KS5WK','gram Pro AI 2026, Ultra 5'+N],['16U55U-GSOBK','그램북 AI 2026, 라이젠 AI 5'+N],['14U40V-GA5WK','그램북 AI 2026 14″ (연식 문자 V)'+N]]]]},
{id:'fridge',t:'냉장고',sub:'디오스 오브제컬렉션 · 핏앤맥스',
seg:[['T','형태'],['876','용량 870L'],['MEE','도어 소재·색'],['1','도어 기능'],['1','세부'],['1','에너지 1등급']],
tb:[['형태 (첫 글자)',[['T / H / M','4도어 870L급 (M876 = 더블매직스페이스)'],['S','양문형'],['D','컨버터블·일반 드로어'],['G','Fit&Max'],['Q','모던엣지 Fit&Max'],['B','일반형 (B502S53)'],['A','냉동고 (A202S)']]],
['끝 3자리',[['1번째','0 없음 · 1 매직스페이스 · 2 더블매직스페이스 · 3 노크온 · 4 노크온 매직스페이스'],['2번째','세부 사양(STEM 등)'+E],['3번째','에너지효율 등급 — 확인됨']]],
['예시',[['T876MEE111','870L 매직스페이스 1등급'],['G646GBB341','Fit&Max 노크온 1등급'],['M876GBB231','더블매직스페이스 1등급'],['Q405MEE133','모던엣지 3등급']]]]},
{id:'kimchi',t:'김치냉장고',sub:'김치톡톡',
seg:[['Z','라인'],['490','용량'],['MEE','색상'],['1','기능'],['2','세부'],['1','에너지 등급']],
tb:[['라인',[['Z','오브제컬렉션 김치톡톡 (Z330·Z386 Fit&Max·Z490·Z495·Z509 등)'],['K','일반 김치톡톡 (K220·K225·K135)']]],
['예시',[['Z135MEE123','135L 뚜껑형 3등급'],['Z484GBB172','484L 2등급']]]]},
{id:'wine',t:'와인셀러',
seg:[['W','와인셀러'],['121','병 수'],['2','세대'+E],['GB','도어·색']],
tb:[['예시',[['W0082GBE','8병'],['W0492GG','49병'],['W0772GB','77병'],['W0812GG','81병'],['W1213GG','121병']]]]},
{id:'dish',t:'식기세척기',
seg:[['D','식기세척기'],['U','설치'],['E','라인'],['6','등급'],['BG','색상'],['L2','도어 옵션'+E],['E','1등급']],
tb:[['자리별',[['U / F','빌트인 / 프리스탠딩'],['E / B','오브제컬렉션 / 일반 (DUB61TBE)'],['1','기본 12인용'],['4','스팀 12인용'],['5','스팀 14인용'],['6','열풍+스팀 14인용'],['끝 E','에너지 1등급 모델']]],
['패키지',[['6EW2E-QKBOE','식세기(DUE6EW2E) + 인덕션(BEI3QKBLOE) 묶음 — 하이픈 앞뒤가 각 제품 코드의 일부']]]]},
{id:'range',t:'인덕션',
seg:[['BE','전기레인지'],['I','설치'+E],['3','화구'],['QK','상판'],['BL','세부'+E],['O','오브제'+E],['E','1등급'+E]],
tb:[['상판 코드',[['AM / QM','미라듀어'],['AS','매트라인·블랙 세라믹'],['QE / QR / HS','블랙 세라믹'],['QK / AN / HK','오브제 화이트'],['CS','클리어트랜스']]],
['설치',[['BEI','빌트인 겸용'+E],['BEF','프리스탠딩'+E]]]]},
{id:'oven',t:'광파오븐 · 전자레인지',
tb:[['라인',[['MW','전자레인지 + 용량 (MW23FDI 23L, MW25B 25L)'],['MLJ','광파오븐 + 용량 (MLJ32 32L, MLJ39 39L)']]],['색상 끝자리',[['ER / KR / PR','색상 변형'+E],['…S / …WS','스팀·화이트 변형'+E]]]]},
{id:'water',t:'정수기',sub:'퓨리케어',
seg:[['W','정수기'],['D','설치'],['5','기능'],['24','세대'],['VC','출수'],['T','색상'+E]],
tb:[['자리별',[['D / U','데스크탑 / 언더싱크·듀얼'],['3','냉정'],['5','냉온정'],['7','냉동얼음'],['8 / 9','듀얼 냉정 / 듀얼 냉온정'],['V','맞춤 출수(음성 524)'],['R','얼음 정수기'],['AS / ACB','스테인리스 / 오브제 색상'+E]]]]},
{id:'washer',t:'세탁기 · 건조기',sub:'트롬 · 통돌이 · 꼬망스',
seg:[['FX','라인'],['25','kg'],['E','등급'],['FE','색상'],['R','국내'+E]],
tb:[['세탁기',[['F','트롬 드럼'],['FG / FX','트롬 오브제컬렉션 / AI (FX25EFE)'],['FY','세탁건조 겸용'],['F8','꼬망스 미니'],['T / TR / TA','통돌이']]],
['건조기',[['RD','1등급 히트펌프'],['RG / RH','3등급'],['-KV / -KER','스태킹 키트 포함']]]]},
{id:'tower',t:'워시타워 · 워시콤보',
seg:[['WA','라인'],['25','세탁kg'],['25','건조kg'],['…','색상·옵션']],
tb:[['워시타워',[['W','기본 (W2421)'],['WL','컴팩트·오브제 (WL2521)'],['WA','AI 워시타워 (WA2525)'],['…CX','미니워시 포함']]],['워시콤보',[['FH25 / FH23','워시콤보 25kg / 23kg'],['FC2521…X6C','AI 워시콤보 세탁25+건조21']]]]},
{id:'styler',t:'스타일러',
seg:[['SC5','크기'],['GM','색·라인'],['R','등급'+E],['80','기능'],['S','패키지']],
tb:[['기능 숫자',[['80 / 82 / 70','스티머 포함'],['60 / 62 / 52','바지 관리 포함'],['40 / 42','5벌 기본']]],['크기',[['SC5','5벌'],['SC3','3벌']]]]},
{id:'ac',t:'에어컨',sub:'휘센 오브제컬렉션',
seg:[['FQ','형태'],['18','평형'],['G','연식 2026'+E],['V','라인'],['3','시리즈'],['E','디자인'],['E','실외기·등급'+E],['2','구성']],
tb:[['형태',[['FQ','스탠드'],['SQ','벽걸이 냉방'],['SW','벽걸이 사계절(냉난방)']]],
['라인 (연식 뒤)',[['N','타워I'],['V','뷰I'],['U','뷰II'],['C','쿨'],['W','위너'],['S','듀얼쿨 벽걸이'],['J / K','일반 벽걸이']]],
['끝 숫자·접미사',[['1~9','시리즈 (높을수록 상위, 9 = 최상위)'],['…2','2in1 (스탠드+벽걸이)'],['…1','싱글'],['…S','벽걸이 단품']]],
['평형 예시',[['06','18.7㎡'],['17','56.9㎡'],['18','58.5㎡'],['20','65.9㎡'],['25','81.8㎡']]]]},
{id:'pac',t:'상업용 스탠드',
seg:[['PW','상업 스탠드'],['0721','냉방 7.2kW'+E],['R','전원'+E],['2','세부'],['SL','색상']],
tb:[['예시',[['PW0601R2SL','48.8㎡ 4등급'],['PW0831R2SL','75.5㎡ 4등급'],['PW1101T2SL','100㎡ 5등급 (T = 삼상 추정)']]]]},
{id:'air',t:'공기청정기',sub:'퓨리케어',
seg:[['AS','청정기'],['35','면적'],['6','연식'+E],['N','라인'],['SMA','색·옵션'],['M','패키지']],
tb:[['라인',[['D','360˚ 공기청정기 플러스'],['N','오브제 360˚ M5/M7'],['H','360˚ Hit'],['L','월핏'],['G','에어로 Hit·부스터'],['M','에어로미니'],['P / C','에어로퍼니처 / 캣타워']]],
['패키지',[['…M','무빙휠 세트'],['…S','선반 Kit'],['FS…','에어로타워 (온풍 겸용)']]]]},
{id:'dehum',t:'제습기',
seg:[['DQ','제습기'],['25','L/일'],['6','연식'+E],['M','라인'],['WGA','색·세부']],
tb:[['예시',[['DQ134MWEC','13L 1등급'],['DQ205PEGA','20L 1등급'],['DQ256MWGA','25L 1등급']]]]},
{id:'vac',t:'청소기',sub:'코드제로 · 로보킹 · 사이킹',
tb:[['무선 스틱',[['A9 / AI9','코드제로 A9 / AI A9'],['A7','A7 Core'],['A5 · AS5','A5'],['끝자리 0','흡입 전용 (AX920, A720)'],['끝자리 7','흡입+물걸레 (AI937, A727)'],['끝자리 8','흡입+스팀 물걸레 (AI958, AX958)']]],
['로봇·유선',[['B94','로보킹 올인원'],['N95','로니 (THO 오브제 / THU 히든 스테이션)'],['B72','HOM-BOT R7'],['R585','코드제로 R5'],['C40 · K83','사이킹 POWER · K8 (유선)']]]]}
];
const CSS=`
.lc-nav{position:sticky;top:-14px;z-index:2;background:#f8fafc;margin:0 -16px 6px;padding:8px 16px;display:flex;gap:6px;overflow-x:auto;border-bottom:1px solid #e5e8eb}
.lc-nav button{flex:none;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1;padding:9px 12px;border-radius:99px;border:1px solid #e5e8eb;background:#fff;color:#333d4b;cursor:pointer;white-space:nowrap}
.lc-nav button:hover{border-color:#a50034;color:#a50034}
.lc-lede{font-size:13px;color:#6b7684;margin:4px 0 4px}
.lc-sec{padding-top:14px}
.lc-sec h3{font-size:19px;margin:0 0 4px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.lc-sec h3 small{font-size:13px;color:#8b95a1;font-weight:500}
.lc-note{color:#6b7684;font-size:13px;margin:2px 0 8px}
.lc-seg{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0 10px}
.lc-seg div{border-radius:10px;padding:7px 9px 5px;min-width:48px}
.lc-seg b{display:block;font-size:21px;line-height:1.1;font-weight:800;letter-spacing:.02em;color:#191f28}
.lc-seg span{display:block;font-size:11.5px;color:#4e5968;margin-top:3px;max-width:14ch}
.lc-c1{background:#fde2ea}.lc-c2{background:#e0ecff}.lc-c3{background:#e3f5e8}.lc-c4{background:#fff1d6}.lc-c5{background:#efe5ff}.lc-c6{background:#e2f6f7}
.lc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:10px}
.lc-tbl{background:#fff;border-radius:14px;overflow:hidden;box-shadow:0 1px 4px rgba(0,23,51,.06);align-self:start}
.lc-tbl h4{font-size:14px;margin:0;padding:9px 12px;background:#fff5f8;color:#a50034;border-bottom:1px solid #f2e4e9}
.lc-tbl table{width:100%;border-collapse:collapse;font-size:13.5px}
.lc-tbl td{padding:7px 12px;border-top:1px solid #f2f4f6;vertical-align:top}
.lc-tbl tr:first-child td{border-top:0}
.lc-tbl td:first-child{font-weight:800;white-space:nowrap;color:#a50034;width:1%}
.lc-est{font-size:11px;color:#8b95a1;border:1px dashed #b0b8c1;border-radius:4px;padding:0 4px;margin-left:4px;white-space:nowrap;font-weight:500}
.lc-new{font-size:10.5px;font-weight:700;color:#fff;background:#a50034;border-radius:4px;padding:1px 5px;margin-left:4px;vertical-align:1px}
.lc-src{color:#8b95a1;font-size:12.5px;margin-top:16px}
@media(max-width:600px){.lc-tbl table{font-size:12.5px}.lc-seg b{font-size:18px}}
`;
function render(body){
 if(!document.getElementById('lcCss')){const st=document.createElement('style');st.id='lcCss';st.textContent=CSS;document.head.appendChild(st)}
 const seg=a=>a?'<div class="lc-seg">'+a.map((p,i)=>`<div class="lc-c${i%6+1}"><b>${p[0]}</b><span>${p[1]}</span></div>`).join('')+'</div>':'';
 const tbl=t=>`<div class="lc-tbl"><h4>${t[0]}</h4><table><tbody>${t[1].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</tbody></table></div>`;
 body.innerHTML='<p class="lc-lede">LGE.COM 판매 중인 2025~2026 모델명을 품목별로 모아 자리마다 뜻을 풀었어요. 패턴으로만 추론한 자리는 <span class="lc-est">추정</span>으로 표시했어요. 기준일 2026-12-03.</p>'
  +'<div class="lc-nav">'+S.map(s=>`<button type="button" data-go="lc-${s.id}">${s.t}</button>`).join('')+'</div>'
  +S.map(s=>`<div class="lc-sec" id="lc-${s.id}"><h3>${s.t}${s.sub?`<small>${s.sub}</small>`:''}</h3>${s.note?`<p class="lc-note">${s.note}</p>`:''}${seg(s.seg)}<div class="lc-grid">${s.tb.map(tbl).join('')}</div></div>`).join('')
  +'<p class="lc-src">출처: lge.co.kr 카테고리 페이지의 모델명 · 제품명 · 스펙 요약 (2026-12-03 수집). LG전자는 채번 규칙을 공식 공개하지 않아 판매 모델 비교로 추론한 표예요. 색상 · 패키지 접미사는 같은 제품도 판매 채널(베스트샵 · 구독 · 온라인 전용)에 따라 달라질 수 있어요.</p>';
 body.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(!go)return;const t=body.querySelector('#'+go.dataset.go);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});});
}
window.LCODE={render:render,S:S};
})();
