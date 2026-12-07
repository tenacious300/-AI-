/* 삼성 '고객 조건' 화면: 구독 계산기 / 다품목 계산기 메뉴 (2026-12-05, 테스트 시안 D → 정식)
   - 화면 모양만 바꿈. 새 버튼은 원래 버튼(#buyType · #custType)을 대신 눌러 줌 → 계산 · id 그대로
   - 정책 문구 · 금액은 원래 화면이 그린 것(#autoMsg · #tvpWrap)을 그대로 보여 줌 (카드 설명은 그 문구에서 가져온 말만)
   - 테스트의 다른 새 화면 시안(?ui=new · ?ui=t)이 켜져 있으면 손대지 않음 */
(function(){
  try{if(/[?&]ui=(new|t)(&|$)/.test(location.search)||(window.TEST_MODE&&!/[?&]ui=0(&|$)/.test(location.search)&&localStorage.getItem('ssNew')==='new'))return;}catch(e){}
  var H=document.documentElement;
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  H.classList.add('cx-d');

  var CSS=''
  /* ===== D: 구독 계산기 / 다품목 계산기 메뉴 나누기 ===== */
  /* 구독 / 다품목 메뉴 (고객 유형 바로 위) */
  +'.cx-d #secCond>h2{display:none}.cx-d .cx-menu{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}'
  +'.cx-d .cx-menu button{--c:#3182f6;--cs:#e8f3ff;--cd:#1b64da;border:2px solid var(--c);background:var(--cs);border-radius:14px;padding:12px 14px;font-size:16.5px;font-weight:800;color:var(--cd);cursor:pointer;line-height:1.25;display:flex;align-items:center;justify-content:center;gap:10px;text-align:left;transition:transform .08s,box-shadow .12s,background .12s;box-shadow:0 2px 0 var(--c)}'
  +'.cx-d .cx-menu button[data-m="lump"]{--c:#0d9488;--cs:#e6f7f5;--cd:#0f766e}'
  +'.cx-d .cx-menu button:hover{filter:brightness(.97)}.cx-d .cx-menu button:active{transform:translateY(2px);box-shadow:none}'
  +'.cx-d .cx-menu .mi{font-size:24px;line-height:1}.cx-d .cx-menu small{display:block;font-size:12px;font-weight:600;color:var(--cd);opacity:.8;margin-top:2px}'
  +'.cx-d .cx-menu .bd{min-width:22px;height:22px;padding:0 7px;border-radius:99px;background:var(--c);color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;margin-left:2px}.cx-d .cx-menu .bd:empty{display:none}'
  +'.cx-d .cx-menu button.on{background:var(--c);color:#fff;box-shadow:0 6px 16px -4px var(--c)}.cx-d .cx-menu button.on small{color:#fff;opacity:.9}.cx-d .cx-menu button.on .bd{background:#fff;color:var(--c)}'
  +'.cx-d .cx-menu button.on::after{content:"선택됨";font-size:11px;font-weight:800;background:rgba(255,255,255,.25);border-radius:99px;padding:2px 8px;margin-left:2px}'
  +'@media(max-width:620px){.cx-d .cx-menu{gap:8px;margin:0 0 12px}.cx-d .cx-menu button{padding:10px 8px;font-size:15px;gap:7px}.cx-d .cx-menu .mi{display:none}.cx-d .cx-menu small{font-size:11px;white-space:nowrap}.cx-d .cx-menu button.on::after{display:none}}'
  /* 섹션 안 */
  +'.cx-d #buyWrapX>.lbl:not(.cx-l){display:none}.cx-d #buyType{display:none}.cx-d #custWrap{display:none!important}'
  +'.cx-d #secCond .cond{display:flex;flex-direction:column;gap:12px}.cx-d #buyWrapX{order:1}.cx-d #tvpWrap{order:3}'
  +'.cx-d #secCond .cond>.mbox{margin:0}.cx-d #buyWrapX{border:0;padding:0;box-shadow:none;background:none}'
  +'.cx-d #buyWrapX>.cx-l{margin:20px 0 8px!important;display:flex;align-items:center;gap:6px}.cx-d.cx-sub #buyWrapX>.cx-l1,.cx-d.cx-lump #buyWrapX>.cx-l2{margin-top:0!important}'
  +'.cx-d .cx-l .tg{font-size:11px;font-weight:800;color:#fff;background:var(--tp,#3182f6);border-radius:5px;padding:1px 6px}'
  +'.cx-d.cx-sub #tvpWrap{display:none!important}.cx-d.cx-sub #buyWrapX>.cx-seg2,.cx-d.cx-sub #buyWrapX>.cx-l2{display:none!important}'
  +'.cx-d.cx-lump1 #buyWrapX>.cx-seg1,.cx-d.cx-lump1 #buyWrapX>.cx-l1,.cx-d.cx-lump1 #autoMsg{display:none!important}'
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
  +'.cx-d #secLump #tvpWrap{margin:10px 0!important}'
  +'.cx-d .cx-dd{display:inline-block;margin:0 6px;padding:1px 7px;border-radius:6px;background:#ea580c;color:#fff;font-size:11.5px;font-weight:800;vertical-align:1px}'
  +'.cx-d #tvpOpt{margin-top:8px;padding-top:8px;border-top:1px dashed #fed7aa}';

  function go(){
    var sec=$('#secCond');if(!sec||!$('#buyType')||!$('#custType'))return;
    var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
    var buyWrap=$('#buyType').parentNode;buyWrap.id='buyWrapX';
    {
      var per=$('#tvpPer'),dd=document.createElement('span');dd.className='cx-dd';per.parentNode.insertBefore(dd,per);
      var upd=function(){var t=per.textContent||'',mm=/~\s*(\d{1,2})\/(\d{1,2})/.exec(t);if(!mm){dd.style.display='none';return;}
        var n=new Date(),e=new Date(n.getFullYear(),+mm[1]-1,+mm[2]);if(e<new Date(n.getFullYear(),n.getMonth(),n.getDate())-200*864e5)e.setFullYear(e.getFullYear()+1);
        var d=Math.round((e-new Date(n.getFullYear(),n.getMonth(),n.getDate()))/864e5);dd.style.display=d<0?'none':'';dd.textContent=d===0?'오늘 마감':'D-'+d;};
      new MutationObserver(upd).observe(per,{childList:true,characterData:true,subtree:true});upd();
    }
    {
      var cl=function(s){var e=$(s);if(e)e.click();},bv0=function(){return (($('#buyType .chip.on')||{}).dataset||{}).v||'sub';};
      var menu=document.createElement('div');menu.className='cx-menu';
      menu.innerHTML='<button data-m="sub"><span class="mi">🗓</span><span>구독 계산기 <span class="bd" id="cxBdS"></span><small>월 구독료 견적</small></span></button>'
        +'<button data-m="lump"><span class="mi">🧾</span><span>다품목 계산기 <span class="bd" id="cxBdL"></span><small>일시불 · 일시불 + 구독</small></span></button>';
      sec.insertBefore(menu,sec.querySelector('.cond'));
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
      /* 다품목 계산기: 일시불을 위로, 구독(모델 찾기 · 담은 모델 · 제휴카드)은 그 밑으로 — 섹션 자리만 옮기고 번호를 맞춤 */
      var secL=$('#secLump'),anchor=document.createComment('secLump');if(secL)secL.parentNode.insertBefore(anchor,secL);
      var NUMS=[['#secPick',2],['#secCart',3],['#secCard',4]],lumpTop=false;
      var setNum=function(sel,n){var e=$(sel+' .num');if(e&&e.textContent!==String(n))e.textContent=n;};
      var nums=function(){var both=bv0()==='both';NUMS.forEach(function(x){setNum(x[0],x[1]+(lumpTop&&both?1:0));});
        var ph=$('#secPick h2'),pt=ph&&[].filter.call(ph.childNodes,function(n){return n.nodeType===3&&n.textContent.trim();})[0],pw=lumpTop&&both?'구독 모델':'모델 찾기';if(pt&&pt.textContent!==pw)pt.textContent=pw;
        var ln=$('#lumpNum');if(ln&&lumpTop){var want=both?'2':ln.textContent;if(ln.textContent!==want)ln.textContent=want;}};
      var order=function(top){if(!secL)return;lumpTop=top;
        if(top){if(secL.previousElementSibling!==sec)sec.parentNode.insertBefore(secL,sec.nextSibling);}
        else if(anchor.nextSibling!==secL)anchor.parentNode.insertBefore(secL,anchor.nextSibling);
        /* TV 프리미엄 패키지: 다품목 계산기에서는 일시불 ① 결제 수단 바로 밑 (동욱 2026-12-05) */
        var tv=$('#tvpWrap'),pay=$('#lbPay');if(tv&&pay){if(!tv._home){tv._home=document.createComment('tvp');tv.parentNode.insertBefore(tv._home,tv);}
          if(top){if(pay.nextElementSibling!==tv)pay.parentNode.insertBefore(tv,pay.nextSibling);}else if(tv._home.nextSibling!==tv)tv._home.parentNode.insertBefore(tv,tv._home.nextSibling);}
        nums();};
      if($('#lumpNum'))new MutationObserver(nums).observe($('#lumpNum'),{childList:true,characterData:true,subtree:true});
      var badge=function(){var n=function(s){var m=/\d+/.exec(($(s)||{}).textContent||'');return m?m[0]:'';};$('#cxBdS').textContent=n('#cartCnt');$('#cxBdL').textContent=n('#lumpCnt');};
      var sync=function(){var bv=bv0(),cv=(($('#custType .chip.on')||{}).dataset||{}).v||'single';
        if(bv!=='sub')lastLump=bv;var sub=bv==='sub';H.classList.toggle('cx-sub',sub);H.classList.toggle('cx-lump',!sub);H.classList.toggle('cx-lump1',bv==='lump');
        l1.innerHTML=sub?'고객 유형':'같이 담는 구독 상품의 고객 유형 <span class="tg">구독</span>';
        $$('button',menu).forEach(function(b){b.classList.toggle('on',(b.dataset.m==='sub')===sub);});
        $$('button',s1).forEach(function(b){b.classList.toggle('on',b.dataset.c===cv);});
        $$('button',s2).forEach(function(b){b.classList.toggle('on',b.dataset.b===bv);});
        order(!sub);badge();requestAnimationFrame(arrow);};
      var mo=new MutationObserver(sync);mo.observe($('#buyType'),{attributes:true,subtree:true,attributeFilter:['class']});mo.observe($('#custType'),{attributes:true,subtree:true,attributeFilter:['class']});
      ['#cartCnt','#lumpCnt'].forEach(function(s){var e=$(s);if(e)new MutationObserver(badge).observe(e,{childList:true,characterData:true,subtree:true});});
      window.addEventListener('resize',arrow);sync();setTimeout(sync,400);
      /* 다품목 계산기 숨김 (동욱 2026-12-06: 위쪽 '통합 계산기'로 대신) — 지우지 않고 메뉴만 숨기고 구독 계산기로 고정.
         통합 화면 안(?embed=1)에서는 계산 엔진으로 써야 하니 그대로 둠 */
      if(false&&!/[?&]embed=1(&|$)/.test(location.search)){menu.style.display='none';/* 12/7 통합 계산기를 숨겨서 다품목 메뉴 다시 보임 (false→true 면 다시 숨김) */
        var toSub=function(){if(bv0()!=='sub')cl('#buyType .chip[data-v="sub"]');};toSub();setTimeout(toSub,400);setTimeout(toSub,1500);}
    }
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
