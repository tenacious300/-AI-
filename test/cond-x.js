/* 삼성 '1 고객 조건' 영역 시안 (테스트 전용 · 주소에 ?cond=a|b|c|d)
   - 화면 모양만 바꿈. 버튼 · id · 계산은 그대로: 새로 그린 버튼은 원래 버튼(#buyType · #custType)을 대신 눌러 줌
   - 정책 문구 · 금액은 원래 화면이 그린 것(#autoMsg · #tvpWrap)을 그대로 보여 줌 */
(function(){
  if(!window.TEST_MODE)return;
  var m=/[?&]cond=([abcd])(&|$)/.exec(location.search);if(!m)return;
  if(/[?&]ui=(new|t)(&|$)/.test(location.search))return;
  var V=m[1],H=document.documentElement;
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  try{localStorage.setItem('ssNew','0');}catch(e){}
  H.classList.add('cx','cx-'+V);

  var CSS=''
  /* 시안 바꾸기 줄 */
  +'.cx-sw{display:flex;flex-wrap:wrap;gap:4px;align-items:center;margin:-4px 0 12px;font-size:12px}.cx-sw span{font-weight:800;color:#854d0e;background:#fef9c3;border-radius:6px;padding:3px 7px}'
  +'.cx-sw a{padding:3px 9px;border-radius:99px;border:1px solid #e5e7eb;color:#4e5968;text-decoration:none;font-weight:700}.cx-sw a.on{background:#191f28;color:#fff;border-color:#191f28}'
  +'.nx-sw{display:none!important}'
  /* 공통: 세그먼트 컨트롤 */
  +'.cx .sg{display:inline-flex;flex-wrap:nowrap;background:#f2f4f6;border-radius:12px;padding:4px;gap:2px}'
  +'.cx .sg .chip{background:transparent;border:0;border-radius:9px;min-height:38px;padding:8px 16px;font-size:14.5px;color:#4e5968;font-weight:600}'
  +'.cx .sg .chip.on{background:#fff;color:var(--tp,#3182f6);font-weight:800;box-shadow:0 1px 3px rgba(0,0,0,.12)}'
  +'@media(max-width:620px){.cx .sg{display:flex;width:100%}.cx .sg .chip{flex:1;padding:8px 6px;text-align:center}}'

  /* ===== A: 한 줄 압축 ===== */
  +'.cx-a #secCond .cond{display:flex;flex-wrap:wrap;gap:10px 28px;align-items:center}'
  +'.cx-a #secCond .cond>.mbox{border:0;padding:0;box-shadow:none;background:none;display:flex;align-items:center;gap:10px;margin:0}'
  +'.cx-a #secCond .cond>div>.lbl{margin:0!important;white-space:nowrap;font-size:13px}'
  +'.cx-a #buyWrapX{order:1}.cx-a #custWrap{order:2}'
  +'.cx-a #tvpWrap{order:3;flex-basis:100%;flex-wrap:wrap;background:#fff8f1!important;border:1px solid #fed7aa!important;border-radius:12px!important;padding:8px 12px!important;gap:6px 12px!important}'
  +'.cx-a #tvpWrap>.lbl{color:#9a3412;font-size:13px;white-space:normal!important;width:auto!important}.cx-a #tvpPer{display:block;font-size:11.5px}'
  +'.cx-a #tvpBase{flex-wrap:wrap}.cx-a #tvpOpt{margin:0}.cx-a #tvpWrap .chip{min-height:32px;padding:5px 10px;font-size:13px}'
  +'.cx-a #tvpOpt .tl{margin-left:4px}'
  +'.cx-a #autoMsg{margin-top:10px;padding:8px 12px;font-size:12.5px}'
  +'@media(max-width:620px){.cx-a #secCond .cond{gap:10px}.cx-a #secCond .cond>.mbox{width:100%}.cx-a #secCond .cond>div>.lbl{width:56px;white-space:nowrap;font-size:12.5px}.cx-a #secCond .cond>.mbox>.sg{flex:1;width:auto}'
  +'.cx-a #tvpWrap{display:block!important}.cx-a #tvpWrap>.lbl{width:auto!important;margin-bottom:6px!important}.cx-a #tvpPer{display:inline}.cx-a #tvpOpt{margin-top:6px}}'

  /* ===== B: 설명 붙은 선택 카드 ===== */
  +'.cx-b #secCond .cond{display:flex;flex-direction:column;gap:12px}'
  +'.cx-b #buyWrapX{order:1}.cx-b #custWrap{order:2}.cx-b #tvpWrap{order:3}'
  +'.cx-b #secCond .cond>.mbox{border:0;padding:0;box-shadow:none;background:none;margin:0}'
  +'.cx-b #buyType,.cx-b #custType{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}'
  +'.cx-b #buyType .chip,.cx-b #custType .chip{display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;white-space:normal;word-break:keep-all;height:auto;min-height:72px;padding:12px 14px;border-radius:14px;border:1.5px solid #e5e8eb;background:#fff;color:#191f28;font-size:15px;font-weight:800;position:relative}'
  +'.cx-b #buyType .chip::before{content:attr(data-ic);font-size:18px;line-height:1}'
  +'.cx-b #buyType .chip::after,.cx-b #custType .chip::after{content:attr(data-d);font-size:12px;font-weight:500;color:#6b7684;line-height:1.35}'
  +'.cx-b #buyType .chip.on,.cx-b #custType .chip.on{border-color:var(--tp,#3182f6);background:#f2f8ff;color:var(--tp-d,#1b64da);box-shadow:0 0 0 3px rgba(49,130,246,.12)}'
  +'.cx-b #custType .chip.on::before{content:"✓";position:absolute;top:10px;right:12px;width:20px;height:20px;border-radius:50%;background:var(--tp,#3182f6);color:#fff;font-size:12px;display:flex;align-items:center;justify-content:center}'
  +'.cx-b #buyType .chip.on::after,.cx-b #custType .chip.on::after{color:#3b5998}'
  +'.cx-b #custWrap>#autoMsg{margin-bottom:0}.cx-b #autoMsg{position:relative;margin-top:12px;background:#f2f8ff;border:1px solid #cfe2ff}'
  +'.cx-b #autoMsg::before{content:"";position:absolute;top:-7px;left:var(--ax,16%);width:12px;height:12px;background:#f2f8ff;border-left:1px solid #cfe2ff;border-top:1px solid #cfe2ff;transform:rotate(45deg)}'
  +'.cx-b #tvpWrap{border:1px solid #fed7aa!important;background:#fffaf5!important;border-radius:14px!important;padding:12px 14px!important}'
  +'.cx-b #tvpBase::before{content:"① 기본 TV";font-size:12px;font-weight:700;color:#6b7684;align-self:center;margin-right:2px}'
  +'.cx-b #tvpOpt .tl::before{content:"② "}.cx-b #tvpOpt .cmpchk::before{content:"③";font-size:12px;color:#6b7684;margin-right:2px}'
  +'@media(max-width:620px){.cx-b #buyType,.cx-b #custType{gap:6px}.cx-b #buyType .chip,.cx-b #custType .chip{padding:9px 9px;font-size:14px;min-height:0}.cx-b #buyType .chip::after,.cx-b #custType .chip::after{font-size:11px}.cx-b #custType .chip{padding-right:20px}.cx-b #custType .chip.on::before{top:6px;right:5px;width:15px;height:15px;font-size:9px}}'
  +'@media(max-width:620px){.cx #tvpWrap .chip{min-height:34px!important;padding:6px 10px!important;font-size:13px!important}.cx #tvpWrap .cmpchk{font-size:12.5px;padding:4px 8px}}'

  /* ===== C: 왼쪽 제목 · 오른쪽 선택 (표 형식) + 행사 쿠폰 ===== */
  +'.cx-c #secCond .cond{display:flex;flex-direction:column;gap:0}'
  +'.cx-c #buyWrapX{order:1}.cx-c #custWrap{order:2}.cx-c #tvpWrap{order:3}'
  +'.cx-c #secCond .cond>.mbox{border:0;border-bottom:1px solid #f2f4f6;border-radius:0;box-shadow:none;background:none;margin:0;padding:12px 2px;display:grid;grid-template-columns:96px 1fr;align-items:center;gap:6px 12px}'
  +'.cx-c #secCond .cond>div>.lbl{margin:0!important;font-size:14px;color:#333d4b}'
  +'.cx-c #custWrap>#autoMsg{grid-column:2;margin:2px 0 0;padding:8px 12px;font-size:12.5px}'
  +'.cx-c #tvpWrap{margin-top:12px!important;border:1.5px dashed #fb923c!important;border-radius:14px!important;background:#fff8f1!important;padding:12px 14px!important;display:block!important;position:relative}'
  +'.cx-c #tvpWrap[style*="none"]{display:none!important}'
  +'.cx-c #tvpWrap>.lbl{margin:0 0 8px!important;color:#9a3412;font-size:14px}'
  +'.cx-c .sg{justify-self:start}@media(max-width:620px){.cx-c .sg{justify-self:stretch}}'
  +'.cx-c .cx-dd{display:inline-block;margin:0 6px;padding:1px 7px;border-radius:6px;background:#ea580c;color:#fff;font-size:11.5px;font-weight:800;vertical-align:1px}'
  +'.cx-c #tvpBase,.cx-c #tvpOpt{display:flex;flex-wrap:wrap;gap:6px;align-items:center}'
  +'.cx-c #tvpOpt{margin-top:8px;padding-top:8px;border-top:1px dashed #fed7aa}'
  +'@media(max-width:620px){.cx-c #secCond .cond>.mbox{grid-template-columns:1fr;gap:8px}.cx-c #custWrap>#autoMsg{grid-column:1}}'

  /* ===== D: 구독 계산기 / 다품목 계산기 메뉴 나누기 ===== */
  /* 화면 맨 위 메뉴 (붙어 다님) */
  +'.cx-d .cx-menu{position:sticky;top:var(--cxh,0px);z-index:25;display:grid;grid-template-columns:1fr 1fr;gap:6px;background:rgba(242,244,246,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);border-radius:16px;padding:5px;margin:0 0 14px;box-shadow:0 2px 10px rgba(0,0,0,.05)}'
  +'.cx-d .cx-menu button{border:0;background:transparent;border-radius:12px;padding:11px 10px;font-size:16px;font-weight:800;color:#6b7684;cursor:pointer;line-height:1.25;display:flex;align-items:center;justify-content:center;gap:10px;text-align:left}'
  +'.cx-d .cx-menu .mi{font-size:24px;line-height:1}.cx-d .cx-menu small{display:block;font-size:12px;font-weight:600;color:#8b95a1;margin-top:2px}'
  +'.cx-d .cx-menu .bd{min-width:22px;height:22px;padding:0 7px;border-radius:99px;background:#d1d6db;color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;margin-left:2px}.cx-d .cx-menu .bd:empty{display:none}'
  +'.cx-d .cx-menu button.on{background:#fff;color:#191f28;box-shadow:0 1px 4px rgba(0,0,0,.12)}.cx-d .cx-menu button.on small{color:var(--tp,#3182f6)}.cx-d .cx-menu button.on .bd{background:var(--tp,#3182f6)}'
  +'.cx-d .cx-menu button[data-m="lump"].on .bd{background:#0f766e}.cx-d .cx-menu button[data-m="lump"].on small{color:#0f766e}'
  +'@media(max-width:620px){.cx-d .cx-menu{border-radius:14px;margin:0 0 12px}.cx-d .cx-menu button{padding:9px 6px;font-size:15px;gap:7px}.cx-d .cx-menu .mi{font-size:20px}.cx-d .cx-menu small{font-size:11px}}'
  /* 섹션 안 */
  +'.cx-d #buyWrapX>.lbl:not(.cx-l){display:none}.cx-d #buyType{display:none}.cx-d #custWrap{display:none!important}'
  +'.cx-d #secCond .cond{display:flex;flex-direction:column;gap:12px}.cx-d #buyWrapX{order:1}.cx-d #tvpWrap{order:3}'
  +'.cx-d #secCond .cond>.mbox{margin:0}.cx-d #buyWrapX{border:0;padding:0;box-shadow:none;background:none}'
  +'.cx-d #buyWrapX>.cx-l{margin:20px 0 8px!important;display:flex;align-items:center;gap:6px}.cx-d.cx-sub #buyWrapX>.cx-l1,.cx-d.cx-lump #buyWrapX>.cx-l2{margin-top:0!important}'
  +'.cx-d .cx-l .tg{font-size:11px;font-weight:800;color:#fff;background:var(--tp,#3182f6);border-radius:5px;padding:1px 6px}'
  +'.cx-d.cx-sub #tvpWrap{display:none!important}.cx-d.cx-sub .cx-seg2,.cx-d.cx-sub .cx-l2{display:none}'
  +'.cx-d.cx-lump1 .cx-seg1,.cx-d.cx-lump1 .cx-l1,.cx-d.cx-lump1 #autoMsg{display:none!important}'
  /* 선택 카드 */
  +'.cx-d .cx-dseg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.cx-d .cx-dseg.two{grid-template-columns:repeat(2,1fr)}'
  +'.cx-d .cx-dseg button{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;border:1.5px solid #e5e8eb;background:#fff;border-radius:14px;padding:12px 34px 12px 14px;cursor:pointer;word-break:keep-all;font-size:15.5px;font-weight:800;color:#333d4b;line-height:1.3}'
  +'.cx-d .cx-dseg button small{font-size:12px;font-weight:500;color:#6b7684;line-height:1.35}'
  +'.cx-d .cx-dseg button::after{content:"";position:absolute;top:12px;right:12px;width:18px;height:18px;border-radius:50%;border:1.5px solid #d1d6db;box-sizing:border-box}'
  +'.cx-d .cx-dseg button.on{border-color:var(--tp,#3182f6);background:#f2f8ff;color:var(--tp-d,#1b64da);box-shadow:0 0 0 3px rgba(49,130,246,.12)}.cx-d .cx-dseg button.on small{color:#3b5998}'
  +'.cx-d .cx-dseg button.on::after{border:0;background:var(--tp,#3182f6) url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M4 8.5l2.5 2.5L12 5.5%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/14px no-repeat}'
  +'.cx-d .cx-seg2 button.on{border-color:#0f766e;background:#f0fdfa;color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.12)}.cx-d .cx-seg2 button.on small{color:#115e59}.cx-d .cx-seg2 button.on::after{background-color:#0f766e}'
  +'.cx-d .cx-dseg .pp{font-size:10.5px;font-weight:800;color:#4e5968;background:#f2f4f6;border-radius:5px;padding:1px 5px;margin-left:4px;vertical-align:1px}'
  +'@media(max-width:620px){.cx-d .cx-dseg{gap:6px}.cx-d .cx-dseg button{padding:10px 8px 10px 10px;font-size:14px}.cx-d .cx-dseg button small{font-size:11px}.cx-d .cx-dseg button::after{top:7px;right:7px;width:15px;height:15px;background-size:11px}.cx-d .cx-seg1 button{padding-top:26px}.cx-d .cx-dseg .pp{display:none}}'
  /* 정책 안내 말풍선 */
  +'.cx-d #autoMsg{position:relative;margin-top:12px;background:#f2f8ff;border:1px solid #cfe2ff}'
  +'.cx-d #autoMsg::before{content:"";position:absolute;top:-7px;left:var(--ax,16%);width:12px;height:12px;background:#f2f8ff;border-left:1px solid #cfe2ff;border-top:1px solid #cfe2ff;transform:rotate(45deg)}'
  /* TV 프리미엄 쿠폰 */
  +'.cx-d #tvpWrap{border:1.5px dashed #fb923c!important;border-radius:14px!important;background:#fff8f1!important;padding:12px 14px!important;box-shadow:none!important}'
  +'.cx-d #tvpWrap>.lbl{margin:0 0 8px!important;color:#9a3412;font-size:14px}'
  +'.cx-d .cx-dd{display:inline-block;margin:0 6px;padding:1px 7px;border-radius:6px;background:#ea580c;color:#fff;font-size:11.5px;font-weight:800;vertical-align:1px}'
  +'.cx-d #tvpOpt{margin-top:8px;padding-top:8px;border-top:1px dashed #fed7aa}'

  function go(){
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var sec=$('#secCond');if(!sec)return;
    var buyWrap=$('#buyType').parentNode;buyWrap.id='buyWrapX';
    /* 시안 바꾸기 */
    var sw=document.createElement('div');sw.className='cx-sw';
    var L=[['0','지금 화면'],['a','A 한 줄'],['b','B 설명 카드'],['c','C 표 + 행사 쿠폰'],['d','D 구독 · 다품목 메뉴']];
    sw.innerHTML='<span>🧪 고객 조건 시안</span>'+L.map(function(x){return '<a href="?'+(x[0]==='0'?'':'cond='+x[0])+'" class="'+(x[0]===V?'on':'')+'">'+x[1]+'</a>';}).join('');
    sec.insertBefore(sw,sec.querySelector('.cond'));

        if(V==='a'||V==='c'){$('#buyType').classList.add('sg');$('#custType').classList.add('sg');}
    if(V==='b'){
      var D={sub:['🗓','월 구독료로 견적'],lump:['💳','판매가 · 캐시백으로 견적'],both:['🧾','일시불 · 구독 함께 견적'],
             single:['','단건 정책'],combo:['','2품목 이상 · 다품목 할인 · 스마트 패키지'],exist:['','이미 구독 중인 고객 · 추가 구독할인']};
      $$('#buyType .chip,#custType .chip').forEach(function(b){var d=D[b.dataset.v];if(d){b.setAttribute('data-ic',d[0]);b.setAttribute('data-d',d[1]);}});
      $('#custWrap').appendChild($('#autoMsg'));
      var arrow=function(){var o=$('#custType .chip.on'),am=$('#autoMsg');if(!o||!am)return;var r=am.getBoundingClientRect(),c=o.getBoundingClientRect();
        if(r.width)am.style.setProperty('--ax',Math.max(8,c.left+c.width/2-r.left-6)+'px');};
      new MutationObserver(arrow).observe($('#custType'),{attributes:true,subtree:true,attributeFilter:['class']});
      window.addEventListener('resize',arrow);setTimeout(arrow,300);
    }
    if(V==='c')$('#custWrap').appendChild($('#autoMsg'));
    if(V==='c'||V==='d'){
      var per=$('#tvpPer'),dd=document.createElement('span');dd.className='cx-dd';per.parentNode.insertBefore(dd,per);
      var upd=function(){var t=per.textContent||'',mm=/~\s*(\d{1,2})\/(\d{1,2})/.exec(t);if(!mm){dd.style.display='none';return;}
        var n=new Date(),e=new Date(n.getFullYear(),+mm[1]-1,+mm[2]);if(e<new Date(n.getFullYear(),n.getMonth(),n.getDate())-200*864e5)e.setFullYear(e.getFullYear()+1);
        var d=Math.round((e-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);dd.style.display=d<0?'none':'';dd.textContent=d===0?'오늘 마감':'D-'+d;};
      new MutationObserver(upd).observe(per,{childList:true,characterData:true,subtree:true});upd();
    }
    if(V==='d'){
      var main=sec.parentNode,cl=function(s){var e=$(s);if(e)e.click();},bv0=function(){return (($('#buyType .chip.on')||{}).dataset||{}).v||'sub';};
      var menu=document.createElement('div');menu.className='cx-menu';
      menu.innerHTML='<button data-m="sub"><span class="mi">🗓</span><span>구독 계산기 <span class="bd" id="cxBdS"></span><small>월 구독료 견적</small></span></button>'
        +'<button data-m="lump"><span class="mi">🧾</span><span>다품목 계산기 <span class="bd" id="cxBdL"></span><small>일시불 · 일시불 + 구독</small></span></button>';
      main.insertBefore(menu,main.firstChild);
      var hd=$('header.top'),fixH=function(){var c=hd&&getComputedStyle(hd);H.style.setProperty('--cxh',(c&&(c.position==='sticky'||c.position==='fixed')?hd.offsetHeight+6:6)+'px');};fixH();window.addEventListener('resize',fixH);
      /* 섹션 제목: 탭에 맞게 */
      var h2=sec.querySelector('h2'),tn=[].filter.call(h2.childNodes,function(n){return n.nodeType===3&&n.textContent.trim();})[0];
      /* 선택 카드 (설명은 아래 안내 문구에서 가져온 말만) */
      var CN={single:['신규 (단건)','단건 정책'],combo:['신규 결합','2품목 이상 · 다품목 할인 · 스마트 패키지'],exist:['기존 구독','이미 구독 중인 고객 · 추가 구독할인']};
      var l2=document.createElement('div');l2.className='lbl cx-l cx-l2';l2.textContent='구매 방식';
      var s2=document.createElement('div');s2.className='cx-dseg two cx-seg2';
      s2.innerHTML='<button data-b="lump">일시불만<small>판매가 · 캐시백으로 견적</small></button><button data-b="both">일시불 + 구독<small>일시불 · 구독 함께 견적</small></button>';
      var l1=document.createElement('div');l1.className='lbl cx-l cx-l1';
      var s1=document.createElement('div');s1.className='cx-dseg cx-seg1';
      s1.innerHTML=['single','combo','exist'].map(function(c){return '<button data-c="'+c+'">'+CN[c][0]+'<small>'+CN[c][1]+'</small></button>';}).join('');
      var am=$('#autoMsg');
      [l2,s2,l1,s1,am].forEach(function(e){buyWrap.appendChild(e);});
      var lastLump='lump';
      menu.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;
        if(b.dataset.m==='sub'){if(bv0()!=='sub')cl('#buyType .chip[data-v="sub"]');}else if(bv0()==='sub')cl('#buyType .chip[data-v="'+lastLump+'"]');});
      s1.addEventListener('click',function(e){var b=e.target.closest('[data-c]');if(b)cl('#custType .chip[data-v="'+b.dataset.c+'"]');});
      s2.addEventListener('click',function(e){var b=e.target.closest('[data-b]');if(b)cl('#buyType .chip[data-v="'+b.dataset.b+'"]');});
      var arrow=function(){var o=$('button.on',s1);if(!o||!am)return;var r=am.getBoundingClientRect(),c=o.getBoundingClientRect();if(r.width&&c.width)am.style.setProperty('--ax',Math.max(8,c.left+c.width/2-r.left-6)+'px');};
      var badge=function(){var n=function(s){var m=/\d+/.exec(($(s)||{}).textContent||'');return m?m[0]:'';};$('#cxBdS').textContent=n('#cartCnt');$('#cxBdL').textContent=n('#lumpCnt');};
      var sync=function(){var bv=bv0(),cv=(($('#custType .chip.on')||{}).dataset||{}).v||'single';
        if(bv!=='sub')lastLump=bv;var sub=bv==='sub';H.classList.toggle('cx-sub',sub);H.classList.toggle('cx-lump',!sub);H.classList.toggle('cx-lump1',bv==='lump');
        if(tn)tn.textContent=sub?'구독 고객 조건':'다품목 구매 조건';
        l1.innerHTML=sub?'고객 유형':'같이 담는 구독 상품의 고객 유형 <span class="tg">구독</span>';
        $$('button',menu).forEach(function(b){b.classList.toggle('on',(b.dataset.m==='sub')===sub);});
        $$('button',s1).forEach(function(b){b.classList.toggle('on',b.dataset.c===cv);});
        $$('button',s2).forEach(function(b){b.classList.toggle('on',b.dataset.b===bv);});
        badge();requestAnimationFrame(arrow);};
      var mo=new MutationObserver(sync);mo.observe($('#buyType'),{attributes:true,subtree:true,attributeFilter:['class']});mo.observe($('#custType'),{attributes:true,subtree:true,attributeFilter:['class']});
      ['#cartCnt','#lumpCnt'].forEach(function(s){var e=$(s);if(e)new MutationObserver(badge).observe(e,{childList:true,characterData:true,subtree:true});});
      window.addEventListener('resize',arrow);sync();setTimeout(sync,400);
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
