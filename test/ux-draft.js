/* 삼성 계산기 새 화면 (A안: 한 화면 작업대)
   - 계산 · 정책 코드는 건드리지 않고, 이미 있는 화면 조각(같은 id)을 옮기고 모양만 바꿈
   - 기본은 새 화면, 주소 뒤 ?ui=0 이면 예전 화면 (테스트에서 비교용)
   - 고른 시안은 이 기기에 기억 (localStorage uxDraft) */
(function(){
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var mk=function(tag,cls,html){var e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e;};
  var qs=new URLSearchParams(location.search).get('ui');
  try{if(qs==='0'||qs==='a')localStorage.setItem('uxDraft',qs);}catch(e){}
  var mode='a';try{if(localStorage.getItem('uxDraft')==='0')mode=null;}catch(e){}

  /* 시안 바꾸기 (테스트 화면에만) */
  if(window.TEST_MODE){
    var sw=mk('div','ux-sw','<span>화면 시안</span>'+[['a','새 화면'],['0','예전 화면']].map(function(x){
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

  layoutA();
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
    cardQuick(cart);
  }

  /* 구독 제휴카드 빠른 선택: 담은 모델 바로 아래에서 전월실적 · 카드를 고름
     (아래 제휴카드 칸의 버튼을 대신 눌러 주기만 해서 계산 · 추천 규칙은 그대로) */
  function cardQuick(after){
    var sc=$('#secCard');if(!sc||!after)return;
    var box=mk('section','card ux-cq');box.style.display='none';after.parentNode.insertBefore(box,after.nextSibling);
    var T=function(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';};
    var tm=null,draw=function(){
      var n=$$('#cart .item').length;
      if(sc.style.display==='none'||!n){box.style.display='none';return;}
      box.style.display='';
      var multi=$('#multiOn')&&$('#multiOn').checked;
      var us=$$('#usage button').map(function(b){return '<button type="button" class="chip sm'+(b.classList.contains('on')?' on':'')+'" data-qu="'+b.dataset.v+'">'+T(b)+'</button>';}).join('');
      var rows=$$('#cardInfo .cx[data-cx]').map(function(c){
        var id=c.dataset.cx,nm=T($('.cx-n',c)).replace(/^BEST\s*/,''),best=!!$('.cx-best',c),sel=c.classList.contains('sel');
        var r=$('.cx-r',c),v=r?T($('b',r)):'',sm=r?$$('small',r).map(T):[];
        var no=v==='할인 없음',tot=no?(sm[sm.length-1]||''):(sm.filter(function(x){return /계약기간/.test(x);})[0]||'');
        return '<button type="button" class="cq-r'+(sel?' sel':'')+'" data-qc="'+id+'"><span class="cq-n">'+(best?'<i>BEST</i>':'')+nm+'</span>'
          +'<span class="cq-v'+(no?' no':'')+'">'+(no?'할인 없음':'월 '+v)+'</span><span class="cq-t">'+tot+'</span><span class="cq-a">'+(sel?'✓ 적용 중':'적용')+'</span></button>';}).join('');
      box.innerHTML='<div class="cq-h"><b>구독 제휴카드</b><span>담은 모델 기준 · 혜택 큰 순</span><a href="#secCard" class="cq-more">카드 자세히 ↓</a></div>'
        +'<div class="cq-u"><span class="cq-l">전월실적</span><div class="chips">'+us+'</div></div>'
        +(multi?'<div class="cq-multi">카드 여러 장 나눠 결제 중이에요. 아래 제휴카드 칸에서 모델별로 골라 주세요.</div>':'<div class="cq-list">'+rows+'</div>');
    };
    var soon=function(){clearTimeout(tm);tm=setTimeout(draw,60);};
    new MutationObserver(soon).observe(sc,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style']});
    new MutationObserver(soon).observe($('#cart'),{childList:true});
    box.addEventListener('click',function(e){
      var u=e.target.closest('[data-qu]');if(u){var b=$('#usage [data-v="'+u.dataset.qu+'"]');if(b)b.click();return;}
      var c=e.target.closest('[data-qc]');if(c){var a=$('#secCard [data-cxs="'+c.dataset.qc+'"]');if(a)a.click();return;}
      var m=e.target.closest('.cq-more');if(m){e.preventDefault();sc.scrollIntoView({behavior:'smooth',block:'start'});}
    });
    draw();
  }

  function CSS(){return [
  /* 시안 바꾸기 */
  '.ux-sw{position:fixed;left:12px;bottom:12px;z-index:300;display:flex;align-items:center;gap:2px;background:#111827;color:#cbd5e1;border-radius:10px;padding:4px;font-size:12px;font-weight:700;box-shadow:0 4px 14px rgba(0,0,0,.18)}',
  '.ux-sw span{padding:0 8px 0 6px}.ux-sw a{color:#e5e7eb;text-decoration:none;padding:6px 10px;border-radius:7px}.ux-sw a.on{background:#fff;color:#111827}',
  '@media(max-width:959px){.ux-sw{position:static;border-radius:0;justify-content:center;box-shadow:none;font-size:12px}.ux-sw a{padding:5px 10px}}',
  '@media print{.ux-sw,.ua-bar,.ux-lpick,.ux-tvp{display:none!important}}',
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
  /* 제휴카드 빠른 선택 */
  '.ux-cq{padding:14px 16px}',
  '.ux-cq .cq-h{display:flex;align-items:baseline;gap:8px;margin-bottom:10px}.ux-cq .cq-h b{font-size:16px}.ux-cq .cq-h span{font-size:12px;color:var(--sub)}',
  '.ux-cq .cq-more{margin-left:auto;font-size:12.5px;color:var(--sub);text-decoration:none;font-weight:700;white-space:nowrap}',
  '.ux-cq .cq-u{display:flex;align-items:center;gap:8px;margin-bottom:10px}.ux-cq .cq-l{font-size:12px;color:var(--sub);font-weight:700;white-space:nowrap}',
  '.ux-cq .cq-u .chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;gap:5px}.ux-cq .cq-u .chip{flex:none;padding:5px 10px;font-size:13px;min-height:32px}',
  '.ux-cq .cq-list{display:grid;grid-template-columns:1fr;gap:6px}',
  '@media(min-width:1500px){.ux-cq .cq-list{grid-template-columns:1fr 1fr}}',
  '.ux-cq .cq-r{display:grid;grid-template-columns:minmax(0,1fr) auto auto;grid-template-rows:auto auto;column-gap:10px;align-items:center;text-align:left;border:1px solid var(--line);background:#fff;border-radius:10px;padding:8px 10px;cursor:pointer;font:inherit;color:var(--ink)}',
  '.ux-cq .cq-r:hover{border-color:#94a3b8}',
  '.ux-cq .cq-r.sel{border-color:#047857;background:#f0fdf6;box-shadow:inset 3px 0 0 #047857}',
  '.ux-cq .cq-n{font-size:13.5px;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ux-cq .cq-n i{font-style:normal;font-size:10px;font-weight:900;background:#facc15;color:#422006;border-radius:4px;padding:1px 5px;margin-right:5px;vertical-align:1px}',
  '.ux-cq .cq-v{font-size:14px;font-weight:800;color:#0f172a;white-space:nowrap}.ux-cq .cq-v.no{color:var(--sub);font-weight:600;font-size:12.5px}',
  '.ux-cq .cq-t{grid-column:1/3;grid-row:2;font-size:11.5px;color:var(--sub)}',
  '.ux-cq .cq-a{grid-column:3;grid-row:1/3;font-size:12.5px;font-weight:800;color:#fff;background:#1d4ed8;border-radius:8px;padding:6px 10px;white-space:nowrap}',
  '.ux-cq .cq-r.sel .cq-a{background:none;color:#047857;padding:6px 0}',
  '.ux-cq .cq-multi{font-size:13px;color:var(--sub)}',
  '@media(max-width:600px){.ux-cq{padding:12px}.ux-cq .cq-h span{display:none}}',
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
  '@media(min-width:1280px) and (max-width:1499px){html.ux-a .wrap{grid-template-columns:360px minmax(0,1fr) 340px}}',
  '@media(min-width:1700px){html.ux-a #cart{display:grid;grid-template-columns:1fr 1fr;gap:12px;align-items:start}html.ux-a #cart>*{margin:0!important}html.ux-a #cart>.empty{grid-column:1/-1}}',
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

  ].join('\n');}
})();
