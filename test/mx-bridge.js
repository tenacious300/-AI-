/* 통합 다품목 계산기(multi.html) 연결 — 삼성(index.html) · LG(lg.html) · 쿠쿠(cuckoo.html) 계산기 안에서 실행 (trend.js · admin.js와 같은 방식)
   - 숫자는 여기서 새로 계산하지 않음: 각 계산기의 calcItems · render(S._feel) · totals · lumpCalcAll · LGL.api.calc · multiCB 결과를 그대로 넘김
   - 담기 · 빼기 · 조건 바꾸기는 각 계산기의 담기 버튼이 하는 것과 같은 모양으로 상태(S.cart · S.lumps)에 넣고 render()
   - 통합 화면에서 담은 것은 원래 계산기(따로 연 창)의 담은 목록과 섞이지 않게 저장하지 않음 (통합 화면이 따로 보관) */
var MBR=window.MB_BRAND;
var MB=(function(){
  var nz=function(s){return String(s||'').toUpperCase().replace(/[\s\-_.\/()]/g,'');};
  var kz=function(s){return String(s||'').replace(/\s/g,'');};
  var api={brand:MBR};

  /* ================= 삼성 ================= */
  if(MBR==='ss'){
    S.cart=[];S.lumps=[];S.lov={};
    var setBuy=function(){var b=S.cart.length&&S.lumps.length?'both':S.lumps.length?'lump':'sub';if(S.buy!==b){var c=document.querySelector('#buyType .chip[data-v="'+b+'"]');if(c)c.click();else S.buy=b;}};
    api.search=function(q){var o=[],seen={},n=nz(q);if(n.length<2&&kz(q).length<2)return o;
      var subs=smartSearch(q)||[];subs.slice(0,80).forEach(function(m){seen[m[0]]=o.length;o.push({code:m[0],cat:catOf(m),sub:subOf(m),mon:minPrice(m),canSub:1,canLump:1,lp:0});});
      lSearch(q).forEach(function(x){var i=seen[x.m];if(i!=null){o[i].lp=x.p||0;return;}seen[x.m]=o.length;o.push({code:x.m,cat:x.g,sub:x.s,mon:0,canSub:0,canLump:1,lp:x.p||0,lite:!!x.lite});});
      return o;};
    api.opts=function(code){var m=byCode[code];if(!m)return [];var mx=maxYears(catOf(m));
      return m[3].map(function(p){return {k:p[0]+'|'+p[1],label:p[0]+'년 · '+D.types[p[1]],mon:p[2],best:p[0]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    api.addSub=function(code,k){var m=byCode[code];if(!m)return false;var y=+k.split('|')[0],t=+k.split('|')[1];
      var p=m[3].filter(function(p){return p[0]===y&&p[1]===t;})[0];if(!p)return false;
      fuLog('add');S.cart.push({code:m[0],cat:catOf(m),sub:subOf(m),y:p[0],type:D.types[p[1]],mon:p[2],rec:0,win:S.win,cmp:true,pre:0});S.cmpY=null;fetchInfo(m[0]);setBuy();render();return true;};
    api.setOpt=function(i,k){var it=S.cart[i],m=it&&byCode[it.code];if(!m)return;var y=+k.split('|')[0],t=+k.split('|')[1],p=m[3].filter(function(p){return p[0]===y&&p[1]===t;})[0];if(!p)return;it.y=p[0];it.type=D.types[p[1]];it.mon=p[2];render();};
    api.setPre=function(i,v){var it=S.cart[i];if(it){it.pre=+v||0;render();}};
    api.addLump=function(code){S.lov={};fuLog('add:lump');S.lumps.push({code:code,lump:0,manual:false});if(!CUST)fetchInfo(code);setBuy();render();return true;};
    api.setLumpP=function(i,v){var l=S.lumps[i];if(!l)return;v=+v||0;l.lump=v;l.manual=!!v;S.lov={};render();};
    api.del=function(kind,i){if(kind==='sub')S.cart.splice(i,1);else{S.lumps.splice(i,1);S.lov={};}setBuy();render();};
    api.clear=function(){S.cart=[];S.lumps=[];S.lov={};setBuy();render();};
    api.cond=function(){return {
      cust:{v:S.cust,o:[['single','신규 (단건)'],['combo','신규 결합'],['exist','기존 구독']]},
      pay:{v:S.lpay,o:LPAY.slice()},
      card:{v:S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];}))},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원↑'];})},multi:!!S.multi};};
    api.set=function(k,v){if(k==='cust'){S.cust=v;setOn($('#custType'),v);}else if(k==='pay'){S.lpay=v;S.lov={};}else if(k==='card'){S.multi=false;S.card=v;}else if(k==='usage')S.usage=+v;render();};
    api.dump=function(){return {cart:S.cart,lumps:S.lumps,cust:S.cust,lpay:S.lpay,card:S.card,usage:S.usage,multi:!!S.multi,mc:S.mc,mu:S.mu};};
    api.load=function(d){if(!d)return;['cart','lumps'].forEach(function(k){if(Array.isArray(d[k]))S[k]=d[k];});['cust','lpay','card','usage','mc','mu'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});S.multi=!!d.multi;setOn($('#custType'),S.cust);setBuy();render();};
    api.snap=function(){render();var items=calcItems(),F=S._feel||{},sub=null,lump=null;
      if(items.length){var PK=pkgCalc(items);
        sub={n:items.length,items:items.map(function(it,i){return {i:i,code:it.code,cat:it.cat,name:it.sub,label:it.y+'년 · '+it.type,k:it.y+'|'+D.types.indexOf(it.type),mon:it.mon,mon2:it.mon2,P:it.P,N:it.N,pre:it.pre,
            pres:preOpts(it.cat).map(function(v){return [v,v?v+'% (할인 '+PRE_RATE[v]*100+'%)':'선납 안 함'];}),tags:it.parts.map(function(p){return p[0]+' '+pct(p[1]);})};}),
          mon:F.mon,mon2:F.mon2,first:F.mon2,net:F.net,pre:F.pre,feelM:F.M,feelT:F.T,feelN:F.N,card:F.card,pts:F.pts,
          perks:[PK.on&&PK.pts?['🎁 '+PKG.name+' ('+PK.n+'품목)',PK.pts,'P']:null,F.pts?['포인트 · 구독료지원 합',F.pts,'P']:null].filter(Boolean)};}
      if(S.buy!=='sub'&&S.lumps.length){var LC=lumpCalcAll();
        lump={n:LC.items.length,items:LC.items.map(function(x,i){return {i:i,code:x.code,cat:x.g,name:x.s,p:x.lump||0,src:x.src,cb:x.cb,need:!x.lump};}),
          pay:LC.tot,ben:LC.ben,net:LC.net,lines:LC.lines.filter(function(x){return x.show&&x.v;}).map(function(x){return [x.label,x.v];})};}
      return {sub:sub,lump:lump,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }

  /* ================= LG ================= */
  if(MBR==='lg'){
    var A=LGL.api,L=A.L();
    var lp0=lsPut;lsPut=function(k,v){if(k==='lgState'||k==='lgLump')return;return lp0(k,v);};
    window.LGX.lsPut=lsPut;
    S.cart=[];L.lumps=[];L.add=0;
    var setBuy=function(){L.buy=L.lumps.length?(S.cart.length?'both':'lump'):'sub';};
    var label=function(r){return (r[R.term]%12?r[R.term]+'개월':(r[R.term]/12)+'년')+' · '+typeName(r);};
    api.search=function(q){var o=[],seen={},n=nz(q).replace(/[^A-Z0-9]/g,''),kw=kz(q);if(n.length<2&&kw.length<2)return o;
      D.m.forEach(function(m){if(o.length>=80)return;var c=D.cats[m[1]];if((n&&m[0].replace(/[^A-Z0-9]/g,'').indexOf(n)>=0)||(kw&&c.replace(/\s/g,'').indexOf(kw)>=0)){var f=infoOf(m[0]);seen[m[0]]=o.length;o.push({code:m[0],cat:c,sub:f?f.name:'',img:f?f.img:'',mon:minMon(m),canSub:1,canLump:0,lp:0});}});
      A.search(q).forEach(function(r){var i=seen[r.m];if(i!=null){o[i].canLump=1;o[i].lp=r.p||0;return;}seen[r.m]=o.length;o.push({code:r.m,cat:r.g,sub:r.s,mon:0,canSub:0,canLump:1,lp:r.p||0});});
      /* 단가표에 없는 LG 행사 대상 모델 (LG 계산기와 같음: 담고 판매가 직접 · 닷컴가는 참고) */
      A.searchX(q).forEach(function(c){var f=A.inf(c)||[],i=seen[c];if(i!=null){if(!o[i].canLump){o[i].canLump=1;o[i].nx=1;}return;}seen[c]=o.length;o.push({code:c,cat:A.catAny(c),sub:(f[1]||'')+' · 판매가 직접 입력',img:f[0]?'https://static.lge.co.kr'+f[0]:'',mon:0,canSub:0,canLump:1,lp:0,dot:A.dotP(c),nx:1});});
      return o;};
    api.opts=function(code){var m=BY[code];if(!m)return [];var rows=candRows(m),mx=Math.max.apply(null,rows.map(function(r){return r[R.term];}));
      return rows.map(function(r){return {k:[r[R.term],r[R.ct],r[R.cs],r[R.cy]].join('|'),label:label(r),mon:monOf(code,r),best:r[R.term]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    var rowOf=function(code,k){var m=BY[code];if(!m)return null;return candRows(m).filter(function(r){return [r[R.term],r[R.ct],r[R.cs],r[R.cy]].join('|')===k;})[0]||null;};
    api.addSub=function(code,k){var p=rowOf(code,k);if(!p)return false;fuLog('add');S.cart.push({code:code,term:p[R.term],ct:p[R.ct],cs:p[R.cs],cy:p[R.cy],preK:'0'});setBuy();render();return true;};
    api.setOpt=function(i,k){var it=S.cart[i],p=it&&rowOf(it.code,k);if(!p)return;it.term=p[R.term];it.ct=p[R.ct];it.cs=p[R.cs];it.cy=p[R.cy];it.preK='0';render();};
    api.setPre=function(i,v){var it=S.cart[i];if(it){it.preK=String(v);render();}};
    api.addLump=function(code){if(A.row(code))L.lumps.push({code:code});else L.lumps.push({code:code,nx:1,g:A.catAny(code)});X0();return true;};
    var X0=function(){setBuy();A.save();render();};
    api.setLumpP=function(i,v){var l=L.lumps[i];if(!l)return;v=+v||0;if(v)l.p=v;else delete l.p;X0();};
    api.del=function(kind,i){if(kind==='sub')S.cart.splice(i,1);else L.lumps.splice(i,1);X0();};
    api.clear=function(){S.cart=[];L.lumps=[];L.add=0;X0();};
    api.cond=function(){return {
      cust:{v:S.cust,o:[['single','신규 (단건)'],['combo','신규 결합'],['exist','기존 구독'],['sb','소상공인']]},
      pay:{v:L.pay,o:A.pays.slice()},
      card:{v:S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];}))},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원↑'];})},multi:!!S.multi};};
    api.set=function(k,v){if(k==='cust')S.cust=v;else if(k==='pay')L.pay=v;else if(k==='card'){S.multi=false;S.card=v;}else if(k==='usage')S.usage=+v;X0();};
    api.dump=function(){return {cart:S.cart,lumps:L.lumps,cust:S.cust,sbN:S.sbN,pay:L.pay,card:S.card,usage:S.usage,multi:!!S.multi,mc:S.mc,mu:S.mu,add:L.add};};
    api.load=function(d){if(!d)return;if(Array.isArray(d.cart))S.cart=d.cart;if(Array.isArray(d.lumps))L.lumps=d.lumps;['cust','sbN','card','usage','mc','mu'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});S.multi=!!d.multi;if(d.pay)L.pay=d.pay;L.add=+d.add||0;X0();};
    api.snap=function(){setBuy();render();var items=calcItems(),sub=null,lump=null;
      if(items.length){var t=totals(items);
        sub={n:items.length,items:items.map(function(it,i){return {i:i,code:it.code,cat:it.cat,name:(infoOf(it.code)||{}).name||'',img:(infoOf(it.code)||{}).img||'',label:(it.N%12?it.N+'개월':it.y+'년')+' · '+it.type,k:[it.it.term,it.it.ct,it.it.cs,it.it.cy].join('|'),
            mon:it.mon,mon2:it.mon2,P:it.P,N:it.N,pre:it.preK,pres:it.po.map(function(o){return [o[0],o[0]==='0'?'선납 안 함':o[1]+(o[2]?' ('+won(o[2])+')':'')];}),tags:it.parts.map(function(p){return p[0];})};}),
          mon:t.sumMon,mon2:t.sumMon2,first:t.first,net:t.net,pre:t.sumP,feelM:t.feelM,feelT:t.feelT,feelN:t.feelN,card:t.card?t.card.name:'',pts:0,
          perks:[t.pkCb?['🏠 구독 패키지 캐시백',t.pkCb,'원']:null,t.gifts?['🎁 사은품',t.gifts,'원']:null].filter(Boolean)};}
      if(L.buy!=='sub'&&L.lumps.length){var C=A.calc(),KO={samsung:'삼성',lotte:'롯데',nh:'NH'},CN={'삼성':'삼성제휴카드','롯데':'롯데제휴카드','NH':'NH농협카드'};
        var lines=[['제품 캐시백'+(C.noCB?' · PAYCO 적용 불가':''),C.cb],['🥬 김치냉장고 스마트체인지',C.sc],[(CN[KO[L.pay]]||'')+' 모델별 추가 CB',C.card],[(KO[L.pay]||'')+'제휴 금액대별'+(C.cardTxt?' ('+C.cardTxt+')':''),C.cardTier],['삼성제휴 라이트 할부',C.lite6],['삼성카드 신규 발급',C.newCB],['PAYCO 즉시 할인',C.payco]]
          .concat(C.pols.map(function(x){return [x.P.name+(x.txt?' · '+x.txt:''),x.amt];}),[['➕ 추가 캐시백 (직접 입력)',C.add]]).filter(function(x){return x[1];});
        lump={n:C.n,items:C.I.map(function(x,i){return {i:i,code:x.code,cat:x.g,name:x.s,p:x.p,src:x.inDb?'12월 판매가':'',cb:x.cb,need:!x.p};}),pay:C.pay,ben:C.ben,net:C.fin,lines:lines,
          fest:C.fest?['🎉 LG 구독 Festival 캐시백 (구독 쪽 · \'27년 2월 말 지급)',C.fest]:null};}
      return {sub:sub,lump:lump,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }

  /* ================= 쿠쿠 ================= */
  if(MBR==='ck'){
    var lp1=lsPut;lsPut=function(k,v){if(k==='ckState')return;return lp1(k,v);};
    S.cart=[];S.lumps=[];
    var setMode=function(){S.mode=S.cart.length||!S.lumps.length?'sub':'lump';};
    var lab=function(r){return termTxt(r[R.term])+' · '+D.cares[r[R.care]];};
    api.search=function(q){var o=[],seen={},n=nz(q).replace(/[^A-Z0-9]/g,''),kw=kz(q);if(n.length<2&&kw.length<2)return o;
      D.m.forEach(function(m){if(o.length>=80)return;var f=infoOf(m[0]),c=D.cats[m[1]];if((n&&m[0].replace(/[^A-Z0-9]/g,'').indexOf(n)>=0)||(kw&&(c.replace(/\s/g,'').indexOf(kw)>=0||(f&&f.name.replace(/\s/g,'').indexOf(kw)>=0)))){seen[m[0]]=1;o.push({code:m[0],cat:c,sub:f?f.name:'',img:f?f.img:'',mon:minMon(m),canSub:1,canLump:0,lp:f?f.lump:0});}});
      (MU.lump||[]).forEach(function(x){if(seen['L:'+x[1]])return;if((n&&nz(x[1]).indexOf(n)>=0)||(kw&&(kz(x[0]).indexOf(kw)>=0||kz(x[1]).indexOf(kw)>=0))){seen['L:'+x[1]]=1;o.push({code:x[1],cat:x[0],sub:'다품목 캐시백 일시불 품목',mon:0,canSub:0,canLump:1,lp:0,ckLump:x[2]});}});
      return o;};
    api.opts=function(code){var m=BY[code];if(!m)return [];var mx=Math.max.apply(null,m[2].map(function(r){return r[R.term];}));
      return m[2].map(function(r){return {k:r[R.term]+'|'+r[R.care],label:lab(r),mon:r[R.fee],best:r[R.term]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    var rowOf=function(code,k){var m=BY[code];return m?m[2].filter(function(r){return r[R.term]+'|'+r[R.care]===k;})[0]:null;};
    api.addSub=function(code,k){var p=rowOf(code,k);if(!p)return false;fuLog('add');S.cart.push({code:code,term:p[R.term],care:p[R.care]});setMode();render();return true;};
    api.setOpt=function(i,k){var it=S.cart[i],p=it&&rowOf(it.code,k);if(!p)return;it.term=p[R.term];it.care=p[R.care];render();};
    api.setPre=function(){};
    api.addLump=function(name){if(!lumpOfName(name))return false;S.lumps.push(name);setMode();render();return true;};
    api.setLumpP=function(){};
    api.del=function(kind,i){if(kind==='sub')S.cart.splice(i,1);else S.lumps.splice(i,1);setMode();render();};
    api.clear=function(){S.cart=[];S.lumps=[];setMode();render();};
    api.cond=function(){return {
      cust:{v:S.cust,o:[['auto','2대 이상 패키지 적용'],['off','적용 안 함 (단건)']]},pay:null,
      card:{v:S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];}))},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원↑'];})}};};
    api.set=function(k,v){if(k==='cust')S.cust=v;else if(k==='card')S.card=v;else if(k==='usage')S.usage=+v;render();};
    api.dump=function(){return {cart:S.cart,lumps:S.lumps,cust:S.cust,card:S.card,usage:S.usage,dbl:S.dbl};};
    api.load=function(d){if(!d)return;if(Array.isArray(d.cart))S.cart=d.cart;if(Array.isArray(d.lumps))S.lumps=d.lumps;['cust','card','usage','dbl'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});setMode();render();};
    api.snap=function(){setMode();render();var items=calcItems(),t=totals(items),MC=t.MC,sub=null,lump=null;
      if(items.length){
        sub={n:items.length,items:items.map(function(it,i){var f=infoOf(it.code)||{};return {i:i,code:it.code,cat:it.cat,name:f.name||'',img:f.img||'',label:termTxt(it.N)+' · '+it.type,k:it.it.term+'|'+it.it.care,
            mon:it.mon,mon2:it.mon2,P:0,N:it.N,pre:null,pres:null,tags:it.parts.map(function(p){return p[0];}).concat(it.hm?['처음 '+it.hm+'개월 반값 '+won(it.halfP)]:[])};}),
          mon:t.sumMon,mon2:t.sumMon2,first:t.first,net:t.net,pre:0,feelM:t.feelM,feelT:t.feelT,feelN:t.feelN,card:t.card?t.card.name:'',pts:0,
          perks:[t.cb-MC.lumpTot-MC.setTot?['💰 다품목 캐시백 (구독)',t.cb-MC.lumpTot-MC.setTot,'원']:null].filter(Boolean)};}
      if(S.lumps.length){var LI=S.lumps.map(function(n,i){var x=lumpOfName(n)||[];var k=(MC.keep||[]).filter(function(e){return e.kind==='일시불'&&e.name===n;})[0];return {i:i,code:n,cat:x[0]||'',name:'다품목 캐시백 일시불 품목',p:0,cb:k?k.pay:0,ck:1};});
        lump={n:LI.length,items:LI,pay:0,ben:MC.lumpTot+MC.setTot,net:0,ck:1,lines:[['💰 다품목 캐시백 (일시불 품목)',MC.lumpTot]].concat((MC.sets||[]).map(function(s){return ['🎁 '+s.name,s.tot];})).filter(function(x){return x[1];}),
          msg:MC.ok?(MC.nCat+'품목'+(MC.dbl?' · 더블 기간 2배':'')):(!MC.hasLump?'일시불 품목 1개 이상 필요':MC.nCat<2?'2품목부터 (지금 '+MC.nCat+'품목)':S.cust==='off'?'단건 계산 중 · 다품목 캐시백 없음':'')};}
      return {sub:sub,lump:lump,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }
  return api;
})();
window.MB=MB;
try{if(parent&&parent!==window&&parent.MXready)parent.MXready(MBR);}catch(e){}
