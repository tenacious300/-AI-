/* ===== 동욱 12/8: 견적 인쇄 '꼭 확인하세요' (불완전판매 방지 1~5번) — 삼성 · LG · 쿠쿠 · 코웨이 · 다품목 인쇄 각 장 맨 아래 =====
   #printArea / #mxPrintArea 내용이 바뀌면 각 견적 장(.pq, 없으면 인쇄 영역) 끝에 자동으로 붙여요. common.js 가 이 파일을 불러와요 (다품목 multi.html 은 직접). */
(function(){
  var L=['본 견적은 상담 시점 기준 참고용이며, 최종 금액과 혜택은 계약서와 판매사 확정 내용을 따릅니다.',
    '구독은 약정 기간이 있는 계약이에요. 중도 해지하면 위약금과 할인·사은품 반환금이 생길 수 있어요.',
    '제휴카드 할인은 카드사 전월 실적을 채워야 적용되고, 실적에 못 미치면 할인이 줄거나 없어요.',
    '캐시백과 상품권은 지급 조건과 시기가 따로 있어요. 반품하거나 해지하면 회수될 수 있어요.',
    '선납금 무이자 할부는 카드사 행사에 따라 바뀔 수 있어요.'];
  var H='<div class="qn-box"><b>꼭 확인하세요</b><ol>'+L.map(function(t){return '<li>'+t+'</li>';}).join('')+'</ol></div>';
  if(window.QN_HTML)return;window.QN_HTML=H;
  var st=document.createElement('style');
  st.textContent='.qn-box{margin-top:8px;border:1.5px solid #111;border-radius:6px;padding:5px 10px 5px;font-size:10.5px;line-height:1.5;color:#111;background:#fff;break-inside:avoid;page-break-inside:avoid}'
    +'.qn-box b{display:block;font-size:11.5px;font-weight:800;margin-bottom:1px}.qn-box ol{margin:0;padding-left:16px}.qn-box li{margin:0}'
    +'#mxPrintArea .qn-box{display:block}';
  (document.head||document.documentElement).appendChild(st);
  function add(a){var ps=[].filter.call(a.children,function(e){return e.classList.contains('pq');});
    if(!ps.length)ps=[].slice.call(a.querySelectorAll('.pq'));if(!ps.length)ps=[a];
    ps.forEach(function(p){if(p.querySelector(':scope>.qn-box'))return;p.insertAdjacentHTML('beforeend',H);});}
  function watch(){['printArea','mxPrintArea'].forEach(function(id){var a=document.getElementById(id);if(!a||a.__qn)return;a.__qn=1;
    new MutationObserver(function(){if(a.children.length)add(a);}).observe(a,{childList:true});if(a.children.length)add(a);});}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',watch);else watch();
  setTimeout(watch,0);
})();
