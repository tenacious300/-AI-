/* 쿠쿠 '모델명으로 바로 넣기' (test 전용 · 동욱 2026-12-07)
   - 쿠쿠 계산기 closure 안에서 실행 (cuckoo.html 맨 아래 test 훅이 eval) → 계산은 쿠쿠 계산기 그대로
   - 한 줄에 모델명 · 구독/일시불 · 판매가 · 수량 → 담기, '+ 줄 추가'
     구독: 담은 모델(③)에 가장 긴 약정 · 가장 싼 케어로 담김 (담은 뒤 ③에서 바꿀 수 있음)
     일시불: 다품목 캐시백 일시불 대상 모델이면 ④ 일시불 품목에도 들어감(캐시백은 쿠쿠 계산기 그대로) · 목록에 없는 모델은 판매가만 (캐시백 없음)
   - 일시불 판매가 합 − 다품목 캐시백(일시불 품목) = 일시불 최종가 를 ④ 밑에 보여 줌
   - 동욱 12/9: 구매 방식 '일시불'(일시불만 화면)에서도 보이게 → 일시불 품목 칸 안으로 옮기고 일시불로만 담기 · 견적 인쇄 · 타사 노출 방지 버튼 */
(function(){
  if(window.__ckEntry)return;window.__ckEntry=1;
  var KEY='ckEntryT';
  var E=(function(){try{return JSON.parse(localStorage.getItem(KEY))||{};}catch(e){return {};}})();
  E.lp=Array.isArray(E.lp)?E.lp:[];E.x=Array.isArray(E.x)?E.x:[];E.lc=Array.isArray(E.lc)?E.lc:[];
  function keep(){try{localStorage.setItem(KEY,JSON.stringify(E));}catch(e){}}
  /* S.lumps(이름) 와 같은 순서로 판매가 E.lp, 담은 이름 E.lc (다르면 맞춰 줌) */
  function sync(){var L=S.lumps||[],lp=[],lc=[],used={};L.forEach(function(n,i){var j=-1;for(var k=0;k<E.lc.length;k++){if(!used[k]&&E.lc[k]===n){j=k;break;}}if(j>=0){used[j]=1;lp.push(E.lp[j]||0);}else lp.push(0);lc.push(n);});E.lp=lp;E.lc=lc;}
  var LMo=function(){return S.mode==='lump';},XHon=function(){return !!(window.XH&&XH.on);};
  var nz=function(s){return String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'');};
  var man0=function(v){var n=+String(v).replace(/[^0-9]/g,'')||0;return n?n.toLocaleString('ko-KR'):'';};
  function exact(q){var n=nz(q);if(n.length<4)return null;return hits(q).filter(function(h){return nz(h.code)===n;})[0]||null;}
  function hits(q){var n=nz(q),kw=String(q||'').replace(/\s/g,''),o=[],seen={};if(n.length<2&&kw.length<2)return o;
    D.m.forEach(function(m){if(o.length>=30)return;var f=infoOf(m[0]),c=D.cats[m[1]];if((n&&nz(m[0]).indexOf(n)>=0)||(kw.length>=2&&(c.replace(/\s/g,'').indexOf(kw)>=0||(f&&f.name.replace(/\s/g,'').indexOf(kw)>=0)))){seen[m[0]]=1;
      var mn=Math.min.apply(null,m[2].map(function(r){return r[R.fee];}));o.push({code:m[0],cat:c,nm:f?f.name:'',img:f?f.img:'',sub:1,mon:mn,lp:f?f.lump||0:0,s:nz(m[0])===n?0:nz(m[0]).indexOf(n)===0?1:2});}});
    (MU.lump||[]).forEach(function(x){if(o.length>=40||seen[x[1]])return;if((n&&nz(x[1]).indexOf(n)>=0)||(kw.length>=2&&x[0].replace(/\s/g,'').indexOf(kw)>=0)){seen[x[1]]=1;var f2=infoOf(x[1]);o.push({code:x[1],cat:x[0],nm:'',img:f2?f2.img:'',sub:0,lump:1,cb:x[2],lp:0,s:nz(x[1])===n?0:nz(x[1]).indexOf(n)===0?1:2});}});
    o.sort(function(a,b){return a.s-b.s;});return o.slice(0,12);}
  var R0=function(){return {q:'',x:null,k:'sub',p:'',n:1};},ER=[R0()],AC={i:-1,h:[],sel:0};
  /* ===== 화면 ===== */
  var css=document.createElement('style');css.textContent=
    '.ce{border:2px solid #14b8a6;background:linear-gradient(180deg,#f0fdfa,#fff 110px);border-radius:16px;padding:14px 14px 12px;margin-top:14px}'
    +'.ce h3{margin:0 0 8px;font-size:16px;font-weight:800;color:#0f766e}.ce h3 small{font-size:12.5px;font-weight:500;color:#5b6b70;margin-left:6px}'
    +'.ce-r{position:relative;display:grid;grid-template-columns:minmax(0,2fr) 128px 118px 100px 76px;gap:8px;align-items:center;background:#fff;border:1px solid #d5ece8;border-radius:12px;padding:9px;margin-bottom:8px}'
    +'.ce-r:focus-within{border-color:#14b8a6;box-shadow:0 0 0 3px rgba(20,184,166,.18)}'
    +'.ce-r input{width:100%;min-width:0;border:1px solid #d1d6db;border-radius:9px;height:42px;padding:0 10px;font-size:15px;font-weight:600;background:#fff;outline:none}'
    +'.ce-r input.m{padding-left:34px;font-weight:700;background:#fff url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'17\' height=\'17\' viewBox=\'0 0 24 24\' fill=\'none\' stroke=\'%230f766e\' stroke-width=\'2.4\' stroke-linecap=\'round\'%3E%3Ccircle cx=\'11\' cy=\'11\' r=\'7\'/%3E%3Cpath d=\'m20 20-3.5-3.5\'/%3E%3C/svg%3E") no-repeat 10px center}'
    +'.ce-r input.p{text-align:right}.ce-r input:disabled{background:#f2f4f6;color:#9aa4ae}'
    +'.ce-tg{display:flex;height:42px;border:1px solid #d1d6db;border-radius:9px;overflow:hidden}.ce-tg button{flex:1;border:0;background:#fff;font-size:13.5px;font-weight:700;color:#6b7684;cursor:pointer}.ce-tg button.on{background:#191f28;color:#fff}.ce-tg button:disabled{color:#c5ccd3;cursor:default}'
    +'.ce-st{display:flex;align-items:center;justify-content:space-between;height:42px;border:1px solid #d1d6db;border-radius:9px;background:#fff}.ce-st button{border:0;background:none;width:30px;height:40px;font-size:17px;font-weight:700;color:#0f766e;cursor:pointer}.ce-st b{font-size:15px}'
    +'.ce-go{height:42px;border:0;border-radius:9px;background:#0d9488;color:#fff;font-weight:800;font-size:15px;cursor:pointer}.ce-go:disabled{background:#c9d3d6;cursor:default}'
    +'.ce-i{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:4px 8px;font-size:12.5px;color:#5b6b70;padding:0 2px}.ce-i:empty{display:none}.ce-i .ok{background:#ecfdf5;color:#047857;border-radius:99px;padding:2px 9px;font-weight:700}.ce-i .w{color:#b45309}'
    +'.ce-ac{position:absolute;left:9px;top:54px;z-index:30;width:min(560px,calc(100% - 18px));background:#fff;border:1px solid #cfd8dc;border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.16);max-height:320px;overflow:auto;padding:4px}'
    +'.ce-ac div{display:flex;align-items:center;gap:10px;padding:7px 9px;border-radius:8px;cursor:pointer;font-size:13.5px}.ce-ac div.on,.ce-ac div:hover{background:#e6f7f5}'
    +'.ce-ac i{width:32px;height:32px;flex:none;border-radius:6px;background:#f2f4f6 center/contain no-repeat}.ce-ac .t{flex:1;min-width:0}.ce-ac .t b{display:block}.ce-ac .t small{color:#6b7684;font-size:12px}.ce-ac em{font-style:normal;font-weight:700;font-size:12.5px;white-space:nowrap}'
    +'.ce-add{width:100%;border:1.5px dashed #5eead4;background:#fff;color:#0f766e;font-weight:800;font-size:14px;padding:9px;border-radius:12px;cursor:pointer}'
    +'.ce-dn{align-items:center;flex-wrap:wrap;gap:6px 10px;margin-top:8px;padding:9px 12px;border-radius:10px;background:#ecfdf5;border:1px solid #6ee7b7;font-size:13.5px;color:#065f46}.ce-dn button{margin-left:auto;border:0;border-radius:8px;background:#0f766e;color:#fff;font-weight:700;padding:6px 10px;cursor:pointer}'
    +'.ce-fl{animation:ceFl 2.4s ease}@keyframes ceFl{0%,40%{box-shadow:0 0 0 4px #f59e0b;background-color:#fffbeb}100%{box-shadow:0 0 0 0 transparent}}'
    +'.ce-lt .th{width:30px;height:30px;object-fit:contain;vertical-align:middle;margin-right:6px;border-radius:6px;background:#f4f6f8}.pq .ckl{margin-top:14px;break-inside:avoid}.pq .ckl h3{margin:0 0 6px;font-size:14px;border-left:4px solid #0f766e;padding-left:8px}'
    +'.ce-h{font-size:12px;color:#5b6b70;margin-top:8px}'
    +'.ce-lt{border:2px solid #0f766e;border-radius:14px;padding:12px 14px;margin-top:14px;background:#fff}.ce-lt h4{margin:0 0 6px;font-size:15px;color:#0f766e}'
    +'.ce-lt .rw{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:3px 0}.ce-lt .rw .mi{color:#d22030;font-weight:700}.ce-lt .rw>span:last-child{white-space:nowrap;flex:none}.ce-lt .rw>span:first-child{min-width:0}.ce-lt .rw .x{border:0;background:none;color:#8b95a1;font-size:12px;padding:2px 4px;cursor:pointer}.ce-lt .rw input{width:120px;border:1px solid #d1d6db;border-radius:8px;padding:5px 8px;text-align:right;font-weight:600}'
    +'.ce-lt .rw.need input{border-color:#f59e0b;background:#fffbeb}.ce-lt .rw .x{border:0;background:none;color:#9aa4ae;cursor:pointer;font-size:13px}'
    +'.ce-lt .tt{border-top:1px solid #dfe3e8;margin-top:6px;padding-top:8px;display:flex;justify-content:space-between;font-weight:800;font-size:16px}.ce-lt .tt b{color:#0f766e;font-size:19px}.ce-lt .n{font-size:12px;color:#6b7684;margin-top:6px}'
    +'.ce-act{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.ce-act button{flex:1;min-width:160px;height:44px;border:0;border-radius:10px;background:#0f766e;color:#fff;font-weight:800;font-size:15px;cursor:pointer}'
    +'.ce-xh{display:flex;align-items:center;gap:6px;padding:0 12px;height:44px;border:2px solid #cbd5e1;border-radius:10px;background:#fff;font-size:13px;font-weight:800;color:#334155;cursor:pointer;white-space:nowrap}.ce-xh input{width:17px;height:17px;margin:0;accent-color:#dc2626}.ce-xh small{font-size:11px;color:#64748b;font-weight:700}.ce-xh.on{border-color:#dc2626;background:#fef2f2;color:#b91c1c}'
    +'@media(max-width:620px){.ce-r{grid-template-columns:1fr 1fr}.ce-r input.m{grid-column:1/-1}.ce-r .ce-tg{grid-column:1/-1}.ce-r input.p{grid-column:1/-1}.ce-go{grid-column:2}.ce-lt .rw input{width:96px}}';
  document.head.appendChild(css);
  var box=document.createElement('div');box.className='ce';box.id='ceBox';
  box.innerHTML='<h3>모델명으로 바로 넣기<small>모델명 몇 글자 → 목록에서 고르기 → 담기 · 목록에 없는 모델도 모델명 + 판매가로</small></h3><div id="ceRows"></div><div id="ceDone" class="ce-dn" style="display:none"></div><button class="ce-add" type="button" id="ceAdd">+ 모델 한 줄 더 넣기</button>'
    +'<div class="ce-h">구독 · 일시불 모두 ③ 담은 모델에 담겨요. 구독은 가장 긴 약정으로 담기고(담은 뒤 바꿀 수 있어요), 일시불은 판매가를 넣으면 결제 금액에 더해지고 다품목 캐시백 대상이면 캐시백도 쿠쿠 계산기대로 붙어요.</div>';
  var cart=$('#cart');cart.parentNode.insertBefore(box,cart.nextSibling);
  var lt=document.createElement('div');lt.className='ce-lt';lt.id='ceLump';lt.style.display='none';
  /* 동욱 12/7: 담은 모델에 구독 · 일시불 한 번에 → 일시불 견적은 ③ 담은 모델(#cart) 바로 아래 */
  $('#cart').parentNode.insertBefore(lt,$('#cart').nextSibling);
  function row(r,i){var x=r.x||exact(r.q),manual=!x&&nz(r.q).length>=4,LM=LMo(),sub=!LM&&r.k==='sub'&&x&&x.sub,info='',isL=x&&(x.lump||lumpOfName(x.code)),cbL=isL?(x.cb||(lumpOfName(x.code)||[])[2]||0):0;
    if(x)info='<span class="ok">✓ '+esc(x.cat)+(x.nm?' · '+esc(x.nm):'')+'</span>'+(sub?'<span>구독 월 '+won(x.mon)+'~</span>':isL?'<span>다품목 캐시백 대상 (일시불 '+won(cbL)+')</span>':'<span>다품목 캐시백 대상 아님 · 판매가만</span>')+(!sub&&!r.p?'<span class="w">판매가를 넣어 주세요</span>':'');
    else if(manual)info='<span>목록에 없는 모델 · 일시불 판매가만 더해져요 (캐시백 없음)</span>'+(!r.p?'<span class="w">판매가를 넣어 주세요</span>':'');
    var ok=sub||((x||manual)&&+String(r.p).replace(/[^0-9]/g,'')>0);
    return '<div class="ce-r" data-r="'+i+'"><input class="m" data-f="q" value="'+esc(r.q)+'" placeholder="모델명 입력 (예: AMS100, 비데, CRP)" autocomplete="off" spellcheck="false">'
      +'<span class="ce-tg"><button type="button" data-k="sub" class="'+(sub?'on':'')+'"'+(x&&x.sub&&!LM?'':' disabled')+'>구독</button><button type="button" data-k="lump" class="'+(sub?'':'on')+'">일시불</button></span>'
      +'<input class="p" data-f="p" inputmode="numeric" value="'+man0(r.p)+'" placeholder="'+(sub?'구독은 판매가 없음':'일시불 판매가')+'"'+(sub?' disabled':'')+'>'
      +'<span class="ce-st"><button type="button" data-n="-1">−</button><b>'+r.n+'</b><button type="button" data-n="1">+</button></span>'
      +'<button class="ce-go" type="button" data-go'+(ok?'':' disabled')+'>담기</button><div class="ce-i">'+info+'</div></div>';}
  function paint(fi){$('#ceRows').innerHTML=ER.map(row).join('');if(fi!=null){var e=$('#ceRows [data-r="'+fi+'"] input.m');if(e){e.focus();try{e.setSelectionRange(e.value.length,e.value.length);}catch(x){}}}}
  function ac(i){var o=$('#ceRows .ce-ac');if(o)o.parentNode.removeChild(o);var r=ER[i];if(!r||r.x){AC.i=-1;return;}AC.i=i;AC.h=hits(r.q);AC.sel=0;if(!AC.h.length)return;
    var d=document.createElement('div');d.className='ce-ac';d.innerHTML=AC.h.map(function(h,k){return '<div data-a="'+k+'" class="'+(k?'':'on')+'">'+(h.img?'<i style="background-image:url(\''+esc(h.img)+'\')"></i>':'')+'<span class="t"><b>'+esc(h.code)+'</b><small>'+esc(h.cat)+(h.nm?' · '+esc(h.nm):'')+'</small></span><em>'+(h.sub&&!LMo()?'구독 월 '+won(h.mon)+'~':(h.lump||lumpOfName(h.code))?'일시불 · 캐시백 '+won(h.cb||(lumpOfName(h.code)||[])[2]||0):'일시불 · 판매가 직접')+'</em></div>';}).join('');
    $('#ceRows [data-r="'+i+'"]').appendChild(d);}
  function pick(i,k){var h=AC.h[k],r=ER[i];if(!h||!r)return;r.x=h;r.q=h.code;r.k=h.sub&&!LMo()?'sub':'lump';r.p='';AC.i=-1;paint();if(r.k==='lump'){var pe=$('#ceRows [data-r="'+i+'"] input.p');if(pe)pe.focus();}}
  function upd(i){var r=ER[i],el=$('#ceRows [data-r="'+i+'"]');if(!el)return;var tmp=document.createElement('div');tmp.innerHTML=row(r,i);var nr=tmp.firstChild;
    el.querySelector('.ce-i').innerHTML=nr.querySelector('.ce-i').innerHTML;el.querySelector('[data-go]').disabled=nr.querySelector('[data-go]').disabled;}
  var rows=$('#ceRows');
  rows.addEventListener('input',function(e){var t=e.target,el=t.closest('[data-r]');if(!el)return;var i=+el.dataset.r,r=ER[i];
    if(t.dataset.f==='q'){r.q=t.value;if(r.x){r.x=null;r.k='lump';var tg=el.querySelector('.ce-tg');tg.innerHTML='<button type="button" data-k="sub" disabled>구독</button><button type="button" data-k="lump" class="on">일시불</button>';var pe=el.querySelector('input.p');pe.disabled=false;pe.placeholder='일시불 판매가';}ac(i);upd(i);}
    else if(t.dataset.f==='p'){r.p=t.value;upd(i);}});
  rows.addEventListener('change',function(e){if(e.target.dataset.f==='p')e.target.value=man0(e.target.value);});
  rows.addEventListener('keydown',function(e){var t=e.target,el=t.closest('[data-r]');if(!el)return;var i=+el.dataset.r;
    if(t.dataset.f==='q'&&AC.i===i&&AC.h.length){if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();AC.sel=(AC.sel+(e.key==='ArrowDown'?1:-1)+AC.h.length)%AC.h.length;Array.prototype.forEach.call(el.querySelectorAll('[data-a]'),function(d,k){d.classList.toggle('on',k===AC.sel);});return;}
      if(e.key==='Enter'){e.preventDefault();pick(i,AC.sel);return;}if(e.key==='Escape'){ac(-1);return;}}
    if(e.key==='Enter'){e.preventDefault();var g=el.querySelector('[data-go]');if(g&&!g.disabled)add(i);}});
  rows.addEventListener('mousedown',function(e){var a=e.target.closest('[data-a]');if(!a)return;e.preventDefault();pick(+a.closest('[data-r]').dataset.r,+a.dataset.a);});
  rows.addEventListener('focusout',function(e){if(e.target.dataset.f==='q')setTimeout(function(){var a=document.activeElement;if(!a||!a.matches||!a.matches('#ceRows input.m'))ac(-1);},150);});
  rows.addEventListener('click',function(e){var t,el=e.target.closest('[data-r]');if(!el)return;var i=+el.dataset.r,r=ER[i];
    if((t=e.target.closest('[data-n]'))){r.n=Math.max(1,Math.min(20,r.n+ +t.dataset.n));el.querySelector('.ce-st b').textContent=r.n;return;}
    if((t=e.target.closest('[data-k]'))){if(t.disabled)return;r.k=t.dataset.k;paint();return;}
    if(e.target.closest('[data-go]'))add(i);});
  $('#ceAdd').onclick=function(){ER.push(R0());paint(ER.length-1);};
  function bestRow(m){var mx=Math.max.apply(null,m[2].map(function(r){return r[R.term];}));return m[2].filter(function(r){return r[R.term]===mx;}).sort(function(a,b){return a[R.fee]-b[R.fee];})[0];}
  function add(i){var r=ER[i];if(!r)return;var x=r.x||exact(r.q),code=x?x.code:r.q.trim().toUpperCase(),p=+String(r.p).replace(/[^0-9]/g,'')||0,sub=!LMo()&&x&&x.sub&&(r.k==='sub'||(!r.x&&!p)),n=r.n;
    if(sub){var m=BY[code];if(!m)return;var b=bestRow(m);for(var k=0;k<n;k++)S.cart.push({code:code,term:b[R.term],care:b[R.care]});fuLog('add');fuLog('add:name');}
    else{if(!p){toast('판매가를 넣어 주세요');return;}sync();for(var j=0;j<n;j++){if(lumpOfName(code)){S.lumps.push(code);E.lc.push(code);E.lp.push(p);}else E.x.push({code:code,cat:x?x.cat:'',p:p});}fuLog('add:lump');keep();}
    ER.splice(i,1);if(!ER.some(function(z){return !z.q;}))ER.push(R0());var fi=0;ER.forEach(function(z,k){if(!z.q&&!fi)fi=k;});
    render();paint(fi);toast(code+' '+(n>1?n+'대 ':'')+(sub?'구독으로':'일시불로')+' 담았어요');done(code,n,sub);}
  /* 담은 뒤: 상자 안에 알림 + 담긴 곳으로 이동 · 반짝 (동욱 12/7 '담기 누르면 어디로?') */
  function tgt(sub,code){if(sub){var it=$('#cart').querySelectorAll('.item');return it[it.length-1]||$('#cart');}var rw=[].filter.call(lt.querySelectorAll('.rw'),function(r){var b=r.querySelector('b');return r.querySelector('[data-lp]')&&b&&b.textContent===code;});return rw[rw.length-1]||lt;}
  function go(el){if(!el)return;el.scrollIntoView({behavior:'smooth',block:'center'});el.classList.remove('ce-fl');void el.offsetWidth;el.classList.add('ce-fl');setTimeout(function(){el.classList.remove('ce-fl');},2600);}
  function done(code,n,sub){var d=$('#ceDone');d.innerHTML='<span><b>✓ '+esc(code)+(n>1?' '+n+'대':'')+'</b> '+(sub?'구독으로 위 <b>담은 모델</b>에 담았어요':LMo()?'일시불로 위 <b>일시불 담은 모델</b>에 담았어요':'일시불로 위 <b>담은 모델</b>에 담았어요')+'</span><button type="button">'+(sub?'위로 가서 보기 ↑':'위로 가서 보기 ↑')+'</button>';d.style.display='flex';d.querySelector('button').onclick=function(){go(tgt(sub,code));};go(tgt(sub,code));}
  /* 일시불 견적: 판매가 합 − 다품목 캐시백(일시불 품목) */
  function lumpBox(MC){sync();var L=S.lumps||[],items=L.map(function(n,i){var k=(MC&&MC.keep||[]).filter(function(e){return e.kind==='일시불'&&e.name===n;})[0];return {t:'L',i:i,code:n,cat:(lumpOfName(n)||[])[0]||'',p:E.lp[i]||0,cb:k?k.pay:0};})
      .concat(E.x.map(function(o,i){return {t:'X',i:i,code:o.code,cat:o.cat||'목록에 없는 모델',p:o.p||0,cb:0};}));
    var anyP=items.some(function(it){return it.p;});keep();LQ={items:items.filter(function(it){return it.p;}),pay:0,ben:0,dbl:!!(MC&&MC.dbl)};
    NL=items.length;
    if(!items.length){lt.style.display='none';return;}lt.style.display='';
    var pay=items.reduce(function(a,it){return a+it.p;},0),ben=0;try{ben=!L.length?0:LMo()?(MC.lumpTot||0)+(MC.setTot||0):totals(calcItems()).cb;}catch(e){ben=MC&&L.length?(MC.lumpTot||0)+(MC.setTot||0):0;}LQ.pay=pay;LQ.ben=ben;
    lt.innerHTML='<h4>일시불 담은 모델 <small style="font-weight:500;color:#6b7684">판매가를 넣으면 결제 금액에 더해져요</small></h4>'+items.map(function(it){var o=infoOf(it.code);return '<div class="rw'+(it.p?'':' need')+'"><span>'+(o?'<img class="th" src="'+esc(o.img)+'" alt="" loading="lazy">':'')+'<b>'+esc(it.code)+'</b> <small style="color:#6b7684">'+esc(it.cat)+'</small></span><span><input data-lp="'+it.t+'|'+it.i+'" inputmode="numeric" value="'+man0(it.p)+'" placeholder="판매가"> 원 '+'<button class="x" data-lx="'+it.t+'|'+it.i+'" type="button" aria-label="빼기">✕</button>'+'</span></div>';}).join('')
      +'<div class="rw"><span>결제 금액 (판매가 합)</span><b>'+won(pay)+'</b></div>'
      +(ben?'<div class="rw"><span>다품목 캐시백 ('+(LMo()?'일시불':'구독+일시불 전체')+(MC.dbl?' · 더블':'')+')</span><span class="mi">−'+won(ben)+'</span></div>':'')
      +(S.cust==='off'&&S.mode!=='lump'&&L.length?'<div class="rw" style="color:#b45309"><span>⚠ 지금 고객 조건이 <b>단건 계산</b>이라 다품목 캐시백이 빠져 있어요 (① 고객 조건에서 바꾸면 붙어요)</span></div>':'')+'<div class="tt"><span>일시불 최종가</span><b>'+won(pay-ben)+'</b></div>'
      +(LMo()?'<div class="ce-act"><button type="button" data-cp>🖨 일시불 견적 인쇄</button><label class="ce-xh'+(XHon()?' on':'')+'"><input type="checkbox" data-xh'+(XHon()?' checked':'')+'>🔒 타사 노출 방지 <small>'+(XHon()?'켜짐 · 모델명 가림':'꺼짐')+'</small></label></div>':'')
      +'<div class="n">'+(LMo()?'다품목 캐시백은 쿠쿠 계산기 계산 그대로 일시불에서 빼요. 판매가가 빈 품목은 결제 금액에 안 들어가요. 목록에 없는 모델은 판매가만 더해져요 (캐시백 없음).</div>':'다품목 캐시백(구독 품목 몫까지 전체)은 일시불 쪽에서 빼요. 금액은 쿠쿠 계산기 계산 그대로예요 (오른쪽 견적 혜택에도 같은 금액 · 한 번만 지급). 판매가가 빈 품목은 결제 금액에 안 들어가요.</div>');}
  lt.addEventListener('change',function(e){var t=e.target;if(t.hasAttribute('data-xh')){var xc=$('#xHide');if(xc&&xc.checked!==t.checked){xc.checked=t.checked;xc.dispatchEvent(new Event('change'));}render();return;}if(!t.dataset.lp)return;var a=t.dataset.lp.split('|'),v=+String(t.value).replace(/[^0-9]/g,'')||0;sync();if(a[0]==='L')E.lp[+a[1]]=v;else if(E.x[+a[1]])E.x[+a[1]].p=v;keep();render();});
  lt.addEventListener('click',function(e){if(e.target.closest('[data-cp]')){lumpOnlyPrint();return;}var t=e.target.closest('[data-lx]');if(!t)return;var a=t.dataset.lx.split('|'),i=+a[1];sync();if(a[0]==='L'){S.lumps.splice(i,1);E.lp.splice(i,1);E.lc.splice(i,1);}else E.x.splice(i,1);keep();render();});
  /* 견적 인쇄: 일시불 견적(사진 · 판매가 · 다품목 캐시백 · 최종가)을 견적서에 붙임 · 일시불만 담아도 인쇄됨 (동욱 12/7) */
  var LQ={items:[],pay:0,ben:0};
  function lumpPrint(hasSub){if(!LQ.items.length)return '';
    var rows=LQ.items.map(function(it,k){var o=infoOf(it.code),img=o?'<img class="pimg" src="'+esc(o.img)+'" alt="">':'<div class="noimg">이미지 없음</div>';
      return '<tr><td style="text-align:center">'+(k+1)+'</td><td style="width:96px">'+img+'</td><td><div class="pn">'+esc(it.cat)+'</div>'+esc(it.code)+(it.t==='X'?'<br><span style="color:#888;font-size:11px">다품목 캐시백 대상 아님</span>':'')+'</td><td class="r"><b>'+won(it.p)+'</b></td></tr>';}).join('');
    var T=[['결제 금액 (판매가 합)',won(LQ.pay)]];if(LQ.ben)T.push(['다품목 캐시백 ('+(hasSub?'구독+일시불 전체':'일시불')+(LQ.dbl?' · 더블 2배':'')+')','−'+won(LQ.ben)]);
    return '<div class="ckl"><h3>일시불 구매 견적</h3><table><tr><th>No</th><th>제품</th><th>모델</th><th>판매가</th></tr>'+rows+'</table>'
      +'<div class="tot">'+T.map(function(x){return '<div><span>'+x[0]+'</span><span>'+x[1]+'</span></div>';}).join('')+'<div class="em pay"><span>일시불 최종가</span><span>'+won(LQ.pay-LQ.ben)+'</span></div></div>'
      +(LQ.ben&&hasSub?'<div class="nt" style="margin-top:6px">※ 다품목 캐시백은 구독 품목 몫까지 모두 일시불 쪽에서 차감했습니다 (위 구독 견적의 다품목 캐시백과 같은 금액 · 한 번만 지급).</div>':'')+'</div>';}
  var _bp=buildPrint;buildPrint=function(mode){render();
    if(S.cart.length&&!LMo()){_bp.apply(this,arguments);var pa=$('#printArea'),h=lumpPrint(true);if(h&&pa.innerHTML.indexOf('<div class="nt">')>=0)pa.innerHTML=pa.innerHTML.replace('<div class="nt">',h+'<div class="nt">');return;}
    var d=new Date(),ds=d.getFullYear()+'.'+(d.getMonth()+1)+'.'+d.getDate(),meta=D.meta||{};
    $('#printArea').innerHTML='<div class="pq"><div class="hd"><div><h1>쿠쿠 견적서</h1><small>전자랜드 쿠쿠 '+esc(meta.label||'')+' 기준</small></div><div style="text-align:right"><small>견적일 '+ds+'</small>'+staffLine()+'</div></div>'+lumpPrint(false)
      +'<div class="nt">※ 본 견적은 참고용이며 실제 구매 금액과 다를 수 있습니다. 판매가는 상담 시 입력한 금액이며, 다품목 캐시백은 지급 조건(인도 기준 · 대상 카드 등)을 충족해야 지급됩니다.</div></div>';};
  function lumpOnlyPrint(){render();if(!LQ.items.length){toast(NL?'판매가를 먼저 넣어 주세요':'담은 모델이 없어요');return;}fuLog('print');fuLog('print:lumpOnly');buildPrint('basic');
    var imgs=[].slice.call($('#printArea').querySelectorAll('img'));Promise.race([Promise.all(imgs.map(function(im){return im.complete?1:new Promise(function(r){im.onload=im.onerror=r;});})),new Promise(function(r){setTimeout(r,5000);})]).then(function(){setTimeout(function(){window.print();},200);});}
  var _pq=printQuote;printQuote=function(mode){if(S.cart.length&&!LMo())return _pq.apply(this,arguments);render();if(!LQ.items.length){toast('담은 모델이 없어요');return;}fuLog('print');fuLog('print:lumpOnly');buildPrint('basic');
    var imgs=[].slice.call($('#printArea').querySelectorAll('img'));Promise.race([Promise.all(imgs.map(function(im){return im.complete?1:new Promise(function(r){im.onload=im.onerror=r;});})),new Promise(function(r){setTimeout(r,5000);})]).then(function(){setTimeout(function(){window.print();},200);});};
  var pbn=$('#printBtn'),_pob=pbn.onclick;pbn.onclick=function(){if(!S.cart.length){render();if(LQ.items.length){printQuote('basic');return;}}return _pob.apply(this,arguments);};
  var NL=0;function cnt(){var cc=$('#cartCnt');if(!cc)return;var nS=(S.cart||[]).length;cc.textContent=(nS+NL)?(nS&&NL?'구독 '+nS+' · 일시불 '+NL:NL?'일시불 '+NL+'개':nS+'개'):'';var ce=$('#cart .empty');if(ce)ce.style.display=NL?'none':'';}
  var _rd=render;render=function(){var r=_rd.apply(this,arguments);try{cnt();}catch(e){}return r;};
  var _rl=renderLump;renderLump=function(MC){var r=_rl.apply(this,arguments);try{lumpBox(MC);}catch(e){console.error(e);}return r;};
  var rb=$('#resetBtn');if(rb)rb.addEventListener('click',function(){E={lp:[],x:[],lc:[]};keep();lt.style.display='none';});
  /* 동욱 12/9: 구매 방식 '일시불'이면 #secCart(담은 모델)가 숨겨지므로 직접 넣기 · 일시불 견적을 일시불 품목 칸 안으로 옮김 */
  function place(){var LM=LMo(),sl=$('#secLump'),anc=$('#setPick');
    if(LM&&sl&&anc){if(lt.parentNode!==sl){anc.parentNode.insertBefore(lt,anc.nextSibling);lt.parentNode.insertBefore(box,lt.nextSibling);}}
    else if(!LM&&lt.parentNode!==cart.parentNode){cart.parentNode.insertBefore(box,cart.nextSibling);cart.parentNode.insertBefore(lt,cart.nextSibling);}
    var h3=box.querySelector('h3');h3.innerHTML=LM?'표에 없는 모델 직접 넣기<small>모델명 · 일시불 판매가 · 수량 → 담기 · 목록에 있는 모델은 다품목 캐시백도 자동</small>':'모델명으로 바로 넣기<small>모델명 몇 글자 → 목록에서 고르기 → 담기 · 목록에 없는 모델도 모델명 + 판매가로</small>';
    box.querySelector('.ce-h').innerHTML=LM?'일시불로만 담겨요. 목록에 있는 모델은 위 일시불 품목 · 다품목 캐시백에도 들어가고, 목록에 없는 모델은 판매가만 더해져요 (캐시백 없음). 금액은 직원이 넣은 판매가 그대로예요.':'구독 · 일시불 모두 ③ 담은 모델에 담겨요. 구독은 가장 긴 약정으로 담기고(담은 뒤 바꿀 수 있어요), 일시불은 판매가를 넣으면 결제 금액에 더해지고 다품목 캐시백 대상이면 캐시백도 쿠쿠 계산기대로 붙어요.';}
  var _rl2=renderLump;renderLump=function(MC){var LM=LMo();if(box.dataset.lm!==String(LM)){box.dataset.lm=String(LM);ER.forEach(function(r){if(LM)r.k='lump';});paint();}var r=_rl2.apply(this,arguments);try{place();}catch(e){console.error(e);}return r;};
  /* 🔒 타사 노출 방지: 직접 넣은(목록에 없는) 모델명도 가리기 · 일시불 견적 칸도 화면에서 가리기 */
  (function xw(){if(!window.XH||!XH.o){setTimeout(xw,100);return;}if(XH.o.__ce)return;XH.o.__ce=1;var c0=XH.o.codes;XH.o.codes=function(){return (c0()||[]).concat(E.x.map(function(o){return o.code;}));};if(XH.o.roots.indexOf('#ceLump')<0)XH.o.roots.push('#ceLump');if(XH.on)xhApply();})();
  paint();render();
})();
