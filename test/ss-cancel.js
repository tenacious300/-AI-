/* 삼성 구독(AI 올인원) 중도해지 예상 해약금 — 담은 모델 카드의 '🧾 중도해지 예상' 버튼
   기준: 삼성 구독 약관 '임의 중도해지' 안내문 (동욱님이 2026-12-09 보내 준 글). 엑셀 없음 → 표를 여기에 둠.
   index.html 은 버튼(data-cxl) · window.SCX(계산 결과 읽기 전용) · 이 파일 태그만 추가. */
(function(){
  var X=window.SCX;if(!X)return;
  /* 회수비 (원) — 안내문 표 그대로. 키: [이름, 금액] */
  var RF={tv_s:['TV 80 미만',153000],tv_l:['TV 80 이상',241000],sbar:['사운드바',104000],ref:['냉장고/김냉',105000],
    wash:['세탁기',108000],dry:['건조기',117000],wd2:['세탁기+건조기(2단)',199000],combo:['AI콤보',170000],
    ac_st:['에어컨 스탠드',219000],ac_wall:['에어컨 벽걸이',164000],sys_h:['시스템에어컨 가구당 (전열교환기)',800000],
    hood:['후드',145000],range:['전기레인지',138000],oven:['오븐',64000],micro:['전자레인지',57000],vac:['청소기',83000],dish:['식기세척기',126000],
    adr:['에어드레서',111000],sdr:['슈드레서',82000],air:['공기청정기',88000],dehu:['제습기',64000],water:['정수기',117000],
    pc:['PC(DPC/NPC)',79000],tab:['태블릿',54000],watch:['워치',54000],ring:['링',54000],mon:['모니터',76000],prt:['프린터',81000]};
  for(var n=1;n<=8;n++)RF['sys:'+n]=['시스템에어컨 실내기 '+n+'대 (대당 20만 · 가구당 최대 80만)',Math.min(n*200000,800000)];   /* 동욱 12/9: 시스템에어컨 = 실내기 1대당 20만, 가구당 최대 80만 */
  var REG=100000;   /* 등록비: 제품당 10만원 */
  /* 계산기 품목 → 회수비 항목. 확실한 것만 자동, 나머지는 null (직원이 고름) */
  /* 묶음 상품은 제품마다 회수비 · 등록비 따로 (동욱 12/9). 홈멀티 = 스탠드+벽걸이, 창문형 = 벽걸이, 전열교환기 = 가구당, 후드 일체형 인덕션 = 전기레인지 */
  function tvKey(n){return n>=80?'tv_l':'tv_s';}
  function autoRf(cat,sub,code){sub=String(sub||'');
    if(cat==='TV'){var m=/^[A-Z]{2,3}(\d{2,3})/.exec(code||'');if(!m)return null;var r=[tvKey(+m[1])];if(/\+ ?4K_-49/.test(sub))r.push('tv_s');return r;}
    if(cat==='냉장고'||cat==='김치냉장고'){var k=sub.split('+').length;var o=[];for(var i=0;i<k;i++)o.push('ref');return o;}
    if(cat==='세탁기'){if(/2단/.test(sub))return ['wd2'];if(/수납장/.test(sub))return null;if(/콤보/.test(sub))return ['combo'];if(/드럼|전자동/.test(sub))return ['wash'];return null;}
    if(cat==='에어컨'){if(/^벽걸이$|^창문형$/.test(sub))return ['ac_wall'];if(/^스탠드/.test(sub))return ['ac_st'];if(/^홈멀티$/.test(sub))return ['ac_st','ac_wall'];if(/^전열교환기$/.test(sub))return ['sys_h'];
      var c=/^천장형 실내기 (\d)대( \+ 에어콤보)?$/.exec(sub);if(c)return c[2]?['sys:'+c[1],'']:['sys:'+c[1]];return null;}   /* 에어콤보는 표에 없어 직원이 고름 */
    if(cat==='공기청정기')return /\+/.test(sub)?['air','air']:['air'];
    if(cat==='전기레인지')return ['range'];
    if(/\+/.test(sub))return null;
    var M={'오븐':'oven','건조기':'dry','에어드레서':'adr','제습기':'dehu','청소기':'vac','식기세척기':'dish','후드':'hood','정수기':'water','모니터':'mon','갤럭시 탭':'tab','갤럭시 북':'pc'};
    return M[cat]?[M[cat]]:null;}
  var won=X.won,esc=X.esc,C={};   /* C: 지금 열린 창 상태 */
  function num(v){return Math.max(0,parseInt(String(v||'').replace(/[^\d]/g,''),10)||0);}
  function dayDiff(a,b){return Math.round((b-a)/864e5);}
  function addY(d,y){var x=new Date(d.getTime());x.setFullYear(x.getFullYear()+y);return x;}
  function todayD(){var t=new Date();return new Date(t.getFullYear(),t.getMonth(),t.getDate());}
  function calc(){var N=C.y*12,r={},tot;
    if(C.how==='date'&&C.start){var s=new Date(C.start+'T00:00:00'),e=C.end?new Date(C.end+'T00:00:00'):todayD(),end=addY(s,C.y);
      tot=dayDiff(s,end);r.used=Math.max(0,dayDiff(s,e));r.ratio=Math.max(0,(tot-r.used)/tot);
      r.band=e<=addY(s,1)?0:e<=addY(s,2)?1:2;r.usedTxt=r.used+'일 사용 / 총 '+tot+'일';}
    else{var um=C.m+C.d/30;r.ratio=Math.max(0,(N-um)/N);r.band=um<=12?0:um<=24?1:2;r.usedTxt=C.m+'개월'+(C.d?' '+C.d+'일':'')+' 사용 / 총 '+N+'개월';}
    r.rate=[0.3,0.2,0.1][r.band];r.bandTxt=['1년 이내 해지 30%','1년 경과 ~ 2년 이내 20%','2년 경과 후 10%'][r.band];
    r.total=C.mon*N;r.rem=Math.round(r.total*r.ratio);
    if(C.st==='ok'){r.pen=Math.round(r.rem*r.rate);r.penTxt='위약금 (잔여기간 구독료 × '+Math.round(r.rate*100)+'%)';}
    else{var loss=Math.round(C.lp*r.ratio);r.pen=C.st==='lost'?loss:Math.round(loss*0.5);r.penTxt=C.st==='lost'?'분실료 (일시불 혜택가 × 잔여 비율)':'파손료 (분실료 '+won(loss)+' × 50%)';}
    r.rf=C.rows.reduce(function(a,k){return a+(RF[k]?RF[k][1]:0);},0);r.cnt=C.rows.filter(function(k){return RF[k];}).length;r.regN=C.regN!=null?C.regN:r.cnt;r.reg=REG*r.regN;
    r.sum=r.pen+r.rf+r.reg+C.ben;return r;}
  function opts(v){return '<option value="">— 회수비 항목 고르기 —</option>'+Object.keys(RF).map(function(k){return '<option value="'+k+'"'+(k===v?' selected':'')+'>'+esc(RF[k][0])+' · '+won(RF[k][1])+'</option>';}).join('');}
  function body(){var r=calc(),pc=function(x){return (Math.round(x*10000)/100)+'%';};
    var h='<div class="cx-it"><b>'+esc(C.code)+'</b> · '+esc(C.cat+' · '+C.sub)+' · '+C.y+'년 계약</div>'
      +'<div class="cx-f"><label>월 구독료 <small>(할인 후 · 선납 전 · 카드할인 빼고)</small><span class="cx-in"><input type="text" inputmode="numeric" data-cx="mon" value="'+C.mon.toLocaleString()+'">원</span></label>'
      +'<small class="cx-h">정상 월 '+won(C.mon0)+(C.mon0!==C.mon1?' · 할인 후 월 '+won(C.mon1):'')+(C.pre?' · 선납 '+C.pre+'% (선납금+월 납부 합 = 할인 후 월 × 개월)':'')+(C.mon0!==C.mon1?'<a href="#" data-cxv="'+C.mon0+'">정상 월로</a><a href="#" data-cxv="'+C.mon1+'">할인 후 월로</a>':'')+'</small></div>'
      +'<div class="cx-f"><span class="cx-l">사용 기간</span><div class="cx-tg"><button type="button" data-cxh="m" class="'+(C.how==='m'?'on':'')+'">개월로 입력</button><button type="button" data-cxh="date" class="'+(C.how==='date'?'on':'')+'">날짜로 입력 (일할)</button></div>'
      +(C.how==='m'?'<div class="cx-row"><span class="cx-in"><input type="number" min="0" max="'+C.y*12+'" data-cx="m" value="'+C.m+'">개월</span><span class="cx-in"><input type="number" min="0" max="30" data-cx="d" value="'+C.d+'">일</span></div>'
        :'<div class="cx-row"><label>구독 시작일 <input type="date" data-cx="start" value="'+esc(C.start||'')+'"></label><label>판정일 <input type="date" data-cx="end" value="'+esc(C.end||'')+'"><small>(비우면 오늘)</small></label></div>')
      +'</div>'
      +'<div class="cx-f"><span class="cx-l">제품 판정</span><div class="cx-tg"><button type="button" data-cxs="ok" class="'+(C.st==='ok'?'on':'')+'">정상 회수</button><button type="button" data-cxs="lost" class="'+(C.st==='lost'?'on':'')+'">분실 · 미회수</button><button type="button" data-cxs="broken" class="'+(C.st==='broken'?'on':'')+'">파손</button></div>'
      +(C.st!=='ok'?'<label>일시불 혜택가 <small>(구독계약서 고객 확인사항 상단 금액)</small><span class="cx-in"><input type="text" inputmode="numeric" data-cx="lp" value="'+(C.lp?C.lp.toLocaleString():'')+'" placeholder="계약서 금액">원</span></label><small class="cx-h">분실 · 파손이면 위약금 대신 분실료 · 파손료가 붙어요.</small>':'')+'</div>'
      +'<div class="cx-f"><span class="cx-l">회수 제품 <small>(회수비 · 등록비 제품당 10만원)</small></span>'
      +C.rows.map(function(k,i){return '<div class="cx-row"><select data-cxr="'+i+'"'+(RF[k]?'':' class="need"')+'>'+opts(k)+'</select>'+(C.rows.length>1?'<button type="button" class="cx-x" data-cxd="'+i+'">✕</button>':'')+'</div>';}).join('')
      +(C.rows.every(function(k){return RF[k];})?'':'<div class="cx-warn">'+(C.auto?'묶음 중 일부(에어콤보 등)는':'이 품목은')+' 회수비 항목이 정해져 있지 않아요. 실제 제품에 맞는 항목을 골라 주세요. 필요 없으면 ✕로 줄을 지워 주세요.</div>')
      +'<button type="button" class="cx-add" data-cxa="1">＋ 제품 줄 추가</button></div>'
      +'<div class="cx-f"><label>받은 혜택 반환 <small>(사은품 · 삼성전자 멤버십 포인트 등)</small><span class="cx-in"><input type="text" inputmode="numeric" data-cx="ben" value="'+(C.ben?C.ben.toLocaleString():'')+'" placeholder="0">원</span></label></div>';
    var rows=[['잔여 계약기간 비율',r.usedTxt+' → 남은 '+pc(r.ratio)],['총 구독료',won(C.mon)+' × '+C.y*12+'개월 = '+won(r.total)],['잔여기간 구독료','총 구독료 × '+pc(r.ratio)+' = '+won(r.rem)]];
    if(C.st==='ok')rows.push(['해지 시점',r.bandTxt]);
    h+='<div class="cx-sum"><table>'+rows.map(function(x){return '<tr><th>'+x[0]+'</th><td>'+x[1]+'</td></tr>';}).join('')+'</table>'
      +'<div class="cx-ln"><span>'+r.penTxt+'</span><b>'+(C.st!=='ok'&&!C.lp?'혜택가 입력 필요':won(r.pen))+'</b></div>'
      +'<div class="cx-ln"><span>회수비'+(r.cnt?' ('+C.rows.filter(function(k){return RF[k];}).map(function(k){return RF[k][0];}).join(' + ')+')':'')+'</span><b>'+(r.cnt?won(r.rf):'항목 고르기 필요')+'</b></div>'
      +'<div class="cx-ln"><span>등록비 ('+(C.regN!=null?'홈멀티 1건':'제품 '+r.cnt+'개')+' × 10만원)</span><b>'+won(r.reg)+'</b></div>'
      +'<div class="cx-ln"><span>혜택 반환</span><b>'+won(C.ben)+'</b></div>'
      +'<div class="cx-tot"><span>예상 해약금</span><b>'+won(r.sum)+'</b></div></div>'
      +'<ul class="cx-nt"><li>예상 금액이에요. 실제 해약금은 삼성 제품 판정이 끝난 날 기준으로 확정돼요.</li><li>판정일 전날까지 안 낸 구독료(미납 구독료)는 따로 전액 내야 회수돼요. 연체가 있으면 연체료까지 낸 뒤 해지 신청이 돼요.</li><li>해지 신청: 구독 고객센터 1588-3366 · 삼성닷컴 마이페이지</li><li>AI 스마트 요금제(제품 구매 + 구독케어)는 제품이 일반 구매와 같아 위약금이 없고, 구독케어만 위약금 없이 해지돼요 (남은 케어 요금 환불).</li></ul>';
    return h;}
  function draw(keep){var b=document.getElementById('cxBody');b.innerHTML=body();
    if(keep){var e=b.querySelector('[data-cx="'+keep+'"]');if(e){e.focus();try{var l=e.value.length;e.setSelectionRange(l,l);}catch(x){}}}}
  function open(i){var it=X.calcItems()[i];if(!it)return;
    var a=autoRf(it.cat,it.sub,it.code);
    C={code:it.code,cat:it.cat,sub:it.sub,y:it.y,mon0:it.mon,mon1:it.mon1,pre:it.pre,mon:it.mon1,how:'m',m:12,d:0,start:'',end:'',st:'ok',lp:0,ben:0,rows:a||[''],auto:!!a,regN:(it.cat==='에어컨'&&/^홈멀티$/.test(String(it.sub)))?1:null};   /* 동욱 12/9: 홈멀티 등록비는 10만원 1건 (회수비는 스탠드+벽걸이) */
    draw();document.getElementById('cxModal').classList.add('on');X.fuLog('cancel');}
  /* 창 */
  var st=document.createElement('style');st.textContent='.cx-box{max-width:600px}.cx-it{margin:6px 0 10px;font-size:14px;color:var(--sub)}.cx-it b{color:var(--ink,#111)}'
    +'.cx-f{border-top:1px solid #e5e7eb;padding:10px 0;display:flex;flex-direction:column;gap:6px}.cx-f label{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-weight:700;font-size:14px}.cx-f small{font-weight:500;color:var(--sub);font-size:12px}'
    +'.cx-l{font-weight:700;font-size:14px}.cx-in{display:inline-flex;align-items:center;gap:4px;margin-left:auto}.cx-in input{width:120px;text-align:right;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:15px}.cx-row .cx-in{margin-left:0}.cx-row .cx-in input{width:80px}'
    +'.cx-h{display:flex;flex-wrap:wrap;gap:4px 10px}.cx-h a{color:#2563eb;font-weight:700}.cx-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center}.cx-row select{flex:1;min-width:0;padding:7px;border:1px solid #cbd5e1;border-radius:8px;font-size:14px}.cx-row select.need{border:2px dashed #f59e0b;background:#fffbeb}.cx-row input[type=date]{padding:6px;border:1px solid #cbd5e1;border-radius:8px}'
    +'.cx-tg{display:flex;flex-wrap:wrap;gap:6px}.cx-tg button{border:1px solid #cbd5e1;background:#fff;border-radius:999px;padding:6px 12px;font-size:13px;font-weight:700;cursor:pointer}.cx-tg button.on{background:#1e3a8a;border-color:#1e3a8a;color:#fff}'
    +'.cx-x{border:0;background:#f1f5f9;border-radius:50%;width:30px;height:30px;cursor:pointer}.cx-add{align-self:flex-start;border:1px dashed #94a3b8;background:#fff;border-radius:8px;padding:5px 10px;font-size:13px;cursor:pointer}'
    +'.cx-warn{font-size:12.5px;color:#b45309;background:#fffbeb;border-radius:8px;padding:6px 9px}'
    +'.cx-sum{background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;padding:10px 12px;margin-top:4px}.cx-sum table{width:100%;font-size:12.5px;border-collapse:collapse;margin-bottom:6px}.cx-sum th{text-align:left;color:var(--sub);font-weight:600;padding:2px 8px 2px 0;white-space:nowrap;vertical-align:top}.cx-sum td{padding:2px 0}'
    +'.cx-ln{display:flex;justify-content:space-between;gap:10px;padding:5px 0;border-top:1px dashed #e2e8f0;font-size:14px}.cx-ln b{white-space:nowrap}.cx-tot{display:flex;justify-content:space-between;align-items:center;padding-top:8px;margin-top:4px;border-top:2px solid #1e3a8a;font-weight:800}.cx-tot b{font-size:20px;color:#dc2626}'
    +'.cx-nt{margin:10px 0 0;padding-left:18px;font-size:12px;color:#4b5563;line-height:1.55}'
    +'.cxl-b{border:1px solid #dc2626;background:#fef2f2;color:#b91c1c;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:700;cursor:pointer;white-space:nowrap}';
  document.head.appendChild(st);
  var m=document.createElement('div');m.className='modal';m.id='cxModal';
  m.innerHTML='<div class="modal-box cx-box"><h3><span>🧾 중도해지 예상 해약금 <small style="font-size:12px;color:var(--sub);font-weight:600">AI 구독 (올인원)</small></span><button type="button" id="cxX" aria-label="닫기">✕</button></h3><div id="cxBody"></div></div>';
  document.body.appendChild(m);
  var close=function(){m.classList.remove('on');};
  document.getElementById('cxX').onclick=close;m.addEventListener('click',function(e){if(e.target===m)close();});
  document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-cxl]');if(b){e.preventDefault();open(+b.dataset.cxl);}});
  m.addEventListener('click',function(e){var t=e.target,v;
    if((v=t.closest('[data-cxv]'))){e.preventDefault();C.mon=+v.dataset.cxv;draw();return;}
    if((v=t.closest('[data-cxh]'))){C.how=v.dataset.cxh;draw();return;}
    if((v=t.closest('[data-cxs]'))){C.st=v.dataset.cxs;draw();return;}
    if((v=t.closest('[data-cxd]'))){C.rows.splice(+v.dataset.cxd,1);draw();return;}
    if(t.closest('[data-cxa]')){C.rows.push('');draw();}});
  m.addEventListener('change',function(e){var t=e.target;if(t.dataset.cxr!=null){C.rows[+t.dataset.cxr]=t.value;draw();}
    else if(t.dataset.cx==='start'||t.dataset.cx==='end'){C[t.dataset.cx]=t.value;draw();}});
  m.addEventListener('input',function(e){var t=e.target,k=t.dataset.cx;if(!k||k==='start'||k==='end')return;
    if(k==='m')C.m=Math.min(num(t.value),C.y*12);else if(k==='d')C.d=Math.min(num(t.value),30);else C[k]=num(t.value);draw(k);});
  window.SCX.autoRf=autoRf;window.SCX.RF=RF;   /* 점검용 */
})();
