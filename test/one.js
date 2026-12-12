/* 삼성 계산기 '한 화면' 시안 (테스트 전용 · 동욱 2026-12-12)
   - 위아래로 왔다 갔다 하지 않게: 고객 조건 · 모델 / 담은 모델 / 제휴카드를 한 화면에 나란히 (칸마다 따로 스크롤)
   - 맨 아래 막대에 지금 월 납부액이 실시간으로 보이고, [견적 보기]를 누르면 견적이 팝업으로 뜸
   - 휴대폰은 위쪽 탭 3개(모델 · 담은 모델 · 카드)로 바꿔 보고, 아래 [견적 보기]로 견적 시트를 띄움
   - 계산 · 버튼 · 견적 패널은 원래 것을 그대로 옮겨 쓴 것 (자리만 옮김, 계산 코드는 손대지 않음)
   - 켜기: 주소 뒤 ?ui=one (이 기기에 기억) · 끄기: ?ui=0 */
(function(){
  if(!window.TEST_MODE)return;
  if(!document.getElementById('secPick')||!document.getElementById('secSum'))return;
  var qs=new URLSearchParams(location.search).get('ui');
  try{if(qs==='one')localStorage.setItem('oneUi','1');else if(qs==='0'||qs==='new'||qs==='t')localStorage.setItem('oneUi','0');}catch(e){}
  var on=false;try{on=localStorage.getItem('oneUi')==='1';}catch(e){}
  if(!on||/[?&]embed=1(&|$)/.test(location.search)||/[?&]ui=(t|pro)(&|$)/.test(location.search))return;
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var T=function(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';};
  var B=document.body;

  var CSS=''
  /* 공통: 아래 막대 + 견적 팝업 */
  +'.o1-bar{position:fixed;left:0;right:0;bottom:0;z-index:45;display:flex;align-items:center;gap:14px;padding:10px 22px calc(10px + env(safe-area-inset-bottom));background:#0b1220;color:#fff;box-shadow:0 -10px 30px rgba(2,6,23,.25)}'
  +'.o1-st{display:flex;gap:6px;flex-wrap:wrap;min-width:0;flex:1}'
  +'.o1-st span{display:inline-flex;align-items:center;gap:5px;padding:6px 11px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);font-size:13px;font-weight:600;white-space:nowrap;cursor:pointer}'
  +'.o1-st span b{color:#5eead4;font-weight:800}.o1-st span.warn b{color:#fbbf24}'
  +'.o1-box{flex:none;position:relative;width:44px;height:44px;border-radius:12px;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.06);color:#fff;font-size:19px;cursor:pointer}.o1-box i{position:absolute;top:-5px;right:-5px;font-style:normal;font-size:11px;font-weight:800;background:#ef4444;border-radius:99px;padding:0 5px;line-height:17px}.o1-box i:empty{display:none}'
  +'.o1-amt{text-align:right;line-height:1.15}.o1-amt small{display:block;font-size:12px;color:#94a3b8;font-weight:600}.o1-amt b{font-size:26px;font-weight:900;letter-spacing:-.5px;font-variant-numeric:tabular-nums}'
  +'.o1-go{border:0;border-radius:14px;background:linear-gradient(135deg,#14b8a6,#0ea5e9);color:#fff;font:inherit;font-size:17px;font-weight:800;padding:14px 26px;cursor:pointer;white-space:nowrap;box-shadow:0 6px 18px rgba(20,184,166,.35)}'
  +'.o1-go:active{transform:translateY(1px)}.o1-go:disabled{opacity:.45;cursor:default;box-shadow:none}'
  +'.o1-go kbd{font:inherit;font-size:11px;opacity:.75;margin-left:6px;border:1px solid rgba(255,255,255,.5);border-radius:5px;padding:0 4px}'
  +'.o1-ov{position:fixed;inset:0;z-index:60;background:rgba(2,6,23,.55);display:none;align-items:center;justify-content:center;padding:24px;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}'
  +'.o1-ov.on{display:flex;animation:o1f .15s ease-out}@keyframes o1f{from{opacity:0}to{opacity:1}}'
  +'.o1-md{position:relative;width:min(600px,100%);max-height:calc(100vh - 48px);overflow:auto;border-radius:22px;background:#0b1220;box-shadow:0 30px 80px rgba(2,6,23,.5);animation:o1u .18s ease-out}@keyframes o1u{from{transform:translateY(14px)}to{transform:none}}'
  +'.o1-md #secSum{position:static!important;top:auto!important;display:block!important;margin:0!important}'
  +'.o1-md #secSum .card.sum{margin:0!important}'
  +'.o1-md #secSum>.note{color:#cbd5e1;padding:10px 6px 2px!important;font-size:12px}'
  +'.o1-md .card.sum .btns{background:#0b1220;box-shadow:0 -14px 18px #0b1220}'
  +'@media (min-width:901px){.o1-md{width:min(920px,100%)}.o1-md .card.sum{display:grid!important;grid-template-columns:minmax(0,1fr) 250px;column-gap:26px;align-items:start}'
  +  '.o1-md .card.sum>*{grid-column:1}.o1-md .card.sum>.btns{grid-column:2;grid-row:1 / span 12;position:sticky!important;top:0;bottom:auto!important;display:flex!important;flex-direction:column;gap:8px;box-shadow:none;margin:0!important;padding-top:44px!important}'
  +  '.o1-md .card.sum>.btns>*{width:100%!important;margin:0!important}.o1-md .card.sum>#prOpt{grid-column:2}.o1-md .card.sum>.btns{background:transparent!important}.o1-md #viewRow{display:flex!important;flex-direction:column;gap:8px}.o1-md #viewRow>*{width:100%!important;margin:0!important}}'
  +'.o1-x{position:sticky;top:10px;float:right;margin:10px 10px -46px 0;z-index:3;width:36px;height:36px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:18px;cursor:pointer}'
  +'.o1-mh{display:none}'
  +'.o1-qopen .nx-sw{display:none!important}.oneui-on .toast{bottom:96px!important}.oneui-on .bar{display:none!important}.oneui-on .foot{display:none}'
  +'.oneui-on .nx-sw{top:3px!important;bottom:auto!important;left:auto!important;right:10px!important;padding:2px!important}.oneui-on .nx-sw a{padding:3px 8px!important}.oneui-on #boxFab{display:none!important}'
  /* PC: 3칸 */
  +'@media (min-width:901px){'
  +  '.oneui-on{overflow:hidden}'
  +  '.oneui-on .wrap{display:block!important;max-width:none!important;padding:12px 56px 0 16px!important}'
  +  '.oneui-on .wrap>main{display:grid!important;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr) minmax(0,1fr);gap:14px;height:calc(100vh - var(--o1t,120px) - 84px)}'
  +  '.o1-col{overflow:auto;overscroll-behavior:contain;min-height:0;padding:0 4px 16px;scrollbar-width:thin}'
  +  '.o1-col>.card,.o1-col>section{margin:0 0 12px!important}'
  +  '.o1-ch{position:sticky;top:0;z-index:5;display:flex;align-items:center;gap:8px;padding:6px 4px 8px;margin:0 -4px 4px;background:var(--bg,#f4f6fb);font-size:13px;font-weight:800;color:#475569;letter-spacing:.2px}'
  +  '.o1-ch i{font-style:normal;display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#0f172a;color:#fff;font-size:12px}'
  +  '.o1-ch em{font-style:normal;margin-left:auto;font-weight:600;color:#94a3b8;font-size:12px}'
  +'}'
  /* 칸 안을 촘촘하게 */
  +'.oneui-on .o1-col .card{padding:16px 16px!important;border-radius:18px!important}'
  +'.oneui-on .o1-col .card>h2{font-size:17px!important;margin-bottom:10px!important}'
  +'.oneui-on #secCond .cx-dseg button small,.oneui-on #secCond .cx-menu small{display:none!important}'
  +'.oneui-on #secCond .cx-menu button{padding:10px 12px!important;min-height:0!important}'
  +'.oneui-on #secCond .cx-dseg button{padding:10px 10px!important;min-height:0!important}'
  +'.oneui-on #autoMsg{font-size:12.5px!important;padding:8px 10px!important;line-height:1.45!important}'
  +'.oneui-on #catChips{grid-template-columns:repeat(6,minmax(0,1fr))!important;gap:6px!important}'
  +'.oneui-on #catChips>*{padding:8px 2px!important;font-size:12.5px!important;min-height:0!important}'
  +'.oneui-on #secPick .search input{font-size:15px}'
  +'.oneui-on #picked .chips .chip{padding:7px 12px!important}'
  +'.oneui-on #cardInfo .cx-h{padding:9px 11px!important;gap:10px!important;align-items:center!important}'
  +'.oneui-on #cardInfo .cx-h .im>div{width:44px!important;height:32px!important}'
  +'.oneui-on #cardInfo .cx{margin-bottom:6px!important}'
  +'.oneui-on #cardInfo .cx-n{font-size:13.5px!important}.oneui-on #cardInfo .cx-m{font-size:12.5px!important}'
  +'.oneui-on #usage .chip{padding:6px 10px!important;font-size:12.5px!important}'
  +'.oneui-on .o1-col .card.pol{font-size:13px}'
  +'.oneui-on #bestSec{margin-bottom:12px}'
  /* 휴대폰: 위쪽 탭 + 칸 하나씩 */
  +'.o1-tabs{display:none}'
  +'@media (max-width:900px){'
  +  '.oneui-on .wrap{padding-bottom:96px!important}'
  +  '.oneui-on .nx-sw{top:auto!important;bottom:84px!important;left:8px!important;right:auto!important}'
  +  '.o1-tabs{display:flex;position:sticky;top:var(--o1hh,56px);z-index:29;gap:6px;padding:8px 12px;background:rgba(244,246,251,.94);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-bottom:1px solid rgba(15,23,42,.06)}'
  +  '.o1-tabs button{flex:1;border:1.5px solid #e2e8f0;background:#fff;border-radius:12px;padding:9px 4px;font:inherit;font-size:14px;font-weight:700;color:#475569;position:relative}'
  +  '.o1-tabs button.on{background:#0f172a;border-color:#0f172a;color:#fff}'
  +  '.o1-tabs button b{display:inline-block;min-width:18px;padding:0 5px;margin-left:4px;border-radius:99px;background:#14b8a6;color:#fff;font-size:12px;line-height:18px}'
  +  '.o1-tabs button b:empty{display:none}.o1-tabs button.bump b{animation:o1b .5s}@keyframes o1b{50%{transform:scale(1.5)}}'
  +  '.oneui-on .o1-col{display:none}.oneui-on .o1-col.on{display:block}'
  +  '.o1-ch{display:none}'
  +  '.o1-bar{padding:9px 12px calc(9px + env(safe-area-inset-bottom));gap:10px}'
  +  '.o1-st{display:none}.o1-amt{flex:1;text-align:left}.o1-amt b{font-size:22px}'
  +  '.o1-go{padding:13px 20px;font-size:16px}.o1-go kbd{display:none}'
  +  '.o1-ov{padding:0;align-items:flex-end}'
  +  '.o1-md{width:100%;max-height:92vh;border-radius:22px 22px 0 0;animation:o1s .2s ease-out}@keyframes o1s{from{transform:translateY(40px)}to{transform:none}}'
  +  '.o1-md .card.sum{border-radius:22px 22px 0 0!important}'
  +  '.o1-mh{display:block;width:44px;height:5px;border-radius:9px;background:rgba(255,255,255,.35);margin:8px auto -14px;position:relative;z-index:3}'
  +  '.oneui-on #catChips{grid-template-columns:repeat(4,minmax(0,1fr))!important}'
  +'}';
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

  B.classList.add('oneui-on');
  var main=$('.wrap>main'),sum=$('#secSum');
  /* 칸 3개 */
  var COLS=[['A','1','고객 · 모델 고르기','검색 → 기간 · 케어 · 선납 → 담기'],['B','2','담은 모델',''],['C','3','제휴카드 · 정책','']];
  var col={};
  COLS.forEach(function(c){var d=document.createElement('div');d.className='o1-col';d.id='o1'+c[0];
    d.innerHTML='<div class="o1-ch"><i>'+c[1]+'</i>'+c[2]+'<em>'+c[3]+'</em></div>';main.appendChild(d);col[c[0]]=d;});
  var put=function(c,sel){var e=typeof sel==='string'?$(sel):sel;if(e)col[c].appendChild(e);};
  put('A','#callBar');put('A','#secCond');put('A','#secPick');put('A','#bestSec');
  put('B','#secLump');put('B','#secCart');
  put('C','#secCard');put('C',$('section.card.pol',main));
  /* 남은 것(있으면)은 첫 칸 아래로 */
  $$(':scope>*',main).forEach(function(e){if(!e.classList.contains('o1-col'))col.A.appendChild(e);});
  /* 다품목 계산기: ss-cond.js가 일시불 칸을 고객 조건 밑으로 옮김 → 이 시안에서는 '담은 모델' 칸 위로 */
  new MutationObserver(function(){var l=$('#secLump');if(l&&l.parentNode===col.A)col.B.insertBefore(l,col.B.children[1]||null);
    var tv=$('#tvpWrap');}).observe(col.A,{childList:true});
  if($('#secLump')&&$('#secLump').parentNode===col.A)col.B.insertBefore($('#secLump'),col.B.children[1]||null);

  /* 견적 팝업 */
  var ov=document.createElement('div');ov.className='o1-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-label','견적');
  ov.innerHTML='<div class="o1-md"><div class="o1-mh"></div><button class="o1-x" type="button" aria-label="닫기">✕</button></div>';
  B.appendChild(ov);var md=$('.o1-md',ov);md.appendChild(sum);
  var openQ=function(){ov.classList.add('on');B.classList.add('o1-qopen');md.scrollTop=0;try{if(typeof window.fuLog==='function')window.fuLog('oneui:quote');}catch(e){}};
  var closeQ=function(){ov.classList.remove('on');B.classList.remove('o1-qopen');};
  $('.o1-x',ov).onclick=closeQ;
  ov.addEventListener('click',function(e){if(e.target===ov)closeQ();});
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'&&ov.classList.contains('on')){closeQ();return;}
    if((e.ctrlKey||e.metaKey)&&e.key==='Enter'){e.preventDefault();ov.classList.contains('on')?closeQ():openQ();}});
  /* 원래 '결과 보기'(휴대폰 막대)도 팝업으로 */
  var bb=$('#barBtn');if(bb)bb.onclick=openQ;

  /* 아래 막대 */
  var bar=document.createElement('div');bar.className='o1-bar';
  bar.innerHTML='<button class="o1-box" type="button" title="견적 보관함">📁<i></i></button><div class="o1-st"></div><div class="o1-amt"><small></small><b>0원</b></div><button class="o1-go" type="button">견적 보기<kbd>Ctrl+Enter</kbd></button>';
  B.appendChild(bar);$('.o1-go',bar).onclick=openQ;$('.o1-box',bar).onclick=function(){var f=$('#boxFab');if(f)f.click();};
  var stEl=$('.o1-st',bar),capEl=$('.o1-amt small',bar),bigEl=$('.o1-amt b',bar);

  /* 휴대폰 탭 */
  var tabs=document.createElement('div');tabs.className='o1-tabs';
  tabs.innerHTML='<button type="button" data-t="A" class="on">모델 찾기</button><button type="button" data-t="B">담은 모델<b></b></button><button type="button" data-t="C">카드</button>';
  main.parentNode.parentNode.insertBefore(tabs,main.parentNode);
  var cur='A';
  var showTab=function(t){cur=t;$$('button',tabs).forEach(function(b){b.classList.toggle('on',b.dataset.t===t);});
    COLS.forEach(function(c){col[c[0]].classList.toggle('on',c[0]===t);});
    if(window.innerWidth<=900)window.scrollTo(0,0);};
  tabs.addEventListener('click',function(e){var b=e.target.closest('[data-t]');if(b)showTab(b.dataset.t);});
  showTab('A');
  /* 막대의 상태 칩을 누르면 그 칸으로 (PC: 칸 맨 위로 · 휴대폰: 탭 전환) */
  stEl.addEventListener('click',function(e){var s=e.target.closest('[data-go]');if(!s)return;var c=col[s.dataset.go];
    if(window.innerWidth<=900)showTab(s.dataset.go);else{c.scrollTo({top:0,behavior:'smooth'});c.animate([{boxShadow:'0 0 0 3px #14b8a6'},{boxShadow:'0 0 0 0 transparent'}],{duration:900});}});

  /* 높이 맞추기 */
  var fit=function(){var w=$('.wrap');if(!w)return;var t=w.getBoundingClientRect().top+window.scrollY;B.style.setProperty('--o1t',Math.round(t)+'px');
    var h=$('header.top');if(h)B.style.setProperty('--o1hh',Math.round(h.getBoundingClientRect().height)+'px');};
  window.addEventListener('resize',fit);fit();setTimeout(fit,300);setTimeout(fit,1500);

  /* 상태 읽어서 막대 · 탭 숫자 갱신 (계산은 원래 화면이 한 결과를 읽기만) */
  var lastN=-1;
  var upd=function(){
    var big=T($('#sBig'))||'0원',cap=T($('#sCap'))||'';
    if(bigEl.textContent!==big)bigEl.textContent=big;
    var c2=cap.length>34?cap.slice(0,34)+'…':cap;if(capEl.textContent!==c2)capEl.textContent=c2;
    var bv=(($('#buyType .chip.on')||{}).dataset||{}).v||'sub';
    var cust=T($('#custType .chip.on'))||'';
    var n=+((/\d+/.exec(T($('#cartCnt')))||[0])[0]),ln=+((/\d+/.exec(T($('#lumpCnt')))||[0])[0]);
    var card=T($('#cardInfo .cx.on .cx-n'))||T($('#cardInfo .cx.sel .cx-n'))||'';
    if(!card){var ap=$$('#cardInfo .cx').filter(function(x){return /적용됨|해제/.test(T($('.cx-ap',x)));})[0];card=ap?T($('.cx-n',ap)):'';}
    var use=T($('#usage .chip.on'));
    var h='<span data-go="A">'+(bv==='sub'?'구독':bv==='lump'?'일시불':'일시불 + 구독')+(bv!=='lump'?' · <b>'+cust+'</b>':'')+'</span>'
      +'<span data-go="B"'+(n+ln?'':' class="warn"')+'>담은 모델 <b>'+(n+ln)+'개</b></span>'
      +'<span data-go="C"'+(card?'':' class="warn"')+'>카드 <b>'+(card||'선택 안 함')+'</b>'+(card&&use?' · '+use:'')+'</span>';
    if(stEl.innerHTML!==h)stEl.innerHTML=h;
    var tb=$('button[data-t="B"] b',tabs),tx=(n+ln)?String(n+ln):'';
    if(tb.textContent!==tx){tb.textContent=tx;if(lastN>=0&&n+ln>lastN){var btn=tb.parentNode;btn.classList.remove('bump');void btn.offsetWidth;btn.classList.add('bump');}}
    lastN=n+ln;
    $('.o1-go',bar).disabled=!(n+ln);
  };
  var tmr=0,kick=function(){if(tmr)return;tmr=requestAnimationFrame(function(){tmr=0;upd();});};
  new MutationObserver(kick).observe(sum,{childList:true,subtree:true,characterData:true});
  new MutationObserver(kick).observe(main,{attributes:true,subtree:true,attributeFilter:['class']});
  ['#cartCnt','#lumpCnt'].forEach(function(s){var e=$(s);if(e)new MutationObserver(kick).observe(e,{childList:true,characterData:true,subtree:true});});
  var bd=$('#boxBd');if(bd){var sb=function(){$('.o1-box i',bar).textContent=bd.style.display==='none'?'':T(bd);};new MutationObserver(sb).observe(bd,{attributes:true,childList:true,characterData:true,subtree:true});sb();}
  upd();setTimeout(upd,500);
})();
