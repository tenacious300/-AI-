/* 삼성 계산기 새 화면 시안 (테스트 전용) — 화면을 처음부터 새로 그림
   - 계산은 기존 엔진 그대로: 숨겨 둔 예전 화면의 버튼 · 칸을 대신 눌러 주고, 결과 숫자를 그대로 읽어 와서 보여 줌
   - 주소 뒤 ?ui=new 면 새 화면, ?ui=0 이면 지금 화면 (이 기기에 기억 · 기본은 지금 화면) */
(function(){
  if(!window.TEST_MODE)return;
  var $=function(s,r){return (r||document).querySelector(s);};
  var $$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var esc=function(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});};
  var T=function(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';};
  var vis=function(e){for(;e&&e!==document.body;e=e.parentElement){if(e.style&&e.style.display==='none')return false;}return !!e;};
  var qs=new URLSearchParams(location.search).get('ui');
  try{if(qs==='0'||qs==='new')localStorage.setItem('ssNew',qs);else if(qs==='one')localStorage.setItem('ssNew','0');}catch(e){}
  var on=false;try{on=localStorage.getItem('ssNew')==='new';}catch(e){}
  var X=window.SSX;
  var css=document.createElement('style');css.textContent=CSS();document.head.appendChild(css);
  var sw=document.createElement('div');sw.className='nx-sw';
  var one=false;try{one=localStorage.getItem('oneUi')==='1'||qs==='one';}catch(e){}if(qs==='0'||qs==='new')one=false;
  sw.innerHTML='<span>화면</span><a href="?ui=one" class="'+(one&&!on?'on':'')+'">한 화면</a><a href="?ui=new" class="'+(on?'on':'')+'">새 시안</a><a href="?ui=0" class="'+(on||one?'':'on')+'">지금 화면</a>';
  document.body.appendChild(sw);
  if(!on||!X)return;
  var H=document.documentElement;H.classList.add('nx');
  var won=X.won;
  var click=function(sel){var e=typeof sel==='string'?$(sel):sel;if(e)e.click();};

  /* ---------- 뼈대 ---------- */
  var app=document.createElement('div');app.className='nx-app';
  app.innerHTML=
   '<header class="nx-top">'
  +  '<div class="nx-brand"><b>구독계산기</b><nav class="nx-bsw"></nav></div>'
  +  '<div class="nx-per"></div>'
  +  '<div class="nx-tr"><div class="nx-dd"><button type="button" class="nx-tbtn" data-dd>도구</button><div class="nx-menu"></div></div>'
  +  '<button type="button" class="nx-tbtn" data-x="#boxFab">보관함</button><button type="button" class="nx-tbtn" data-x="#resetTop">초기화</button><button type="button" class="nx-tbtn nx-me" data-x="#meBtn"></button></div>'
  +'</header>'
  +'<div class="nx-body">'
  +  '<section class="nx-find">'
  +    '<div class="nx-mode"><button type="button" data-m="sub" class="on">구독 모델</button><button type="button" data-m="lump">일시불 모델</button></div>'
  +    '<label class="nx-q"><input type="text" id="nxQ" placeholder="모델코드나 품목을 입력하세요" autocomplete="off" enterkeyhint="search"><kbd>Enter</kbd></label>'
  +    '<div class="nx-cats"></div>'
  +    '<div class="nx-tvp"></div>'
  +    '<div class="nx-res"></div>'
  +  '</section>'
  +  '<aside class="nx-rc"><div class="nx-paper"></div></aside>'
  +'</div>'
  +'<div class="nx-mbar"><div><small></small><b></b></div><button type="button">견적서 보기</button></div>'
  +'<div class="nx-sheet"><div class="nx-sheet-in"><div class="nx-sheet-h"><b>일시불 상세</b><button type="button" data-close>닫기</button></div><div class="nx-sheet-b"></div></div></div>';
  document.body.insertBefore(app,$('.wrap')||document.body.firstChild);

  /* 위쪽 메뉴: 브랜드 · 도구 (예전 버튼을 대신 누름) */
  $('.nx-bsw',app).innerHTML=$$('#brandSw button').map(function(b){return '<button type="button" data-b="'+b.dataset.b+'" class="'+(b.classList.contains('on')?'on':'')+'">'+T(b)+'</button>';}).join('');
  $('.nx-bsw',app).onclick=function(e){var b=e.target.closest('[data-b]');if(b)click('#brandSw [data-b="'+b.dataset.b+'"]');};
  var menu=$('.nx-menu',app);
  $$('.side-tabs .care-tab').forEach(function(b){if(b.style.display==='none')return;var m=document.createElement('button');m.type='button';m.textContent=T(b).replace(/^[^\w가-힣]+/,'');m.onclick=function(){app.classList.remove('dd');b.click();};menu.appendChild(m);});
  $('[data-dd]',app).onclick=function(e){e.stopPropagation();app.classList.toggle('dd');};
  document.addEventListener('click',function(e){if(!e.target.closest('.nx-dd'))app.classList.remove('dd');});
  app.addEventListener('click',function(e){var b=e.target.closest('[data-x]');if(b)click(b.dataset.x);});

  /* ---------- 모델 찾기 ---------- */
  var mode='sub',openCode=null,openTerm=null,listSrc='q';
  var Q=$('#nxQ'),res=$('.nx-res',app),cats=$('.nx-cats',app);
  var setMode=function(m){mode=m;$$('.nx-mode button',app).forEach(function(b){b.classList.toggle('on',b.dataset.m===m);});openCode=null;
    if(m==='lump'&&$('#buyType .on')&&$('#buyType .on').dataset.v==='sub')click('#buyType [data-v="both"]');
    Q.placeholder=m==='sub'?'모델코드나 품목을 입력하세요 (예: WF19, 4도어, 김냉)':'일시불 모델코드나 품목 (예: KQ77, RQ, 김치냉장고)';search();drawCats();};
  $('.nx-mode',app).onclick=function(e){var b=e.target.closest('[data-m]');if(b)setMode(b.dataset.m);};
  function drawCats(){
    if(mode==='sub'){cats.innerHTML=$$('#catChips button').map(function(b,i){return '<button type="button" data-ci="'+i+'" class="'+(b.classList.contains('on')?'on':'')+'">'+esc(T(b))+'</button>';}).join('');}
    else{cats.innerHTML=$$('#lCats button').map(function(b,i){return '<button type="button" data-li="'+i+'" class="'+(b.classList.contains('on')?'on':'')+'">'+esc(T(b))+'</button>';}).join('');}
  }
  cats.onclick=function(e){var b=e.target.closest('[data-ci]');if(b){Q.value='';var h=$('#q');h.value='';h.dispatchEvent(new Event('input',{bubbles:true}));click($$('#catChips button')[+b.dataset.ci]);listSrc='cat';openCode=null;setTimeout(function(){drawCats();drawRes();},30);return;}
    var l=e.target.closest('[data-li]');if(l){click($$('#lCats button')[+l.dataset.li]);setTimeout(function(){drawCats();drawRes();},30);}};
  var st=null;
  function search(){var v=Q.value;
    if(mode==='sub'){var h=$('#q');h.value=v;h.dispatchEvent(new Event('input',{bubbles:true}));listSrc=v.trim().length>=2?'q':'cat';}
    else{var l=$('#lq');l.value=v;l.dispatchEvent(new Event('input',{bubbles:true}));}
    drawRes();}
  Q.addEventListener('input',function(){clearTimeout(st);st=setTimeout(search,80);});
  Q.addEventListener('keydown',function(e){if(e.key!=='Enter')return;e.preventDefault();var f=$('.nx-row',res);if(!f)return;if(mode==='sub')openRow(f.dataset.code,null);else click(f.querySelector('[data-la]'));});

  function termCells(code){var m=X.byCode[code];if(!m)return '';var ys=X.uniqYears(m),mx=X.maxYears(X.catOf(m));
    return ys.map(function(y){var mn=Math.min.apply(null,m[3].filter(function(p){return p[0]===y;}).map(function(p){return p[2];}));
      return '<button type="button" class="nx-tc'+(y===mx?' mx':'')+'" data-term="'+y+'"><small>'+y+'년'+(y===mx?' 최장':'')+'</small>'+won(mn)+'</button>';}).join('');}
  function drawRes(){
    if(mode==='sub'){
      var src=listSrc==='q'&&$('#qList').style.display!=='none'?'#qList':'#list';
      var its=$$(src+' .it');
      var msg=$(src+' .msg');
      if(!its.length){res.innerHTML=Q.value.trim().length>=2||vis($('#list'))?'<div class="nx-empty">'+(msg?msg.innerHTML.replace(/아래 <b>품목으로 찾기<\/b>를/,'위 품목을'):'일치하는 모델이 없어요')+'</div>':'<div class="nx-empty">모델코드를 입력하거나 위에서 품목을 고르세요.<br><small>월 금액은 할인 전 정상 구독료 최저가예요. 기간을 누르면 바로 옵션을 고를 수 있어요.</small></div>';return;}
      res.innerHTML='<div class="nx-rh"><span>모델</span><span>기간별 정상 월 구독료 (최저)</span></div>'+its.slice(0,60).map(function(it){var code=T($('b',it)),meta=T($('span',it));
        var o=openCode===code;
        return '<div class="nx-row'+(o?' open':'')+'" data-code="'+esc(code)+'"><div class="nx-rm" data-open><b>'+esc(code)+'</b><small>'+esc(meta)+'</small></div><div class="nx-terms">'+termCells(code)+'</div>'+(o?'<div class="nx-opt"></div>':'')+'</div>';}).join('')
        +(its.length>60?'<div class="nx-empty"><small>'+its.length+'개 중 60개 · 검색어를 더 입력해 주세요</small></div>':'');
      if(openCode)drawOpt();
    }else{
      var lits=$$('#lqList .it[data-ladd]');var src2=lits.length?lits:$$('#lCatList .lrow[data-ladd]:not(.lhd)');
      if(!src2.length){res.innerHTML='<div class="nx-empty">일시불 모델코드를 입력하거나 품목을 고르세요.</div>';return;}
      res.innerHTML='<div class="nx-rh"><span>일시불 모델</span><span>판매가</span></div>'+src2.slice(0,60).map(function(it,i){var code=it.dataset.ladd,meta=lits.length?T($('span',it)):T($('.lr-t',it)),pr=lits.length?T($('.pr',it)):T($('.lr-p',it));
        return '<div class="nx-row lp" data-code="'+esc(code)+'"><div class="nx-rm"><b>'+esc(code)+'</b><small>'+esc(meta)+'</small></div><div class="nx-lp">'+esc(pr||'직접 입력')+'</div><button type="button" class="nx-add" data-la="'+i+'">일시불 담기</button></div>';}).join('');
      res._src=src2;
    }
  }
  res.addEventListener('click',function(e){
    var la=e.target.closest('[data-la]');if(la){click(res._src[+la.dataset.la]);setTimeout(drawRes,80);return;}
    var row=e.target.closest('.nx-row');if(!row||mode!=='sub')return;
    var oe=e.target.closest('.nx-opt');if(oe){optClick(e);return;}
    var t=e.target.closest('[data-term]');openRow(row.dataset.code,t?+t.dataset.term:null);});
  function openRow(code,term){
    if(openCode===code&&term==null){openCode=null;drawRes();return;}
    var src=listSrc==='q'&&$('#qList').style.display!=='none'?'#qList':'#list';
    var it=$$(src+' .it').filter(function(x){return T($('b',x))===code;})[0];
    openCode=code;openTerm=term;if(it)it.click();
    if(term)click('#terms [data-v="'+term+'"]');
    /* 예전 화면이 목록을 닫아도 같은 결과를 계속 보여 주게 다시 검색 */
    if(listSrc==='q'){var h=$('#q');if(h.value!==Q.value){h.value=Q.value;}h.dispatchEvent(new Event('input',{bubbles:true}));}
    else if($('#catChips .on')){$('#list').style.display='block';}
    drawRes();}
  function chipsHtml(id,key){return $$(id+' button').map(function(b,i){return '<button type="button" class="nx-chip'+(b.classList.contains('on')?' on':'')+'" data-'+key+'="'+i+'">'+b.innerHTML+'</button>';}).join('');}
  function drawOpt(){var box=$('.nx-row.open .nx-opt',res);if(!box||!$('#picked')||$('#picked').style.display==='none')return;
    box.innerHTML='<div class="nx-og"><span>계약 기간</span><div>'+chipsHtml('#terms','ot')+'</div></div>'
      +'<div class="nx-og"><span>케어</span><div>'+chipsHtml('#types','oy')+'</div></div>'
      +(vis($('#cycWrap'))?'<div class="nx-og"><span>주기</span><div>'+chipsHtml('#cycles','oc')+'</div></div>':'')
      +'<div class="nx-og"><span>선납</span><div>'+chipsHtml('#pkPre','op')+'</div></div>'
      +($('#pkPromo').innerHTML?'<div class="nx-og"><span>판촉</span><div class="nx-promo">'+$('#pkPromo').innerHTML+'</div></div>':'')
      +'<div class="nx-ob"><div><small>'+esc(T($('#pkSub1')))+'</small><b>'+$('#pkPrice').innerHTML+'</b><small>'+esc(T($('#pkSub2')))+'</small></div>'
      +'<div class="nx-oa">'+(vis($('#addLumpBtn'))?'<button type="button" class="nx-b2" data-olump>일시불로 담기</button>':'')+'<button type="button" class="nx-b1" data-oadd>구독 담기</button></div></div>';}
  function optClick(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    if(d.ot!=null)click($$('#terms button')[+d.ot]);else if(d.oy!=null)click($$('#types button')[+d.oy]);else if(d.oc!=null)click($$('#cycles button')[+d.oc]);else if(d.op!=null)click($$('#pkPre button')[+d.op]);
    else if(d.oadd!=null){click('#addBtn');openCode=null;}else if(d.olump!=null){click('#addLumpBtn');openCode=null;}
    setTimeout(drawRes,30);}

  /* ---------- 견적서 ---------- */
  var paper=$('.nx-paper',app);
  function seg(id,key){return $$(id+' button').map(function(b){return '<button type="button" data-'+key+'="'+b.dataset.v+'" class="'+(b.classList.contains('on')?'on':'')+'">'+esc(T(b))+'</button>';}).join('');}
  function sumGroups(){return $$('#sList .sgrp').filter(vis).map(function(g){var h=T($('.sg-h',g)).replace(/^[^\w가-힣]+/,'');
      var rows=$$(':scope>div:not(.sg-h)',g).map(function(r){var s=$$(':scope>span',r);if(s.length<2)return null;return {k:T(s[0]).replace(/^[^\w가-힣(]+/,''),v:T(s[1]),b:!!$('b',r),c:s[1].className};}).filter(Boolean);
      return {h:h,rows:rows};});}
  function lumpRows(){return $$('#lumpList tbody tr').map(function(tr){var c=T($('td.l b',tr));if(!c)return null;var tds=$$('td',tr);var pi=$('[data-lpi]',tr);
      var fin=tds.length>=7?T(tds[6]):'';return {code:c,meta:T($('td.l small',tr)),p:pi?pi.value:'',fin:fin};}).filter(Boolean);}
  function drawPaper(){
    var items=X.calcItems(),buy=($('#buyType .on')||{dataset:{}}).dataset.v||'sub';
    var showCust=vis($('#custWrap')),subOn=buy!=='lump',lumpOn=buy!=='sub';
    var h='<div class="nx-ph"><div><small>SAMSUNG AI SUBSCRIPTION</small><b>견적서</b></div><span>'+esc(T($('#polPer')))+'</span></div>';
    h+='<div class="nx-cond"><div class="nx-seg" data-g="buy">'+seg('#buyType','by')+'</div>'+(showCust?'<div class="nx-seg" data-g="cust">'+seg('#custType','cu')+'</div>':'')+'</div>';
    if(subOn){
      h+='<div class="nx-sec"><div class="nx-sh"><b>구독</b><span>'+items.length+'개</span></div>';
      if(!items.length)h+='<div class="nx-none">왼쪽에서 모델을 찾아 담아 주세요.</div>';
      h+=items.map(function(it,i){var pre=$('#cart select[data-pre="'+i+'"]');
        return '<div class="nx-li"><div class="nx-ll"><b>'+esc(it.code)+'</b><small>'+esc(it.cat+' · '+it.y+'년 · '+it.type)+'</small>'
          +'<small class="nx-lt">'+it.parts.map(function(p){return esc(p[0])+' '+Math.round(p[1]*1000)/10+'%';}).join(' · ')+'</small>'
          +(pre?'<label class="nx-pre">선납 <select data-ip="'+i+'">'+$$('option',pre).map(function(o){return '<option value="'+o.value+'"'+(o.selected?' selected':'')+'>'+esc(o.textContent)+'</option>';}).join('')+'</select></label>':'')+'</div>'
          +'<div class="nx-lr">'+(it.mon2!==it.mon?'<s>'+won(it.mon)+'</s>':'')+'<b>'+won(it.mon2)+'</b><small>월</small></div><button type="button" class="nx-del" data-id="'+i+'" aria-label="빼기">×</button></div>';}).join('');
      var cb=$('#sCombo');if(cb&&cb.style.display!=='none'&&T(cb))h+='<div class="nx-tip">'+esc(T(cb).replace(/신규 결합으로 바꾸기$/,''))+' <button type="button" data-combo2>신규 결합으로 바꾸기</button></div>';
      h+='</div>';
      if(items.length&&vis($('#secCard'))){
        var us=$$('#usage button'),cards=$$('#cardInfo .cx[data-cx]'),multi=$('#multiOn')&&$('#multiOn').checked;
        h+='<div class="nx-sec"><div class="nx-sh"><b>제휴카드</b><label class="nx-us">전월실적 <select data-us>'+us.map(function(b){return '<option value="'+b.dataset.v+'"'+(b.classList.contains('on')?' selected':'')+'>'+esc(T(b))+'</option>';}).join('')+'</select></label></div>';
        if(multi)h+='<div class="nx-none">카드 여러 장 나눠 결제 중 · <button type="button" class="nx-lk" data-x="#secCard" data-sheet-card>설정 열기</button></div>';
        else h+='<div class="nx-cards">'+cards.map(function(c){var sel=c.classList.contains('sel'),r=$('.cx-r b',c),v=r?T(r):'';
            return '<button type="button" class="nx-cd'+(sel?' on':'')+'" data-cd="'+c.dataset.cx+'"><span>'+($('.cx-best',c)?'<i>추천</i>':'')+esc(T($('.cx-n',c)).replace(/^BEST\s*/,''))+'</span><b>'+(v&&v!=='할인 없음'?'월 '+esc(v):'<em>할인 없음</em>')+'</b></button>';}).join('')+'</div>';
        h+='</div>';}
    }
    if(lumpOn){var lr=lumpRows();
      h+='<div class="nx-sec"><div class="nx-sh"><b>일시불</b><span>'+lr.length+'대</span><button type="button" class="nx-lk" data-lsheet>상세 편집</button></div>'
        +'<div class="nx-seg sm">'+$$('#lPay button').map(function(b){return '<button type="button" data-lp="'+b.dataset.v+'" class="'+(b.classList.contains('on')?'on':'')+'">'+esc(T(b))+'</button>';}).join('')+'</div>';
      if(!lr.length)h+='<div class="nx-none">왼쪽 \'일시불 모델\'에서 담아 주세요.</div>';
      h+=lr.map(function(l){return '<div class="nx-li"><div class="nx-ll"><b>'+esc(l.code)+'</b><small>'+esc(l.meta)+'</small></div><div class="nx-lr">'+(l.p?'<s>'+esc(l.p)+'원</s>':'')+'<b>'+esc(l.fin||l.p||'-')+'</b></div></div>';}).join('');
      h+='</div>';}
    /* 합계 (예전 견적 칸 숫자 그대로) */
    var gs=sumGroups();
    if(gs.length){h+='<div class="nx-tot">'+gs.map(function(g){return '<div class="nx-tg"><div class="nx-tgh">'+esc(g.h)+'</div>'+g.rows.map(function(r){return '<div class="nx-tr2'+(r.b?' b':'')+'"><span>'+esc(r.k)+'</span><span class="'+esc(r.c)+'">'+esc(r.v)+'</span></div>';}).join('')+'</div>';}).join('')+'</div>';}
    var feel=$('#fTog b');
    h+='<div class="nx-grand"><small>'+esc(T($('#sCap')))+'</small><b>'+esc(T($('#sBig')))+'</b><small>'+esc(T($('#sSub')))+(feel&&vis($('#fTog'))?' · 체감가 '+esc(T(feel)):'')+'</small></div>';
    h+='<div class="nx-act"><button type="button" class="nx-b1" data-x="#printBtn">견적 인쇄</button><button type="button" class="nx-b2" data-x="#viewBtn">고객에게 보여 주기</button><button type="button" class="nx-b2" data-x="#capBtn">이미지 저장</button>'
      +'<div class="nx-dd up"><button type="button" class="nx-b2" data-dd2>더보기</button><div class="nx-menu">'
      +[['#saveBtn','견적 보관'],['#cmpSubBtn','구독 비교'],['#bestBtn','최저 조합 찾기'],['#specBtn','스펙 비교'],['#copyBtn','견적 복사'],['#resetBtn','초기화']].map(function(x){return '<button type="button" data-x="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div></div></div>';
    paper.innerHTML=h;
    var mb=$('.nx-mbar',app);$('small',mb).textContent=T($('#barCap'));$('b',mb).textContent=T($('#barVal'));
    $('.nx-per',app).textContent=T($('#polPer'));$('.nx-me',app).textContent=T($('#meBtn'))||'사번';
  }
  paper.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;var d=b.dataset;
    if(d.by)click('#buyType [data-v="'+d.by+'"]');else if(d.cu)click('#custType [data-v="'+d.cu+'"]');
    else if(d.id!=null)click('#cart [data-del="'+d.id+'"]');else if(d.cd)click('#secCard [data-cxs="'+d.cd+'"]');
    else if(d.lp)click('#lPay [data-v="'+d.lp+'"]');else if(d.combo2!=null)click('#sCombo [data-combo]');
    else if(d.lsheet!=null)openSheet('lump');else if(d.sheetCard!=null){openSheet('card');}
    else if(d.dd2!=null){e.stopPropagation();b.parentNode.classList.toggle('op');return;}
    if(d.x&&!d.sheetCard){var dd=b.closest('.nx-dd');if(dd)dd.classList.remove('op');}
  });
  document.addEventListener('click',function(e){if(!e.target.closest('.nx-dd.up'))$$('.nx-dd.up.op').forEach(function(x){x.classList.remove('op');});});
  paper.addEventListener('change',function(e){var t=e.target;
    if(t.dataset.ip!=null){var s=$('#cart select[data-pre="'+t.dataset.ip+'"]');if(s){s.value=t.value;s.dispatchEvent(new Event('change',{bubbles:true}));}}
    if(t.dataset.us!=null){var u=$('#usage [data-v="'+t.value+'"]');if(u)u.click();}});

  /* 일시불 상세 · 카드 여러 장: 예전 칸을 시트로 열어서 그대로 씀 */
  var sheet=$('.nx-sheet',app),sb=$('.nx-sheet-b',sheet),home={};
  function openSheet(k){var id=k==='lump'?'secLump':'secCard',el=document.getElementById(id);if(!el)return;home[id]={p:el.parentNode,n:el.nextSibling};sb.appendChild(el);sheet._id=id;
    $('.nx-sheet-h b',sheet).textContent=k==='lump'?'일시불 상세 · 금액 고치기':'제휴카드 상세';sheet.classList.add('on');}
  function closeSheet(){var id=sheet._id,el=id&&document.getElementById(id);if(el&&home[id])home[id].p.insertBefore(el,home[id].n);sheet.classList.remove('on');sheet._id=null;}
  $('[data-close]',sheet).onclick=closeSheet;sheet.addEventListener('click',function(e){if(e.target===sheet)closeSheet();});

  /* TV 프리미엄 패키지 (기간 한정) — 원래 칸을 찾기 쪽에 그대로 */
  var tvp=$('#tvpWrap'),tvb=$('.nx-tvp',app);if(tvp){tvb.appendChild(tvp);tvb.classList.add('fold');
    tvb.addEventListener('click',function(e){if(e.target.closest('.lbl'))tvb.classList.toggle('fold');});
    var tvs=function(){tvb.style.display=tvp.style.display==='none'?'none':'';};new MutationObserver(tvs).observe(tvp,{attributes:true,attributeFilter:['style']});tvs();}

  /* 모바일: 견적서는 아래에서 올라오는 판 */
  $('.nx-mbar button',app).onclick=function(){app.classList.add('rcopen');};
  var rc=$('.nx-rc',app);var mx=document.createElement('button');mx.type='button';mx.className='nx-rcx';mx.textContent='닫기';mx.onclick=function(){app.classList.remove('rcopen');};rc.insertBefore(mx,rc.firstChild);

  /* 예전 화면이 바뀌면 새 화면도 다시 그림 */
  var tm=null,redraw=function(){clearTimeout(tm);tm=setTimeout(function(){drawPaper();if(mode==='lump')drawRes();else if(openCode)drawOpt();drawCats();},40);};
  new MutationObserver(redraw).observe($('.wrap'),{subtree:true,childList:true,attributes:true,characterData:true,attributeFilter:['class','style','value']});
  sb&&new MutationObserver(redraw).observe(sb,{subtree:true,childList:true,characterData:true});
  drawCats();drawRes();drawPaper();

  function CSS(){return [
  '.nx-sw{position:fixed;left:12px;bottom:12px;z-index:400;display:flex;align-items:center;gap:2px;background:#111;color:#bbb;border-radius:8px;padding:3px;font:700 12px/1 system-ui,-apple-system,"Apple SD Gothic Neo","Malgun Gothic",sans-serif}',
  '.nx-app.rcopen~.nx-sw{display:none}',
  '.nx-sw span{padding:0 6px}.nx-sw a{color:#eee;text-decoration:none;padding:7px 10px;border-radius:6px}.nx-sw a.on{background:#fff;color:#111}',
  '@media print{.nx-app,.nx-sw{display:none!important}}',
  'html.nx .top,html.nx .wrap,html.nx .promo-bn,html.nx #brandBn,html.nx .side-tabs,html.nx .bar,html.nx .foot,html.nx .fab,html.nx .side-tog,html.nx .testbar{display:none!important}',
  'html.nx body{background:#f4f4f2;padding-bottom:0}',
  /* 공통 */
  '.nx-app{--k:#111;--g:#6b6b6b;--l:#e4e4e0;--a:#1428a0;--p:#fff;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR",sans-serif;color:var(--k);font-variant-numeric:tabular-nums}',
  '.nx-app button{font:inherit;cursor:pointer}',
  '.nx-app select{width:auto;min-height:0;height:auto;border-radius:6px;padding:3px 6px;font-size:12.5px;border:1px solid var(--l);background:#fff}',
  '.nx-app label{margin:0}',
  '.nx-top{position:sticky;top:0;z-index:50;height:56px;display:flex;align-items:center;gap:16px;padding:0 20px;background:#fff;border-bottom:1px solid var(--l)}',
  '.nx-brand{display:flex;align-items:center;gap:14px}.nx-brand>b{font-size:17px;letter-spacing:-.3px}',
  '.nx-bsw{display:flex;border:1px solid var(--l);border-radius:8px;overflow:hidden}.nx-bsw button{border:0;background:#fff;padding:6px 14px;font-size:13px;font-weight:700;color:var(--g)}.nx-bsw button.on{background:var(--k);color:#fff}',
  '.nx-per{font-size:12.5px;color:var(--g)}',
  '.nx-tr{margin-left:auto;display:flex;gap:6px;align-items:center}',
  '.nx-tbtn{border:1px solid var(--l);background:#fff;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:600;color:#333}.nx-tbtn:hover{border-color:#999}',
  '.nx-dd{position:relative}.nx-menu{display:none;position:absolute;right:0;top:calc(100% + 6px);min-width:180px;background:#fff;border:1px solid var(--l);border-radius:10px;padding:6px;box-shadow:0 12px 32px rgba(0,0,0,.12);z-index:60}',
  '.nx-app.dd .nx-top .nx-menu,.nx-dd.op .nx-menu{display:block}.nx-dd.up .nx-menu{top:auto;bottom:calc(100% + 6px)}',
  '.nx-menu button{display:block;width:100%;text-align:left;border:0;background:none;padding:9px 12px;border-radius:6px;font-size:14px}.nx-menu button:hover{background:#f2f2ef}',
  '.nx-body{display:grid;grid-template-columns:minmax(0,1fr) 440px;gap:0;min-height:calc(100vh - 56px)}',
  /* 찾기 */
  '.nx-find{padding:28px 32px 80px;min-width:0}',
  '.nx-mode{display:inline-flex;gap:2px;background:#e9e9e5;border-radius:10px;padding:3px;margin-bottom:14px}.nx-mode button{border:0;background:none;padding:8px 16px;border-radius:8px;font-size:14px;font-weight:700;color:var(--g)}.nx-mode button.on{background:#fff;color:var(--k);box-shadow:0 1px 3px rgba(0,0,0,.1)}',
  '.nx-q{display:flex;align-items:center;background:#fff;border:2px solid var(--k);border-radius:14px;padding:0 16px;height:64px}',
  '.nx-q input{flex:1;border:0;outline:0;font-size:22px;font-weight:600;background:none;min-width:0;letter-spacing:-.3px}.nx-q input::placeholder{color:#b5b5b0;font-weight:500}',
  '.nx-q kbd{font:600 11px/1 inherit;color:var(--g);border:1px solid var(--l);border-radius:5px;padding:4px 6px}',
  '.nx-cats{display:flex;flex-wrap:wrap;gap:6px;margin:14px 0 6px}.nx-cats button{border:1px solid var(--l);background:#fff;border-radius:999px;padding:6px 13px;font-size:13.5px;color:#333}.nx-cats button.on{background:var(--k);border-color:var(--k);color:#fff}',
  '.nx-tvp.fold #tvpWrap>:not(.lbl){display:none!important}.nx-tvp .lbl{cursor:pointer;margin:0!important}.nx-tvp .lbl::after{content:" 펼치기 ▾";font-size:12px;color:#6b6b6b;font-weight:600}.nx-tvp:not(.fold) .lbl::after{content:" 접기 ▴"}.nx-tvp:not(.fold) .lbl{margin-bottom:8px!important}',
  '.nx-tvp:empty{display:none}.nx-tvp{margin:10px 0;padding:12px 14px;background:#fff;border:1px solid var(--l);border-radius:12px}.nx-tvp .lbl{font-size:13px;font-weight:700;margin-bottom:6px}.nx-tvp .chips{display:flex;flex-wrap:wrap;gap:6px}',
  '.nx-res{margin-top:16px;background:#fff;border:1px solid var(--l);border-radius:14px;overflow:hidden}',
  '.nx-rh{display:grid;grid-template-columns:260px 1fr;gap:12px;padding:10px 16px;font-size:12px;color:var(--g);border-bottom:1px solid var(--l);background:#fafaf8}',
  '.nx-row{display:grid;grid-template-columns:260px 1fr;gap:12px;align-items:center;padding:10px 16px;border-bottom:1px solid #efefeb}.nx-row:last-child{border-bottom:0}',
  '.nx-row:hover{background:#fafaf8}.nx-row.open{background:#f7f8fc}',
  '.nx-rm{cursor:pointer;min-width:0}.nx-rm b{display:block;font-size:15.5px;letter-spacing:-.2px}.nx-rm small{display:block;font-size:12px;color:var(--g);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
  '.nx-terms{display:flex;gap:6px;flex-wrap:wrap}',
  '.nx-tc{border:1px solid var(--l);background:#fff;border-radius:8px;padding:5px 10px;text-align:left;font-size:14px;font-weight:700;min-width:96px}.nx-tc small{display:block;font-size:11px;font-weight:600;color:var(--g)}.nx-tc.mx{border-color:#c9cdea}.nx-tc:hover{border-color:var(--a);color:var(--a)}',
  '.nx-opt{grid-column:1/-1;border-top:1px dashed #d5d8ea;margin-top:6px;padding-top:12px;display:flex;flex-direction:column;gap:8px}',
  '.nx-og{display:grid;grid-template-columns:72px 1fr;gap:8px;align-items:start}.nx-og>span{font-size:12.5px;color:var(--g);padding-top:7px}.nx-og>div{display:flex;flex-wrap:wrap;gap:5px}',
  '.nx-chip{border:1px solid var(--l);background:#fff;border-radius:8px;padding:6px 10px;font-size:13px;font-weight:600}.nx-chip small{font-weight:500;color:var(--g);margin-left:2px}.nx-chip.on{border-color:var(--a);background:var(--a);color:#fff}.nx-chip.on small{color:#dfe3ff}',
  '.nx-promo .tag{font-size:12px;padding:3px 8px;border-radius:6px;background:#f1f1ee;margin-right:4px}',
  '.nx-ob{display:flex;align-items:flex-end;justify-content:space-between;gap:12px;margin-top:4px;padding-top:10px;border-top:1px solid #e6e8f2}',
  '.nx-ob small{display:block;font-size:12px;color:var(--g)}.nx-ob b{display:block;font-size:24px;letter-spacing:-.5px}.nx-ob b span{font-size:13px!important}',
  '.nx-oa{display:flex;gap:6px;flex:none}',
  '.nx-b1{border:0;background:var(--a);color:#fff;border-radius:10px;padding:12px 20px;font-size:15px;font-weight:800}.nx-b1:hover{filter:brightness(1.12)}',
  '.nx-b2{border:1px solid var(--l);background:#fff;color:var(--k);border-radius:10px;padding:11px 16px;font-size:14px;font-weight:700}.nx-b2:hover{border-color:#999}',
  '.nx-row.lp{grid-template-columns:1fr 130px auto}.nx-lp{font-weight:700;text-align:right}.nx-add{border:1px solid var(--k);background:#fff;border-radius:8px;padding:7px 12px;font-size:13px;font-weight:700}.nx-add:hover{background:var(--k);color:#fff}',
  '.nx-empty{padding:40px 20px;text-align:center;color:var(--g);font-size:14px;line-height:1.7}.nx-empty small{font-size:12.5px}',
  /* 견적서 */
  '.nx-rc{background:#e9e9e5;border-left:1px solid var(--l);padding:20px;position:sticky;top:56px;height:calc(100vh - 56px);overflow-y:auto}',
  '.nx-rcx{display:none}',
  '.nx-paper{background:var(--p);border-radius:4px;box-shadow:0 1px 2px rgba(0,0,0,.06),0 8px 24px rgba(0,0,0,.06);padding:22px 22px 18px}',
  '.nx-ph{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:2px solid var(--k);padding-bottom:10px;margin-bottom:12px}.nx-ph small{display:block;font-size:10px;letter-spacing:2px;color:var(--g)}.nx-ph b{font-size:22px;letter-spacing:-.5px}.nx-ph>span{font-size:11.5px;color:var(--g)}',
  '.nx-cond{display:flex;flex-direction:column;gap:6px;margin-bottom:6px}',
  '.nx-seg{display:flex;background:#f1f1ee;border-radius:8px;padding:2px;gap:2px}.nx-seg button{flex:1;border:0;background:none;padding:7px 4px;border-radius:6px;font-size:12.5px;font-weight:700;color:var(--g);white-space:nowrap}.nx-seg button.on{background:#fff;color:var(--k);box-shadow:0 1px 2px rgba(0,0,0,.12)}',
  '.nx-seg.sm{flex-wrap:wrap;margin:6px 0}.nx-seg.sm button{flex:1 0 auto;font-size:12px;padding:6px 8px}',
  '.nx-sec{border-top:1px solid var(--l);padding-top:12px;margin-top:12px}',
  '.nx-sh{display:flex;align-items:center;gap:8px;margin-bottom:6px}.nx-sh b{font-size:14px}.nx-sh>span{font-size:12px;color:var(--g)}',
  '.nx-lk{margin-left:auto;border:0;background:none;color:var(--a);font-size:12.5px;font-weight:700;padding:0}',
  '.nx-none{font-size:13px;color:var(--g);padding:6px 0}',
  '.nx-li{display:grid;grid-template-columns:minmax(0,1fr) auto 22px;gap:8px;align-items:start;padding:9px 0;border-bottom:1px dotted #d8d8d2}.nx-li:last-of-type{border-bottom:0}',
  '.nx-ll b{display:block;font-size:14px}.nx-ll small{display:block;font-size:11.5px;color:var(--g)}.nx-ll .nx-lt{color:#4b5bb5}',
  '.nx-pre{display:inline-flex;gap:4px;align-items:center;font-size:11.5px;color:var(--g);margin-top:4px}.nx-pre select{font:inherit;font-size:12px;border:1px solid var(--l);border-radius:6px;padding:2px 4px;background:#fff}',
  '.nx-lr{text-align:right;white-space:nowrap}.nx-lr s{display:block;font-size:11.5px;color:#a3a39e}.nx-lr b{font-size:15px}.nx-lr small{font-size:11px;color:var(--g);margin-left:2px}',
  '.nx-del{border:0;background:none;color:#a3a39e;font-size:18px;line-height:1;padding:0}.nx-del:hover{color:#c00}',
  '.nx-tip{font-size:12.5px;background:#fff8e6;border:1px solid #f1dfae;border-radius:8px;padding:8px 10px;margin-top:6px;line-height:1.5}.nx-tip button{border:0;background:#111;color:#fff;border-radius:6px;padding:4px 8px;font-size:12px;font-weight:700;margin-left:4px}',
  '.nx-us{margin-left:auto;font-size:12px;color:var(--g)}.nx-us select{font:inherit;font-size:12.5px;border:1px solid var(--l);border-radius:6px;padding:3px 6px;margin-left:4px;background:#fff}',
  '.nx-cards{display:grid;grid-template-columns:1fr 1fr;gap:5px}',
  '.nx-cd{display:flex;flex-direction:column;align-items:flex-start;gap:1px;border:1px solid var(--l);background:#fff;border-radius:8px;padding:7px 9px;text-align:left}.nx-cd span{font-size:12px;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}.nx-cd i{font-style:normal;font-size:10px;font-weight:800;color:var(--a);margin-right:4px}.nx-cd b{font-size:13.5px}.nx-cd em{font-style:normal;font-weight:500;color:#a3a39e;font-size:12px}',
  '.nx-cd.on{border-color:var(--k);box-shadow:inset 0 0 0 1px var(--k)}',
  '.nx-tot{border-top:1px solid var(--l);margin-top:12px;padding-top:8px}',
  '.nx-tg{padding:4px 0}.nx-tgh{font-size:11px;letter-spacing:.5px;color:var(--g);font-weight:700;margin:4px 0 2px}',
  '.nx-tr2{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:2px 0}.nx-tr2.b{font-weight:800}.nx-tr2 .minus{color:#c0362c}.nx-tr2 .plus{color:#18794e}',
  '.nx-grand{border-top:2px solid var(--k);margin-top:10px;padding-top:12px}.nx-grand small{display:block;font-size:12px;color:var(--g)}.nx-grand b{display:block;font-size:34px;letter-spacing:-1px;line-height:1.15}',
  '.nx-act{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:14px}.nx-act .nx-b1{grid-column:1/-1;padding:14px}.nx-act .nx-dd{grid-column:1/-1}.nx-act .nx-dd>button{width:100%}',
  '.nx-mbar{display:none}',
  '.nx-sheet{position:fixed;inset:0;z-index:90;background:rgba(0,0,0,.35);display:none}.nx-sheet.on{display:block}',
  '.nx-sheet-in{position:absolute;right:0;top:0;bottom:0;width:min(980px,100vw);background:#f4f5f8;display:flex;flex-direction:column}',
  '.nx-sheet-h{display:flex;align-items:center;justify-content:space-between;padding:14px 18px;background:#fff;border-bottom:1px solid #e4e4e0}.nx-sheet-h b{font-size:16px}.nx-sheet-h button{border:1px solid #ddd;background:#fff;border-radius:8px;padding:7px 14px;font-weight:700}',
  '.nx-sheet-b{overflow-y:auto;padding:14px}.nx-sheet-b>section{display:block!important;margin:0}',
  '@media(max-width:1180px){.nx-body{grid-template-columns:minmax(0,1fr) 380px}.nx-find{padding:20px}.nx-rh,.nx-row{grid-template-columns:200px 1fr}}',
  /* 모바일 */
  '@media(max-width:860px){',
  '  .nx-top{height:52px;padding:0 12px;gap:8px}.nx-brand>b{display:none}.nx-per{display:none}.nx-tr .nx-tbtn[data-x="#resetTop"],.nx-tr .nx-me{display:none}.nx-bsw button{padding:6px 10px}',
  '  .nx-body{display:block}.nx-find{padding:14px 12px 110px}',
  '  .nx-q{height:54px;border-radius:12px}.nx-q input{font-size:18px}.nx-q kbd{display:none}',
  '  .nx-cats{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;margin:10px -12px 4px;padding:0 12px}.nx-cats::-webkit-scrollbar{display:none}.nx-cats button{flex:none}',
  '  .nx-rh{display:none}.nx-row{grid-template-columns:1fr;gap:6px;padding:12px}.nx-terms{overflow-x:auto;flex-wrap:nowrap;scrollbar-width:none}.nx-tc{flex:none;min-width:88px}',
  '  .nx-row.lp{grid-template-columns:1fr auto}.nx-row.lp .nx-add{grid-column:1/-1}',
  '  .nx-og{grid-template-columns:1fr}.nx-og>span{padding:0}.nx-ob{flex-direction:column;align-items:stretch}.nx-oa .nx-b1{flex:1}',
  '  .nx-rc{position:fixed;inset:0;top:0;height:auto;z-index:80;transform:translateY(100%);transition:transform .25s ease;padding:52px 10px 20px;border:0}',
  '  .nx-app.rcopen .nx-rc{transform:none}',
  '  .nx-rcx{display:block;position:fixed;top:10px;right:12px;z-index:2;border:1px solid #ccc;background:#fff;border-radius:8px;padding:7px 14px;font-weight:700}',
  '  .nx-mbar{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:70;background:#111;color:#fff;align-items:center;justify-content:space-between;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}',
  '  .nx-mbar small{display:block;font-size:11.5px;color:#aaa}.nx-mbar b{font-size:20px}.nx-mbar button{border:0;background:#fff;color:#111;border-radius:10px;padding:12px 16px;font-weight:800}',
  '  .nx-sw{bottom:78px;left:8px;font-size:11px}.nx-sw a{padding:5px 8px}',
  '}'
  ].join('\n');}
})();
