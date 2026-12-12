/* 통합 다품목 계산기(multi.html) 연결 — 삼성(index.html) · LG(lg.html) · 쿠쿠(cuckoo.html) 계산기 안에서 실행 (trend.js · admin.js와 같은 방식)
   - 숫자는 여기서 새로 계산하지 않음: 각 계산기의 calcItems · render(S._feel) · totals · lumpCalcAll · LGL.api.calc · multiCB 결과를 그대로 넘김
   - 담기 · 빼기 · 일시불↔구독 바꾸기 · 조건은 각 계산기의 담기 버튼과 같은 모양으로 상태(S.cart · S.lumps)에 넣고 render()
   - '모두 일시불이면' 비교(whatIf): 구독으로 바꾼 모델까지 일시불 목록에 잠깐 넣고 그 계산기의 일시불 계산을 그대로 돌린 뒤 원래대로 되돌림
   - 통합 화면에서 담은 것은 원래 계산기(따로 연 창)의 담은 목록과 섞이지 않게 저장하지 않음 (통합 화면이 따로 보관)
   - 모델마다 mxid(담은 순서 번호)를 붙여서 일시불↔구독을 옮겨도 같은 모델로 따라감 */
var MBR=window.MB_BRAND;
var MB=(function(){
  var nz=function(s){return String(s||'').toUpperCase().replace(/[\s\-_.\/()]/g,'');};
  var kz=function(s){return String(s||'').replace(/\s/g,'');};
  var api={brand:MBR},UID=1;
  var uid=function(){return UID++;};
  var fix=function(list){(list||[]).forEach(function(x){if(x&&typeof x==='object'){if(!x.mxid)x.mxid=uid();else if(x.mxid>=UID)UID=x.mxid+1;}});};
  var at=function(list,id){for(var i=0;i<list.length;i++)if(list[i]&&list[i].mxid===id)return i;return -1;};

  /* ================= 삼성 ================= */
  if(MBR==='ss'){
    S.cart=[];S.lumps=[];S.lov={};
    var setBuy=function(){var b=S.cart.length&&S.lumps.length?'both':S.lumps.length?'lump':'sub';if(S.buy!==b){var c=document.querySelector('#buyType .chip[data-v="'+b+'"]');if(c)c.click();else S.buy=b;}};
    /* 통합 견적 (동욱 12/12): '신규 결합'이어도 이 브랜드 품목이 1개면 단품(신규 단건) 금액 · 2개 이상 되면 다시 결합 */
    var one=function(){if(S.cust==='combo'&&S.cart.length<2){S._one=1;S.cust='single';}else if(S._one&&S.cart.length>=2){S.cust='combo';S._one=0;}else if(S._one&&S.cust!=='single')S._one=0;};
    var go=function(){one();setBuy();render();};
    api.search=function(q){var o=[],seen={},n=nz(q);if(n.length<2&&kz(q).length<2)return o;
      var subs=smartSearch(q)||[];subs.slice(0,80).forEach(function(m){seen[m[0]]=o.length;o.push({code:m[0],cat:catOf(m),sub:subOf(m),img:ssImg(m[0]),mon:minPrice(m),canSub:1,canLump:1,lp:0,name:(typeof ssName==='function'&&ssName(m[0]))||'',dx:dxOf(m[0])});});
      lSearch(q).forEach(function(x){var i=seen[x.m];if(i!=null){o[i].lp=x.p||0;return;}seen[x.m]=o.length;o.push({code:x.m,cat:x.g,sub:x.s,mon:0,canSub:0,canLump:1,lp:x.p||0,lite:!!x.lite});});
      return o;};
    /* 통합 구독 견적 '전체 품목 보기' 창: 구독 모델 전체 (닷컴 판매순) · 사진은 이 기기에 기억된 것 먼저, 없으면 pic()으로 삼성닷컴에서 */
    /* 통합 구독 견적: 삼성닷컴 연동 정보 (재고 · 품절 대체 · 리뷰 · 가격 변동 · 닷컴 상품명 · 닷컴 기준가). 계산 금액은 바꾸지 않아요 */
    var dxOf=function(c,full){var o={};try{if(typeof ssStockQ==='function'){var q=ssStockQ(c);if(q!=null)o.q=q;}if(typeof ssSold==='function'&&ssSold(c))o.sold=1;
        if(typeof ssRev==='function'){var r=ssRev(c);if(r)o.rev=[+r[0],+r[1]];}
        if(full){var w=window.SS_WATCH&&SS_WATCH.rc&&SS_WATCH.rc[c];if(w)o.chg={d:w[0],m:[w[1],w[2]],s:[w[3],w[4]]};
          if(typeof infoLp==='function'){var lp=infoLp(c);if(lp)o.lp=lp;}
          if(o.sold&&typeof ssAlt==='function')o.alt=ssAlt(c).map(function(r){return {code:r[0][0],mon:r[1],sub:subOf(r[0]),cat:catOf(r[0])};});}}catch(e){}return o;};
    api.dx=function(c){return dxOf(c,1);};
    var ssImg=function(c){var f=INFO[c];return f&&f.st==='ok'&&f.img||(IC.m[c]&&IC.m[c].img)||'';};
    api.img=function(c){return ssImg(c);};
    api.list=function(){var R={};try{R=ssRankMap();}catch(e){}var o=MODELS.map(function(m,i){var c=m[0],f=INFO[c],r=R[c];return {code:c,cat:catOf(m),sub:subOf(m),name:(typeof ssName==='function'&&ssName(c))||(f&&f.name)||'',img:f&&f.st==='ok'&&f.img||(IC.m[c]&&IC.m[c].img)||'',mon:minPrice(m),rk:r?r[0]:9999,i:i,dx:dxOf(c)};});
      o.sort(function(a,b){return a.rk-b.rk||a.i-b.i;});return o;};
    api.instFee=function(){return typeof instFeeHtml==='function'?instFeeHtml():'';};
    api.pic=function(code){var p=fetchInfo(code);return (p&&p.then?p:Promise.resolve(INFO[code])).then(function(){var f=INFO[code];return f&&f.st==='ok'?{img:f.img||'',name:f.name||''}:null;});};
    api.canSub=function(code){return !!byCode[code];};
    api.opts=function(code){var m=byCode[code];if(!m)return [];var mx=maxYears(catOf(m));
      return m[3].map(function(p){return {k:p[0]+'|'+p[1],y:p[0]+'년',care:D.types[p[1]],label:p[0]+'년 · '+D.types[p[1]],mon:p[2],best:p[0]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    var row=function(code,k){var m=byCode[code];if(!m)return null;var y=+k.split('|')[0],t=+k.split('|')[1];return m[3].filter(function(p){return p[0]===y&&p[1]===t;})[0]||null;};
    var mkSub=function(code,k,id,lp){var m=byCode[code],p=row(code,k);if(!p)return null;return {code:m[0],cat:catOf(m),sub:subOf(m),y:p[0],type:D.types[p[1]],mon:p[2],rec:0,win:S.win,cmp:true,pre:0,mxid:id||uid(),mxLp:lp||0};};
    api.addSub=function(code,k){var it=mkSub(code,k);if(!it)return 0;fuLog('add');S.cart.push(it);S.cmpY=null;fetchInfo(code);go();return it.mxid;};
    api.addLump=function(code){S.lov={};fuLog('add:lump');var e={code:code,lump:0,manual:false,mxid:uid()};S.lumps.push(e);if(!CUST)fetchInfo(code);go();return e.mxid;};
    api.toSub=function(id,k){var i=at(S.lumps,id);if(i<0)return false;var l=S.lumps[i],it=mkSub(l.code,k,id,l.manual?l.lump:0);if(!it)return false;S.lumps.splice(i,1);S.lov={};S.cart.push(it);fetchInfo(l.code);go();return true;};
    api.toLump=function(id){var i=at(S.cart,id);if(i<0)return false;var c=S.cart.splice(i,1)[0];S.lov={};S.lumps.push({code:c.code,lump:c.mxLp||0,manual:!!c.mxLp,mxid:id});go();return true;};
    api.setOpt=function(id,k){var i=at(S.cart,id),it=S.cart[i],p=it&&row(it.code,k);if(!p)return;it.y=p[0];it.type=D.types[p[1]];it.mon=p[2];if(it.pre>maxPre(it.cat))it.pre=0;go();};
    api.setPre=function(id,v){var it=S.cart[at(S.cart,id)];if(it){it.pre=+v||0;go();}};
    api.setLumpP=function(id,v){v=+v||0;var i=at(S.lumps,id);if(i>=0){var l=S.lumps[i];l.lump=v;l.manual=!!v;S.lov={};}else{i=at(S.cart,id);if(i>=0)S.cart[i].mxLp=v;}go();};
    api.del=function(id){var i=at(S.cart,id);if(i>=0)S.cart.splice(i,1);else{i=at(S.lumps,id);if(i>=0){S.lumps.splice(i,1);S.lov={};}}go();};
    api.clear=function(){S.cart=[];S.lumps=[];S.lov={};go();};
    var cardTiers=function(){var o={};CARDS.forEach(function(c){o[c.id]=c.tiers.map(function(t){return [t[0],t[1]+(S.promo?t[2]||0:0)];});});return o;};
    /* 통합 견적 (동욱 12/12): 품목 카드 '스펙' · '중도해지 예상' → 이 계산기 창을 그대로 띄움 */
    api.spec=function(code){SPC.sel=[code];SPC.q='';drawerOpen('#specDrawer');specRender();};
    api.uiOpen=function(){return !!document.querySelector('#specDrawer.on,#cxModal.on');};
    api.cxl=function(id){var i=at(S.cart,id);if(i<0||!document.getElementById('cxModal'))return false;var a=document.createElement('a');a.dataset.cxl=i;a.href='#';document.body.appendChild(a);a.click();a.remove();return true;};
    api.cond=function(){return {
      cust:{one:S._one?1:0,v:S._one?'combo':S.cust,o:[['single','신규 (단건)'],['combo','신규 결합'],['exist','기존 구독']]},
      pay:{v:S.lpay,o:LPAY.slice()},
      card:{v:S.multi?'none':S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];})),tiers:cardTiers()},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원 이상'];})},multi:!!S.multi};};
    /* 통합 견적: 품목 카드 안에서 제휴카드 고르기 — 삼성 계산기의 '담은 모델에서 카드 고르기'(itemCard) 그대로. 카드가 다르면 '카드 여러 장 나눠 결제' */
    /* 통합 견적 '카드 정책' 창: 삼성 계산기 카드 표 (data/ss-cards.js) + 카드 이미지 · 신청 QR 그대로 */
    api.cards=function(){return CARDS.map(function(c){var X=SSCARD_X[c.id]||{};return {id:c.id,name:c.name,full:X.full||'',tiers:c.tiers,promoM:c.promoM||0,baseM:c.baseM||0,note:c.note||'',fee:c.fee||'',ars:c.ars||'',
      img:X.img?SSCARD_IMG+X.img+'.png':'',qr:SS_QR[c.id]?SSCARD_IMG+'qr-'+c.id+'.png':''};});};
    api.icur=function(id){var i=at(S.cart,id);if(i<0)return null;var v=S.multi?(S.cart[i].pc||'none'):(S.card||'none');return {v:v,u:v==='none'?0:(S.multi?(S.mu[v]||100):S.usage),multi:!!S.multi,n:S.multi?S.mc.length:(v==='none'?0:1),per:1};};
    api.icard=function(id,v){var i=at(S.cart,id);if(i<0)return;itemCard(i,v);go();};
    api.iuse=function(id,cid,u){if(S.multi)S.mu[cid]=+u;else S.usage=+u;go();};
    api.set=function(k,v){if(k==='cust'){S.cust=v;S._one=0;setOn($('#custType'),v);}else if(k==='pay'){S.lpay=v;S.lov={};}else if(k==='card'){S.multi=false;S.card=v;}else if(k==='usage')S.usage=+v;go();};
    api.dump=function(){return {cart:S.cart,lumps:S.lumps,cust:S._one?'combo':S.cust,lpay:S.lpay,card:S.card,usage:S.usage,multi:!!S.multi,mc:S.mc,mu:S.mu};};
    api.load=function(d){if(!d)return;['cart','lumps'].forEach(function(k){if(Array.isArray(d[k]))S[k]=d[k];});['cust','lpay','card','usage','mc','mu'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});S.multi=!!d.multi;fix(S.cart);fix(S.lumps);setOn($('#custType'),S.cust);go();};
    /* 모두 일시불로 샀다면: 구독 모델도 일시불 목록에 잠깐 넣고 일시불 계산 그대로 → 되돌림 */
    api.whatIf=function(){if(!S.cart.length)return null;var c0=S.cart,l0=S.lumps,b0=S.buy;
      try{S.lumps=l0.concat(c0.map(function(c){return {code:c.code,lump:c.mxLp||0,manual:!!c.mxLp,mxid:c.mxid};}));S.buy='lump';S.cart=[];var LC=lumpCalcAll(),per={};
        LC.items.forEach(function(x,k){var e=S.lumps[k];if(e&&e.mxid)per[e.mxid]={p:x.lump||0,src:x.src};});
        return {pay:LC.tot,ben:LC.ben,net:LC.net,miss:LC.items.filter(function(x){return !x.lump;}).length,per:per};}
      finally{S.cart=c0;S.lumps=l0;S.buy=b0;}};
    api.snap=function(){one();render();var items=calcItems(),F=S._feel||{},sub=null,lump=null,W=api.whatIf();
      if(items.length){var PK=pkgCalc(items);
        sub={n:items.length,items:items.map(function(it,i){var c=S.cart[i],w=W&&W.per[c.mxid];return {id:c.mxid,code:it.code,cat:it.cat,name:it.sub,img:ssImg(it.code),label:it.y+'년 · '+it.type,k:it.y+'|'+D.types.indexOf(it.type),mon:it.mon,mon2:it.mon2,P:it.P,N:it.N,pre:it.pre,
            pres:preOpts(it.cat).map(function(v){return [v,v?v+'% (할인 '+PRE_RATE[v]*100+'%)':'안 함'];}),tags:it.parts.map(function(p){return p[0]+' '+pct(p[1]);}),lp:w?w.p:0,lpSrc:c.mxLp?'직접 입력':w?w.src:'',dx:dxOf(it.code,1)};}),
          mon:F.mon,mon2:F.mon2,first:F.mon2,net:F.net,pre:F.pre,feelM:F.M,feelT:F.T,feelN:F.N,card:F.card,pts:F.pts,
          perks:[PK.on&&PK.pts?[PKG.name+' ('+PK.n+'품목)',PK.pts,'P']:null,F.pts?['포인트 · 구독료지원 합',F.pts,'P']:null].filter(Boolean)};}
      if(S.buy!=='sub'&&S.lumps.length){var LC=lumpCalcAll();
        lump={n:LC.items.length,items:LC.items.map(function(x,i){return {id:S.lumps[i].mxid,code:x.code,cat:x.g,name:x.s,p:x.lump||0,src:x.src,cb:x.cb,need:!x.lump,canSub:!!byCode[x.code],
          ben:LC.noCB?0:x.cb-x.cbt.sc+x.at.card+x.at.s3+x.at.bs+x.at.prem+x.at.sbar,
          det:LC.noCB?[]:[['제품 캐시백',x.cbt.pcb],['월 C/B',x.cbt.mcb],['추가 C/B',x.cbt.acb],['동시구매 C/B',x.cbt.scb],[(LCARDKO[LC.pay]||'')+'카드 모델별 추가',x.at.card],['新 삼.세.판',x.at.s3],['BESPOKE 패키지',x.at.bs],['TV 프리미엄 패키지',x.at.prem],['사운드바 동시구매',x.at.sbar]].filter(function(v){return v[1];})};}),
          pay:LC.tot,ben:LC.ben,net:LC.net,lines:LC.lines.filter(function(x){return x.show&&x.v;}).map(function(x){return [x.label,x.v];})};}
      return {sub:sub,lump:lump,all:W,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }

  /* ================= LG ================= */
  if(MBR==='lg'){
    var A=LGL.api,L=A.L();
    var lp0=lsPut;lsPut=function(k,v){if(k==='lgState'||k==='lgLump')return;return lp0(k,v);};
    window.LGX.lsPut=lsPut;
    S.cart=[];L.lumps=[];L.add=0;
    var setBuy=function(){L.buy=L.lumps.length?(S.cart.length?'both':'lump'):'sub';};
    /* 통합 견적 (동욱 12/12): '신규 결합'이어도 이 브랜드 품목이 1개면 단품(신규 단건) 금액 · 2개 이상 되면 다시 결합 */
    var one=function(){if(S.cust==='combo'&&S.cart.length<2){S._one=1;S.cust='single';}else if(S._one&&S.cart.length>=2){S.cust='combo';S._one=0;}else if(S._one&&S.cust!=='single')S._one=0;};
    var go=function(){one();setBuy();A.save();render();};
    var label=function(r){return (r[R.term]%12?r[R.term]+'개월':(r[R.term]/12)+'년')+' · '+typeName(r);};
    api.search=function(q){var o=[],seen={},n=nz(q).replace(/[^A-Z0-9]/g,''),kw=kz(q);if(n.length<2&&kw.length<2)return o;
      D.m.forEach(function(m){if(o.length>=80)return;var c=D.cats[m[1]];if((n&&m[0].replace(/[^A-Z0-9]/g,'').indexOf(n)>=0)||(kw&&c.replace(/\s/g,'').indexOf(kw)>=0)){var f=infoOf(m[0]),r=A.row(m[0]);seen[m[0]]=o.length;o.push({code:m[0],cat:c,sub:f?f.name:'',img:f?f.img:'',mon:minMon(m),canSub:1,canLump:1,lp:r?r.p||0:0});}});
      A.search(q).forEach(function(r){var i=seen[r.m];if(i!=null){o[i].lp=r.p||0;return;}seen[r.m]=o.length;o.push({code:r.m,cat:r.g,sub:r.s,mon:0,canSub:0,canLump:1,lp:r.p||0});});
      /* 단가표에 없는 LG 행사 대상 모델 (LG 계산기와 같음: 담고 판매가 직접 · 닷컴가는 참고) */
      A.searchX(q).forEach(function(c){var f=A.inf(c)||[],i=seen[c];if(i!=null)return;seen[c]=o.length;o.push({code:c,cat:A.catAny(c),sub:f[1]||'',img:f[0]?'https://static.lge.co.kr'+f[0]:'',mon:0,canSub:0,canLump:1,lp:0,dot:A.dotP(c),nx:1});});
      return o;};
    api.list=function(){return D.m.map(function(m){var f=infoOf(m[0]);return {code:m[0],cat:D.cats[m[1]],sub:'',name:f?f.name:'',img:f?f.img:'',mon:minMon(m)};});};
    api.img=function(c){var f=infoOf(c);return f&&f.img||'';};
    api.canSub=function(code){return !!BY[code];};
    api.opts=function(code){var m=BY[code];if(!m)return [];var rows=candRows(m),mx=Math.max.apply(null,rows.map(function(r){return r[R.term];}));
      return rows.map(function(r){return {k:[r[R.term],r[R.ct],r[R.cs],r[R.cy]].join('|'),y:r[R.term]%12?r[R.term]+'개월':(r[R.term]/12)+'년',care:typeName(r),label:label(r),mon:monOf(code,r),best:r[R.term]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    var rowOf=function(code,k){var m=BY[code];if(!m)return null;return candRows(m).filter(function(r){return [r[R.term],r[R.ct],r[R.cs],r[R.cy]].join('|')===k;})[0]||null;};
    var mkSub=function(code,k,id,lp){var p=rowOf(code,k);if(!p)return null;return {code:code,term:p[R.term],ct:p[R.ct],cs:p[R.cs],cy:p[R.cy],preK:'0',mxid:id||uid(),mxLp:lp||0};};
    var mkLump=function(code,p,id){var e={code:code,mxid:id||uid()};if(!A.row(code)){e.nx=1;e.g=A.catAny(code);}if(p)e.p=p;return e;};
    api.addSub=function(code,k){var it=mkSub(code,k);if(!it)return 0;fuLog('add');S.cart.push(it);go();return it.mxid;};
    api.addLump=function(code){var e=mkLump(code);L.lumps.push(e);go();return e.mxid;};
    api.toSub=function(id,k){var i=at(L.lumps,id);if(i<0)return false;var l=L.lumps[i],it=mkSub(l.code,k,id,l.p||0);if(!it)return false;L.lumps.splice(i,1);S.cart.push(it);go();return true;};
    api.toLump=function(id){var i=at(S.cart,id);if(i<0)return false;var c=S.cart.splice(i,1)[0];L.lumps.push(mkLump(c.code,c.mxLp||0,id));go();return true;};
    api.setOpt=function(id,k){var it=S.cart[at(S.cart,id)],p=it&&rowOf(it.code,k);if(!p)return;it.term=p[R.term];it.ct=p[R.ct];it.cs=p[R.cs];it.cy=p[R.cy];it.preK='0';go();};
    api.setPre=function(id,v){var it=S.cart[at(S.cart,id)];if(it){it.preK=String(v);go();}};
    api.setLumpP=function(id,v){v=+v||0;var i=at(L.lumps,id);if(i>=0){var l=L.lumps[i];if(v)l.p=v;else delete l.p;}else{i=at(S.cart,id);if(i>=0)S.cart[i].mxLp=v;}go();};
    api.del=function(id){var i=at(S.cart,id);if(i>=0)S.cart.splice(i,1);else{i=at(L.lumps,id);if(i>=0)L.lumps.splice(i,1);}go();};
    api.clear=function(){S.cart=[];L.lumps=[];L.add=0;go();};
    var cardTiers=function(){var o={};CARDS.forEach(function(c){o[c.id]=c.tiers.map(function(t){return [t[0],t[1]+(S.promo?t[2]||0:0)];});});return o;};
    /* 통합 견적 (동욱 12/12): 품목 카드 '스펙' · '중도해지 예상' → 이 계산기 창을 그대로 띄움 */
    api.spec=function(code){SPC.sel=[code];SPC.q='';drawerOpen('#specDrawer');specRender();};
    api.uiOpen=function(){return !!document.querySelector('#specDrawer.on,#cxModal.on');};
    api.cond=function(){return {
      cust:{one:S._one?1:0,v:S._one?'combo':S.cust,o:[['single','신규 (단건)'],['combo','신규 결합'],['exist','기존 구독'],['sb','소상공인']]},
      pay:{v:L.pay,o:A.pays.slice()},
      card:{v:S.multi?'none':S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];})),tiers:cardTiers()},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원 이상'];})},multi:!!S.multi,wed:wedCond(),hp:hpCond()};};
    /* 🏠 홈 패키지 (리빙룸 · 키친 · 런드리룸) 고르기 — LG 계산기 S.hp 그대로 (자동 = 할인 큰 쪽) */
    var hpCond=function(){if(typeof HPK==='undefined'||LPK_OFF||!S.cart.length)return null;var have=hpHave(),got=window.LP_GOT||[];
      return {v:S.hp||'',o:[['','자동 (할인 큰 쪽)']].concat(HPK.map(function(P){var g=got.filter(function(x){return x.id===P.id;})[0];return [P.id,P.n+' · '+P.g.filter(function(k){return have[k];}).length+'/6'+(g?' · '+g.cnt+'품목 '+g.r+'% 적용':'')];})),got:got.map(function(g){return g.n+' '+g.cnt+'품목 '+g.r+'%';})};};
    /* 💍 혼수(웨딩) 패키지 (통합 견적 · 동욱 12/12): LG 계산기 PKG · BP 그대로. 담은 LG 모델이 플랜 구성(칸마다 1대)에 맞으면 그 모델들에 pk · pkRate · pkName (LG '패키지 모델 한 번에 담기'와 같은 값) */
    var wedSlots=function(p){return (p.best?BP.map(function(x){return [x[0],x[1].filter(function(c){return !(p.noSbm&&c==='32LX6BKGA');})];}):[]).concat(p.slots);};
    var wedFit=function(p){var used={},got=[],miss=[];wedSlots(p).forEach(function(x){var cs=pkCodes(x[1]),i=-1;S.cart.forEach(function(it,k){if(i<0&&!used[k]&&cs.indexOf(it.code)>=0)i=k;});if(i<0)miss.push(x[0]);else{used[i]=1;got.push(i);}});return {got:got,miss:miss};};
    var wedCond=function(){if(typeof PKG==='undefined'||LPK_OFF||!S.cart.length)return null;var cur=(S.cart.filter(function(it){return it.pk&&it.pkName;})[0]||{}).pkName||'',v='',fit={};
      var o=[['','선택 안 함']].concat(PKG.map(function(p){var f=wedFit(p);fit[p.id]=f.miss;if(p.name===cur)v=p.id;return [p.id,p.name+' · +'+(p.cb/10000)+'만 캐시백'+(f.miss.length?' (모자람: '+f.miss.join('·')+')':' ✓ 구성 맞음')];}));
      var on=PKG.filter(function(p){return p.id===v;})[0],n=on?S.cart.filter(function(it){return it.pk&&it.pkName===on.name;}).length:0;
      return {v:v,o:o,fit:fit,ok:on?n>=wedSlots(on).length:false};};
    api.wedSet=function(id){S.cart.forEach(function(it){if(it.pk){delete it.pk;delete it.pkRate;delete it.pkName;}});var p=PKG.filter(function(x){return x.id===id;})[0];
      if(p){var f=wedFit(p);if(f.miss.length){go();return f.miss;}f.got.forEach(function(k){var it=S.cart[k];it.pk=1;it.pkRate=p.rate||0;it.pkName=p.name;});S.cust='combo';}go();return [];};
    /* 통합 견적: 품목 카드 안에서 제휴카드 고르기 — LG 계산기 itemCard 그대로 (카드 여러 장은 결합 고객만 · multiOk) */
    api.cards=function(){return CARDS.map(function(c){var X=CARD_X[c.id]||{};return {id:c.id,name:c.name,full:X.full||'',tiers:c.tiers,promoM:c.promoM||0,baseM:c.baseM||0,note:c.note||'',fee:X.fee||'',ars:X.ars||'',
      img:X.img?LGCARD_IMG+X.img+'.png':'',qr:LG_QR[c.id]?LGCARD_IMG+'qr-'+c.id+'.png':''};});};
    api.icur=function(id){var i=at(S.cart,id);if(i<0)return null;var MU=multiOn(),v=MU?(S.cart[i].pc||'none'):(S.card||'none');return {v:v,u:v==='none'?0:(MU?(S.mu[v]||70):S.usage),multi:MU,n:MU?S.mc.length:(v==='none'?0:1),per:multiOk()?1:0};};
    api.icard=function(id,v){var i=at(S.cart,id);if(i<0)return;itemCard(i,v);go();};
    api.iuse=function(id,cid,u){if(multiOn())S.mu[cid]=+u;else S.usage=+u;go();};
    api.set=function(k,v){if(k==='wed'){api.wedSet(v);return;}if(k==='hp'){S.hp=v||'';go();return;}if(k==='cust'){S.cust=v;S._one=0;}else if(k==='pay')L.pay=v;else if(k==='card'){S.multi=false;S.card=v;}else if(k==='usage')S.usage=+v;go();};
    api.dump=function(){return {cart:S.cart,lumps:L.lumps,cust:S._one?'combo':S.cust,sbN:S.sbN,hp:S.hp||'',pay:L.pay,card:S.card,usage:S.usage,multi:!!S.multi,mc:S.mc,mu:S.mu,add:L.add};};
    api.load=function(d){if(!d)return;if(Array.isArray(d.cart))S.cart=d.cart;if(Array.isArray(d.lumps))L.lumps=d.lumps;['cust','sbN','card','usage','mc','mu','hp'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});S.multi=!!d.multi;if(d.pay)L.pay=d.pay;L.add=+d.add||0;fix(S.cart);fix(L.lumps);go();};
    api.whatIf=function(){if(!S.cart.length)return null;var c0=S.cart,l0=L.lumps,b0=L.buy;
      try{L.lumps=l0.concat(c0.map(function(c){return mkLump(c.code,c.mxLp||0,c.mxid);}));L.buy='lump';S.cart=[];var C=A.calc(),per={};
        C.I.forEach(function(x,k){var e=L.lumps[k];if(e&&e.mxid)per[e.mxid]={p:x.p||0,src:x.pOv?'직접 입력':x.inDb?'12월 판매가':''};});
        return {pay:C.pay,ben:C.ben,net:C.fin,miss:C.I.filter(function(x){return !x.p;}).length,per:per};}
      finally{S.cart=c0;L.lumps=l0;L.buy=b0;}};
    var CN={'삼성':'삼성제휴카드','롯데':'롯데제휴카드','NH':'NH농협카드'},KO={samsung:'삼성',lotte:'롯데',nh:'NH'};
    api.snap=function(){one();setBuy();render();var items=calcItems(),sub=null,lump=null,W=api.whatIf();
      if(items.length){var t=totals(items);
        sub={n:items.length,items:items.map(function(it,i){var c=S.cart[i],w=W&&W.per[c.mxid],f=infoOf(it.code)||{};return {id:c.mxid,code:it.code,cat:it.cat,name:f.name||'',img:f.img||'',label:(it.N%12?it.N+'개월':it.y+'년')+' · '+it.type,k:[c.term,c.ct,c.cs,c.cy].join('|'),
            mon:it.mon,mon2:it.mon2,P:it.P,N:it.N,pre:it.preK,fx:it.fxr&&it.fxr[0]?it.fxr:null,pres:it.po.map(function(o){return [o[0],o[0]==='0'?'안 함':o[1]+(o[2]?' ('+won(o[2])+')':'')];}),tags:it.parts.map(function(p){return p[0];}),lp:w?w.p:0,lpSrc:w?w.src:''};}),
          mon:t.sumMon,mon2:t.sumMon2,first:t.first,net:t.net,pre:t.sumP,feelM:t.feelM,feelT:t.feelT,feelN:t.feelN,card:t.card?t.card.name:'',pts:0,
          pcb:{live:!!(S.promo&&preCbLive()),cards:CARDS.filter(function(c){return c.preCb;}).map(function(c){return c.id;}),sum:t.sumP,amt:t.extra||0,tiers:PRE_CB},
          perks:(t.cbs||[]).map(function(x){return ['💍 '+x.n+' 캐시백',x.won,'원'];}).concat([t.extra?['선납 캐시백 (제휴카드)',t.extra,'원']:null,t.gifts?['사은품',t.gifts,'원']:null]).filter(Boolean)};}
      if(L.buy!=='sub'&&L.lumps.length){var C=A.calc();
        var lines=[['제품 캐시백'+(C.noCB?' (PAYCO 적용 불가)':''),C.cb],['김치냉장고 스마트체인지',C.sc],[(CN[KO[L.pay]]||'')+' 모델별 추가 캐시백',C.card],[(KO[L.pay]||'')+'제휴 금액대별'+(C.cardTxt?' ('+C.cardTxt+')':''),C.cardTier],['삼성제휴 라이트 할부',C.lite6],['삼성카드 신규 발급',C.newCB],['PAYCO 즉시 할인',C.payco]]
          .concat(C.pols.map(function(x){return [x.P.name+(x.txt?' · '+x.txt:''),x.amt];}),[['추가 캐시백 (직접 입력)',C.add]]).filter(function(x){return x[1];});
        lump={n:C.n,items:C.I.map(function(x,i){return {id:L.lumps[i].mxid,code:x.code,cat:x.g,name:x.s,p:x.p,src:x.pOv?'직접 입력':x.inDb?'12월 판매가':'',cb:x.cb,need:!x.p,canSub:!!BY[x.code],
          ben:C.noCB?0:(x.cb||0)+(x.sc||0)+(x.card||0)+(x.pol||0),
          det:C.noCB?[]:[['제품 캐시백',x.cb],['김치냉장고 스마트체인지',x.sc],[(KO[L.pay]||'')+'카드 모델별 추가',x.card],['모델별 행사 (다품목 · 혼수 · 동시구매 등)',x.pol]].filter(function(v){return v[1];})};}),pay:C.pay,ben:C.ben,net:C.fin,lines:lines,
          fest:C.fest?['LG 구독 Festival 캐시백 (구독 쪽 · \'27년 2월 말 지급)',C.fest]:null};}
      return {sub:sub,lump:lump,all:W,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }

  /* ================= 쿠쿠 ================= */
  if(MBR==='ck'){
    var lp1=lsPut;lsPut=function(k,v){if(k==='ckState')return;return lp1(k,v);};
    S.cart=[];S.lumps=[];
    /* 일시불 판매가 (동욱 12/6: 쿠쿠도 금액 넣고 계산): 쿠쿠 계산기는 일시불 품목을 이름(문자열)으로만 가져서, 판매가 · 번호는 옆 목록에 따로 둠
       S.lumps[i] ↔ MXL[i]={mxid,p,man} (다품목 캐시백 일시불 대상 모델) · MXE=[{code,p,man,mxid}] (대상 아닌 쿠쿠 모델: 판매가만, 캐시백 없음) */
    var MXL=[],MXE=[];
    var syncL=function(){while(MXL.length<S.lumps.length)MXL.push({mxid:uid(),p:0,man:false});MXL.length=S.lumps.length;};
    var hp=function(code){var f=infoOf(code);return f&&f.lump||0;};
    var findL=function(id){syncL();for(var i=0;i<MXL.length;i++)if(MXL[i].mxid===id)return {k:'L',i:i};for(var j=0;j<MXE.length;j++)if(MXE[j].mxid===id)return {k:'X',i:j};return null;};
    var setMode=function(){S.mode=S.cart.length||!S.lumps.length?'sub':'lump';};
    var go=function(){setMode();render();};
    var lab=function(r){return termTxt(r[R.term])+' · '+D.cares[r[R.care]];};
    api.search=function(q){var o=[],seen={},n=nz(q).replace(/[^A-Z0-9]/g,''),kw=kz(q);if(n.length<2&&kw.length<2)return o;
      D.m.forEach(function(m){if(o.length>=80)return;var f=infoOf(m[0]),c=D.cats[m[1]];if((n&&m[0].replace(/[^A-Z0-9]/g,'').indexOf(n)>=0)||(kw&&(c.replace(/\s/g,'').indexOf(kw)>=0||(f&&f.name.replace(/\s/g,'').indexOf(kw)>=0)))){seen[m[0]]=1;o.push({code:m[0],cat:c,sub:f?f.name:'',img:f?f.img:'',mon:minMon(m),canSub:1,canLump:0,lp:f?f.lump:0});}});
      (MU.lump||[]).forEach(function(x){if(seen['L:'+x[1]])return;if((n&&nz(x[1]).indexOf(n)>=0)||(kw&&(kz(x[0]).indexOf(kw)>=0||kz(x[1]).indexOf(kw)>=0))){seen['L:'+x[1]]=1;o.push({code:x[1],cat:x[0],sub:'다품목 캐시백 일시불 품목',mon:0,canSub:0,canLump:1,lp:0,ckLump:x[2]});}});
      return o;};
    api.list=function(){return D.m.map(function(m){var f=infoOf(m[0]);return {code:m[0],cat:D.cats[m[1]],sub:'',name:f?f.name:'',img:f?f.img:'',mon:minMon(m)};});};
    api.img=function(c){var f=infoOf(c);return f&&f.img||'';};
    api.canSub=function(code){return !!BY[code];};
    api.opts=function(code){var m=BY[code];if(!m)return [];var mx=Math.max.apply(null,m[2].map(function(r){return r[R.term];}));
      return m[2].map(function(r){return {k:r[R.term]+'|'+r[R.care],y:termTxt(r[R.term]),care:D.cares[r[R.care]],label:lab(r),mon:r[R.fee],best:r[R.term]===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    var rowOf=function(code,k){var m=BY[code];return m?m[2].filter(function(r){return r[R.term]+'|'+r[R.care]===k;})[0]:null;};
    api.addSub=function(code,k){var p=rowOf(code,k);if(!p)return 0;fuLog('add');var it={code:code,term:p[R.term],care:p[R.care],mxid:uid()};S.cart.push(it);go();return it.mxid;};
    api.setOpt=function(id,k){var it=S.cart[at(S.cart,id)],p=it&&rowOf(it.code,k);if(!p)return;it.term=p[R.term];it.care=p[R.care];go();};
    api.setPre=function(){};
    var pushLump=function(code,p,man,id){id=id||uid();if(lumpOfName(code)){syncL();S.lumps.push(code);MXL.push({mxid:id,p:+p||0,man:!!man});return id;}
      MXE.push({code:code,p:+p||hp(code),man:!!man||!BY[code],mxid:id,nx:BY[code]?0:1});return id;};/* 목록에 없는 모델도 판매가만으로 (동욱 12/6) · 캐시백 없음 */
    api.addLump=function(code){var id=pushLump(code,0,false);go();return id;};
    api.toLump=function(id){var i=at(S.cart,id);if(i<0)return false;var c=S.cart[i];if(!lumpOfName(c.code)&&!BY[c.code])return false;S.cart.splice(i,1);pushLump(c.code,c.lump||hp(c.code),!!c.lumpManual,id);go();return true;};
    api.toSub=function(id,k){var f=findL(id);if(!f)return false;var code=f.k==='L'?S.lumps[f.i]:MXE[f.i].code,m=f.k==='L'?MXL[f.i]:MXE[f.i],p=rowOf(code,k);if(!p)return false;
      if(f.k==='L'){S.lumps.splice(f.i,1);MXL.splice(f.i,1);}else MXE.splice(f.i,1);
      S.cart.push({code:code,term:p[R.term],care:p[R.care],mxid:id,lump:m.man?m.p:0,lumpManual:!!m.man});go();return true;};
    api.setLumpP=function(id,v){v=+v||0;var f=findL(id);if(f){var m=f.k==='L'?MXL[f.i]:MXE[f.i];m.p=v;m.man=!!v;if(!v&&f.k==='X')m.p=hp(m.code);}else{var i=at(S.cart,id);if(i>=0){S.cart[i].lump=v;S.cart[i].lumpManual=!!v;}}go();};
    api.del=function(id){var f=findL(id);if(f){if(f.k==='L'){S.lumps.splice(f.i,1);MXL.splice(f.i,1);}else MXE.splice(f.i,1);}else{var i=at(S.cart,id);if(i>=0)S.cart.splice(i,1);}go();};
    api.clear=function(){S.cart=[];S.lumps=[];MXL=[];MXE=[];go();};
    var cardTiers=function(){var o={};CARDS.forEach(function(c){o[c.id]=c.tiers.map(function(t){return [t[0],t[1]+(S.promo?t[2]||0:0)];});});return o;};
    api.cond=function(){return {
      cust:{v:S.cust,o:[['auto','2대 이상 패키지 적용'],['off','적용 안 함 (단건)']]},pay:null,
      card:{v:S.card,o:[['none','카드 없음']].concat(CARDS.map(function(c){return [c.id,c.name];})),tiers:cardTiers()},
      usage:{v:S.usage,o:USAGES.map(function(u){return [u,u+'만원 이상'];})}};};
    api.set=function(k,v){if(k==='cust')S.cust=v;else if(k==='card')S.card=v;else if(k==='usage')S.usage=+v;go();};
    api.cards=function(){return CARDS.map(function(c){return {id:c.id,name:c.name,full:'',tiers:c.tiers,promoM:c.promoM||0,baseM:c.baseM||0,note:c.note||'',fee:c.fee||'',ars:c.ars||'',
      img:c.img?CARD_IMG+c.img+'.png':'',qr:CK_QR[c.id]?CARD_IMG+'qr-'+c.id+'.png':''};});};
    api.dump=function(){syncL();return {cart:S.cart,lumps:S.lumps,mxl:MXL,mxe:MXE,cust:S.cust,card:S.card,usage:S.usage,dbl:S.dbl};};
    api.load=function(d){if(!d)return;if(Array.isArray(d.cart))S.cart=d.cart;if(Array.isArray(d.lumps))S.lumps=d.lumps;MXL=Array.isArray(d.mxl)?d.mxl:[];MXE=Array.isArray(d.mxe)?d.mxe:[];syncL();['cust','card','usage','dbl'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});fix(S.cart);go();};
    api.snap=function(){go();var items=calcItems(),t=totals(items),MC=t.MC,sub=null,lump=null,all=null;
      if(items.length){
        sub={n:items.length,items:items.map(function(it,i){var c=S.cart[i],f=infoOf(it.code)||{};return {id:c.mxid,code:it.code,cat:it.cat,name:f.name||'',img:f.img||'',label:termTxt(it.N)+' · '+it.type,k:c.term+'|'+c.care,
            mon:it.mon,mon2:it.mon2,P:0,N:it.N,pre:null,pres:null,tags:it.parts.map(function(p){return p[0];}).concat(it.hm?['처음 '+it.hm+'개월 반값 '+won(it.halfP)]:[]),lp:it.lump||0,lpSrc:c.lumpManual?'직접 입력':it.lp?'쿠쿠 홈페이지 일시불가':''};}),
          mon:t.sumMon,mon2:t.sumMon2,first:t.first,net:t.net,pre:0,feelM:t.feelM,feelT:t.feelT,feelN:t.feelN,card:t.card?t.card.name:'',pts:0,
          perks:[t.cb-MC.lumpTot-MC.setTot?['다품목 캐시백 (구독)',t.cb-MC.lumpTot-MC.setTot,'원']:null].filter(Boolean)};
        /* 쿠쿠는 일시불 계산기가 없어서 쿠쿠 계산기 '일시불 구매와 비교'와 같은 기준: 홈페이지 일시불가(또는 직접 입력) 합 */
        var pay=items.reduce(function(a,i){return a+(i.lump||0);},0);all={pay:pay,ben:0,net:pay,miss:items.filter(function(i){return !i.lump;}).length,per:{}};}
      syncL();
      if(S.lumps.length||MXE.length){var LI=S.lumps.map(function(n,i){var x=lumpOfName(n)||[],k=(MC.keep||[]).filter(function(e){return e.kind==='일시불'&&e.name===n;})[0],m=MXL[i],c=k?k.pay:0;
            return {id:m.mxid,code:n,cat:x[0]||'',name:'다품목 캐시백 대상',p:m.p||0,src:m.p?'직접 입력':'',cb:c,ben:c,det:c?[['다품목 캐시백 (일시불)',c]]:[],need:!m.p,canSub:!!BY[n]};})
          .concat(MXE.map(function(e){var M=BY[e.code];return {id:e.mxid,code:e.code,cat:M?D.cats[M[1]]:'직접 입력',name:M?'다품목 캐시백 대상 아님':'목록에 없는 모델 · 캐시백 없음',img:(infoOf(e.code)||{}).img||'',p:e.p||0,src:e.man?'직접 입력':e.p?'쿠쿠 홈페이지 일시불가':'',cb:0,ben:0,det:[],need:!e.p,canSub:!!M};}));
        var lpay=LI.reduce(function(a,i){return a+i.p;},0),lben=S.lumps.length?MC.lumpTot+MC.setTot:0;
        lump={n:LI.length,items:LI,pay:lpay,ben:lben,net:lpay-lben,lines:(S.lumps.length?[['다품목 캐시백 (일시불 품목)',MC.lumpTot]].concat((MC.sets||[]).map(function(s){return [s.name,s.tot];})):[]).filter(function(x){return x[1];}),
          msg:!S.lumps.length?'다품목 캐시백 일시불 대상 모델이 없어요':MC.ok?(MC.nCat+'품목'+(MC.dbl?' · 더블 기간 2배':'')):(!MC.hasLump?'일시불 품목 1개 이상 필요':MC.nCat<2?'2품목부터 (지금 '+MC.nCat+'품목)':S.cust==='off'?'단건 계산 중 · 다품목 캐시백 없음':'')};
        /* '모두 일시불로 구매' 비교: 구독 모델 일시불가 합 + 일시불로 담은 모델 최종가 (쿠쿠 계산기 비교와 같은 기준 · 구독을 일시불로 옮겼을 때 캐시백 변화는 안 넣음) */
        if(all){all.pay+=lpay;all.net+=lump.net;all.ben+=lben;}}
      return {sub:sub,lump:lump,all:all,cond:api.cond(),note:$('#autoMsg')?$('#autoMsg').innerText:''};};
  }
  /* ================= 코웨이 (구독 통합 계산기 · 동욱 12/12) ================= */
  if(MBR==='cw'){
    save=function(){};/* 통합 화면에서 담은 것은 코웨이 계산기(따로 연 창) 담은 목록에 저장하지 않음 */
    S.cart=[];
    var go=function(){render();};
    var rowK=function(m,ri){return String(ri);};
    var img=function(m){return PIMG+encodeURIComponent(m.id)+'.webp';};
    var cwLab=function(r){return r.t+'년 · '+r.care;};
    api.search=function(q){var o=[];if(norm(q).length<2)return o;search(q).slice(0,80).forEach(function(m){o.push({code:m.id,cat:m.cat,sub:m.name,img:img(m),mon:minMon(m),canSub:1,canLump:0,lp:0});});return o;};
    api.list=function(){return MODELS.map(function(m){return {code:m.id,cat:m.cat,sub:'',name:m.name,img:img(m),mon:minMon(m)};});};
    api.img=function(c){var m=mById(c);return m?img(m):'';};
    api.canSub=function(code){return !!mById(code);};
    api.opts=function(code){var m=mById(code);if(!m)return [];var mx=Math.max.apply(null,m.rows.map(function(r){return r.t;}));
      return m.rows.map(function(r,ri){return {k:rowK(m,ri),y:r.t+'년',care:r.care,label:cwLab(r),mon:r.p,best:r.t===mx};}).sort(function(a,b){return (b.best-a.best)||(a.mon-b.mon);});};
    api.addSub=function(code,k){var m=mById(code),ri=+k;if(!m||!m.rows[ri])return 0;fuLog('add');var it={id:code,ri:ri,promo:m.promo&&canNew(m,m.rows[ri])?'new':'none',mxid:uid()};S.cart.push(it);go();return it.mxid;};
    api.setOpt=function(id,k){var it=S.cart[at(S.cart,id)];if(!it)return;var m=mById(it.id),ri=+k;if(!m.rows[ri])return;it.ri=ri;if(it.promo==='new'&&!canNew(m,m.rows[ri]))it.promo=m.promo?'none':'none';if(it.pre&&it.pre*12>m.rows[ri].t*12)it.pre=0;go();};
    api.setPre=function(id,v){var it=S.cart[at(S.cart,id)];if(it){it.pre=+v||0;go();}};
    /* 코웨이 행사: 반값 · 월 1만원 / 타사보상 / 없음 (코웨이 계산기 담은 모델 버튼과 같음) */
    api.setEx=function(id,k,v){var it=S.cart[at(S.cart,id)];if(it&&k==='promo'){it.promo=v;go();}};
    api.toLump=function(){return false;};api.toSub=function(){return false;};api.addLump=function(){return 0;};api.setLumpP=function(){};
    api.del=function(id){var i=at(S.cart,id);if(i>=0)S.cart.splice(i,1);go();};
    api.clear=function(){S.cart=[];go();};
    var cardTiers=function(){var o={};CARDS.forEach(function(c){o[c.id]=c.tiers.map(function(t){return [t[0],t[1]+(S.promo&&c.promoM?t[2]||0:0)];});});return o;};
    api.cond=function(){var items=S.cart.map(function(c){return {m:mById(c.id)};}),U=items.length?cardUnion(items):CARDS.map(function(c){return c.id;});
      return {cust:{v:S.sim,o:[['auto','동시구매 10% 할인'],['off','다품목 상품권']]},pay:null,
        card:{v:S.card,o:[['none','카드 없음']].concat(CARDS.filter(function(c){return U.indexOf(c.id)>=0;}).map(function(c){return [c.id,c.name];})),tiers:cardTiers()},
        usage:{v:S.usage,o:[30,70,150].map(function(u){return [u,u+'만원 이상'];})},promo:!!S.promo};};
    api.cards=function(){return CARDS.map(function(c){return {id:c.id,name:c.name,full:'',tiers:c.tiers,promoM:c.promoM||0,baseM:0,note:c.extra||'',fee:c.fee||'',ars:c.ars||'',img:'',qr:c.qr?QR_IMG+'qr-'+c.id+'.png':'',link:c.qr||''};});};
    api.set=function(k,v){if(k==='cust')S.sim=v;else if(k==='card'){S.card=v;var c=cardById(v);if(c&&!c.tiers.some(function(t){return t[0]===S.usage;}))S.usage=c.tiers[0][0];}else if(k==='usage')S.usage=+v;else if(k==='promo')S.promo=!!v&&v!=='0';go();};
    api.dump=function(){return {cart:S.cart,sim:S.sim,card:S.card,usage:S.usage,promo:S.promo};};
    api.load=function(d){if(!d)return;if(Array.isArray(d.cart))S.cart=d.cart.filter(function(c){var m=mById(c.id);return m&&m.rows[c.ri];});['sim','card','usage','promo'].forEach(function(k){if(d[k]!=null)S[k]=d[k];});fix(S.cart);go();};
    api.snap=function(){go();var T=totals(),items=T.items,sub=null;
      if(items.length){var G=gift(items.length,T.sim);
        sub={n:items.length,items:items.map(function(it,i){var c=S.cart[i],m=it.m,r=it.r,P=[];if(canNew(m,r))P.push(['new',PROMO_NAME[m.promo]+' ('+promoLabel(m,r)+')']);if(canTasa(m))P.push(['tasa',TASA[m.tasaKind]]);P.push(['none','행사 없음']);
            var tags=[];if(T.sim)tags.push('동시구매 10%');if(it.pr==='new')tags.push(promoLabel(m,r));if(it.pr==='tasa')tags.push(TASA[m.tasaKind]);if(r.flag)tags.push('단가표 확인 필요');
            return {id:c.mxid,code:m.id,cat:m.cat,name:m.name,img:img(m),label:cwLab(r),k:String(c.ri),mon:r.p,mon2:it.first,after:it.after,P:it.preAmt,N:it.N,pre:it.pre,
              pres:[[0,'안 함']].concat(PRE.filter(function(x){return x[0]*12<=it.N;}).map(function(x){return [x[0],x[0]+'년 '+Math.round(x[1]*100)+'%'];})),
              ex:P.length>1?[{k:'promo',lb:'코웨이 행사',v:it.pr,o:P}]:[],tags:tags,lp:0,lpSrc:''};}),
          mon:items.reduce(function(a,i){return a+i.r.p;},0),mon2:T.firstPay,first:T.firstPay,net:T.first,pre:T.preT,feelM:Math.round(T.netT/T.N),feelT:T.netT,feelN:T.N,card:T.card&&T.tier?T.card.name:'',pts:0,
          perks:[['모바일 상품권'+(G.multi?' (기본 + 다품목)':' (기본)'),G.base+G.multi,'원']]};}
      return {sub:sub,lump:null,all:null,cond:api.cond(),note:T.items.length?$('#autoMsg').innerText:''};};
  }
  return api;
})();
/* 견적 자세히 보기: 이 계산기의 '맞춤 견적' 칸을 그대로 (자세히보기 펼친 상태로) 통합 화면에 보여 줌 — 읽기만 (동욱 12/6) */
(function(){
  try{S.showTot=true;}catch(e){}
  var CX=null;
  function sel(t){return t.split(',').map(function(p){return p.replace(/:root\b/g,':host').replace(/(^|[\s>+~(])html(?=[\s.#:\[>+~,)]|$)/g,'$1.mx-h').replace(/(^|[\s>+~(])body(?=[\s.#:\[>+~,)]|$)/g,'$1.mx-b');}).join(',');}
  function walk(R){var o=[];for(var i=0;i<R.length;i++){var r=R[i];try{
    if(r.type===1)o.push(sel(r.selectorText)+'{'+r.style.cssText+'}');
    else if(r.type===4)o.push('@media '+r.media.mediaText+'{'+walk(r.cssRules)+'}');
    else if(r.type===12)o.push('@supports '+r.conditionText+'{'+walk(r.cssRules)+'}');
    else if(r.type===7)o.push(r.cssText);}catch(e){}}return o.join('\n');}
  function css(){if(CX)return CX;var o=[];Array.prototype.forEach.call(document.styleSheets,function(sh){try{o.push(walk(sh.cssRules));}catch(e){}});
    o.push('#secSum{display:block!important;position:static!important;width:auto!important;max-width:none!important;margin:0!important;top:auto!important}#secSum .sum{max-height:none!important;overflow:visible!important;margin:0!important}'
      +'#secSum .btns,#secSum .propt,#secSum #prOpt,#secSum #sTog,#secSum #fTog,#secSum #lTog{display:none!important}#secSum button,#secSum a,#secSum input,#secSum select,#secSum label{pointer-events:none}'
      +'.mx-b{padding:0!important;min-height:0!important;background:transparent!important}');
    return CX=o.join('\n');}
  var DROP='.btns,.propt,#prOpt,#sTog,#fTog,#lTog,script';
  MB.detail=function(){try{if(!S.showTot){S.showTot=true;MB.snap();}}catch(e){}
    var sec=document.getElementById('secSum');if(!sec)return null;var c=sec.cloneNode(true);
    Array.prototype.forEach.call(c.querySelectorAll(DROP),function(e){e.parentNode.removeChild(e);});
    var A=function(e){return String(e.className||'').replace(/"/g,'');};
    return {css:css(),html:'<div class="mx-h '+A(document.documentElement)+'"><div class="mx-b '+A(document.body)+'"><aside id="secSum" class="'+A(sec)+'">'+c.innerHTML+'</aside></div></div>'};};
})();
window.MB=MB;
try{if(parent&&parent!==window&&parent.MXready)parent.MXready(MBR);}catch(e){}
