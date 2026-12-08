/* LG 다품목 계산기 (일시불 · 일시불 + 구독) — 삼성 다품목 계산기와 같은 모양 (2026-12-05, 테스트)
   - 구독 계산은 lg.html 엔진 그대로. '일시불만'일 때만 구독 모델을 계산에서 뺌 (담은 구독 모델은 그대로 둠)
   - 일시불 금액은 전부 자료에서만 가져옴:
       · 판매가 · 월/추가/동시구매 C/B · 김치냉장고 스마트체인지 · 제휴카드 추가 C/B · 다품목 ● · 소진 → 일시불 단가표 (data/lump.js, 브랜드 'LG' 줄 · 관리자 '삼성 일시불' 탭 단가표 양식으로 올리면 같이 바뀜)
       · LG 전용 행사 (모델별 · 다품목 품목 수 · 결제 금액대) → data/lg-lump.js (tools/lg_lump_build.py 로 엑셀에서 만듦) · 끝난 행사는 자동으로 빠짐
   - 결제 수단 · 전자랜드 제휴카드 금액대별 캐시백 · 라이트 할부 · 신규 발급 · PAYCO 는 삼성 일시불과 같은 자료 · 같은 규칙 (동욱 2026-12-06 '적용')
     PAYCO 결제는 캐시백 전부 미지급 · PAYCO 즉시 할인만 (삼성과 같음) */
(function(){
  var X=window.LGX;if(!X||!document.getElementById('secCond'))return;
  var $=function(s,r){return (r||document).querySelector(s);},$$=function(s,r){return [].slice.call((r||document).querySelectorAll(s));};
  var won=X.won,esc=X.esc,S=X.S;
  var LD=(function(){try{var o=!window.TEST_MODE&&X.lsGet('ovr_lump');if(o&&o.x&&o.x.items)return o.x;}catch(e){}return window.LUMP_DATA||{items:[]};})();
  var ROWS=(LD.items||[]).filter(function(x){return x.b==='LG';}),RBY={};ROWS.forEach(function(x){RBY[x.m]=x;});
  var POL=window.LG_LUMP_POL||{pols:[]};/* 이미지 · 공지로만 온 행사 (data/lg-lump-img.js) 합치기 */if(window.LG_LUMP_IMG)POL={pols:(POL.pols||[]).concat(LG_LUMP_IMG.pols||[])};
  var today=function(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);};
  var live=function(o){var t=today();return !!o&&(!o.start||t>=o.start)&&(!o.end||t<=o.end);};
  var md=function(s){var m=/\d{4}-(\d\d)-(\d\d)/.exec(s||'');return m?(+m[1])+'/'+(+m[2]):'';};
  var man=function(n){n=Math.round(n/1000)/10;return (n%1?n.toFixed(1):n)+'만';};
  var norm=function(s){return String(s||'').toUpperCase().replace(/[\s.\-·]/g,'');};
  var CARDN={'삼성':'삼성제휴카드','롯데':'롯데제휴카드','NH':'NH농협카드'};
  /* 결제 수단: 삼성 일시불과 같은 목록 (그 외 카드 · 현금 없음, 첫 칸 롯데제휴카드가 기본) */
  var PAYS=[['lotte','롯데제휴카드'],['samsung','삼성제휴카드'],['nh','NH농협카드'],['shw','신한 · 우리카드'],['payco','PAYCO']],KO={samsung:'삼성',lotte:'롯데',nh:'NH'};

  /* 상태: lgLump {buy:'sub'|'lump'|'both', lumps:[{code,p?,cb?,sc?,nx?,g?}], pay, add} */
  var L=X.lsGet('lgLump')||{};L={buy:L.buy||'sub',lumps:L.lumps||[],pay:PAYS.some(function(p){return p[0]===L.pay;})?L.pay:'lotte',lite:!!L.lite,nw:!!L.nw,hon:L.hon==='혼수'||L.hon==='입주'?L.hon:'',subP:L.subP||{},add:+L.add||0,cat:null,q:''};
  var save=function(){X.lsPut('lgLump',{buy:L.buy,lumps:L.lumps,pay:L.pay,lite:L.lite,nw:L.nw,hon:L.hon,subP:L.subP,add:L.add});};
  var LGL=window.LGL={codes:function(){return L.buy==='sub'?[]:L.lumps.map(function(l){return l.code;});},lumpOnly:function(){return L.buy==='lump';},after:function(){paint();}};

  /* ===== 계산 ===== */
  function items(){if(L.buy==='sub')return [];return L.lumps.map(function(l,k){var r=RBY[l.code]||{},
      cbA=(r.mcb||0)+(r.acb||0)+(r.scb||0),p=l.p!=null?l.p:(r.p||0),cb=l.cb!=null?l.cb:cbA,sc=l.sc!=null?l.sc:(r.sc||0),
      card=(r.card||[]).filter(function(c){return c[0]===KO[L.pay];}).reduce(function(a,c){return a+c[1];},0);
    return {k:k,code:l.code,g:r.g||l.g||X.catOf(l.code)||'',s:r.s||'',inDb:!!RBY[l.code],r:r,p:p,pOv:l.p!=null,cb:cb,cbOv:l.cb!=null,sc:sc,scOv:l.sc!=null,card:card,pol:0,nx:!!l.nx};});}
  function calc(){var I=items(),pay=I.reduce(function(a,i){return a+i.p;},0),lines=[],pols=[],P0=L.pay,noCB=P0==='payco';
    /* 카드 특별캐시백 (자료에 적힌 모델만) */
    (LD.cardSpecial||[]).forEach(function(Z){if(Z.card!==KO[P0]||!live(Z))return;I.forEach(function(i){var a=(Z.models||{})[i.code];if(a)i.card+=a;});});
    if(noCB)I.forEach(function(i){i.x0=1;});
    var cb=noCB?0:I.reduce(function(a,i){return a+i.cb;},0),sc=noCB?0:I.reduce(function(a,i){return a+i.sc;},0),card=noCB?0:I.reduce(function(a,i){return a+i.card;},0);
    /* 전자랜드 제휴카드 금액대별 · 라이트 할부 · 신규 발급 · PAYCO (삼성 일시불과 같은 자료 · 같은 규칙) */
    var cardTier=0,cardTxt='',lite6=0,newCB=0,payco=0;
    if(P0==='samsung'||P0==='lotte'){var CC=(LD.cards||[]).filter(function(c){return c.id===P0;})[0];
      if(CC&&live(CC)){var tt=(CC.tiers||[]).filter(function(t){return pay>=t[0];});if(P0==='samsung'&&!L.lite)tt=tt.filter(function(t){return t[0]<15000000;});
        var t=tt[tt.length-1];if(t){cardTier=t[1];cardTxt=man(t[0])+'↑';if(P0==='samsung'&&L.lite&&t[2])lite6=t[2];}if(P0==='samsung'&&L.nw)newCB=CC.newCB||0;}}
    if(P0==='payco'&&live(LD.payco)){var pt=(LD.payco.tiers||[]).filter(function(t){return pay>=t[0];});if(pt.length)payco=pt[pt.length-1][1];}
    (POL.pols||[]).forEach(function(P){if(!live(P))return;var payOk=!noCB&&(!P.pay||P.pay===KO[P0]),inM=function(i){var m=P.models;if(!m)return true;return Array.isArray(m)?m.indexOf(i.code)>=0:m[i.code]!=null;},amt=0,txt='';
      if(P.kind==='model'){I.forEach(function(i){var a=(P.models||{})[i.code];if(a&&payOk){amt+=a;i.pol+=a;}});if(!I.some(function(i){return (P.models||{})[i.code];}))return;}
      else if(P.kind==='multi'){var gs={};I.forEach(function(i){if(inM(i)&&i.g)gs[i.g]=1;});var n=Object.keys(gs).length,t=null;(P.tiers||[]).forEach(function(x){if(n>=x[0])t=x;});amt=payOk&&t?t[1]:0;txt=n+'품목'+(t?'':' · '+((P.tiers||[[0]])[0][0])+'품목부터');}
      else if(P.kind==='pay'){var ps=I.filter(inM).reduce(function(a,i){return a+i.p;},0),t2=null;(P.tiers||[]).forEach(function(x){if(ps>=x[0])t2=x;});amt=payOk&&t2?t2[1]:0;txt=t2?man(t2[0])+'↑':'';}
      else if(P.kind==='lgmulti'){var R=lgMulti(P,I,payOk);amt=R.amt;txt=R.txt;pols.push({P:P,amt:amt,txt:txt,payOk:payOk,html:R.html});return;}
      else if(P.kind==='landonly'){var Q=landOnly(P,I,payOk&&(P.pays||[]).indexOf(P0)>=0);amt=Q.amt;txt=Q.txt;pols.push({P:P,amt:amt,txt:txt,payOk:payOk,html:Q.html});return;}
      else if(P.kind==='combo'){var K=combo(P,I,payOk);if(!K)return;pols.push({P:P,amt:K.amt,txt:K.txt,payOk:payOk,html:K.html});return;}
      else if(P.kind==='tvsbm'){var V=tvSbm(P,I,payOk);if(!V)return;pols.push({P:P,amt:V.amt,txt:V.txt,payOk:payOk,html:V.html});return;}
      else if(P.kind==='allstar'){var A=allStar(P,I,payOk&&(P.pays||[]).indexOf(P0)>=0);if(!A)return;pols.push({P:P,amt:A.amt,txt:A.txt,payOk:payOk,html:A.html});return;}
      else if(P.kind==='hon'){var H=honsu(P,I,payOk);if(!H)return;pols.push({P:P,amt:H.amt,txt:H.txt,payOk:payOk,html:H.html});return;}
      else if(P.kind==='subfest'){var F=subFest(P,I,payOk);if(!F)return;amt=F.amt;txt=F.txt;pols.push({P:P,amt:amt,txt:txt,payOk:payOk,html:F.html});return;}
      pols.push({P:P,amt:amt,txt:txt,payOk:payOk});});
    /* 구독 Festival 은 구독 쪽 캐시백 → 일시불 최종가에 넣지 않고 따로 보여 줌 */var fpols=pols.filter(function(x){return x.P.kind==='subfest';}),fest=fpols.reduce(function(a,x){return a+x.amt;},0);pols=pols.filter(function(x){return x.P.kind!=='subfest';});var polSum=pols.reduce(function(a,x){return a+x.amt;},0),ben=cb+sc+card+cardTier+lite6+newCB+payco+polSum+(L.add||0);
    return {I:I,n:I.length,pay:pay,cb:cb,sc:sc,card:card,noCB:noCB,cardTier:cardTier,cardTxt:cardTxt,lite6:lite6,newCB:newCB,payco:payco,pols:pols,fpols:fpols,fest:fest,polSum:polSum,add:L.add||0,ben:ben,fin:pay-ben,have:I.filter(function(i){return i.p>0;}).length};}


  /* LGE 다품목 캐시백 (LG 운영안 엑셀 그대로): 대형 리스트 품목 수 구간 × 대당(품목당) 금액 + 소형가전 품목당 금액
     - 같은 품목 2대 이상 = 1품목 (추가 대수 미지급) · 기본 1품목 + 소형가전이면 기본 1품목도 첫 구간 금액 (운영안 '※ 기본 다품목 1모델 구매 고객도 소형가전 추가시 8만')
     - 구독 모델도 품목 수에 들어감 (일시불 + 구독일 때) · 단, 일시불 대상 모델 1대 이상 필수
     - 리스트에 정확히 같은 코드만 대상 */
  function subCodes(){if(L.buy!=='both')return [];return (S().cart||[]).filter(function(c){return X.has(c.code);}).map(function(c){return c.code;});}
  function tierAt(T,n){var t=null;(T||[]).forEach(function(x){if(n>=x[0])t=x;});return t;}
  function lgMulti(P,I,payOk){var big=P.big||{},sm=P.small||{},G={},order=[];
    var put=function(code,from,i){var k=big[code]?'b:'+big[code]:sm[code]?'s:'+sm[code]:null;if(!k)return;if(!G[k]){G[k]={k:k,big:k[0]==='b',g:k.slice(2),from:from,code:code,i:i,dup:0};order.push(k);}else{G[k].dup++;if(G[k].from==='sub'&&from==='lump'){G[k].from='lump';G[k].code=code;G[k].i=i;}}};
    I.forEach(function(i){put(i.code,'lump',i);});subCodes().forEach(function(c){put(c,'sub',null);});
    var gs=order.map(function(k){return G[k];}),bN=gs.filter(function(g){return g.big;}).length,sN=gs.length-bN,hasLump=gs.some(function(g){return g.from==='lump';});
    var T=P.tiers||[],t1=T[0]||[2,0],t=tierAt(T,Math.max(bN,t1[0])),ok=payOk&&hasLump&&(bN+sN)>=2,rate=t?t[1]:0,amt=ok?bN*rate+sN*(P.smallAmt||0):0;
    if(ok)gs.forEach(function(g){if(g.i)g.i.pol+=g.big?rate:(P.smallAmt||0);});
    var nx=T.filter(function(x){return x[0]>bN;})[0],why=!payOk?'PAYCO 결제는 캐시백 적용 불가':!gs.length?'대상 모델을 담으면 계산돼요':!hasLump?'일시불 대상 모델 1대 이상 필요 (구독만으로는 미적용)':(bN+sN)<2?'2품목부터':'';
    var html='<div class="ll-mt"><div class="ll-steps">'+T.map(function(x){return '<span class="'+(ok&&t&&x[0]===t[0]?'on':'')+'"><b>'+x[0]+'품목↑</b>'+man(x[1])+'/품목</span>';}).join('')+(P.smallAmt?'<span class="sm"><b>소형가전</b>'+man(P.smallAmt)+'/품목</span>':'')+'</div>'
      +'<div class="ll-note">'+(gs.length?'대형 <b>'+bN+'품목</b>'+(sN?' · 소형 <b>'+sN+'품목</b>':'')+': '+gs.map(function(g){return '<span class="tg2 '+(g.big?'mu':'sc')+'">'+esc(g.g)+(g.from==='sub'?' (구독)':'')+(g.dup?' ×'+(g.dup+1)+'대=1품목':'')+'</span>';}).join(' '):'')
      +(why?'<div style="color:#b45309;font-weight:700;margin-top:4px">'+why+'</div>':'')+(ok&&nx?'<div style="margin-top:4px">👉 대형 '+(nx[0]-bN)+'품목 더 담으면 품목당 '+man(nx[1])+'</div>':'')+'</div></div>';
    return {amt:amt,txt:'대형 '+bN+'품목'+(sN?' · 소형 '+sN+'품목':''),html:html};}

  /* LG 랜드온리 판촉 (주차별 엑셀 그대로): 행사 모델 2품목↑ (대형가전 1품목 포함 필수) · 구독 포함 · 같은 품목 2대 = 1품목 · 품목마다 그 모델 금액 · 5대 카드 결제만
     모델 칸에 (구독ONLY) 라고 적힌 모델은 구독으로 담았을 때만 */
  function landOnly(P,I,payOk){var M=P.models||{},G={},order=[],mOf=function(c,sub){var x=M[c];if(!x&&sub){var b=String(c).split('.')[0];x=M[b]&&M[b][3]==='sub'?M[b]:null;}if(x&&x[3]==='sub'&&!sub)return null;return x;};
    var put=function(c,from,i){var x=mOf(c,from==='sub');if(!x)return;var k=x[0];if(!G[k]){G[k]={g:k,amt:x[1],big:!!x[2],from:from,i:i,dup:0};order.push(k);}else{G[k].dup++;if(x[1]>G[k].amt){G[k].amt=x[1];G[k].i=i;G[k].from=from;}}};
    I.forEach(function(i){put(i.code,'lump',i);});subCodes().forEach(function(c){put(c,'sub',null);});
    var gs=order.map(function(k){return G[k];}),n=gs.length,hasBig=gs.some(function(g){return g.big;}),ok=payOk&&n>=(P.minCat||2)&&(!P.needBig||hasBig),amt=ok?gs.reduce(function(a,g){return a+g.amt;},0):0;
    if(ok)gs.forEach(function(g){if(g.i)g.i.pol+=g.amt;});
    var why=!payOk?'5대 카드(삼성 · 롯데 · 신한 · NH농협 · 우리) 결제만':!n?'행사 모델을 담으면 계산돼요':n<(P.minCat||2)?(P.minCat||2)+'품목부터':!hasBig?'대형가전 1품목 이상 필요':'';
    var html='<div class="ll-note">'+(n?n+'품목: '+gs.map(function(g){return '<span class="tg2 '+(g.big?'mu':'sc')+'">'+esc(g.g)+' '+man(g.amt)+(g.from==='sub'?' (구독)':'')+(g.dup?' ×'+(g.dup+1)+'대=1품목':'')+'</span>';}).join(' '):'')+(why?'<div style="color:#b45309;font-weight:700;margin-top:4px">'+why+'</div>':'')+'</div>';
    return {amt:amt,txt:n+'품목',html:html};}
  /* LG 구독 Festival: 구독 대상 모델 품목 수 구간 × 대당 금액 · LG 일시불 1개 이상 필수 · 일시불 + 구독일 때만 */
  function subFest(P,I,payOk){if(L.buy!=='both')return null;var M=P.models||{},cs=subCodes().filter(function(c){return M[c];});
    var gs={};cs.forEach(function(c){gs[M[c]]=1;});var n=Object.keys(gs).length,t=tierAt(P.tiers,n),hasL=I.length>0,ok=payOk&&hasL&&!!t,amt=ok?t[1]*cs.length:0;
    var why=!payOk?'PAYCO 결제는 캐시백 적용 불가':!cs.length?'Festival 대상 구독 모델을 담으면 계산돼요':!hasL?'LG 일시불 1대 이상 필요':!t?(P.tiers[0][0])+'품목부터':'';
    var html='<div class="ll-mt"><div class="ll-steps">'+(P.tiers||[]).map(function(x){return '<span class="'+(ok&&x[0]===t[0]?'on':'')+'"><b>구독 '+x[0]+'품목↑</b>'+man(x[1])+'/대</span>';}).join('')+'</div>'
      +'<div class="ll-note">'+(cs.length?'구독 대상 <b>'+cs.length+'대 · '+n+'품목</b>: '+Object.keys(gs).map(function(g){return '<span class="tg2 mu">'+esc(g)+'</span>';}).join(' '):'')+(why?'<div style="color:#b45309;font-weight:700;margin-top:4px">'+why+'</div>':'')+'</div></div>';
    return {amt:amt,txt:'구독 '+cs.length+'대 · '+n+'품목',html:html};}

  /* 담은 모델 전부 (일시불 + 일시불+구독일 때 구독) */
  function units(I){return I.map(function(i){return {c:i.code,from:'lump',i:i};}).concat(subCodes().map(function(c){return {c:c,from:'sub',i:null};}));}
  var WHY='<div style="color:#b45309;font-weight:700;margin-top:4px">';
  /* 동시 구매 (이미지 공지): 그룹마다 이미지에 적힌 모델 · 꼭 필요한 그룹(G[2]) · 그룹 수 minG 이상이면 정액 1번
     match: exact = 코드 그대로 / base = 점 앞 모델명이 공지에 적힌 모델명과 같음 / pat = 공지에 적힌 패턴 (X3**** 등) */
  function combo(P,I,payOk){var base=function(c){return String(c).split('.')[0];},hit=function(p,c){return P.match==='exact'?p===c:P.match==='base'?p===base(c):new RegExp(p).test(base(c));};
    var U=units(I),gs=P.groups||[],got=gs.map(function(G){return U.filter(function(u){return (G[3]!=='sub'||u.from==='sub')&&G[1].some(function(p){return hit(p,u.c);});});});
    if(!got.some(function(x){return x.length;}))return null;
    var n=got.filter(function(x){return x.length;}).length,miss=gs.filter(function(G,k){return G[2]&&!got[k].length;}),hasL=I.length>0,ok=payOk&&n>=(P.minG||2)&&!miss.length&&(!P.needLump||hasL),amt=ok?P.amt:0;
    if(ok){var f=[].concat.apply([],got).filter(function(u){return u.i;})[0];if(f)f.i.pol+=amt;}
    var why=!payOk?'PAYCO 결제는 캐시백 적용 불가':miss.length?miss.map(function(G){return G[0];}).join(' · ')+' 필요':n<(P.minG||2)?(P.minG||2)+'품목부터':P.needLump&&!hasL?'같은 전표에 LG 일시불 1대 이상 필요':'';
    var html='<div class="ll-note">'+gs.map(function(G,k){return '<span class="tg2 '+(got[k].length?'mu':'')+'">'+(got[k].length?'✓ ':'· ')+esc(G[0])+(got[k].length?' '+got[k].map(function(u){return esc(u.c)+(u.from==='sub'?' (구독)':'');}).join(', '):'')+'</span>';}).join(' ')+(why?WHY+why+'</div>':'')+'</div>';
    return {amt:amt,txt:n+'품목',html:html};}
  /* 혼수 · 입주APT (이미지 리스트 금액 그대로): 고객이 혼수/입주일 때 · 1모델도 적용 · 구독 모델은 LG 일시불이 같이 있을 때만 · 같은 품목 3대 이상이면 그 품목 제외 */
  function honsu(P,I,payOk){var M=P.models||{},U=units(I).filter(function(u){return M[u.c];});if(!U.length)return null;
    var cnt={};U.forEach(function(u){var g=M[u.c][1];cnt[g]=(cnt[g]||0)+1;});var hasL=I.length>0,amt=0,ok=payOk&&!!L.hon;
    var rows=U.map(function(u){var a=M[u.c][0],g=M[u.c][1],no=cnt[g]>(P.sameMax||2)?'같은 품목 '+cnt[g]+'대':u.from==='sub'&&!hasL?'구독 단품 불가':'';if(ok&&!no){amt+=a;if(u.i)u.i.pol+=a;}return '<span class="tg2 '+(no?'':'mu')+'">'+esc(u.c)+(u.from==='sub'?' (구독)':'')+' '+man(a)+(no?' · '+no:'')+'</span>';});
    var why=!payOk?'PAYCO 결제는 캐시백 적용 불가':!L.hon?'① 에서 고객이 혼수 · 입주 APT 인지 골라 주세요':'';
    return {amt:amt,txt:(L.hon?L.hon+' 고객 · ':'')+U.length+'대',html:'<div class="ll-note">'+rows.join(' ')+(why?WHY+why+'</div>':'')+'</div>'};}

  /* TV 주요모델 + 스탠바이미 (이미지 표 그대로): TV 모델 · 스탠바이미 모델 둘 다 · 구독 대수(2/1/0)로 금액 칸 고름 · 한 번 (가장 큰 TV 금액)
     구독+구독은 같은 전표에 LG 일시불이 있어야 */
  function tvSbm(P,I,payOk){var U=units(I),tv=U.filter(function(u){return P.tv[u.c];}),sb=U.filter(function(u){return (P.sbm||[]).indexOf(u.c)>=0;});if(!tv.length&&!sb.length)return null;
    var best=null;tv.forEach(function(t){sb.forEach(function(b){var ns=(t.from==='sub')+(b.from==='sub'),a=P.tv[t.c][2-ns],okL=ns<2||I.length>0;if(okL&&(!best||a>best.a))best={a:a,t:t,b:b,ns:ns};});});
    var ok=payOk&&!!best,amt=ok?best.a:0;if(ok){var f=best.t.i||best.b.i;if(f)f.pol+=amt;}
    var why=!payOk?'PAYCO 결제는 캐시백 적용 불가':!tv.length?'대상 TV 필요':!sb.length?'대상 스탠바이미 필요':!best?'구독+구독은 같은 전표에 LG 일시불이 있어야 해요':'';
    var lab=['일시불+일시불','구독+일시불','구독+구독'];
    var html='<div class="ll-note">'+tv.concat(sb).map(function(u){return '<span class="tg2 mu">'+esc(u.c)+(u.from==='sub'?' (구독)':'')+(P.tv[u.c]?' '+P.tv[u.c].map(man).join(' / '):'')+'</span>';}).join(' ')+(best?'<div style="margin-top:4px">'+lab[best.ns]+' → '+man(best.a)+'</div>':'')+(why?WHY+why+'</div>':'')+'</div>';
    return {amt:amt,txt:best?lab[best.ns]:'',html:html};}
  /* LG 올스타 (이미지): 대상 품목 구매금액 700만↑ → 모델마다 일시불 3% · 구독 5%(출하가) 만원 반올림 합 · 일시불 1건 필수 · 같은 품목 3대↑ 제외 · 5대 카드
     품목: 이미지 '판촉 적용 제품'에 적힌 것만 (목록에 없는 품목은 확인 필요로 빼 둠) · 제외: 사운드바 · 일반냉장고(컨버터블 냉장 · 냉동) */
  function catAny(code,g){var c=X.catOf(code)||g||'';if(c)return c;(POL.pols||[]).some(function(P){var x=P.kind==='lgmulti'?(P.big||{})[code]||(P.small||{})[code]:P.kind==='hon'?((P.models||{})[code]||[])[1]:P.kind==='tvsbm'?(P.tv[code]?'TV':(P.sbm||[]).indexOf(code)>=0?'스탠바이미':''):'';if(x)c=x;return !!c;});return c;}
  function asKey(code,g){var c=catAny(code,g);if(/^[XY]32/.test(code)||c==='냉장고 (일반)'||/사운드바/.test(c))return ['','제외 품목'];
    var M=[[/^TV$/,'TV'],[/냉장고 \((상냉장|양문형|얼음정수기)\)|^냉장고$/,'디오스'],[/김치냉장고/,'김냉'],[/워시타워|워시콤보|드럼|^세탁기$/,'트롬'],[/건조기/,'건조기'],[/통돌이|^전자동$/,'통돌이'],[/스타일러|의류관리기/,'스타일러'],[/^에어컨/,'에어컨'],[/공기청정기|공청기|가습기|제습기|에어로|에어케어/,'에어케어'],[/바스에어/,'바스에어'],[/청소기|^A9/,'청소기'],[/식기세척기|^식세기/,'식세기'],[/전기레인지/,'전기레인지'],[/광파오븐/,'오븐'],[/정수기/,'정수기'],[/노트북|^PC$|모니터/,'IT']];
    for(var k=0;k<M.length;k++)if(M[k][0].test(c))return [M[k][1],''];return ['','품목 확인 필요 ('+(c||'품목 모름')+')'];}
  function allStar(P,I,payOk){if(!I.length&&!subCodes().length)return null;var U=units(I),cnt={},rows=[],sum=0,un=P.unit||10000,rnd=function(x){return Math.floor(x/un+0.5)*un;};
    U.forEach(function(u){u.k=asKey(u.c,u.i&&u.i.g);u.p=u.from==='lump'?u.i.p:(+L.subP[u.c]||0);if(u.k[0])cnt[u.k[0]]=(cnt[u.k[0]]||0)+1;});
    U.forEach(function(u){if(u.k[0]&&cnt[u.k[0]]>(P.sameMax||2))u.k=['','같은 품목 '+cnt[u.k[0]]+'대'];if(u.k[0])sum+=u.p;u.b=u.k[0]?rnd(u.p*(u.from==='lump'?P.lumpRate:P.subRate)/100):0;});
    var hasL=U.some(function(u){return u.from==='lump'&&u.k[0];}),ok=payOk&&hasL&&sum>=P.min,amt=0;
    if(ok)U.forEach(function(u){if(u.b){amt+=u.b;if(u.i)u.i.pol+=u.b;}});
    var why=!payOk?'5대 카드(삼성 · 롯데 · 신한 · 우리 · NH농협) 결제만':!hasL?'대상 일시불 1건 이상 필요':sum<P.min?'대상 구매금액 '+man(sum)+' · '+man(P.min)+'↑부터 ('+man(P.min-sum)+' 더)':'';
    var html='<div class="ll-note">'+U.map(function(u){return '<span class="tg2 '+(u.k[0]?'mu':'')+'">'+esc(u.c)+(u.from==='sub'?' (구독)':'')+(u.k[0]?' '+u.k[0]+' · '+man(u.p)+' × '+(u.from==='lump'?P.lumpRate:P.subRate)+'% = '+man(u.b):' · '+esc(u.k[1]))+'</span>'
        +(u.from==='sub'&&u.k[0]?' <input class="ll-in'+(u.p?' ov':'')+'" style="width:110px" inputmode="numeric" data-subp="'+esc(u.c)+'" placeholder="구독 출하가" value="'+(u.p?u.p.toLocaleString():'')+'">':'');}).join(' ')
      +'<div style="margin-top:4px">대상 구매금액 <b>'+won(sum)+'</b>'+(U.some(function(u){return u.from==='sub'&&u.k[0]&&!u.p;})?' · 구독 모델은 출하가를 넣어야 금액에 들어가요':'')+'</div>'+(why?WHY+why+'</div>':'')+'</div>';
    return {amt:amt,txt:man(sum),html:html};}

  /* ===== 화면 ===== */
  var CSS=''
  +'.ll-menu{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:0 0 16px}'
  +'.ll-menu button{--c:#3182f6;--cs:#e8f3ff;--cd:#1b64da;border:2px solid var(--c);background:var(--cs);border-radius:14px;padding:12px 14px;font-size:16.5px;font-weight:800;color:var(--cd);cursor:pointer;line-height:1.25;display:flex;align-items:center;justify-content:center;gap:10px;text-align:left;box-shadow:0 2px 0 var(--c);transition:transform .08s}'
  +'.ll-menu button[data-m="lump"]{--c:#0d9488;--cs:#e6f7f5;--cd:#0f766e}.ll-menu button:active{transform:translateY(2px);box-shadow:none}'
  +'.ll-menu .mi{font-size:24px;line-height:1}.ll-menu small{display:block;font-size:12px;font-weight:600;color:var(--cd);opacity:.8;margin-top:2px}'
  +'.ll-menu .bd{min-width:22px;height:22px;padding:0 7px;border-radius:99px;background:var(--c);color:#fff;font-size:12px;font-weight:800;display:inline-flex;align-items:center;justify-content:center;margin-left:2px}.ll-menu .bd:empty{display:none}'
  +'.ll-menu button.on{background:var(--c);color:#fff;box-shadow:0 6px 16px -4px var(--c)}.ll-menu button.on small{color:#fff;opacity:.9}.ll-menu button.on .bd{background:#fff;color:var(--c)}'
  +'@media(max-width:620px){.ll-menu{gap:8px;margin:0 0 12px}.ll-menu button{padding:10px 8px;font-size:15px;gap:7px}.ll-menu .mi{display:none}.ll-menu small{font-size:11px;white-space:nowrap}}'
  +'#secCond>h2{display:none}'
  +'.ll-buy{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:6px}'
  +'.ll-buy button{position:relative;display:flex;flex-direction:column;align-items:flex-start;gap:3px;text-align:left;border:1.5px solid #e5e8eb;background:#fff;border-radius:14px;padding:12px 34px 12px 14px;cursor:pointer;font-size:15.5px;font-weight:800;color:#333d4b;line-height:1.3}'
  +'.ll-buy button small{font-size:12px;font-weight:500;color:#6b7684}'
  +'.ll-buy button::after{content:"";position:absolute;top:12px;right:12px;width:18px;height:18px;border-radius:50%;border:1.5px solid #d1d6db;box-sizing:border-box}'
  +'.ll-buy button.on{border-color:#0f766e;background:#f0fdfa;color:#0f766e;box-shadow:0 0 0 3px rgba(15,118,110,.12)}.ll-buy button.on small{color:#115e59}'
  +'.ll-buy button.on::after{border:0;background:#0f766e url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 16 16%27%3E%3Cpath d=%27M4 8.5l2.5 2.5L12 5.5%27 fill=%27none%27 stroke=%27white%27 stroke-width=%272%27 stroke-linecap=%27round%27 stroke-linejoin=%27round%27/%3E%3C/svg%3E") center/14px no-repeat}'
  +'.ll-lbl .tg{font-size:11px;font-weight:800;color:#fff;background:#3182f6;border-radius:5px;padding:1px 6px;margin-left:6px;vertical-align:1px}'
  +'#secLL .lb{border:1.5px solid #e5e8eb;border-radius:16px;padding:14px;margin-top:12px;background:#fff}'
  +'#secLL .lbh{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-weight:800;font-size:15px;margin-bottom:10px}'
  +'#secLL .lbh .st{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:#0f766e;color:#fff;font-size:12.5px}'
  +'#secLL .lbh .sub{font-size:12px;color:var(--sub);font-weight:500}'
  +'#secLL .lb-pay{border-color:#fecaca;background:#fff7f7}#secLL .lb-cart{border-color:#5eead4}#secLL .lb-sum{border-color:#14b8a6}'
  +'#secLL .ll-note{font-size:12px;color:var(--sub);margin-top:8px;line-height:1.55}'
  +'#secLL .ll-t{width:100%;border-collapse:collapse;font-size:13px}#secLL .ll-t th{font-size:11.5px;color:var(--sub);font-weight:700;text-align:left;padding:6px;border-bottom:1px solid #e5e8eb;white-space:nowrap}'
  +'#secLL .ll-t td{padding:8px 6px;border-bottom:1px solid #f1f5f9;vertical-align:middle}#secLL .ll-t td.r,#secLL .ll-t th.r{text-align:right;white-space:nowrap}'
  +'#secLL .ll-t .m{font-weight:800;word-break:break-all;min-width:150px}#secLL .ll-t .m .tg2{word-break:keep-all}#secLL .ll-t .m small{display:block;font-weight:500;color:var(--sub);font-size:11.5px}'
  +'#secLL .tg2{display:inline-block;font-size:10.5px;font-weight:800;border-radius:5px;padding:1px 5px;margin:2px 3px 0 0;background:#f2f4f6;color:#4e5968}'
  +'#secLL .tg2.mu{background:#ede9fe;color:#5b21b6}#secLL .tg2.cd{background:#dcfce7;color:#166534}#secLL .tg2.sd{background:#fee2e2;color:#b91c1c}#secLL .tg2.sc{background:#ecfccb;color:#3f6212}'
  +'#secLL .ll-add{border:0;border-radius:10px;background:#0f766e;color:#fff;font-weight:800;font-size:13px;padding:7px 12px;cursor:pointer;white-space:nowrap}'
  +'#secLL .ll-stp{display:inline-flex;align-items:center;border:1.5px solid #5eead4;border-radius:10px;overflow:hidden;background:#fff}#secLL .ll-stp button{border:0;background:#f0fdfa;color:#0f766e;font-weight:900;width:30px;height:32px;cursor:pointer;font-size:16px}#secLL .ll-stp b{min-width:26px;text-align:center;color:#0f766e}'
  +'#secLL .ll-in{width:104px;min-height:32px;border:1.5px dashed #99f6e4;border-radius:9px;padding:0 8px;text-align:right;font-size:13px;font-weight:700;background:#fff}#secLL .ll-in.ov{border-style:solid;border-color:#f59e0b;background:#fffbeb}'
  +'#secLL .ll-x{border:0;background:none;color:#94a3b8;font-size:16px;cursor:pointer}'
  +'#secLL .ll-fin{font-weight:800;color:#0f766e}#secLL .ll-mi{color:#dc2626;font-weight:700}'
  +'#secLL .ll-sumrow td{font-weight:800;background:#f8fafc}'
  +'#secLL .ll-list{max-height:420px;overflow:auto;border:1px solid #eef2f6;border-radius:12px;margin-top:8px}'
  +'#secLL .ll-cats{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}'
  +'#secLL .ll-x2{margin-top:12px;border:1.5px dashed #5eead4;border-radius:14px;padding:12px;background:#f0fdfa}#secLL .ll-x2 .h{font-weight:800;color:#0f766e;font-size:13.5px;margin-bottom:8px}#secLL .ll-x2 .h small{font-weight:500;color:var(--sub);margin-left:6px}'
  +'#secLL .ll-xr{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px}#secLL .ll-xr input{min-height:36px;border:1px solid #d1d6db;border-radius:9px;padding:0 9px;font-size:13px;background:#fff}#secLL .ll-xr input[data-x="m"]{flex:1;min-width:140px}#secLL .ll-xr input[data-x="g"]{width:96px}#secLL .ll-xr input[data-x="p"],#secLL .ll-xr input[data-x="cb"]{width:110px;text-align:right}'
  +'#secLL .ll-more{border:0;background:none;color:#0f766e;font-weight:800;cursor:pointer;padding:4px 0;font-size:13px}'
  +'#secLL .ll-pol{border:1px solid #c7d2fe;background:#eef2ff;border-radius:12px;padding:10px 12px;margin-bottom:10px;font-size:13px}#secLL .ll-pol b{color:#3730a3}#secLL .ll-pol.wait{border-style:dashed;background:#f8fafc;border-color:#cbd5e1;color:var(--sub)}'
  +'#secLL .ll-steps{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 4px}#secLL .ll-steps span{border:1px solid #c7d2fe;background:#fff;border-radius:10px;padding:4px 9px;font-size:12px;text-align:center;color:#3730a3}#secLL .ll-steps span b{display:block;font-size:12.5px}#secLL .ll-steps span.on{background:#4338ca;color:#fff;border-color:#4338ca}#secLL .ll-steps span.on b{color:#fff}#secLL .ll-steps span.sm{border-style:dashed}'+'#secLL .ll-lines{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px;font-size:13.5px}#secLL .ll-lines div{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px dashed #e5e8eb}#secLL .ll-lines b{white-space:nowrap}'
  +'#secLL .ll-big{display:grid;grid-template-columns:1fr 1fr 1.3fr;gap:8px;margin-top:12px}#secLL .ll-big div{border:1.5px solid #e5e8eb;border-radius:14px;padding:10px;text-align:center}#secLL .ll-big small{display:block;font-size:12px;color:var(--sub);font-weight:700}#secLL .ll-big b{font-size:20px}'
  +'#secLL .ll-big .f{background:#0f766e;border-color:#0f766e;color:#fff}#secLL .ll-big .f small{color:#ccfbf1}#secLL .ll-big .f b{font-size:23px}'
  +'@media(max-width:620px){#secLL h2 small{display:none}#secLL .ll-list .hf{display:none}#secLL .ll-list .ll-t .m{min-width:0}#secLL .ll-t .m{min-width:120px;font-size:12.5px}#secLL .lb{padding:12px 10px}#secLL .ll-lines{grid-template-columns:1fr}#secLL .ll-big{grid-template-columns:1fr 1fr}#secLL .ll-big .f{grid-column:1/-1}#secLL .ll-t .hm{display:none}#secLL .ll-in{width:88px}}'
  +'#sLL{margin-top:12px;background:rgba(255,255,255,.08);border-radius:14px;padding:10px 12px;font-size:13px}#sLL .h{display:flex;justify-content:space-between;font-weight:800;margin-bottom:4px}#sLL .h small{opacity:.7;font-weight:500}#sLL div.r{display:flex;justify-content:space-between;padding:2px 0}#sLL .mi{color:#fca5a5}#sLL .f{font-weight:900;font-size:15px;border-top:1px solid rgba(255,255,255,.2);margin-top:4px;padding-top:6px}'
  +'#secSum.ll-only #sHead,#secSum.ll-only #sCap,#secSum.ll-only #sSub,#secSum.ll-only #sCombo,#secSum.ll-only #sDue,#secSum.ll-only #sList,#secSum.ll-only #sPhase,#secSum.ll-only #sBig{display:none!important}'
  +'#sLLbig{display:none}#secSum.ll-only #sLLbig{display:block;font-size:32px;font-weight:900;letter-spacing:-1px;margin:4px 0}'
  +'#secCond.ll-only #custBox,#secCond.ll-only .cond,#secCond.ll-only #pkgBody,#secCond.ll-only #secHp{display:none!important}'
  +'.ll-only-hide{display:none!important}';
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);

  var sec=$('#secCond'),cust=$('#custBox');
  var menu=document.createElement('div');menu.className='ll-menu';
  menu.innerHTML='<button data-m="sub" type="button"><span class="mi">🗓</span><span>구독 계산기 <span class="bd" id="llBdS"></span><small>월 구독료 견적</small></span></button>'
    +'<button data-m="lump" type="button"><span class="mi">🧾</span><span>다품목 계산기 <span class="bd" id="llBdL"></span><small>일시불 · 일시불 + 구독</small></span></button>';
  sec.insertBefore(menu,sec.querySelector('h2').nextSibling);
  var buyBox=document.createElement('div');buyBox.id='llBuyBox';
  buyBox.innerHTML='<div class="lbl">구매 방식</div><div class="ll-buy"><button type="button" data-b="lump">일시불만<small>판매가 · 캐시백으로 견적</small></button><button type="button" data-b="both">일시불 + 구독<small>일시불 · 구독 함께 견적</small></button></div>';
  sec.insertBefore(buyBox,cust);
  var custLbl=cust.querySelector('.lbl');custLbl.classList.add('ll-lbl');

  var box=document.createElement('section');box.className='card';box.id='secLL';
  box.innerHTML='<h2><span class="num" id="llNum">2</span>일시불 <span class="cnt" id="llCnt"></span> <small style="font-size:13px;color:var(--sub);font-weight:600">'+esc(LD.label||'')+' 일시불 판매가 · 캐시백 (구독과 따로 계산)</small></h2>'
    +'<div class="lb lb-pay"><div class="lbh"><span class="st">①</span>결제 수단 <span class="sub">고르면 그 카드의 모델별 추가 캐시백까지 바로 계산돼요</span></div><div class="chips" id="llPay"></div><div class="ll-note" id="llPayNote"></div><div id="llHon" style="margin-top:8px"></div></div>'
    +'<div class="lb lb-pick"><div class="lbh"><span class="st">②</span>모델 담기 <span class="sub">검색하거나 품목을 눌러 담아요 · Enter로 첫 모델 담기</span></div>'
    +'<div class="search"><svg class="ic" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="text" id="llQ" placeholder="일시불 모델코드 또는 품목 (예: Z484, 김치냉장고, 워시타워)" autocomplete="off" enterkeyhint="search"></div>'
    +'<div class="ll-cats" id="llCats"></div><div class="ll-list" id="llList" style="display:none"></div></div>'
    +'<div class="lb lb-cart"><div class="lbh"><span class="st">③</span>담은 모델 <span class="sub">판매가 · 캐시백 칸을 눌러 고칠 수 있어요</span></div><div id="llCart"></div>'
    +'<div class="ll-x2"><div class="h">✏️ 표에 없는 모델 직접 넣기<small>모델명 · 판매가 · 수량을 넣고 담기 (제품 캐시백은 있을 때만)</small></div><div id="llXRows"></div><button type="button" class="ll-more" id="llXMore">+ 줄 추가</button></div></div>'
    +'<div class="lb lb-sum"><div class="lbh"><span class="st">④</span>혜택 합계</div><div id="llPols"></div><div id="llSum"></div></div>';
  var anchor=document.createComment('secLL');sec.parentNode.insertBefore(anchor,sec.nextSibling);
  var sumCard=$('#secSum .card.sum'),sLL=document.createElement('div');sLL.id='sLL';
  var big=document.createElement('div');big.id='sLLbig';
  $('#sBig').parentNode.insertBefore(big,$('#sBig'));$('#sList').parentNode.insertBefore(sLL,$('#sPhase').nextSibling);

  var xr=[{}];
  function xrHtml(){return xr.map(function(r,k){return '<div class="ll-xr" data-k="'+k+'"><input data-x="g" placeholder="품목" value="'+esc(r.g||'')+'"><input data-x="m" placeholder="모델명" value="'+esc(r.m||'')+'"><input data-x="p" inputmode="numeric" placeholder="판매가" value="'+(r.p?Number(r.p).toLocaleString():'')+'"><input data-x="cb" inputmode="numeric" placeholder="제품캐시" value="'+(r.cb?Number(r.cb).toLocaleString():'')+'"><span class="ll-stp"><button type="button" data-xq="-1">−</button><b>'+(r.q||1)+'</b><button type="button" data-xq="1">+</button></span><button type="button" class="ll-add" data-xadd="'+k+'">담기</button></div>';}).join('');}

  function setBuy(b){L.buy=b;save();X.fuLog('buy:'+b);X.render();}
  function cnt(code){return L.lumps.filter(function(l){return l.code===code;}).length;}
  function add(code,o){var e={code:code};if(o)for(var k in o)e[k]=o[k];L.lumps.push(e);save();X.fuLog('add:lump');X.render();}
  function rm(code){for(var i=L.lumps.length-1;i>=0;i--)if(L.lumps[i].code===code&&!L.lumps[i].nx){L.lumps.splice(i,1);break;}save();X.render();}
  function cats(){var o=[];ROWS.forEach(function(r){if(o.indexOf(r.g)<0)o.push(r.g);});return o;}
  function rowTags(r){var t=[];if(r.mu)t.push('<span class="tg2 mu">다품목 ●</span>');if(r.la)t.push('<span class="tg2">랜드온리</span>');if(r.sc)t.push('<span class="tg2 sc">스마트체인지 '+man(r.sc)+'</span>');
    (r.card||[]).forEach(function(c){t.push('<span class="tg2 cd">'+esc(CARDN[c[0]]||c[0])+' +'+man(c[1])+'</span>');});if(r.sold)t.push('<span class="tg2 sd">소진 · 진열 · 보유점 한정</span>');return t.join('');}
  function listHtml(rows){if(!rows.length)return '<div class="ll-note" style="padding:12px">일시불 단가표에 맞는 LG 모델이 없어요. 아래 \'표에 없는 모델 직접 넣기\'로 넣을 수 있어요.</div>';
    return '<table class="ll-t"><tr><th>모델</th><th class="hm">혜택</th><th class="r">판매가</th><th class="r hf">혜택가</th><th></th></tr>'+rows.map(function(r){var n=cnt(r.m),b=(r.mcb||0)+(r.acb||0)+(r.scb||0)+(r.sc||0);
      return '<tr><td class="m">'+(r.hot?'⚡':'')+esc(r.m)+'<small>'+esc(r.g)+(r.s&&r.s!==r.g?' · '+esc(r.s):'')+'</small>'+(r.note?'<small title="'+esc(r.note)+'">'+esc(r.note.length>40?r.note.slice(0,40)+'…':r.note)+'</small>':'')+'</td><td class="hm">'+rowTags(r)+'</td><td class="r">'+won(r.p)+'</td><td class="r ll-fin hf">'+won(r.p-b)+'</td><td class="r">'
        +(n?'<span class="ll-stp"><button type="button" data-rm="'+esc(r.m)+'">−</button><b>'+n+'</b><button type="button" data-add="'+esc(r.m)+'">+</button></span>':'<button type="button" class="ll-add" data-add="'+esc(r.m)+'">담기</button>')+'</td></tr>';}).join('')+'</table>';}
  function search(q){q=norm(q);if(q.length<2)return [];return ROWS.filter(function(r){return (norm(r.m)+'|'+norm(r.g+r.s)).indexOf(q)>=0;});}
  /* 일시불 단가표에 없는 LG 행사 대상 모델 (행사 자료에 적힌 코드 그대로) · 이름 · 사진 · 닷컴가는 LG닷컴(data/lg-info.js) 참고 · 판매가는 직접 */
  var INF=(window.LG_INFO||{}).m||{},EXT=null;
  function extCodes(){if(EXT)return EXT;var o={},put=function(c){if(c&&c.indexOf('.')>0&&!RBY[c])o[c]=1;};
    (POL.pols||[]).forEach(function(P){if(P.kind==='lgmulti'){Object.keys(P.big||{}).forEach(put);Object.keys(P.small||{}).forEach(put);}else if(P.kind==='landonly'){Object.keys(P.models||{}).forEach(function(c){if((P.models[c]||[])[3]!=='sub')put(c);});}
      else if(P.kind==='hon'){Object.keys(P.models||{}).forEach(put);}else if(P.kind==='tvsbm'){Object.keys(P.tv||{}).forEach(put);(P.sbm||[]).forEach(put);}else if(P.kind==='combo'&&P.match==='exact'){(P.groups||[]).forEach(function(G){if(G[3]!=='sub')G[1].forEach(put);});}});
    return EXT=Object.keys(o).sort();}
  function searchX(q){q=norm(q);if(q.length<2)return [];return extCodes().filter(function(c){var f=INF[c]||[];return (norm(c)+'|'+norm(catAny(c))+'|'+norm(f[1]||'')).indexOf(q)>=0;}).slice(0,40);}
  function dotP(c){var f=INF[c];return f?(f[4]||f[3]||0):0;}
  function listX(cs){if(!cs.length)return '';return '<div class="ll-note" style="margin:10px 2px 4px"><b>단가표에 없는 LG 행사 대상 모델</b> · 담고 판매가를 직접 넣어 주세요 (닷컴가는 LG닷컴 참고)</div><table class="ll-t"><tr><th>모델</th><th class="r">닷컴가 (참고)</th><th></th></tr>'
    +cs.map(function(c){var f=INF[c]||[],n=L.lumps.filter(function(l){return l.code===c;}).length;return '<tr><td class="m">'+(f[0]?'<img src="https://static.lge.co.kr'+esc(f[0])+'" alt="" style="width:34px;height:34px;object-fit:contain;vertical-align:middle;margin-right:6px">':'')+esc(c)+'<small>'+esc(catAny(c))+(f[1]?' · '+esc(f[1]):'')+'</small></td><td class="r">'+(dotP(c)?won(dotP(c)):'-')+'</td><td class="r">'+(n?'<b>'+n+'대</b> ':'')+'<button type="button" class="ll-add" data-addx="'+esc(c)+'">담기</button></td></tr>';}).join('')+'</table>';}

  function paint(){var b=L.buy,sub=b==='sub',only=b==='lump',C=calc();
    $$('button',menu).forEach(function(x){x.classList.toggle('on',(x.dataset.m==='sub')===sub);});
    $$('.ll-buy button',buyBox).forEach(function(x){x.classList.toggle('on',x.dataset.b===b);});
    buyBox.style.display=sub?'none':'';sec.classList.toggle('ll-lumpm',!sub);sec.classList.toggle('ll-only',only);
    custLbl.innerHTML=sub?'고객 유형':'같이 담는 구독 상품의 고객 유형 <span class="tg">구독</span>';
    ['#secPick','#secCart','#secCard'].forEach(function(s){var e=$(s);if(e)e.classList.toggle('ll-only-hide',only);});
    var cc=$('#cartCnt');$('#llBdS').textContent=(/\d+/.exec(cc&&cc.textContent||'')||[''])[0];$('#llBdL').textContent=L.lumps.length||'';
    /* 섹션 자리 · 번호 */
    if(sub){if(box.parentNode)box.parentNode.removeChild(box);}else if(box.previousElementSibling!==sec)sec.parentNode.insertBefore(box,sec.nextSibling);
    var NUMS=[['#secPick',2],['#secCart',3],['#secCard',4]];NUMS.forEach(function(x){var e=$(x[0]+' .num');if(e)e.textContent=x[1]+(b==='both'?1:0);});
    var ph=$('#secPick h2'),pt=ph&&[].filter.call(ph.childNodes,function(n){return n.nodeType===3&&n.textContent.trim();})[0];if(pt)pt.textContent=b==='both'?'구독 모델':'모델 찾기';
    var ssum=$('#secSum');ssum.classList.toggle('ll-only',only);
    sLL.style.display=!sub&&C.n?'':'none';
    if(sub){big.textContent='';return;}
    /* ① 결제 수단 */
    $('#llPay').innerHTML=PAYS.map(function(p){var off=p[0]==='payco'&&!live(LD.payco);return '<button type="button" class="chip sm'+(L.pay===p[0]?' on':'')+'" data-pay="'+p[0]+'"'+(off?' disabled title="행사 기간 아님"':'')+'>'+esc(p[1])+'</button>';}).join('');
    $('#llPayNote').innerHTML=(L.pay==='samsung'?'<label class="cmpchk"><input type="checkbox" id="llLite" '+(L.lite?'checked':'')+'>라이트 할부 24만↑ 이용 <small>(500만↑ +6만 · 1,500만↑ 구간 필수)</small></label> <label class="cmpchk"><input type="checkbox" id="llNew" '+(L.nw?'checked':'')+'>신규 발급 <small>(6개월 무실적 · +5만)</small></label>'
      :L.pay==='lotte'?'당월 발급 + 당월 결제 (일시불 · 6/12/24개월 할부) · 발급 시 유치자 사번 꼭 입력 · 상조 결제 금액은 빼고 구간 판단'
      :L.pay==='payco'&&LD.payco?'<span style="color:#b91c1c">⚠️ <b>PAYCO 결제는 캐시백 적용 불가</b> · 제품 캐시백 · 스마트체인지 · 카드 · 행사 모두 빠지고 PAYCO 즉시 할인만 들어가요 ('+md(LD.payco.start)+'~'+md(LD.payco.end)+')</span>':'')
      +(L.pay==='samsung'||L.pay==='lotte'||L.pay==='nh'?'<div style="margin-top:4px">카드 모델별 추가 캐시백은 일시불 단가표에 그 카드 금액이 적힌 모델만 들어가요.</div>':'');
    var hp=(POL.pols||[]).filter(function(P){return P.kind==='hon'&&live(P);})[0];$('#llHon').innerHTML=hp?'<div class="ll-note" style="margin-bottom:4px"><b>고객</b> · '+esc(hp.name)+' <small>('+md(hp.start)+'~'+md(hp.end)+')</small></div><div class="chips">'+[['','해당 없음'],['혼수','💍 혼수 (웨딩계약서)'],['입주','🏢 입주 APT (대상 APT · 대상점)']].map(function(o){return '<button type="button" class="chip sm'+(L.hon===o[0]?' on':'')+'" data-hon="'+o[0]+'">'+o[1]+'</button>';}).join('')+'</div>':'';
    /* ② 모델 담기 */
    var cs=cats();$('#llCats').innerHTML=cs.map(function(g){var n=ROWS.filter(function(r){return r.g===g;}).length;return '<button type="button" class="chip sm'+(L.cat===g&&!L.q?' on':'')+'" data-cat="'+esc(g)+'">'+esc(g)+' <small>'+n+'</small></button>';}).join('');
    var lst=$('#llList'),rows=L.q?search(L.q):L.cat?ROWS.filter(function(r){return r.g===L.cat;}):null;
    if(rows){lst.style.display='';var sc=lst.scrollTop,xs=L.q?searchX(L.q):[];lst.innerHTML=(rows.length||!xs.length?listHtml(rows):'')+listX(xs);lst.scrollTop=sc;}else{lst.style.display='none';lst.innerHTML='';}
    /* ③ 담은 모델 */
    $('#llCnt').textContent=C.n?C.n+'대':'';
    var anySc=C.I.some(function(i){return i.sc;});
    $('#llCart').innerHTML=C.n?'<div class="scroll"><table class="ll-t"><tr><th>모델</th><th class="r">판매가</th><th class="r">제품 캐시백</th>'+(anySc?'<th class="r">🥬 스마트체인지</th>':'')+'<th class="r hm">카드 추가</th>'+(C.polSum?'<th class="r hm">LG 행사</th>':'')+'<th class="r">혜택가</th><th></th></tr>'
      +C.I.map(function(i){var bn=i.x0?0:i.cb+i.sc+i.card+i.pol;return '<tr><td class="m">'+esc(i.code)+'<small>'+esc(i.g||'')+(i.nx?' · 직접 넣음':i.inDb?'':' · 단가표에 없음')+(!i.inDb&&dotP(i.code)?' · 닷컴가 '+won(dotP(i.code)):'')+'</small>'+(i.inDb?rowTags(i.r):'')+'</td>'
        +'<td class="r"><input class="ll-in'+(i.pOv&&!i.nx?' ov':'')+'" inputmode="numeric" data-k="'+i.k+'" data-f="p" value="'+(i.p?i.p.toLocaleString():'')+'" placeholder="판매가"></td>'
        +'<td class="r"><input class="ll-in'+(i.cbOv&&!i.nx?' ov':'')+'" inputmode="numeric" data-k="'+i.k+'" data-f="cb" value="'+i.cb.toLocaleString()+'"></td>'
        +(anySc?'<td class="r"><input class="ll-in'+(i.scOv?' ov':'')+'" inputmode="numeric" data-k="'+i.k+'" data-f="sc" value="'+i.sc.toLocaleString()+'"></td>':'')
        +'<td class="r hm">'+(i.card&&!i.x0?'<span class="ll-mi">−'+won(i.card)+'</span>':'-')+'</td>'+(C.polSum?'<td class="r hm">'+(i.pol?'<span class="ll-mi">−'+won(i.pol)+'</span>':'-')+'</td>':'')
        +'<td class="r ll-fin">'+won(i.p-bn)+'</td><td><button type="button" class="ll-x" data-del="'+i.k+'" aria-label="빼기">✕</button></td></tr>';}).join('')
      +'<tr class="ll-sumrow"><td>합계 '+C.n+'대</td><td class="r">'+won(C.pay)+'</td><td class="r">'+won(C.cb)+'</td>'+(anySc?'<td class="r">'+won(C.sc)+'</td>':'')+'<td class="r hm">'+(C.card?'−'+won(C.card):'-')+'</td>'+(C.polSum?'<td class="r hm">−'+won(C.I.reduce(function(a,i){return a+i.pol;},0))+'</td>':'')+'<td class="r ll-fin">'+won(C.pay-C.cb-C.sc-C.card-C.I.reduce(function(a,i){return a+i.pol;},0))+'</td><td></td></tr></table></div>'
      :'<div class="ll-note" style="padding:6px 2px">아직 담은 일시불 모델이 없어요. ②에서 <b>담기</b>를 누르세요.</div>';
    if(!$('#llXRows').children.length)$('#llXRows').innerHTML=xrHtml();
    /* ④ 혜택 합계 */
    var lp=(POL.pols||[]).filter(live);
    $('#llPols').innerHTML=lp.length?C.pols.concat(C.fpols).map(function(x){var P=x.P;return '<div class="ll-pol">🎁 <b>'+esc(P.name)+'</b> '+(P.start||P.end?'<small>'+md(P.start)+'~'+md(P.end)+'</small> ':'')+(P.pay?'<small>· '+esc(CARDN[P.pay]||P.pay)+' 결제만</small> ':'')+(x.txt?'· '+esc(x.txt)+' ':'')+'→ <b>'+(x.amt?'−'+won(x.amt):'대상 아님')+'</b>'+(x.html||'')+((P.rules||[]).length?'<div class="ll-note" style="margin-top:4px">'+P.rules.map(esc).join(' · ')+'</div>':'')+'</div>';}).join('')
      :'<div class="ll-pol wait">🎁 LG 다품목 · 일시불 행사는 자료를 받으면 여기에 자동으로 들어가요 (끝난 행사는 자동으로 빠져요). 지금은 일시불 단가표의 모델별 캐시백만 계산해요.</div>';
    $('#llSum').innerHTML='<div class="ll-lines"><div><span>결제 금액 ('+C.n+'대 판매가 합)</span><b>'+won(C.pay)+'</b></div><div><span>제품 캐시백'+(C.noCB?' · PAYCO 적용 불가':'')+'</span><b class="ll-mi">−'+won(C.cb)+'</b></div>'
      +(C.sc?'<div><span>🥬 김치냉장고 스마트체인지</span><b class="ll-mi">−'+won(C.sc)+'</b></div>':'')+(C.card?'<div><span>'+esc(CARDN[KO[L.pay]]||'')+' 모델별 추가 CB</span><b class="ll-mi">−'+won(C.card)+'</b></div>':'')
      +(L.pay==='samsung'||L.pay==='lotte'?'<div><span>'+esc(KO[L.pay])+'제휴 금액대별'+(C.cardTxt?' ('+C.cardTxt+')':'')+'</span><b class="ll-mi">−'+won(C.cardTier)+'</b></div>':'')
      +(L.pay==='samsung'&&L.lite?'<div><span>삼성제휴 라이트 할부</span><b class="ll-mi">−'+won(C.lite6)+'</b></div>':'')+(L.pay==='samsung'&&L.nw?'<div><span>삼성카드 신규 발급</span><b class="ll-mi">−'+won(C.newCB)+'</b></div>':'')
      +(L.pay==='payco'?'<div><span>PAYCO 즉시 할인</span><b class="ll-mi">−'+won(C.payco)+'</b></div>':'')
      +C.pols.filter(function(x){return x.amt;}).map(function(x){return '<div><span>'+esc(x.P.name)+'</span><b class="ll-mi">−'+won(x.amt)+'</b></div>';}).join('')
      +'<div><span>➕ 추가 캐시백 (직접 입력)</span><input class="ll-in'+(L.add?' ov':'')+'" inputmode="numeric" id="llAdd" value="'+(L.add?L.add.toLocaleString():'0')+'"></div></div>'
      +(C.fest?'<div class="ll-pol" style="margin-top:10px">🎉 <b>LG 구독 Festival 캐시백 −'+won(C.fest)+'</b> <small>구독 쪽 혜택이라 일시불 최종가에는 넣지 않았어요 (\'27년 2월 말 일괄 지급)</small></div>':'')
      +'<div class="ll-big"><div><small>결제 금액</small><b>'+won(C.pay)+'</b></div><div><small>혜택 합</small><b class="ll-mi">−'+won(C.ben)+'</b></div><div class="f"><small>일시불 최종 혜택가</small><b>'+won(C.fin)+'</b></div></div>'
      +'<div class="ll-note">판매가 · 캐시백은 '+esc(LD.label||'')+' 일시불 단가표 기준으로 자동으로 들어가고, 칸을 눌러 직접 고칠 수 있어요 (고친 칸은 노란색). 일시불은 구독과 따로 계산해요.</div>';
    /* 요약 (오른쪽 견적) */
    sLL.innerHTML='<div class="h"><span>🛒 일시불 '+C.n+'대</span><small>(구독과 따로 계산)</small></div><div class="r"><span>결제 금액</span><b>'+won(C.pay)+'</b></div><div class="r"><span>캐시백 · 카드 · 행사</span><b class="mi">−'+won(C.ben)+'</b></div><div class="r f"><span>일시불 최종 혜택가</span><b>'+won(C.fin)+'</b></div>'+(C.fest?'<div class="r" style="margin-top:4px"><span>🎉 구독 Festival 캐시백</span><b class="mi">−'+won(C.fest)+'</b></div>':'');
    big.textContent=won(C.fin);
    if(only){$('#barCap').textContent=C.n?'일시불 '+C.n+'대 · 최종 혜택가':'일시불 모델을 담아주세요';$('#barVal').textContent=won(C.fin);}
  }

  /* ===== 이벤트 ===== */
  menu.addEventListener('click',function(e){var b=e.target.closest('[data-m]');if(!b)return;if(b.dataset.m==='sub'){if(L.buy!=='sub')setBuy('sub');}else if(L.buy==='sub')setBuy(L.last||'lump');});
  buyBox.addEventListener('click',function(e){var b=e.target.closest('[data-b]');if(b){L.last=b.dataset.b;setBuy(b.dataset.b);}});
  box.addEventListener('click',function(e){var t=e.target.closest('button');if(!t)return;var d=t.dataset;
    if(d.hon!=null){L.hon=d.hon;save();X.fuLog('lhon:'+d.hon);X.render();return;}
    if(d.pay){L.pay=d.pay;save();X.fuLog('lpay:'+d.pay);X.render();return;}
    if(d.cat!=null){L.cat=L.cat===d.cat&&!L.q?null:d.cat;L.q='';$('#llQ').value='';paint();return;}
    if(d.addx){add(d.addx,{nx:1,g:catAny(d.addx)});X.toast(d.addx+' 담았어요 · 판매가를 넣어 주세요');return;}
    if(d.add){add(d.add);X.toast(d.add+' 일시불로 담았어요');return;}
    if(d.rm){rm(d.rm);return;}
    if(d.del!=null){L.lumps.splice(+d.del,1);save();X.render();return;}
    if(d.xq){var row=t.closest('.ll-xr'),k=+row.dataset.k;rd(row,k);xr[k].q=Math.max(1,Math.min(20,(xr[k].q||1)+(+d.xq)));$('#llXRows').innerHTML=xrHtml();return;}
    if(t.id==='llXMore'){$$('.ll-xr',box).forEach(function(r){rd(r,+r.dataset.k);});xr.push({});$('#llXRows').innerHTML=xrHtml();return;}
    if(d.xadd!=null){var r2=t.closest('.ll-xr'),k2=+r2.dataset.k;rd(r2,k2);var x=xr[k2],m=String(x.m||'').trim().toUpperCase();
      if(!m){X.toast('모델명을 넣어 주세요');return;}if(!x.p){X.toast('판매가를 넣어 주세요');return;}
      for(var q=0;q<(x.q||1);q++)L.lumps.push({code:m,p:x.p,cb:x.cb||0,nx:1,g:x.g||X.catOf(m)||''});xr.splice(k2,1);if(!xr.length)xr.push({});$('#llXRows').innerHTML=xrHtml();save();X.fuLog('lump:manual');X.render();X.toast(m+' '+(x.q||1)+'대 담았어요');}});
  function rd(row,k){var v=function(f){var e=row.querySelector('[data-x="'+f+'"]');return e?e.value:'';},n=function(s){return +String(s).replace(/[^0-9]/g,'')||0;};xr[k]={g:v('g'),m:v('m'),p:n(v('p')),cb:n(v('cb')),q:xr[k]&&xr[k].q||1};}
  $('#llQ',box).addEventListener('input',function(){L.q=this.value;paint();});
  $('#llQ',box).addEventListener('keydown',function(e){if(e.key!=='Enter')return;var r=search(this.value)[0];if(r){add(r.m);X.toast(r.m+' 일시불로 담았어요');}});
  box.addEventListener('change',function(e){var t=e.target,v=+String(t.value).replace(/[^0-9]/g,'')||0;
    if(t.dataset.subp){if(v)L.subP[t.dataset.subp]=v;else delete L.subP[t.dataset.subp];save();X.render();return;}
    if(t.id==='llAdd'){L.add=v;save();X.render();return;}
    if(t.id==='llLite'){L.lite=t.checked;save();X.render();return;}if(t.id==='llNew'){L.nw=t.checked;save();X.render();return;}
    if(t.dataset.f){var l=L.lumps[+t.dataset.k];if(!l)return;var f=t.dataset.f,r=RBY[l.code]||{},def=f==='p'?(r.p||0):f==='cb'?(r.mcb||0)+(r.acb||0)+(r.scb||0):(r.sc||0);
      if(t.value.trim()===''||(!l.nx&&v===def))delete l[f];else l[f]=v;save();X.fuLog('lump:edit');X.render();}});

  /* 초기화 버튼: 일시불도 같이 비움 */
  var rb=$('#resetBtn');if(rb)rb.addEventListener('click',function(){L.lumps=[];L.add=0;save();paint();});
  /* 통합 다품목 계산기(multi.html)가 같은 계산을 쓰도록 열어 둠 — 읽기 · 담기만 (계산은 그대로) */
  /* 다품목 계산기 숨김 (동욱 2026-12-06: 위쪽 '통합 계산기'로 대신) — 지우지 않고 메뉴만 숨기고 구독 계산기로 고정.
     통합 화면 안(?embed=1)에서는 일시불 계산에 써야 하니 그대로 둠 */
  if(false&&!/[?&]embed=1(&|$)/.test(location.search)){menu.style.display='none';/* 12/7 통합 계산기를 숨겨서 다품목 메뉴 다시 보임 */if(L.buy!=='sub'){L.buy='sub';save();}}
  LGL.api={L:function(){return L;},calc:calc,search:search,searchX:searchX,dotP:dotP,inf:function(c){return INF[c]||null;},rows:ROWS,row:function(c){return RBY[c]||null;},pays:PAYS,save:save,catAny:catAny};
  X.render();
})();
