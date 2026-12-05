/* LG 일시불 행사 (LG 전용 정책) — tools/lg_lump_build.py 가 'LG 일시불 행사 양식' 엑셀에서 만들어요. 손으로 금액을 넣지 않아요.
   판매가 · 모델 캐시백 · 김치냉장고 스마트체인지 · 제휴카드 추가 CB 는 일시불 단가표(data/lump.js, 브랜드 LG 줄)에서 와요.
   pols: [{name, kind:'model'|'multi'|'pay', pay:'' 또는 카드('삼성'·'롯데'·'NH'), start, end, models:{모델:금액} 또는 [모델], tiers:[[품목 수 또는 결제금액, 캐시백]], rules:[]}]
   start · end 가 지난 행사는 화면에서 자동으로 빠져요. */
window.LG_LUMP_POL={"label":"","src":"아직 받은 LG 일시불 행사 자료 없음","pols":[]};
