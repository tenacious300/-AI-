/* 삼성 계산기 화면 개편 시안 (테스트 전용)
   - 계산 · 정책 코드는 건드리지 않고, 이미 있는 화면 조각(같은 id)을 옮기고 모양만 바꿈
   - 주소 뒤 ?ui=a (한 화면 작업대) · ?ui=b (단계별 탭) · ?ui=0 (지금 화면)
   - 고른 시안은 이 기기에 기억 (localStorage uxDraft) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var mk=function(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
  var qs=new URLSearchParams(location.search).get('ui');
  try{if(qs==='0')localStorage.removeItem('uxDraft');else if(qs==='a'||qs==='b')localStorage.setItem('uxDraft',qs);}catch(e){}
  var mode=null;try{mode=localStorage.getItem('uxDraft');}catch(e){}
  if(mode!=='a'&&mode!=='b')mode=null;

  /* 시안 바꾸기 (테스트 화면에만) */
  if(window.TEST_MODE){
    var sw=mk('div','ux-sw','<span>화면 시안</span>'+[['0','지금'],['a','A 한 화면'],['b','B 단계별']].map(function(x){
      return '<a href="?ui='+x[0]+'" class="'+((mode||'0')===x[0]?'on':'')+'">'+x[1]+'</a>';}).join(''));
    var tbar=document.querySelector('.testbar');if(tbar)tbar.parentNode.insertBefore(sw,tbar.nextSibling);else document.body.insertBefore(sw,document.body.firstChild);
  }
  var css=document.createElement('style');css.textContent=CSS();document.head.appendChild(css);
  if(!mode)return;
  var H=document.documentElement;H.classList.add('ux','ux-'+mode);

  var wrap=$('.wrap'),main=$('.wrap>main'),aside=$('#secSum');
  if(!wrap||!main||!aside)return;
  var tabs=$$('.side-tabs .care-tab');

  /* 구독 할인 안내 · 스마트 패키지 진행 줄: 고객 조건 칸에서 떼어 담은 모델 위로 */
  var note=mk('div','ux-note');['autoMsg','pkgBox'].forEach(function(id){var e=document.getElementById(id);if(e)note.appendChild(e);});

  /* 일시불 결제 수단 · 모델 담기: 일시불 칸이 보일 때만 같이 보이게 */
  var lump=$('#secLump'),lpick=mk('section','card ux-lpick');
  lpick.innerHTML='<h2>일시불 모델 담기</h2>';
  ['lbPay','lbPick'].forEach(function(id){var e=document.getElementById(id);if(e)lpick.appendChild(e);});
  var syncL=function(){lpick.style.display=lump&&lump.style.display==='none'?'none':'';};
  if(lump)new MutationObserver(syncL).observe(lump,{attributes:true,attributeFilter:['style']});

  /* #secLump 전용 모양을 옮긴 칸(.ux-lpick)에도 똑같이 */
  (function(){var out=[];var walk=function(rules,wrapM){[].forEach.call(rules,function(r){
      if(r.media&&r.cssRules){walk(r.cssRules,r.media.mediaText);return;}
      if(r.selectorText&&r.selectorText.indexOf('#secLump')>=0){var t=r.cssText.split('#secLump').join('.ux-lpick');out.push(wrapM?'@media '+wrapM+'{'+t+'}':t);}});};
    [].forEach.call(document.styleSheets,function(sh){try{walk(sh.cssRules);}catch(e){}});
    var st=document.createElement('style');st.textContent=out.join('\n');document.head.appendChild(st);})();

  /* TV 프리미엄 패키지: 조건이 아니라 '담기'라서 모델 찾기 쪽으로 */
  var tvp=$('#tvpWrap'),tvc=mk('section','card ux-tvp');if(tvp){tvc.appendChild(tvp);
    var syncT=function(){tvc.style.display=tvp.style.display==='none'?'none':'';};new MutationObserver(syncT).observe(tvp,{attributes:true,attributeFilter:['style']});syncT();}

  if(mode==='a')layoutA();else layoutB();
  /* 위 고정 머리 높이만큼 아래 고정 줄 내리기 */
  var top=$('.top'),fix=function(){var h=top?top.getBoundingClientRect().height:56;H.style.setProperty('--uxTop',Math.round(h)+'px');};fix();window.addEventListener('resize',fix);
  syncL();

  /* ===== A안: 한 화면 작업대 (왼쪽 찾기 · 가운데 담은 것 · 오른쪽 견적) ===== */
  function layoutA(){
    var bar=mk('div','ua-bar','<div class="ua-in"><div class="ua-cond"></div><div class="ua-tools"><span class="ua-tl">도구</span></div></div>');
    wrap.parentNode.insertBefore(bar,wrap);
    var cond=$('#secCond');if(cond)$('.ua-cond',bar).appendChild(cond);
    var tl=$('.ua-tools',bar);tabs.forEach(function(b){tl.appendChild(b);});
    var find=mk('div','ua-find');
    find.innerHTML='<div class="ua-h">모델 찾기 <small>검색 · 품목 → 기간 고르고 담기</small></div>';
    ['secPick'].forEach(function(id){var e=document.getElementById(id);if(e)find.appendChild(e);});
    find.appendChild(tvc);find.appendChild(lpick);
    var best=$('#bestSec');if(best)find.appendChild(best);
    wrap.insertBefore(find,main);
    var cart=$('#secCart');main.insertBefore(note,cart||main.firstChild);
    var wh=mk('div','ua-h','담은 모델 · 혜택 <small>고친 내용은 오른쪽 견적에 바로 반영돼요</small>');main.insertBefore(wh,main.firstChild);
    var ah=mk('div','ua-h','견적');aside.insertBefore(ah,aside.firstChild);
  }

  /* ===== B안: 단계별 탭 (조건 → 모델 → 카드 → 견적, 한 번에 한 단계) ===== */
  function layoutB(){
    var S=[{t:'고객 조건',m:'조건'},{t:'모델 담기',m:'모델'},{t:'제휴카드',m:'카드'},{t:'견적',m:'견적'}];
    var nav=mk('nav','ub-nav','<div class="ub-in">'+S.map(function(s,i){return '<button type="button" data-st="'+(i+1)+'"><i>'+(i+1)+'</i><span><b data-m="'+s.m+'"><em>'+s.t+'</em></b><small></small></span></button>';}).join('')
      +'<div class="ub-tool"><button type="button" class="ub-tb">도구 ▾</button><div class="ub-menu"></div></div></div>');
    wrap.parentNode.insertBefore(nav,wrap);
    var menu=$('.ub-menu',nav);tabs.forEach(function(b){menu.appendChild(b);});
    var tb=$('.ub-tb',nav);tb.onclick=function(e){e.stopPropagation();nav.classList.toggle('mopen');};
    document.addEventListener('click',function(e){if(!e.target.closest('.ub-tb'))nav.classList.remove('mopen');});
    var cart=$('#secCart');main.insertBefore(note,cart);
    var best=$('#bestSec');if(best&&cart)main.insertBefore(best,note);
    var lump=$('#secLump');if(lump)main.insertBefore(lpick,lump);main.insertBefore(tvc,$('#secPick').nextSibling);
    /* 단계별로 보일 칸 */
    var put=function(st,ids){ids.forEach(function(id){var e=typeof id==='string'?document.getElementById(id)||$(id):id;if(e)e.setAttribute('data-us',st);});};
    put('1',['secCond']);put('2',['bestSec','secPick',tvc,note,'secCart',lpick,'secLump']);put('3',['secCard']);put('4',[$('.wrap .card.pol')]);
    var pol=$('.wrap .card.pol');
    /* 아래 이전 · 다음 */
    var foot=mk('div','ub-foot');main.appendChild(foot);
    var cur=2;
    var off3=function(){var c=$('#secCard');return !c||c.style.display==='none';};
    var go=function(n,scroll){if(n===3&&off3())n=cur<3?4:2;cur=n;H.setAttribute('data-step',n);
      $$('button[data-st]',nav).forEach(function(b){var k=+b.dataset.st;b.classList.toggle('on',k===n);b.classList.toggle('done',k<n);});
      var nx=n<4?(n+1===3&&off3()?4:n+1):0,pv=n>1?(n-1===3&&off3()?2:n-1):0;
      foot.innerHTML=(pv?'<button type="button" class="ub-pv" data-go="'+pv+'">← '+S[pv-1].t+'</button>':'<span></span>')+(nx?'<button type="button" class="ub-nx" data-go="'+nx+'">다음: '+S[nx-1].t+' →</button>':'');
      if(scroll!==false)window.scrollTo({top:0,behavior:'smooth'});sub();};
    foot.addEventListener('click',function(e){var b=e.target.closest('[data-go]');if(b)go(+b.dataset.go);});
    nav.addEventListener('click',function(e){var b=e.target.closest('button[data-st]');if(b)go(+b.dataset.st);});
    /* 모바일 아래 '결과 보기' → 견적 단계 */
    var bb=$('#barBtn');if(bb){bb.addEventListener('click',function(e){e.stopImmediatePropagation();e.preventDefault();go(4);},true);}
    /* 단계 버튼 아래 작은 글씨: 지금 고른 내용 */
    var tx=function(s){var e=$(s);return e?e.textContent.replace(/\s+/g,' ').trim():'';};
    var vis=function(s){var e=$(s);return e&&e.style.display!=='none';};
    function sub(){var sm=$$('button[data-st] small',nav);if(!sm.length)return;
      var buy=tx('#buyType .on'),cu=vis('#custWrap')?tx('#custType .on'):'';sm[0].textContent=[buy,cu].filter(Boolean).join(' · ');
      var n1=$$('#cart .item').length,n2=$$('#lumpList .lit, #lumpList tbody tr[data-li], #lumpList [data-lx]').length,lc=tx('#lumpCnt');
      var p=[];if(vis('#secCart'))p.push('구독 '+n1);if(vis('#secLump'))p.push('일시불 '+(lc.replace(/[^0-9]/g,'')||n2||0));sm[1].textContent=p.join(' · ');
      var c3=$('button[data-st="3"]',nav);c3.classList.toggle('off',off3());sm[2].textContent=off3()?'구독 모델 없음':(tx('#cardSel .on')||'선택 안 함').replace(/^적용\s*/,'');
      sm[3].textContent=tx('#sBig');}
    setInterval(sub,700);
    go(2,false);
    if(pol)pol.setAttribute('data-us','4');
  }

  function CSS(){return [
  /* 시안 바꾸기 */
  '.ux-sw{position:fixed;left:12px;bottom:12px;z-index:300;display:flex;align-items:center;gap:2px;background:#111827;color:#cbd5e1;border-radius:10px;padding:4px;font-size:12px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.18)}',
  '.ux-sw span{padding:0 8px 0 6px}.ux-sw a{color:#e5e7eb;text-decoration:none;padding:6px 10px;border-radius:7px}.ux-sw a.on{background:#fff;color:#111827}',
  '@media(max-width:959px){.ux-sw{position:static;border-radius:0;justify-content:center;box-shadow:none;font-size:12px}.ux-sw a{padding:5px 10px}}',
  '@media print{.ux-sw,.ua-bar,.ub-nav,.ub-foot,.ux-lpick{display:none!important}}',
  /* 공통 */
  'html.ux .side-tabs{display:none!important}',
  'html.ux .wrap .card h2 .num{display:none}',
  'html.ux .ux-note:empty{display:none}',
  'html.ux .ux-note .auto{margin:0 0 12px}html.ux .ux-note .pkg{margin:0 0 12px}',
  'html.ux .ux-tvp #tvpWrap .lbl{font-size:14px;font-weight:800;margin:0 0 8px}html.ux .ux-tvp .chips{margin-bottom:6px}',
  'html.ux .ux-lpick h2{font-size:17px;margin:0 0 10px}html.ux .ux-lpick .lb{margin-top:0}',
  'html.ux .care-tab{writing-mode:horizontal-tb!important;letter-spacing:0!important;border-radius:8px!important;padding:7px 11px!important;font-size:13px!important;font-weight:700;min-width:0!important;background:#fff!important;color:#334155!important;border:1px solid var(--line)!important;box-shadow:none!important;opacity:1!important;white-space:nowrap;position:relative;transform:none!important;height:auto!important;flex:none}',
  'html.ux .care-tab:hover{border-color:#94a3b8!important;color:#0f172a!important}',
  'html.ux .care-tab .bd{position:absolute;top:-6px;right:-6px;left:auto}',

  /* ===== A안 ===== */
  '.ua-bar{background:#fff;border-bottom:1px solid var(--line);position:relative;z-index:30}',
  '.ua-in{max-width:1640px;margin:0 auto;padding:10px 16px;display:flex;gap:14px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}',
  '.ua-cond{flex:1 1 640px;min-width:0}',
  '.ua-cond #secCond{margin:0;padding:0;border:0!important;box-shadow:none;background:none}',
  '.ua-cond #secCond>h2{display:none}',
  '.ua-cond .cond{display:flex!important;flex-wrap:wrap;gap:8px 18px;align-items:center}',
  '.ua-cond .cond>div{border:0!important;padding:0!important;background:none!important;display:flex;align-items:center;gap:8px;flex-wrap:wrap;box-shadow:none!important}',
  '.ua-cond .cond .lbl{margin:0;font-size:12px;color:var(--sub);white-space:nowrap}',
  '.ua-cond .chip{padding:6px 12px;font-size:13.5px;min-height:34px}',
  '.ua-cond #tvpWrap .lbl small{display:none}.ua-cond .tvp-opt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}',
  '.ua-tools{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;flex:0 1 auto}',
  '.ua-tl{font-size:12px;color:var(--sub);font-weight:700;margin-right:2px;white-space:nowrap}',
  'html.ux-a #secPick>h2{display:none}',
  '.ua-h{font-size:13px;font-weight:800;color:#334155;margin:2px 4px 8px;display:flex;align-items:baseline;gap:8px}.ua-h small{font-weight:500;color:var(--sub);font-size:12px}',
  'html.ux-a .wrap{max-width:1640px}',
  'html.ux-a .card{border-radius:12px}',
  'html.ux-a #secCart .item{border-radius:10px}',
  '@media(min-width:1280px){',
  '  html.ux-a .wrap{grid-template-columns:400px minmax(0,1fr) 360px;gap:14px}',
  '  html.ux-a .ua-find{position:sticky;top:64px;max-height:calc(100vh - 76px);overflow-y:auto;overscroll-behavior:contain;padding-right:4px;scrollbar-width:thin}',
  '  html.ux-a .ua-find .card{padding:14px;margin-bottom:12px}',
  '  html.ux-a .ua-find #secPick>h2{display:none}',
  '  html.ux-a .ua-find .catgrid{grid-template-columns:repeat(4,1fr)!important;gap:6px}',
  '  html.ux-a .ua-find .catgrid button{padding:8px 4px;font-size:13px;min-height:0}',
  '  html.ux-a .ua-find .list{max-height:360px;overflow-y:auto}',
  '  html.ux-a .ua-find #secLump .lgrid,html.ux-a .ua-find .lrow{font-size:13px}',
  '  html.ux-a .ua-find .lrow{grid-template-columns:1fr 84px 30px!important}html.ux-a .ua-find .lr-t{grid-column:1/-1;order:5}html.ux-a .ua-find .lr-f{display:none}html.ux-a .ua-find .lrow.lhd .lr-t{display:none}',
  '  html.ux-a .ua-find #lCats{display:grid!important;grid-template-columns:repeat(4,1fr);gap:6px}html.ux-a .ua-find #lCats .chip{padding:7px 4px;font-size:12.5px;justify-content:center}',
  '  html.ux-a .ua-find .tb{padding:12px}',
  '  html.ux-a #secSum{top:64px;max-height:calc(100vh - 76px);overflow-y:auto;scrollbar-width:thin}',
  '  html.ux-a .wrap>aside .sum{padding:18px}',
  '}',
  '@media(min-width:960px) and (max-width:1279px){html.ux-a .ua-find{grid-column:1}html.ux-a .wrap>main{grid-column:1}html.ux-a .wrap>aside{grid-column:2;grid-row:1 / span 2}}',
  '@media(max-width:959px){',
  '  .ua-in{padding:8px 12px;gap:8px}',
  '  .ua-cond .cond{gap:8px 12px}',
  '  .ua-cond .cond>div{flex-wrap:nowrap;overflow-x:auto;max-width:100%}.ua-cond .chips{flex-wrap:nowrap}',
  '  .ua-cond #tvpWrap{flex-wrap:wrap!important}',
  '  .ua-tools{flex-wrap:nowrap;overflow-x:auto;justify-content:flex-start;width:100%;padding-bottom:2px;scrollbar-width:none}',
  '  .ua-tools::-webkit-scrollbar{display:none}',
  '  .ua-h{margin:4px 4px 8px}',
  '}',

  /* ===== B안 ===== */
  '.ub-nav{position:sticky;top:var(--uxTop,56px);z-index:40;background:#fff;border-bottom:1px solid var(--line)}',
  '.ub-in{max-width:1180px;margin:0 auto;padding:8px 16px;display:flex;gap:6px;align-items:stretch}',
  '@media(min-width:1500px){.ub-in{max-width:1480px}}',
  '.ub-nav button[data-st]{flex:1;display:flex;align-items:center;gap:10px;text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 12px;cursor:pointer;min-width:0;font:inherit;color:#334155}',
  '.ub-nav button[data-st] i{font-style:normal;flex:none;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12.5px;font-weight:800;background:#eef1f5;color:#475569}',
  '.ub-nav button[data-st] span{display:flex;flex-direction:column;min-width:0}',
  '.ub-nav button[data-st] b{font-size:14px;line-height:1.2}.ub-nav button[data-st] b em{font-style:normal}',
  '.ub-nav button[data-st] small{font-size:12px;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-height:15px}',
  '.ub-nav button[data-st].done i{background:#1f2937;color:#fff}',
  '.ub-nav button[data-st].on{border-color:#1d4ed8;background:#f5f8ff;box-shadow:inset 0 -3px 0 #1d4ed8}',
  '.ub-nav button[data-st].on i{background:#1d4ed8;color:#fff}',
  '.ub-nav button[data-st].off{opacity:.5}',
  '.ub-nav button[data-st="4"] small{color:#0f172a;font-weight:800;font-size:13px}',
  '.ub-tool{position:relative;flex:none;display:flex}',
  '.ub-tb{border:1px solid var(--line);background:#fff;border-radius:10px;padding:0 14px;font:inherit;font-weight:700;font-size:13.5px;color:#334155;cursor:pointer}',
  '.ub-menu{display:none;position:absolute;right:0;top:calc(100% + 6px);background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px;box-shadow:0 10px 30px rgba(15,23,42,.12);flex-direction:column;gap:4px;min-width:180px;z-index:60}',
  '.ub-nav.mopen .ub-menu{display:flex}',
  '.ub-menu .care-tab{border:0!important;text-align:left;font-size:14px!important;padding:9px 12px!important}',
  '.ub-menu .care-tab:hover{background:#f1f5f9!important}',
  'html.ux-b [data-us]{display:none!important}',
  'html.ux-b[data-step="1"] [data-us="1"],html.ux-b[data-step="2"] [data-us="2"],html.ux-b[data-step="3"] [data-us="3"],html.ux-b[data-step="4"] [data-us="4"]{display:block!important}',
  'html.ux-b [data-us][style*="display: none"],html.ux-b [data-us][style*="display:none"]{display:none!important}',
  'html.ux-b .card{border-radius:12px}',
  '.ub-foot{display:flex;justify-content:space-between;gap:10px;margin:6px 0 20px}',
  '.ub-foot button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:12px 18px;font:inherit;font-weight:700;font-size:15px;cursor:pointer;color:#334155}',
  '.ub-foot .ub-nx{background:#1d4ed8;border-color:#1d4ed8;color:#fff;margin-left:auto}',
  'html.ux-b[data-step="1"] #secCond .cond{grid-template-columns:1fr}',
  'html.ux-b[data-step="1"] #secCond .chip{padding:12px 18px;font-size:15px}',
  /* 견적 단계: PC는 견적을 가운데 크게 */
  '@media(min-width:960px){',
  '  html.ux-b[data-step="4"] .wrap{grid-template-columns:minmax(0,1fr) 460px}',
  '  html.ux-b[data-step="4"] .wrap>main{order:2}',
  '  html.ux-b[data-step="4"] .wrap>aside{order:1}',
  '  html.ux-b #secSum{top:136px}',
  '}',
  '@media(max-width:959px){',
    '  .ub-in{padding:6px 8px;gap:4px}',
  '  .ub-nav button[data-st]{padding:7px 6px;gap:5px;flex:1 1 0;justify-content:center}',
  '  .ub-nav button[data-st] b em{display:none}.ub-nav button[data-st] b::after{content:attr(data-m)}',
  '  .ub-nav button[data-st] i{width:20px;height:20px;font-size:11px}',
  '  .ub-nav button[data-st] b{font-size:12.5px}.ub-nav button[data-st] small{font-size:10.5px;max-width:84px}',
  '  .ub-nav button[data-st] small{display:none}',
  '  .ub-tb{padding:0 10px;font-size:12.5px}',
  '  html.ux-b:not([data-step="4"]) .wrap>aside{display:none}',
  '  html.ux-b[data-step="4"] .wrap>aside{order:-1}',
  '}'
  ].join('\n');}
})();
