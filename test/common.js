/* 삼성 · LG · 쿠쿠 계산기가 같이 쓰는 코드 (한 번 고치면 세 계산기에 모두 반영)
   - 테스트 화면은 test/common.js, 정식은 루트 common.js를 씀 → tools/promote.py promote 로 옮김
   - 페이지 코드는 함수로 감싸져 있어 직접 못 봄 → 각 페이지가 window.PG 에 meGet · esc · toast · fuLog · markAct · emp 를 넘겨 줌 */

/* 📸 견적 캡처: 화면의 '맞춤 구독 견적' 카드(.card.sum)를 그대로 이미지로 · 아래에 로그인 사번의 지점명 */
function capBr(){var m=PG.meGet(),b=m&&m.br?String(m.br).replace(/^전자랜드\s*/,'').trim():'';return '전자랜드'+(b?' '+b:'');}
function capLib(){if(window.html2canvas)return Promise.resolve();return new Promise(function(res,rej){var sc=document.createElement('script');sc.src=(/\/test\//.test(location.pathname)?'../':'')+'vendor/html2canvas.min.js?v=1.4.1';sc.onload=res;sc.onerror=rej;document.head.appendChild(sc);});}
function capShot(){
  var el=document.querySelector('.card.sum');if(!el)return Promise.reject('no');
  var dt=new Date(),ds=dt.getFullYear()+'.'+(dt.getMonth()+1)+'.'+dt.getDate();
  return capLib().then(function(){var w=el.offsetWidth;
    return html2canvas(el,{scale:Math.min(3,Math.max(2,1000/w)),backgroundColor:null,useCORS:true,logging:false,imageTimeout:4000,
      onclone:function(doc){var c=doc.querySelector('.card.sum');if(!c)return;c.classList.add('cap-mode');c.style.position='static';
        var f=doc.createElement('div');f.className='cap-foot';f.innerHTML='<span>'+PG.esc(capBr())+(PG.emp()?' · 담당 '+PG.esc(PG.emp()):'')+' · '+ds+' 견적</span><span>※ 참고용 견적 · 최종 금액은 계약 시 확인</span>';c.appendChild(f);
        [].forEach.call(c.querySelectorAll('.lumpin input'),function(ip){var sp=doc.createElement('b');sp.className='cap-val';sp.textContent=ip.value||'미입력';ip.replaceWith(sp);});
        [].forEach.call(c.querySelectorAll('.sgrp'),function(g){if(g.querySelector('.lumpin')&&!g.querySelector('.lumpin .cap-val:not(:empty)')){}if(g.querySelector('.lumpin')&&![].some.call(g.querySelectorAll('.cap-val'),function(v){return v.textContent!=='미입력';}))g.style.display='none';});
        [].forEach.call(c.querySelectorAll('img'),function(im){if(!im.complete||!im.naturalWidth){var sp=doc.createElement('span');sp.textContent='📦';im.replaceWith(sp);}});}});});}
function capSave(c){if(!c){PG.toast('담은 모델이 없어요');return;}PG.fuLog('capture');PG.markAct('견적 캡처');
  var dt=new Date(),name='구독견적_'+dt.getFullYear()+('0'+(dt.getMonth()+1)).slice(-2)+('0'+dt.getDate()).slice(-2)+'_'+('0'+dt.getHours()).slice(-2)+('0'+dt.getMinutes()).slice(-2)+'.png';
  c.toBlob(function(b){if(!b){PG.toast('이미지를 만들지 못했어요');return;}
    var file=null;try{file=new File([b],name,{type:'image/png'});}catch(e){}
    var mobile=/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
    if(mobile&&file&&navigator.canShare&&navigator.canShare({files:[file]})){navigator.share({files:[file],title:'맞춤 구독 견적'}).catch(function(){});return;}
    var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},1500);
    var msg='견적 이미지를 저장했어요';
    if(navigator.clipboard&&window.ClipboardItem){navigator.clipboard.write([new ClipboardItem({'image/png':b})]).then(function(){PG.toast(msg+' · 복사도 됐어요 (카톡에 Ctrl+V)');},function(){PG.toast(msg);});}else PG.toast(msg);},'image/png');}

/* ⏰ 프로모션 마감 알림: 담은 모델에 걸린 기간 혜택의 종료일 · D-day 를 견적 카드(#sDue)에 표시 (캡처에도 나옴)
   list: [{label:'혜택 이름', end:'2026-11-24'}] · 이미 끝난 것은 빼고, 같은 혜택은 한 번만, 빨리 끝나는 순 */
function dueDays(end){var t=new Date(),a=Date.UTC(t.getFullYear(),t.getMonth(),t.getDate()),p=String(end).split('-'),b=Date.UTC(+p[0],+p[1]-1,+p[2]);return Math.round((b-a)/864e5);}
function dueText(end){var n=dueDays(end),p=String(end).split('-'),d=new Date(+p[0],+p[1]-1,+p[2]);var md=(+p[1])+'/'+(+p[2])+'('+'일월화수목금토'.charAt(d.getDay())+')';return {n:n,tag:n<=0?'오늘 종료':'D-'+n,md:md};}
function dueSet(list){var el=document.getElementById('sDue');if(!el)return;var seen={},L=[];
  (list||[]).forEach(function(x){if(!x||!x.end||!/^\d{4}-\d{2}-\d{2}$/.test(x.end))return;var k=x.label+'|'+x.end;if(seen[k])return;seen[k]=1;if(dueDays(x.end)<0)return;L.push(x);});
  L.sort(function(a,b){return a.end<b.end?-1:a.end>b.end?1:0;});
  if(!L.length){el.innerHTML='';el.style.display='none';return;}
  el.style.display='';el.innerHTML=L.slice(0,4).map(function(x){var t=dueText(x.end);return '<div class="due'+(t.n<=2?' hot':'')+'">⏰ <b>'+PG.esc(x.label)+'</b> <em>'+t.tag+'</em> · '+t.md+(t.n<=0?'':' 종료')+'</div>';}).join('');}

/* 📢 단가 바뀐 점 요약: 이 기기에 저장해 둔 지난 단가와 지금 단가를 비교해서, 바뀌었으면 한 번 보여 줌
   - 처음 쓰는 기기는 조용히 저장만 (다음 단가 교체부터 보여 줌)
   - map: { 모델코드: 대표 월 요금(가장 싼 요금) }, name: 화면에 쓸 브랜드 이름 */
function snapCheck(brand,name,map){
  if(document.querySelector('#gate.on')||document.querySelector('#termsPop.on')){setTimeout(function(){snapCheck(brand,name,map);},3000);return;}
  var key='snap_'+brand,h=0,ks=Object.keys(map).sort();ks.forEach(function(k){var t=k+':'+map[k]+';';for(var i=0;i<t.length;i++)h=(h*31+t.charCodeAt(i))|0;});
  var old=null;try{old=JSON.parse(localStorage.getItem(key)||'null');}catch(e){}
  var save=function(){try{localStorage.setItem(key,JSON.stringify({h:h,m:map,at:new Date().toISOString().slice(0,10)}));}catch(e){}};
  if(!old||!old.m){save();return;}
  if(old.h===h)return;
  var up=[],dn=[],nw=[],gone=[];
  ks.forEach(function(k){var a=old.m[k],b=map[k];if(a==null)nw.push([k,b]);else if(b>a)up.push([k,a,b]);else if(b<a)dn.push([k,a,b]);});
  Object.keys(old.m).forEach(function(k){if(map[k]==null)gone.push([k,old.m[k]]);});
  save();
  if(!up.length&&!dn.length&&!nw.length&&!gone.length)return;
  up.sort(function(a,b){return (b[2]-b[1])-(a[2]-a[1]);});dn.sort(function(a,b){return (a[2]-a[1])-(b[2]-b[1]);});
  var W=function(n){return Number(n).toLocaleString()+'원';},E=PG.esc;
  var sec=function(title,cls,L,fmt){if(!L.length)return '';var row=function(x){return '<div class="sc-r"><b>'+E(x[0])+'</b><span>'+fmt(x)+'</span></div>';};
    return '<div class="sc-s"><div class="sc-h '+cls+'">'+title+' <small>'+L.length+'개</small></div>'+L.slice(0,6).map(row).join('')+(L.length>6?'<details><summary>나머지 '+(L.length-6)+'개 보기</summary>'+L.slice(6).map(row).join('')+'</details>':'')+'</div>';};
  var d=document.createElement('div');d.className='sc-ov';
  d.innerHTML='<div class="sc-box"><div class="sc-t">📢 '+E(name)+' 단가가 바뀌었어요</div><div class="sc-sub">지난번 접속('+E(old.at||'')+') 이후 바뀐 모델이에요 · 모델별 가장 싼 월 요금 기준</div><div class="sc-body">'
    +sec('⬇ 내린 모델','dn',dn,function(x){return W(x[1])+' → <b>'+W(x[2])+'</b> <i class="dn">'+W(x[2]-x[1])+'</i>';})
    +sec('⬆ 오른 모델','up',up,function(x){return W(x[1])+' → <b>'+W(x[2])+'</b> <i class="up">+'+W(x[2]-x[1])+'</i>';})
    +sec('🆕 새로 생긴 모델','nw',nw,function(x){return '월 '+W(x[1])+'부터';})
    +sec('🚫 빠진 모델','gone',gone,function(x){return '전에는 월 '+W(x[1]);})
    +'</div><button class="sc-ok">확인했어요</button></div>';
  document.body.appendChild(d);d.querySelector('.sc-ok').onclick=function(){d.remove();};
  try{PG.fuLog('pricediff');}catch(e){}
}

/* 💡 추천 팝업 (모델을 담으면 뜸 · 담기 / 바꾸기 / 괜찮아요)
   - ⬆ 한 단계 위: 같은 품목에서 월 1만원 안쪽으로 더 내면 되는 모델
   - ⬇ 더 저렴한: 같은 품목에서 조금 더 싼 모델 (바꾸기)
   - 🤝 함께 담기: 인쇄 · 견적 기록에서 같이 담긴 모델 (기록이 없으면 같이 쓰면 좋은 품목)
   페이지가 window.REC_PAGE 로 넘겨 줌: brand · all() → [{code,grp,cat,price}] · add(code) · cart() → [코드] · removeAt(i)
   💰 최저 조합: REC_PAGE.best() → {rows:[{code,from,to,save}], apply()} */
var REC={pairs:null,pop:{},fb:{},busy:false,off:false};
try{REC.off=localStorage.getItem('recOff')==='1';}catch(e){}
var REC_WITH={'냉장고':['김치냉장고','정수기'],'김치냉장고':['냉장고'],'세탁기':['건조기','에어드레서'],'건조기':['세탁기'],'TV':['오디오','사운드바'],'에어컨':['공기청정기','제습기'],'공기청정기':['에어컨','정수기'],'정수기':['공기청정기','비데'],'식기세척기':['전기레인지','정수기'],'전기레인지':['식기세척기','후드'],'청소기':['공기청정기'],'비데':['정수기'],'밥솥':['정수기','인덕션']};
function recLoadPairs(){if(REC.pairs||!window.REC_PAGE)return;REC.pairs={};
  try{gsrCommon('getPairs',REC_PAGE.brand,function(r){REC.pairs=(r&&r.pairs)||{};REC.pop=(r&&r.pop)||{};REC.fb=(r&&r.fb)||{};});}catch(e){}}
/* 쓸수록 바뀌는 순위: 인기(최근 30일 조회 · 담기 · 인쇄 · 보관) + 추천 반응(보였을 때 담기/바꾸기를 누른 비율) */
function recScore(code,x){var p=REC.pop[code]||0,f=REC.fb[code]||[0,0];return Math.log(1+p)+4*((f[1]+1)/(f[0]+5))+((x&&x.boost)||0);}  /* boost: 판촉 · 활성화 대상 모델 가산점 (페이지가 넣어 줌) */
/* 페이지마다 서버 호출 함수 이름이 달라서(gsr / api) 페이지가 PG.call 로 넘겨 줌 */
function gsrCommon(fn,arg,cb){if(PG.call)PG.call(fn,arg,cb,function(){});}
function recWon(n){return Number(n).toLocaleString()+'원';}
function recFind(code){var A=REC_PAGE.all(),me=null;A.forEach(function(x){if(x.code===code)me=x;});if(!me)return null;
  var cart=REC_PAGE.cart(),inCart=function(c){return cart.indexOf(c)>=0;};
  var same=A.filter(function(x){return x.grp===me.grp&&x.code!==code&&!inCart(x.code)&&x.price>0;});
  var up=same.filter(function(x){return x.price>me.price&&x.price-me.price<=10000;}).sort(function(a,b){return recScore(b.code,b)-recScore(a.code,a)||a.price-b.price;}).slice(0,2);
  var dn=same.filter(function(x){return x.price<me.price&&x.price>=me.price*0.6;}).sort(function(a,b){return recScore(b.code,b)-recScore(a.code,a)||b.price-a.price;}).slice(0,2);
  var withL=[],P=(REC.pairs||{})[code]||[];
  P.forEach(function(p){if(withL.length>=2||inCart(p[0]))return;A.forEach(function(x){if(x.code===p[0])withL.push({x:x,n:p[1]});});});
  if(!withL.length){var cats=[];Object.keys(REC_WITH).forEach(function(k){if(String(me.cat).indexOf(k)>=0)cats=cats.concat(REC_WITH[k]);});
    cats.forEach(function(c){if(withL.length>=2)return;var L=A.filter(function(x){return String(x.cat).indexOf(c)>=0&&!inCart(x.code)&&x.price>0&&cart.every(function(k){var y=null;A.forEach(function(z){if(z.code===k)y=z;});return !y||String(y.cat).indexOf(c)<0;});}).sort(function(a,b){return recScore(b.code,b)-recScore(a.code,a)||a.price-b.price;});
      if(L.length)withL.push({x:L[0],n:0,rule:c});});}
  return {me:me,up:up,dn:dn,withL:withL};}
function recAfterAdd(code){if(REC.off||REC.busy||!window.REC_PAGE)return;recLoadPairs();var r=recFind(code);if(!r)return;
  if(!r.up.length&&!r.dn.length&&!r.withL.length)return;
  var E=PG.esc,me=r.me,row=function(x,kind,note){var d=x.price-me.price;
    var btn=kind==='swap'?'<button class="rc-b sw" data-swap="'+E(x.code)+'">바꾸기</button>':'<button class="rc-b" data-add="'+E(x.code)+'">담기</button>';
    return '<div class="rc-r"><div><b>'+E(x.code)+'</b><small>'+E(x.cat)+(note?' · '+note:'')+'</small>'+(x.tag?'<em class="rc-tag">'+E(x.tag)+'</em>':'')+'</div><div class="rc-p">월 '+recWon(x.price)+(kind==='with'?'':'<i class="'+(d>0?'up':'dn')+'">'+(d>0?'+':'')+recWon(d)+'</i>')+'</div>'+btn+'</div>';};
  var h='<div class="rc-box"><div class="rc-t">💡 '+E(me.code)+' 담았어요</div><div class="rc-sub">'+E(REC_PAGE.priceLabel||'요금은 모델별 가장 싼 월 요금 기준')+'</div><div class="rc-body">';
  if(r.up.length)h+='<div class="rc-h">⬆ 조금만 더 내면 한 단계 위</div>'+r.up.map(function(x){return row(x,'add');}).join('');
  if(r.dn.length)h+='<div class="rc-h">⬇ 비슷한 모델, 더 저렴하게</div>'+r.dn.map(function(x){return row(x,'swap');}).join('');
  if(r.withL.length)h+='<div class="rc-h">'+(r.withL.some(function(w){return w.n;})?'🤝 함께 많이 담는 모델':'🤝 같이 쓰면 좋은 품목')+'</div>'+r.withL.map(function(w){return row(w.x,'with',w.n?'같이 담긴 견적 '+w.n+'건':'');}).join('');
  h+='</div><label class="rc-off"><input type="checkbox" id="rcOff"> 다음부터 담을 때 추천 안 보기</label><button class="rc-x">괜찮아요</button></div>';
  /* 화면을 막지 않게 먼저 아래쪽에 작은 알림만 띄우고, 누르면 추천 창을 엶 (10초 뒤 저절로 사라짐) */
  recPeekCss();var old=document.querySelector('.rc-peek');if(old)old.remove();
  var nR=r.up.length+r.dn.length+r.withL.length,pk=document.createElement('div');pk.className='rc-peek';
  pk.innerHTML='<button class="rc-pk-o">💡 비슷한 · 같이 쓸 <b>추천 모델 '+nR+'개</b> <u>보기</u></button><button class="rc-pk-x" aria-label="닫기">✕</button>';
  document.body.appendChild(pk);var pkT=setTimeout(function(){pk.remove();},10000);
  pk.querySelector('.rc-pk-x').onclick=function(){clearTimeout(pkT);pk.remove();};
  pk.querySelector('.rc-pk-o').onclick=function(){clearTimeout(pkT);pk.remove();recOpen();PG.fuLog('rec:open');};
  PG.fuLog('rec:show');
  function recOpen(){
  var d=document.createElement('div');d.className='rc-ov';d.innerHTML=h;document.body.appendChild(d);
  var shown=r.up.concat(r.dn).map(function(x){return x.code;}).concat(r.withL.map(function(w){return w.x.code;})),okL=[],sent=false;
  var fb=function(){if(sent)return;sent=true;try{gsrCommon('recFb',{brand:REC_PAGE.brand,shown:shown,ok:okL,test:!!window.TEST_MODE},function(){});}catch(e){}
    shown.forEach(function(c){var f=REC.fb[c]||(REC.fb[c]=[0,0]);f[0]++;});okL.forEach(function(c){var f=REC.fb[c]||(REC.fb[c]=[0,0]);f[1]++;});};
  var close=function(){fb();if(d.querySelector('#rcOff').checked){REC.off=true;try{localStorage.setItem('recOff','1');}catch(e){}try{PG.fuLog('rec:off');}catch(e){}PG.toast('추천을 껐어요 · 💰 최저 조합 버튼 옆에서 다시 켤 수 있어요');}d.remove();};
  d.querySelector('.rc-x').onclick=close;d.onclick=function(e){if(e.target===d)close();};
  d.querySelector('.rc-body').onclick=function(e){var b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.dataset.swap&&!b.dataset.sure){b.dataset.sure='1';b.textContent='확정하기';b.classList.add('sure');return;}   /* 바꾸기는 실수 방지로 두 번 */
    REC.busy=true;
    okL.push(b.dataset.swap||b.dataset.add);try{if(b.dataset.swap){var i=REC_PAGE.cart().lastIndexOf(me.code);if(i>=0)REC_PAGE.removeAt(i);REC_PAGE.add(b.dataset.swap);PG.fuLog('rec:swap');}
      else{REC_PAGE.add(b.dataset.add);PG.fuLog('rec:add');}}finally{REC.busy=false;}
    b.disabled=true;b.textContent=b.dataset.swap?'바꿨어요':'담았어요';if(b.dataset.swap)setTimeout(close,500);};
  }}
function recPeekCss(){if(document.getElementById('rcPeekCss'))return;var st=document.createElement('style');st.id='rcPeekCss';
  st.textContent='.rc-peek{position:fixed;left:50%;transform:translateX(-50%);bottom:200px;z-index:8000;display:flex;align-items:center;gap:2px;max-width:calc(100vw - 24px);background:#fff;color:#111827;border:2px solid #facc15;border-radius:999px;box-shadow:0 10px 30px rgba(15,23,42,.3);padding:4px 4px 4px 6px;animation:rcPk .25s ease}'
    +'.rc-peek button{background:none;border:0;color:inherit;font:inherit;cursor:pointer}.rc-pk-o{padding:8px 10px;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.rc-pk-o u{color:#b45309;font-weight:800;text-decoration:none;margin-left:4px}'
    +'.rc-pk-x{width:32px;height:32px;border-radius:50%;color:#94a3b8!important;font-size:14px}.rc-pk-x:hover{background:#f1f5f9}'
    +'body:has(.modal.on) .rc-peek{display:none!important}@media(min-width:960px){.rc-peek{bottom:84px}}@keyframes rcPk{from{opacity:0;transform:translate(-50%,10px)}}'
    +'.rc-b.sure{background:#dc2626!important;color:#fff!important}';
  document.head.appendChild(st);}
/* 💰 최저 조합 찾기: 담은 모델마다 (케어 · 서비스는 그대로) 월 납부가 가장 적은 약정을 찾아 보여 주고, 적용하면 한 번에 바꿈 */
function recBest(){if(!window.REC_PAGE||!REC_PAGE.best)return;var b=REC_PAGE.best();if(!b||!b.rows.length){PG.toast('담은 모델이 없어요');return;}
  var E=PG.esc,sv=b.rows.reduce(function(a,x){return a+x.save;},0);
  var h='<div class="rc-box"><div class="rc-t">💰 최저 조합 찾기</div><div class="rc-sub">케어 · 서비스는 그대로 두고, 약정 기간을 바꿔 월 납부가 가장 적은 조합이에요 · 카드 · 패키지 할인은 화면에서 그대로 적용</div><div class="rc-body">'
    +b.rows.map(function(x){return '<div class="rc-r"><div><b>'+E(x.code)+'</b><small>'+E(x.from)+' → <b>'+E(x.to)+'</b></small></div><div class="rc-p">'+(x.save>0?'<i class="dn">월 −'+recWon(x.save)+'</i>':'<i>지금이 최저</i>')+'</div></div>';}).join('')
    +'</div>'+(sv>0?'<div class="rc-sum">모두 바꾸면 <b>월 '+recWon(sv)+'</b> 줄어요 <small>(약정 기간이 길어질 수 있어요)</small></div><button class="rc-b big" id="rcApply">이 조합으로 바꾸기</button>':'<div class="rc-sum">지금 담은 조합이 이미 가장 저렴해요</div>')
    +'<label class="rc-off"><input type="checkbox" id="rcOn"'+(REC.off?'':' checked')+'> 모델 담을 때 추천 팝업 보기</label><button class="rc-x">닫기</button></div>';
  var d=document.createElement('div');d.className='rc-ov';d.innerHTML=h;document.body.appendChild(d);
  var close=function(){var was=REC.off;REC.off=!d.querySelector('#rcOn').checked;if(was!==REC.off)try{PG.fuLog(REC.off?'rec:off':'rec:on');}catch(e){}try{localStorage.setItem('recOff',REC.off?'1':'');}catch(e){}d.remove();};
  d.querySelector('.rc-x').onclick=close;d.onclick=function(e){if(e.target===d)close();};
  var ap=d.querySelector('#rcApply');if(ap)ap.onclick=function(){b.apply();PG.fuLog('rec:best');PG.toast('월 '+recWon(sv)+' 줄어드는 조합으로 바꿨어요');close();};
  PG.fuLog('rec:bestshow');}

/* 🛒 판매순위 변동: 직전 순위(R.prev · ss_rank.py 가 순위가 바뀔 때마다 저장)와 비교 → ▲2 · ▼1 · NEW · - */
function rkMove(R,cat,code,i){var P=R&&R.prev&&R.prev[cat];if(!P||!P.length)return '';var j=P.indexOf(code);
  if(j<0)return '<span class="rk-mv nw">NEW</span>';var d=j-i;
  return d>0?'<span class="rk-mv up">▲'+d+'</span>':d<0?'<span class="rk-mv dn">▼'+(-d)+'</span>':'<span class="rk-mv eq">-</span>';}
function rkPrevNote(R){return R&&R.prev&&R.prevAt?' · 옆 ▲▼는 직전 순위('+String(R.prevAt).slice(5).replace('-','.')+') 대비':'';}

/* 📅 정책 달 표시: data-polm 이 붙은 제목을 오늘(한국 시간) 달로 자동 표시 → 달이 바뀌면 '1월 정책' 처럼 저절로 바뀜
   data-polm=""    → '12월 정책'
   data-polm="per" → '12월 정책 · 12/1~12/31' */
function polMonth(){var d=new Date(Date.now()+9*36e5),y=d.getUTCFullYear(),m=d.getUTCMonth()+1,last=new Date(Date.UTC(y,m,0)).getUTCDate();
  return {m:m,mon:m+'월',per:m+'/1~'+m+'/'+last,txt:m+'월 정책'};}
function polMonthApply(){var p=polMonth();Array.prototype.forEach.call(document.querySelectorAll('[data-polm]'),function(el){el.textContent=el.getAttribute('data-polm')==='per'?p.txt+' · '+p.per:p.txt;});}
polMonthApply();
document.addEventListener('visibilitychange',function(){if(!document.hidden)polMonthApply();});
/* 🎨 새 테마 시안 '미드나잇' (test 전용 · 로그인 화면 분위기를 계산기 전체로) — ?theme=new 켜기 · ?theme=0 끄기, 이 기기에 기억
   화면 모양만: theme-new.css 를 더 불러오고 <html data-thm="new"> 표시만 붙임 (계산 · 동작 그대로). 정식 화면(TEST_MODE 아님)에서는 아무것도 안 함 */
(function(){if(!window.TEST_MODE)return;var K='thmNew',q=/[?&]theme=([^&#]*)/.exec(location.search);
  try{if(q){if(q[1]==='new')localStorage.setItem(K,'1');else localStorage.removeItem(K);}}catch(e){}
  var on=false;try{on=localStorage.getItem(K)==='1';}catch(e){}
  var pg=(location.pathname.split('/').pop()||'index.html').replace('.html','');
  var bt=function(){var tb=document.querySelector('.testbar');if(!tb||tb.querySelector('.thm-t'))return;var a=document.createElement('a');a.className='thm-t';a.href=location.pathname+'?'+(pg==='index'?'brand=ss&':'')+'theme='+(on?'0':'new');a.textContent=on?' · 🎨 새 테마 끄기':' · 🎨 새 테마 보기';a.style.cssText='color:inherit;text-decoration:underline;margin-left:4px';tb.appendChild(a);};
  if(document.body)setTimeout(bt,0);document.addEventListener('DOMContentLoaded',bt);
  if(!on)return;var R=document.documentElement;R.setAttribute('data-thm','new');R.setAttribute('data-thb',{index:'ss',lg:'lg',cuckoo:'ck',coway:'cw'}[pg]||pg);
  var l=document.createElement('link');l.rel='stylesheet';l.href='theme-new.css?t='+Date.now();document.head.appendChild(l);})();
/* 🎄 크리스마스 꾸미기 (화면만 · 견적 캡처 · 인쇄에는 안 들어감) · 12/1~12/25만 켜짐 */
(function(){var d=new Date(Date.now()+9*36e5),m=d.getUTCMonth()+1,day=d.getUTCDate();if(m!==12||day>25||document.documentElement.getAttribute('data-thm'))return;
  var css='@media screen{'
    +'html.xmas .top{background:linear-gradient(90deg,#14532d,#166534 40%,#991b1b)!important}'
    +'html.xmas .top h1{color:#fff!important}html.xmas .top h1::before{content:"🎄 "}'
    +'html.xmas .top::after{content:"";position:absolute;left:0;right:0;bottom:-6px;height:6px;background:repeating-linear-gradient(-45deg,#dc2626 0 10px,#fff 10px 20px);pointer-events:none}'
    +'html.xmas body{background-color:#f6f3ee!important}'
    +'html.xmas .card,html.xmas .tb{border-top:3px solid #16a34a!important}'
    +'html.xmas .sum{background:radial-gradient(120% 90% at 100% 0%,rgba(220,38,38,.45) 0%,transparent 55%),#0f2e1d!important;border:2px solid #d4af37!important;position:relative}'
    +'html.xmas .sum::before{content:"🎀";position:absolute;top:-4px;left:50%;transform:translateX(-50%);font-size:28px;z-index:3;pointer-events:none}'
    +'html.xmas .sum::after{content:"Merry Christmas";position:absolute;top:12px;right:16px;font:700 italic 13px Georgia,serif;color:#fde68a;pointer-events:none}'
    +'.xm-snow{position:fixed;inset:0;pointer-events:none;z-index:0;overflow:hidden}html.xmas .wrap{position:relative;z-index:1}'
    +'.xm-snow i{position:absolute;top:-14px;color:#e2e8f0;font-style:normal;animation:xmf linear infinite;text-shadow:0 0 2px rgba(0,0,0,.15)}'
    +'@keyframes xmf{to{transform:translateY(110vh) rotate(180deg)}}}'
    +'@media (prefers-reduced-motion:reduce){.xm-snow{display:none}}@media print{.xm-snow{display:none}}';
  var go=function(){if(document.getElementById('xmasCss'))return;var st=document.createElement('style');st.id='xmasCss';st.textContent=css;document.head.appendChild(st);document.documentElement.classList.add('xmas');
    var s=document.createElement('div');s.className='xm-snow';for(var i=0;i<16;i++){var f=document.createElement('i');f.textContent='❄';f.style.left=(Math.random()*100)+'%';f.style.fontSize=(8+Math.random()*10)+'px';f.style.animationDuration=(9+Math.random()*10)+'s';f.style.animationDelay=(-Math.random()*15)+'s';s.appendChild(f);}document.body.appendChild(s);};
  if(document.body)go();else document.addEventListener('DOMContentLoaded',go);})();

/* 📱 휴대폰 뒤로가기 = 열린 창만 닫기 (동욱 2026-12-05: [스펙] 창에서 뒤로가기 누르면 계산기가 꺼짐)
   창(옆 창 · 팝업 · 견적 보기 · 사진 크게)이 열리면 방문 기록을 하나 넣어 두고, 뒤로가기가 오면 맨 위 창만 닫음.
   ✕ · 바깥 눌러 닫으면 넣어 둔 기록을 다시 빼서 그다음 뒤로가기는 원래대로 동작.
   옆 창(.drawer)은 오른쪽으로 밀어도 닫힘 (표를 옆으로 넘겨 본 상태면 표가 먼저 움직임) */
(function(){
  var NOBACK={blkModal:1};  /* 꼭 봐야 하는 차단 안내는 뒤로가기로 안 닫음 */
  function q(s){return document.querySelector(s);}
  function topClose(){  /* 맨 위에 떠 있는 창을 닫는 함수 (없으면 null) */
    var z=q('.zoom.on');if(z)return function(){z.classList.remove('on');};
    var ms=[].filter.call(document.querySelectorAll('.modal.on'),function(m){return !NOBACK[m.id];});
    if(ms.length){var m=ms[ms.length-1];return function(){var x=m.querySelector('[id$="Close"],.mclose,.dclose');if(x&&/닫기|✕|취소/.test(x.textContent+(x.getAttribute('aria-label')||'')))x.click();else m.classList.remove('on');};}
    var v=q('.qv.on');if(v)return function(){var x=v.querySelector('#qvX');if(x)x.click();else document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true}));};
    var bg=q('#careBg.on');if(bg)return function(){bg.click();};
    return null;}
  var pushed=false,ign=0,busy=false;
  function sync(){busy=false;var open=!!topClose();
    if(open&&!pushed){pushed=true;try{history.pushState({ov:1},'',location.href);}catch(e){pushed=false;}}
    else if(!open&&pushed){pushed=false;if(history.state&&history.state.ov){ign++;history.back();}}}
  window.addEventListener('popstate',function(){
    if(ign){ign--;return;}
    if(!pushed)return;pushed=false;
    var c=topClose();if(c)c();
    setTimeout(sync,0);});  /* 창 위에 창(사진 크게 등)이 남아 있으면 다시 기록 */
  function start(){
    new MutationObserver(function(){if(!busy){busy=true;setTimeout(sync,0);}}).observe(document.body,{subtree:true,attributes:true,attributeFilter:['class']});
    sync();
    /* 옆 창 오른쪽으로 밀어서 닫기 */
    var d=null,x0=0,y0=0,dx=0,mode=0,t0=0;
    document.addEventListener('touchstart',function(e){var el=e.target.closest&&e.target.closest('.drawer.on');d=null;mode=0;dx=0;if(!el||e.touches.length>1)return;
      for(var n=e.target;n&&n!==el;n=n.parentElement){if(n.scrollLeft>0)return;if(/^(INPUT|TEXTAREA|SELECT)$/.test(n.tagName)||n.type==='range')return;}
      d=el;x0=e.touches[0].clientX;y0=e.touches[0].clientY;t0=Date.now();},{passive:true});
    document.addEventListener('touchmove',function(e){if(!d)return;var t=e.touches[0];dx=t.clientX-x0;var dy=t.clientY-y0;
      if(!mode){if(Math.abs(dx)<10&&Math.abs(dy)<10)return;if(dx>0&&Math.abs(dx)>Math.abs(dy)*1.3){mode=1;d.style.transition='none';}else{d=null;return;}}
      d.style.transform='translateX('+Math.max(0,dx)+'px)';},{passive:true});
    function end(){if(!d||!mode){d=null;return;}var el=d;d=null;var fast=dx>40&&dx/(Date.now()-t0)>0.5;
      el.style.transition='';el.style.transform='';
      if(dx>Math.min(110,el.offsetWidth*0.3)||fast){var bg=q('#careBg');if(bg)bg.click();}}
    document.addEventListener('touchend',end);document.addEventListener('touchcancel',function(){dx=0;end();});}
  if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();

/* ===== 통합 다품목 견적(multi.html) 들어가는 버튼 — 삼성 · LG · 쿠쿠 화면 (test 전용 시안 · 2026-12-06) =====
   - PC: 위쪽 'AI 구독 계산기' 제목을 없애고 [삼성] [LG] [쿠쿠] [통합 계산기] 4개를 같은 크기 큰 네모로 (동욱 12/6)
     · 삼성/LG/쿠쿠 는 원래 #brandSw 버튼 그대로(이동 기능 그대로) 모양만 바꿈 · 통합 계산기는 multi.html 링크
   - 휴대폰(600px 이하): 위쪽은 원래대로, 본문 맨 위에 '통합 계산기' 네모 버튼
   - 통합 화면 안에서 열린 계산기(?embed=1)에서는 안 보임 · html/body 에는 클래스를 붙이지 않음 */
(function(){
  var MX_ON=false;/* 동욱 12/7: 통합 계산기는 일단 숨김 (코드는 그대로 · true 로 바꾸면 다시 보임) */
  if(!MX_ON||!window.TEST_MODE||/[?&]embed=1(&|$)/.test(location.search))return;
  function start(){
    var Q='.top .top-in #brandSw';
    var css=document.createElement('style');css.textContent=
      '.lg3{display:flex;flex:none;gap:4px}.lg3 i{font-style:normal;font-size:11px;font-weight:800;border-radius:5px;padding:2px 5px;line-height:1.2;color:#fff}'
      +'.lg3 i:nth-child(1){background:#1428a0}.lg3 i:nth-child(2){background:#a50034}.lg3 i:nth-child(3){background:#c2410c}'
      +'#brandSw .mxe-4{display:none}'
      +'@media(min-width:601px){'
      +'.top .top-in h1{display:none}'
      +Q+'{display:flex;flex:0 1 auto;margin-right:auto;background:transparent;box-shadow:none;border-radius:0;padding:0;gap:10px}'
      +Q+' button,'+Q+' .mxe-4{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:118px;min-height:58px;padding:8px 10px;border-radius:12px;border:2px solid #fff;background:#fff;font-size:18px;font-weight:800;line-height:1.15;white-space:nowrap;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;transition:transform .12s,box-shadow .12s}'
      +Q+' button:hover,'+Q+' .mxe-4:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.25)}'
      +Q+' button[data-b="ss"]{color:#1428a0}'+Q+' button[data-b="lg"]{color:#a50034}'+Q+' button[data-b="ck"]{color:#c8102e}'
      +Q+' button.on{cursor:default;color:#fff;transform:none}'
      +Q+' button.on[data-b="ss"]{background:#1428a0;border-color:#fff}'+Q+' button.on[data-b="lg"]{background:#a50034;border-color:#fff}'+Q+' button.on[data-b="ck"]{background:#c8102e;border-color:#fff}'
      +Q+' .mxe-4{width:150px;color:#191f28;border-color:#ffd400;font-size:17px}'
      +'}'
      +'@media(min-width:601px) and (max-width:1000px){'+Q+' button,'+Q+' .mxe-4{width:66px;min-height:50px;font-size:15px;padding:6px 4px}'+Q+' .mxe-4{width:100px;font-size:13px}'+Q+'{gap:5px}}'
      +'.mxe-bn{display:none;align-items:center;gap:10px;background:#fff;color:#191f28;border:2px solid #3182f6;border-radius:14px;padding:12px;margin:0 0 14px;text-decoration:none}'
      +'.mxe-bn .tx{flex:1;min-width:0}.mxe-bn b{display:block;font-size:16px;font-weight:800}.mxe-bn small{display:block;font-size:12px;color:#6b7684}'
      +'.mxe-bn .go{flex:none;background:#3182f6;color:#fff;font-weight:800;font-size:14px;border-radius:10px;padding:10px 14px;white-space:nowrap}'
      +'@media(max-width:600px){.mxe-bn{display:flex}}';
    document.head.appendChild(css);
    var sw=document.getElementById('brandSw');
    if(sw&&!sw.querySelector('.mxe-4')){var a=document.createElement('a');a.className='mxe-4';a.href='multi.html';a.title='삼성 · LG · 쿠쿠 통합 계산기';
      a.innerHTML='<span class="lg3"><i>삼성</i><i>LG</i><i>쿠쿠</i></span><span>통합 계산기</span>';
      sw.appendChild(a);}
    var main=document.querySelector('.wrap main');
    if(main&&!document.querySelector('.mxe-bn')){var m=document.createElement('a');m.className='mxe-bn';m.href='multi.html';
      m.innerHTML='<span class="lg3"><i>삼성</i><i>LG</i><i>쿠쿠</i></span><span class="tx"><b>통합 계산기</b><small>일시불과 구독 비교까지 한 번에</small></span><span class="go">열기</span>';
      main.insertBefore(m,main.firstChild);}
  }
  if(document.readyState!=='loading')start();else document.addEventListener('DOMContentLoaded',start);
})();

/* 위쪽 브랜드 메뉴 크게 (test 시안 2026-12-07 · 동욱 "위 메뉴를 기존 테스트처럼 크게, AI 구독 계산기 없애고")
   - [삼성] [LG] [쿠쿠] [코웨이] 4개를 같은 크기 큰 네모로 · 지금 브랜드는 색을 채움 · 'AI 구독 계산기' 제목 숨김
   - 원래 #brandSw 버튼 그대로(이동 기능 그대로) 모양만 바꿈 · 통합 화면 안(?embed=1)에서는 안 바꿈 · 12/7 정식 반영 */
(function(){
  var st=document.createElement('style');
  st.textContent='.bsw button.on[data-b="cw"]{color:#0b7fd1}.brand-pick button.on[data-b="cw"]{border-color:#0b7fd1;background:#e8f3fc;color:#0b7fd1}.brand-pick button.on[data-b="sac"]{border-color:#0f766e;background:#e6f4f2;color:#0f766e}@media(max-width:600px){.bsw{max-width:300px}.bsw button{padding:5px 4px;font-size:13px}}';
  (document.head||document.documentElement).appendChild(st);
  if(/[?&]embed=1(&|$)/.test(location.search))return;
  var Q='.top .top-in #brandSw',C={ss:'#1428a0',lg:'#a50034',ck:'#c8102e',cw:'#0b7fd1',sac:'#0f766e'},css='.top .top-in h1{display:none}'
    +Q+'{display:flex;flex:0 1 auto;margin-right:auto;background:transparent;box-shadow:none;border-radius:0;padding:0;gap:10px;max-width:none}'
    +Q+' button{display:flex;align-items:center;justify-content:center;width:118px;min-height:54px;padding:8px 10px;border-radius:12px;border:2px solid #fff;background:#fff;font-size:18px;font-weight:800;line-height:1.15;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.18);cursor:pointer;transition:transform .12s,box-shadow .12s}'
    +Q+' button:hover{transform:translateY(-1px);box-shadow:0 4px 14px rgba(0,0,0,.25)}'
    +Q+' button.on{cursor:default;color:#fff!important;transform:none}';
  for(var k in C)css+=Q+' button[data-b="'+k+'"]{color:'+C[k]+'}'+Q+' button.on[data-b="'+k+'"]{background:'+C[k]+';border-color:#fff}';
  css+='@media(min-width:601px) and (max-width:1000px){'+Q+' button{width:76px;min-height:46px;font-size:15px;padding:6px 4px}'+Q+'{gap:6px}}'
    +'@media(max-width:600px){.top .top-in{flex-wrap:wrap;row-gap:8px}'+Q+'{order:99;flex:1 1 100%;gap:6px;max-width:none;margin-right:0}'+Q+' button{flex:1;width:auto;min-width:0;min-height:42px;font-size:15px;padding:4px 2px;border-radius:10px}'+Q+' button[data-b="sac"]{flex:1.15;font-size:12.5px;line-height:1.1;white-space:normal;word-break:keep-all}}';
  var s2=document.createElement('style');s2.textContent=css;(document.head||document.documentElement).appendChild(s2);
})();
/* 견적 인쇄 '꼭 확인하세요' (불완전판매 방지) 문구는 qnote.js 한 곳에서 관리 */
(function(){if(window.QN_HTML)return;var s=document.createElement('script');s.src='qnote.js?t='+Date.now();(document.head||document.documentElement).appendChild(s);})();
/* 🔒 타사 노출 방지 (LG · 쿠쿠 · 코웨이, 동욱 2026-12-08): 켜면 담은 모델 · 견적 카드 · 카드 칸 · 견적 인쇄 · 캡처 · 복사에서
   모델명은 앞 4자리만(******), 제품명은 지움(코웨이는 품목으로). 페이지는 xhInit({key, codes(), names() → [[이름, 바꿀 말]], roots, render}) 만 부름 */
var XH={on:false,o:null,busy:false,t:0};
function xhMask(c){return String(c).slice(0,4)+'******';}
function xhPairs(){var o=XH.o,P=[];if(!o)return P;var seen={};
  (o.codes()||[]).forEach(function(c){c=String(c||'');if(c.length>4&&!seen[c]){seen[c]=1;P.push([c,xhMask(c)]);}});
  (o.names()||[]).forEach(function(n){var a=String(n[0]||'');if(a.length>1&&!seen[a]){seen[a]=1;P.push([a,n[1]||'']);}});
  return P.sort(function(a,b){return b[0].length-a[0].length;});}
function xhStr(s,P){if(!s)return s;P.forEach(function(p){if(s.indexOf(p[0])>=0)s=s.split(p[0]).join(p[1]);});return s;}
function xhText(t){return XH.on&&XH.o?xhStr(t,xhPairs()):t;}
function xhApply(){if(!XH.on||!XH.o)return;var P=xhPairs();if(!P.length)return;XH.busy=true;
  XH.o.roots.forEach(function(sel){Array.prototype.forEach.call(document.querySelectorAll(sel),function(r){
    var w=document.createTreeWalker(r,NodeFilter.SHOW_TEXT,null),n,L=[];while((n=w.nextNode()))L.push(n);
    L.forEach(function(n){var v=xhStr(n.nodeValue,P);if(v!==n.nodeValue)n.nodeValue=v;});
    Array.prototype.forEach.call(r.querySelectorAll('[title],[aria-label]'),function(e){['title','aria-label'].forEach(function(a){var v=e.getAttribute(a);if(v){var x=xhStr(v,P);if(x!==v)e.setAttribute(a,x);}});});});});
  XH.busy=false;}
function xhSync(){var c=document.getElementById('xHide');if(!c)return;c.checked=XH.on;c.parentNode.classList.toggle('on',XH.on);document.getElementById('xHideS').textContent=XH.on?'켜짐 · 모델명 가림':'꺼짐';}
function xhInit(o){XH.o=o;try{XH.on=localStorage.getItem('xHide_'+o.key)==='1';}catch(e){}
  if(!document.getElementById('xhCss')){var st=document.createElement('style');st.id='xhCss';
    st.textContent='.xhide{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;padding:4px 10px;border-radius:12px;border:2px solid #cbd5e1;background:#fff;color:#334155;font-size:12.5px;font-weight:800;white-space:nowrap;cursor:pointer}.xhide input{width:17px;height:17px;min-height:0;margin:0;accent-color:#dc2626}.xhide small{font-size:10.5px;font-weight:700;color:#64748b}.xhide.on{border-color:#dc2626;background:#fef2f2;color:#b91c1c}.xhide.on small{color:#dc2626}';
    document.head.appendChild(st);}
  var pb=document.getElementById('printBtn');
  if(pb&&!document.getElementById('xHide')){var lb=document.createElement('label');lb.className='xhide';lb.title='켜면 모델명은 앞 4자리만 · 제품명 숨김 (담은 모델 · 견적 카드 · 인쇄 · 캡처 · 복사)';
    lb.innerHTML='<input type="checkbox" id="xHide">🔒 타사 노출 방지<small id="xHideS">꺼짐</small>';pb.parentNode.insertBefore(lb,pb.nextSibling);
    lb.querySelector('input').addEventListener('change',function(e){XH.on=e.target.checked;try{localStorage.setItem('xHide_'+o.key,XH.on?'1':'0');}catch(er){}xhSync();if(PG.fuLog)PG.fuLog('xhide:'+(XH.on?1:0));o.render();xhApply();});}
  xhSync();
  new MutationObserver(function(){if(XH.busy||!XH.on)return;clearTimeout(XH.t);XH.t=setTimeout(xhApply,0);xhApply();}).observe(document.body,{childList:true,subtree:true,characterData:true});
  xhApply();}

/* ↕ 모델 목록 정렬 (기본 순 · 구독료 낮은 순 · 높은 순) — 목록 오른쪽 '월 ○원~'(그 모델 가장 싼 요금) 기준 · 금액 · 계산은 그대로
   쓰는 법: list=LSORT.sort(list,가격함수[,리뷰수함수]) · LSORT.bar(개수[,리뷰 버튼]) → el.innerHTML=LSORT.bar(개수)+목록 → LSORT.bind(el,다시그리기) */
var LSORT={mode:'def',
  sort:function(list,price,rev){if(LSORT.mode==='def'||(LSORT.mode==='rev'&&!rev))return list;var d=LSORT.mode==='asc'?1:-1;
    if(LSORT.mode==='rev'){d=-1;price=rev;}   /* 리뷰 많은 순 (삼성만): rev(모델) = 리뷰 수, 없으면 맨 뒤 */
    return list.map(function(m,i){var p=price(m);return [p==null||isNaN(p)?null:p,i,m];}).sort(function(a,b){
      if(a[0]===null||b[0]===null)return (a[0]===null)-(b[0]===null)||a[1]-b[1];return d*(a[0]-b[0])||a[1]-b[1];}).map(function(x){return x[2];});},
  bar:function(n,rev){if(n<2)return '';var b=function(k,t){return '<button type="button" class="ls-'+k+(LSORT.mode===k?' on':'')+'" data-ls="'+k+'">'+t+'</button>';};
    return '<div class="lsort"><span>'+n+'개</span>'+b('def','기본 순')+b('asc','<i>↓ </i>구독료 낮은 순')+b('desc','<i>↑ </i>높은 순')+(rev?b('rev','<i>★ </i>리뷰 많은 순'):'')+'</div>';},
  bind:function(el,redraw){if(!el||el._lsort)return;el._lsort=1;el.addEventListener('click',function(e){var b=e.target.closest('[data-ls]');if(!b)return;e.stopPropagation();
    if(LSORT.mode===b.dataset.ls)return;LSORT.mode=b.dataset.ls;try{PG.fuLog('sort_'+LSORT.mode);}catch(x){}redraw();
    document.querySelectorAll('.lsort').forEach(function(s){var l=s.parentNode;if(l)l.scrollTop=0;});},true);}};
(function(){var s=document.createElement('style');s.textContent='.lsort{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 12px;background:#fff;border-bottom:1px solid #EEF0F3;font-size:12px}'
  +'.lsort span{color:#8B95A1;margin-right:auto}.lsort button{font:inherit;font-size:12px;padding:4px 10px;border-radius:999px;border:1px solid #DDE1E6;background:#fff;color:#4E5968;cursor:pointer}'
  +'.lsort button.ls-def{background:#F2F4F6;border-color:#D1D6DB;color:#4E5968}.lsort button.ls-def.on{background:#4E5968;border-color:#4E5968}'
  +'.lsort button.ls-asc{background:#E8F3FF;border-color:#90C2FF;color:#1B64DA}.lsort button.ls-asc.on{background:#1B64DA;border-color:#1B64DA}'
  +'.lsort button.ls-desc{background:#FFEEEE;border-color:#FFB3B3;color:#D22030}.lsort button.ls-desc.on{background:#D22030;border-color:#D22030}'
  +'.lsort button.ls-rev{background:#FFF6E0;border-color:#FFD480;color:#B25E00}.lsort button.ls-rev.on{background:#F59E0B;border-color:#F59E0B}'
  +'.lsort button i{font-style:normal}.lsort button{font-weight:600}.lsort button.on{color:#fff;font-weight:800;box-shadow:0 2px 6px rgba(0,0,0,.18)}'
  +'@media(max-width:480px){.lsort{gap:4px;padding:8px 8px;justify-content:flex-end}.lsort span{display:none}.lsort button{padding:4px 7px;font-size:11.5px}.lsort button i{display:none}}';(document.head||document.documentElement).appendChild(s);})();

/* 📢 공지사항 가운데 크게 띄우기 (삼성 · LG · 쿠쿠 · 코웨이 공통)
   - 하트비트가 준 공지 번호(nid)를 페이지가 ntpCheck(nid) 로 넘기면, 아직 '확인했어요'를 안 누른 공지만 화면 한가운데에 띄움
   - 확인 기록 키는 예전 삼성 화면과 같음 (ntAck_<공지번호>_<사번>) → 이미 확인한 공지는 다시 안 뜸
   - 동욱 12/9 시안 A(가운데 파란 카드) 선택 */
var NTP={seen:null,cur:null,pv:false};
function ntpDev(){var u=navigator.userAgent;var m=/Mobi|Android|iPhone|iPad/i.test(u)?'모바일':'PC';
  var b=/SamsungBrowser/.test(u)?'삼성인터넷':/Whale/.test(u)?'웨일':/Edg/.test(u)?'엣지':/KAKAOTALK/i.test(u)?'카카오톡':/NAVER/.test(u)?'네이버앱':/CriOS|Chrome/.test(u)?'크롬':/Safari/.test(u)?'사파리':'기타';return m+' · '+b;}
function ntpKey(id){return 'ntAck_'+id+'_'+PG.emp();}
function ntpAcked(id){try{return !!JSON.parse(localStorage.getItem(ntpKey(id))||'null');}catch(e){return false;}}
function ntpFmt(ts){if(!ts)return '';var d=new Date(ts);return (d.getMonth()+1)+'월 '+d.getDate()+'일 '+('0'+d.getHours()).slice(-2)+':'+('0'+d.getMinutes()).slice(-2);}
function ntpCheck(nid){
  if(!nid||!window.PG||!PG.emp()||NTP.seen===nid||ntpAcked(nid))return;NTP.seen=nid;
  PG.call('getNotice',{},function(n){if(n&&n.id===nid)ntpShow(n,false);});}
function ntpClose(){var o=document.getElementById('ntpOv');if(o)o.classList.remove('ntp-on');}
function ntpShow(n,preview){NTP.cur=n;NTP.pv=!!preview;var e=PG.esc,o=document.getElementById('ntpOv');
  if(!o){o=document.createElement('div');o.id='ntpOv';document.body.appendChild(o);
    o.addEventListener('click',function(ev){var t=ev.target;
      if(t.id==='ntpOk'){if(t.disabled)return;ntpClose();var c=NTP.cur;if(NTP.pv||!c)return;
        try{localStorage.setItem(ntpKey(c.id),'1');}catch(x){}PG.call('ackNotice',{id:c.id,emp:PG.emp(),dev:ntpDev()},function(){},function(){});PG.toast('확인했어요');}
      else if(t.id==='ntpX')ntpClose();});}
  var items=n.items&&n.items.length?'<div class="ntp-u"><b>📝 이번 업데이트 내용</b><ul>'+n.items.map(function(x){return '<li>'+e(x)+'</li>';}).join('')+'</ul></div>':'';
  o.innerHTML='<div class="ntp-box" role="dialog" aria-modal="true" aria-labelledby="ntpT">'
    +'<div class="ntp-hd"><span class="ntp-bell">📢</span><span class="ntp-lb">'+(preview?'공지 미리보기':'새 공지사항')+'</span><button type="button" id="ntpX" aria-label="닫기">✕</button></div>'
    +'<div class="ntp-bd">'+(preview?'<div class="ntp-pv">미리보기예요. 아직 직원 화면에 올라가지 않았어요.</div>':'')
    +'<div class="ntp-t" id="ntpT">'+e(n.title||'(제목 없음)')+'</div><div class="ntp-d">'+ntpFmt(n.at)+(n.edited?' (수정됨)':'')+' · 관리자</div>'
    +(n.body?'<div class="ntp-b">'+e(n.body)+'</div>':'')+items+'</div>'
    +'<div class="ntp-ft">'+(preview?'':'<div class="ntp-h">확인을 눌러야 이 공지가 다시 뜨지 않아요</div>')+'<button type="button" id="ntpOk">'+(preview?'닫기':'✅ 확인했어요')+'</button></div></div>';
  void o.offsetWidth;o.classList.add('ntp-on');
  var ok=document.getElementById('ntpOk');
  setTimeout(function(){try{ok.focus();}catch(x){}},50);}
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'){var o=document.getElementById('ntpOv');if(o&&o.classList.contains('ntp-on'))ntpClose();}});
(function(){var s=document.createElement('style');s.textContent=
  '#ntpOv{position:fixed;inset:0;z-index:9000;display:none;align-items:center;justify-content:center;padding:20px;background:rgba(15,23,42,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}'
  +'#ntpOv.ntp-on{display:flex}'
  +'#ntpOv .ntp-box{background:#fff;border-radius:22px;width:100%;max-width:560px;max-height:calc(100vh - 40px);max-height:calc(100dvh - 40px);display:flex;flex-direction:column;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35);animation:ntpIn .28s cubic-bezier(.2,.9,.3,1.2)}'
  +'@keyframes ntpIn{from{opacity:0;transform:scale(.9) translateY(12px)}to{opacity:1;transform:none}}'
  +'#ntpOv .ntp-hd{display:flex;align-items:center;gap:10px;padding:16px 18px;background:linear-gradient(135deg,#1d4ed8,#3b82f6);color:#fff}'
  +'#ntpOv .ntp-bell{font-size:26px;line-height:1;display:inline-block;animation:ntpRing 1.2s ease 0.3s 2}'
  +'@keyframes ntpRing{0%,100%{transform:rotate(0)}15%{transform:rotate(14deg)}30%{transform:rotate(-12deg)}45%{transform:rotate(8deg)}60%{transform:rotate(-6deg)}75%{transform:rotate(3deg)}}'
  +'#ntpOv .ntp-lb{font-size:17px;font-weight:800;letter-spacing:-.2px;flex:1}'
  +'#ntpOv #ntpX{border:0;background:rgba(255,255,255,.2);color:#fff;width:34px;height:34px;border-radius:50%;font-size:16px;cursor:pointer}'
  +'#ntpOv .ntp-bd{padding:20px 22px 8px;overflow:auto;-webkit-overflow-scrolling:touch}'
  +'#ntpOv .ntp-pv{background:#fef3c7;color:#92400e;border-radius:10px;padding:8px 12px;font-size:13px;margin-bottom:12px}'
  +'#ntpOv .ntp-t{font-size:24px;font-weight:800;line-height:1.35;color:#111827;letter-spacing:-.4px;word-break:keep-all}'
  +'#ntpOv .ntp-d{font-size:13px;color:#8B95A1;margin-top:6px}'
  +'#ntpOv .ntp-b{white-space:pre-wrap;word-break:break-all;font-size:16.5px;line-height:1.75;color:#191F28;margin:16px 0 6px}'
  +'#ntpOv .ntp-u{background:#f0f9ff;border:1px solid #bae6fd;border-radius:14px;padding:12px 16px;font-size:14.5px;margin:12px 0 6px}#ntpOv .ntp-u b{display:block;margin-bottom:4px;color:#0369a1}#ntpOv .ntp-u ul{margin:0;padding-left:18px}#ntpOv .ntp-u li{margin:4px 0}'
  +'#ntpOv .ntp-ft{padding:12px 22px 20px;border-top:1px solid #F2F4F6}'
  +'#ntpOv .ntp-h{font-size:12.5px;color:#8B95A1;text-align:center;margin-bottom:8px}'
  +'#ntpOv #ntpOk{display:block;width:100%;border:0;border-radius:14px;padding:16px;font:inherit;font-size:17px;font-weight:800;color:#fff;background:#1d4ed8;cursor:pointer}'
  +'#ntpOv #ntpOk:focus{outline:3px solid rgba(29,78,216,.25);outline-offset:2px}'
  +'@media(max-width:560px){#ntpOv{padding:14px}#ntpOv .ntp-t{font-size:21px}#ntpOv .ntp-b{font-size:16px}#ntpOv .ntp-bd{padding:18px 18px 6px}#ntpOv .ntp-ft{padding:10px 18px 16px}}';
  (document.head||document.documentElement).appendChild(s);})();
