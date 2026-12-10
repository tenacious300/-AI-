/* 💡 개선요청 버튼 + 🟢 실시간 접속자 — 코웨이 · 시스템에어컨 화면용 (삼성 · LG · 쿠쿠와 같은 서버 sendFeedback/myFeedback · 같은 Firebase online/)
   화면에 #meBtn 이 있고 #fbBtn / #liveBtn 이 아직 없을 때만 붙임. 브랜드 = 주소 ?b=cw · ?b=sac (sac → '시스템에어컨'으로 기록) */
(function(){
  if(window.__topx)return;window.__topx=1;
  var cs=document.currentScript,bq=cs&&/[?&]b=([a-z]+)/.exec(cs.src),BRAND=window.TOPX_BRAND||({cw:'cw',sac:'시스템에어컨'})[bq&&bq[1]]||'',KINDS=['불편한 점','오류 신고','새 기능','계산 확인','기타'],ST={'접수':'s0','검토중':'s1','반영완료':'s2','보류':'s3'};
  var $=function(q){return document.querySelector(q);},E=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var emp=function(){try{var e=sessionStorage.getItem('calcEmpS')||localStorage.getItem('calcEmp')||localStorage.getItem('sacEmp')||'';return /^[0-9]{6}$/.test(e)?e:'';}catch(x){return '';}};
  var call=function(fn,arg){if(!window.API_URL)return Promise.reject('no');return fetch(window.API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({fn:fn,arg:arg})}).then(function(r){return r.json();}).then(function(j){if(j.__err)throw j.__err;return j.r;});};
  var tst=function(m){if(window.toast){try{window.toast(m);return;}catch(e){}}var t=$('#toast');if(!t){alert(m);return;}t.textContent=m;t.classList.add('on');clearTimeout(tst.t);tst.t=setTimeout(function(){t.classList.remove('on');},1800);};
  var seen=function(){try{return JSON.parse(localStorage.getItem('fbSeen')||'{}');}catch(e){return {};}};
  var css='#liveBtn.tx-live{display:inline-flex;align-items:center;gap:6px;background:#F2F4F6;color:#4E5968;border:0;border-radius:99px;padding:6px 11px;font-size:12.5px;font-weight:700;cursor:default;white-space:nowrap}'
   +'#liveBtn .ld{width:7px;height:7px;border-radius:50%;background:#22c55e;animation:txp 2s infinite}#liveBtn.off .ld{background:#9ca3af;animation:none}@keyframes txp{0%{box-shadow:0 0 0 0 rgba(34,197,94,.5)}70%{box-shadow:0 0 0 7px rgba(34,197,94,0)}100%{box-shadow:0 0 0 0 rgba(34,197,94,0)}}'
   +'#fbBtn.tx-fb{background:#FFF4D6;color:#8A5A00;border:0;border-radius:99px;padding:6px 11px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap;position:relative}#fbBtn.tx-fb:hover{background:#FFEBB0}'
   +'#fbBtn .dot{position:absolute;top:-3px;right:-3px;width:9px;height:9px;border-radius:50%;background:#F04452;display:none}#fbBtn.new .dot{display:block}'
   +'@media(max-width:600px){#fbBtn .t,#liveBtn .lt{display:none}#fbBtn.tx-fb,#liveBtn.tx-live{padding:5px 8px}}'
   +'#fbModal{position:fixed;inset:0;background:rgba(0,23,51,.4);-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);z-index:95;display:none;align-items:flex-start;justify-content:center;padding:60px 14px 20px;overflow:auto}#fbModal.on{display:flex}'
   +'#fbModal .fb-box{background:#fff;border-radius:24px;max-width:480px;width:100%;padding:20px;box-shadow:0 24px 60px rgba(0,23,51,.2);color:#191F28;text-align:left}'
   +'#fbModal h3{margin:0 0 4px;font-size:18px;display:flex;justify-content:space-between;align-items:center}#fbModal h3 button{border:0;background:#F2F4F6;border-radius:50%;width:32px;height:32px;cursor:pointer;font-size:16px;color:#6B7684}'
   +'.fb-sub{font-size:13px;color:#6B7684;margin:2px 0 12px;line-height:1.55}.fb-kinds{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}'
   +'.fb-kinds button{border:1.5px solid #E5E8EB;background:#fff;border-radius:99px;padding:6px 12px;font:inherit;font-size:13px;font-weight:700;color:#4E5968;cursor:pointer}.fb-kinds button.on{background:#0f766e;border-color:#0f766e;color:#fff}'
   +'.fb-ta{width:100%;box-sizing:border-box;min-height:120px;border:0;background:#F2F4F6;border-radius:14px;padding:12px 14px;font:inherit;font-size:15px;line-height:1.5;resize:vertical}.fb-ta:focus{outline:0;background:#fff;box-shadow:0 0 0 2px #0f766e}'
   +'.fb-cnt{text-align:right;font-size:11.5px;color:#6B7684;margin-top:4px}.fb-send{width:100%;margin-top:10px;border:0;border-radius:14px;background:#0f766e;color:#fff;font:inherit;font-weight:800;font-size:15px;padding:13px;cursor:pointer}.fb-send:disabled{opacity:.6}'
   +'.fb-my{margin-top:18px;border-top:1px solid #E5E8EB;padding-top:14px}.fb-my h4{margin:0 0 8px;font-size:14px;display:flex;justify-content:space-between;align-items:center}.fb-my h4 small{font-weight:500;color:#6B7684;font-size:12px}'
   +'.fb-it{background:#F9FAFB;border-radius:14px;padding:11px 13px;margin-bottom:8px}.fb-ih{display:flex;gap:6px;align-items:center;font-size:12px;color:#6B7684}.fb-ih .k{font-weight:800;color:#333D4B}.fb-ih time{margin-left:auto}'
   +'.fb-st{font-size:11.5px;font-weight:800;border-radius:6px;padding:2px 7px}.fb-st.s0{background:#F2F4F6;color:#4E5968}.fb-st.s1{background:#E8F3FF;color:#1B64DA}.fb-st.s2{background:#E5F8EF;color:#087A48}.fb-st.s3{background:#FFF4D6;color:#8A5A00}'
   +'.fb-tx{font-size:14px;margin-top:6px;white-space:pre-wrap;word-break:break-all;line-height:1.5}.fb-rp{margin-top:8px;background:#fff;border-left:3px solid #0f766e;border-radius:0 10px 10px 0;padding:8px 10px;font-size:13.5px;white-space:pre-wrap;line-height:1.5}.fb-rp b{display:block;font-size:12px;color:#0f766e;margin-bottom:2px}'
   +'.fb-empty{font-size:13px;color:#6B7684;text-align:center;padding:14px;background:#F9FAFB;border-radius:12px}';
  function init(){
    var me=$('#meBtn');if(!me)return;
    var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
    /* 🟢 실시간 접속자 */
    if(!$('#liveBtn')){var lb=document.createElement('button');lb.type='button';lb.className='tx-live off';lb.id='liveBtn';lb.title='실시간 접속자';lb.innerHTML='<span class="ld"></span><span class="lt">접속 </span><b id="liveN">-</b>명';me.parentNode.insertBefore(lb,me);live();}
    /* 💡 개선요청 */
    if(!$('#fbBtn'))feedback(me);
  }
  /* Firebase 실시간 접속자: 다른 화면과 같은 online/세션ID (같은 탭이면 같은 사람) */
  function live(){var c=window.FIREBASE_CONFIG;if(!c||!c.databaseURL)return;
    var SID=(function(){var v=null;try{v=sessionStorage.getItem('calcSid');}catch(e){}if(!v){v=Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{sessionStorage.setItem('calcSid',v);}catch(e){}}return v;})();
    var lastIn=Date.now(),gone=false,ref=null,load=function(u,cb){var s=document.createElement('script');s.src=u;s.onload=cb;document.head.appendChild(s);},base='https://www.gstatic.com/firebasejs/10.12.2/';
    var start=function(){if(!emp())return setTimeout(start,3000);
      var go=function(){try{var app=firebase.apps&&firebase.apps.length?firebase.app():firebase.initializeApp(c),db=firebase.database(app);ref=db.ref('online/'+SID);
        db.ref('.info/connected').on('value',function(s){if(s.val()!==true||gone)return;ref.onDisconnect().remove().then(function(){ref.set(firebase.database.ServerValue.TIMESTAMP);});});
        db.ref('online').on('value',function(s){var n=$('#liveN');if(n)n.textContent=s.numChildren();var b=$('#liveBtn');if(b)b.classList.remove('off');});}catch(e){}};
      if(window.firebase&&firebase.database)go();else load(base+'firebase-app-compat.js',function(){load(base+'firebase-database-compat.js',go);});};
    ['pointerdown','keydown','touchstart','wheel','scroll','input'].forEach(function(e){window.addEventListener(e,function(){lastIn=Date.now();if(gone&&ref){gone=false;try{ref.onDisconnect().remove();ref.set(firebase.database.ServerValue.TIMESTAMP);}catch(x){}}},{passive:true,capture:true});});
    setInterval(function(){if(ref&&!gone&&Date.now()-lastIn>=30*60000){gone=true;try{ref.remove();}catch(e){}}},60000);
    start();}
  function feedback(me){
    var btn=document.createElement('button');btn.className='tx-fb';btn.id='fbBtn';btn.type='button';btn.title='개선 요청 보내기';btn.innerHTML='<span class="ic">💡</span><span class="t"> 개선요청</span><span class="dot"></span>';
    me.parentNode.insertBefore(btn,me);
    var md=document.createElement('div');md.id='fbModal';
    md.innerHTML='<div class="fb-box"><h3><span>💡 개선 요청</span><button type="button" id="fbX" aria-label="닫기">✕</button></h3>'
      +'<div class="fb-sub">계산기를 쓰면서 불편했던 점, 틀린 금액, 있었으면 하는 기능을 편하게 적어 주세요. 관리자가 확인하고 답변을 남겨 드려요.</div>'
      +'<div class="fb-kinds" id="fbKinds">'+KINDS.map(function(k,i){return '<button type="button" class="'+(i?'':'on')+'" data-k="'+k+'">'+k+'</button>';}).join('')+'</div>'
      +'<textarea class="fb-ta" id="fbTa" maxlength="1500" placeholder="예) 견적 인쇄에 설치 조건도 같이 나오면 좋겠어요."></textarea>'
      +'<div class="fb-cnt"><span id="fbCnt">0</span> / 1500</div>'
      +'<button type="button" class="fb-send" id="fbSend">보내기</button>'
      +'<div class="fb-my"><h4>내가 보낸 요청 <small id="fbMyCap"></small></h4><div id="fbMy"><div class="fb-empty">불러오는 중…</div></div></div></div>';
    document.body.appendChild(md);
    var kind=KINDS[0],ta=$('#fbTa');
    $('#fbKinds').onclick=function(e){var b=e.target.closest('[data-k]');if(!b)return;kind=b.dataset.k;[].forEach.call(this.children,function(x){x.classList.toggle('on',x===b);});};
    ta.oninput=function(){$('#fbCnt').textContent=ta.value.length;};
    var close=function(){md.classList.remove('on');};$('#fbX').onclick=close;md.onclick=function(e){if(e.target===md)close();};
    function renderMy(L){var el=$('#fbMy');if(!el)return;if(!L){el.innerHTML='<div class="fb-empty">목록을 불러오지 못했어요</div>';return;}
      $('#fbMyCap').textContent=L.length?L.length+'건':'';
      el.innerHTML=L.length?L.map(function(x){return '<div class="fb-it"><div class="fb-ih"><span class="fb-st '+(ST[x.status]||'s0')+'">'+E(x.status)+'</span><span class="k">'+E(x.kind)+'</span><span>'+E(x.brand)+'</span><time>'+E(String(x.ts).slice(5,16))+'</time></div>'
        +'<div class="fb-tx">'+E(x.text)+'</div>'+(x.reply?'<div class="fb-rp"><b>관리자 답변'+(x.rts?' · '+E(String(x.rts).slice(5,16)):'')+'</b>'+E(x.reply)+'</div>':'')+'</div>';}).join(''):'<div class="fb-empty">아직 보낸 요청이 없어요</div>';}
    function load(mark){var e=emp();if(!e){renderMy([]);return Promise.resolve([]);}
      return call('myFeedback',{emp:e}).then(function(r){var L=(r&&r.list)||[],S=seen(),nw=L.some(function(x){return x.reply&&S[x.id]!==x.rts;});
        if(mark){L.forEach(function(x){if(x.reply)S[x.id]=x.rts;});try{localStorage.setItem('fbSeen',JSON.stringify(S));}catch(err){}nw=false;}
        btn.classList.toggle('new',nw);renderMy(L);return L;},function(){renderMy(null);});}
    btn.onclick=function(){md.classList.add('on');setTimeout(function(){ta.focus();},60);load(true);};
    $('#fbSend').onclick=function(){var t=ta.value.trim();if(t.length<2){tst('내용을 적어 주세요');ta.focus();return;}
      var b=this;b.disabled=true;b.textContent='보내는 중…';
      var info=[window.VERSION||'',/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)?'모바일':'PC',innerWidth+'px'].filter(Boolean).join(' · ');
      call('sendFeedback',{emp:emp(),brand:BRAND,kind:kind,text:t,info:info,test:!!window.TEST_MODE}).then(function(r){b.disabled=false;b.textContent='보내기';
        if(r&&r.ok){ta.value='';$('#fbCnt').textContent='0';tst('보내 주셔서 감사해요! 확인 후 답변 드릴게요');load(true);}else tst((r&&r.msg)||'보내지 못했어요. 잠시 후 다시 시도해 주세요');
      },function(){b.disabled=false;b.textContent='보내기';tst('보내지 못했어요. 인터넷 연결을 확인해 주세요');});};
    setTimeout(function(){load(false);},4000);}
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
