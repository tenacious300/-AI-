/* 색: 미드나잇 #0a0f1a · 펄 화이트 #f5f7fa(제품 카드 · 입장 버튼) · 민트 #5eead4/#14b8a6(포인트) · 노랑 #fcd34d(경고 글씨만)
   ✨ 입장(사번) 화면 새 디자인 — 시스템에어컨 로그인처럼 왼쪽(휴대폰은 위) 천천히 움직이는 제품 사진 + 오른쪽 사번 입력
   화면 모양만 바꿔요 (브랜드 고르기 버튼은 숨김 — 마지막에 쓴 브랜드로 입장, 안에서 위쪽 메뉴로 바꿈 · 동욱 12/10): #gate 안의 입력칸 · 버튼 · PIN · 브랜드 고르기 등은 그대로 두고 (같은 id · 같은 동작) 감싸는 틀과 CSS만 더해요.
   삼성(index) · LG · 쿠쿠 · 코웨이 페이지에서 #gate 바로 뒤에 불러와요. 사진은 저장소에 있는 파일만 씀 (외부 주소 안 씀). loginimg/ = 삼성닷컴 · LG전자 · 쿠쿠 공식 사이트 제품 사진 (12/10 동욱 브라우저로 받음). */
(function(){
var g=document.getElementById('gate');if(!g||g.getAttribute('data-gl'))return;g.setAttribute('data-gl','1');
var box=g.querySelector('.gate-box');if(!box)return;
var R=/\/test\//.test(location.pathname)?'../':'';
/* 사진 목록: [파일, 브랜드, 이름, 'p'(실사 사진) | 없으면 제품 누끼] — 동욱 12/10: 제품 카드만 (실사 사진 섞지 않음) — 제품 사진이 생기면 여기만 늘리면 돼요 */
var P=[
  ['loginimg/ss-1.webp','SAMSUNG','BESPOKE AI 냉장고'],
  ['loginimg/lg-1.webp','LG','디오스 오브제컬렉션 냉장고'],
  ['cwimg/CHPI-7430N.webp','COWAY','아이콘 얼음정수기'],
  ['cwimg/CIP-31W.webp','COWAY','인덕션'],
  ['loginimg/lg-2.webp','LG','퓨리케어 얼음정수기'],
  ['loginimg/ss-2.webp','SAMSUNG','BESPOKE AI 세탁기'],
  ['loginimg/ck-2.webp','CUCKOO','전기밥솥'],
  ['cwimg/AP-1726J.webp','COWAY','노블 공기청정기'],
  ['loginimg/lg-5.webp','LG','스타일러 오브제컬렉션'],
  ['loginimg/ss-3.webp','SAMSUNG','BESPOKE AI 에어드레서'],
  ['cwimg/CHP-7220N.webp','COWAY','정수기'],
  ['loginimg/ck-3.webp','CUCKOO','무선청소기'],
  ['loginimg/ss-4.webp','SAMSUNG','무풍 에어컨'],
  ['loginimg/lg-4.webp','LG','스탠바이미 2'],
  ['cwimg/BA52-A.webp','COWAY','비데'],
  ['loginimg/ss-5.webp','SAMSUNG','BESPOKE AI 로봇청소기'],
  ['loginimg/lg-3.webp','LG','휘센 오브제컬렉션 에어컨'],
  ['loginimg/ck-4.webp','CUCKOO','비데'],
  ['cwimg/AD-2026C.webp','COWAY','제습기']
];
var css='\
#gate.gl{display:none;padding:0;background:#0a0f1a;color:#fff;grid-template-columns:minmax(0,1.35fr) minmax(400px,1fr);align-items:stretch;justify-content:stretch;overflow:hidden}\
#gate.gl.on{display:grid}\
#gate .gl-pics{position:relative;overflow:hidden;display:grid;grid-template-columns:repeat(4,1fr);gap:10px;padding:0 10px;min-height:0}\
#gate .gl-col{display:flex;flex-direction:column;gap:10px;animation:glUp 140s linear infinite;will-change:transform}\
#gate .gl-col.c2{animation-name:glDown;animation-duration:160s}\
#gate .gl-col.c3{animation-duration:180s}\
#gate .gl-col.c4{animation-name:glDown;animation-duration:150s}\
@keyframes glUp{from{transform:translateY(0)}to{transform:translateY(-50%)}}\
@keyframes glDown{from{transform:translateY(-50%)}to{transform:translateY(0)}}\
#gate .gl-t{position:relative;flex:none;margin:0;border-radius:18px;overflow:hidden;background:#fff;box-shadow:inset 0 0 0 1px rgba(255,255,255,.6);aspect-ratio:1/1}\
#gate .gl-t img{width:100%;height:100%;object-fit:contain;display:block;padding:10% 14% 24%}\
#gate .gl-t.p{background:#111827;aspect-ratio:3/4}\
#gate .gl-t.p img{object-fit:cover;padding:0;animation:glZoom 18s ease-in-out infinite alternate}\
@keyframes glZoom{from{transform:scale(1.03)}to{transform:scale(1.13)}}\
#gate .gl-t figcaption{position:absolute;left:12px;right:12px;bottom:10px;font-size:12px;font-weight:700;color:#334155;letter-spacing:-.2px;line-height:1.3}\
#gate .gl-t figcaption b{display:block;font-size:10px;letter-spacing:2px;font-weight:800;color:#0d9488}\
#gate .gl-t.p::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,15,26,0) 50%,rgba(10,15,26,.8))}\
#gate .gl-t.p figcaption{z-index:1;color:rgba(255,255,255,.92)}#gate .gl-t.p figcaption b{color:#5eead4}\
#gate .gl-pics::before,#gate .gl-pics::after{content:"";position:absolute;left:0;right:0;height:90px;z-index:2;pointer-events:none}\
#gate .gl-pics::before{top:0;background:linear-gradient(#0a0f1a,rgba(10,15,26,0))}\
#gate .gl-pics::after{bottom:0;background:linear-gradient(rgba(10,15,26,0),#0a0f1a)}\
#gate .gl-side{position:relative;display:flex;align-items:center;justify-content:center;padding:32px;overflow-y:auto;\
  background:radial-gradient(620px 440px at 88% 6%,rgba(94,234,212,.16),transparent 62%),radial-gradient(520px 400px at 6% 98%,rgba(245,247,250,.07),transparent 60%),#0a0f1a}\
#gate .gate-box{background:transparent;box-shadow:none;border-radius:0;padding:0;max-width:400px;width:100%;text-align:left;color:#fff;margin:auto 0;animation:glIn .7s cubic-bezier(.2,.8,.2,1) both}\
@keyframes glIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:none}}\
#gate .gate-logo{display:none}\
#gate .gl-kick{display:inline-flex;align-items:center;gap:7px;font-size:12px;font-weight:800;letter-spacing:1.2px;color:#5eead4;margin-bottom:12px}\
#gate .gl-kick i{width:7px;height:7px;border-radius:50%;background:#5eead4;box-shadow:0 0 0 4px rgba(94,234,212,.18)}\
#gate .gate-box h2{margin:0;font-size:34px;line-height:1.18;font-weight:800;letter-spacing:-1px;color:#fff}\
#gate .gate-box h2 em{font-style:normal;background:linear-gradient(90deg,#f5f7fa,#5eead4);-webkit-background-clip:text;background-clip:text;color:transparent}\
#gate .gate-box>p{margin:10px 0 18px;color:rgba(255,255,255,.62);font-size:14.5px;line-height:1.6}\
#gate .gate-box>p b{color:#fff}\
#gate .gl-brands{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 20px}\
#gate .gl-brands span{font-size:11.5px;font-weight:800;letter-spacing:.6px;border:1px solid rgba(255,255,255,.16);border-radius:8px;padding:4px 9px;color:rgba(255,255,255,.8)}\
#gate .gl-f{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:20px;padding:18px;-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}\
#gate .gl-f input{width:100%;height:56px;min-height:56px;border-radius:14px;border:1.5px solid rgba(255,255,255,.16);background:rgba(10,15,26,.55);color:#fff;font-size:22px;font-weight:800;letter-spacing:5px;text-align:center;outline:0;transition:border-color .2s,box-shadow .2s}\
#gate .gl-f input[type=checkbox]{width:auto;height:auto;min-height:0;accent-color:#14b8a6}\
#gate .gl-f input::placeholder{color:rgba(255,255,255,.3);letter-spacing:1px;font-size:15px;font-weight:600}\
#gate .gl-f input:focus{border-color:#5eead4;box-shadow:0 0 0 4px rgba(94,234,212,.16)}\
#gate .gl-f #pinNote{background:rgba(94,234,212,.08)!important;color:#ccfbf1!important;border:1px solid rgba(94,234,212,.18)}\
#gate .gl-f #pinMsg,#gate .gl-f #pinBox>div{color:rgba(255,255,255,.65)!important}\
#gate .gl-f .err{color:#fca5a5;font-weight:600}\
#gate .gl-f .err span{color:#5eead4!important}\
#gate .gl-f .emp-warn{background:rgba(255,255,255,.04);color:#fcd34d;border:1px solid rgba(255,255,255,.08);font-weight:600}\
#gate .gl-f .emp-chrome{background:rgba(255,255,255,.04);color:rgba(255,255,255,.65);border:1px solid rgba(255,255,255,.08)}\
#gate .gl-f .emp-chrome b{color:#fff}\
#gate .brand-pick{display:none}\
#gate .brand-pick button{background:rgba(255,255,255,.05);border:1.5px solid rgba(255,255,255,.14);color:rgba(255,255,255,.75);border-radius:14px;transition:background .15s,border-color .15s,color .15s}\
#gate .brand-pick button small{color:rgba(255,255,255,.5)}\
#gate .brand-pick button:hover{background:rgba(255,255,255,.1)}\
#gate .brand-pick button.on{color:#fff}#gate .brand-pick button.on small{color:rgba(255,255,255,.8)}\
#gate .brand-pick button.on[data-b="ss"]{background:rgba(20,40,160,.55);border-color:#6d83ff}\
#gate .brand-pick button.on[data-b="lg"]{background:rgba(165,0,52,.5);border-color:#ff5c8f}\
#gate .brand-pick button.on[data-b="ck"]{background:rgba(200,16,46,.5);border-color:#ff6b80}\
#gate .brand-pick button.on[data-b="cw"]{background:rgba(0,120,200,.5);border-color:#5cc2ff}\
#gate .gl-f .btn.pri{height:54px;border:0;border-radius:14px;background:linear-gradient(180deg,#ffffff,#e6ebf1);color:#0a0f1a;font-size:16.5px;font-weight:800;box-shadow:0 10px 30px rgba(94,234,212,.18),inset 0 -2px 0 rgba(10,15,26,.08);transition:transform .15s,box-shadow .2s}\
#gate .gl-f .btn.pri:hover{box-shadow:0 12px 36px rgba(94,234,212,.34),inset 0 -2px 0 rgba(10,15,26,.08)}#gate .gl-f .btn.pri:active{transform:scale(.98)}\
#gate .gl-f label{justify-content:flex-start;color:rgba(255,255,255,.6)}\
#gate .gl-f a.btn.pri{display:flex!important;align-items:center;justify-content:center}\
#gate .gate-box .ft,#gate .gate-box .credit{color:rgba(255,255,255,.42);text-align:left;border-color:rgba(255,255,255,.1)}\
#gate .gate-box .credit b{color:rgba(255,255,255,.75)}#gate .gate-box #gateAdm:hover{color:#5eead4!important}\
#gate .gate-box #gateAdm{color:rgba(255,255,255,.4)!important}\
#gate .gl-foot{position:absolute;left:50%;bottom:26px;transform:translateX(-50%);width:min(400px,calc(100% - 64px));display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:14px;border-top:1px solid rgba(255,255,255,.08)}\
#gate .gl-foot .credit{margin:0!important;padding:0!important;border:0!important}\
#gate .gl-foot #gateAdm{margin:0!important}\
@media(max-width:899px){#gate.gl{grid-template-columns:1fr;grid-template-rows:auto 1fr;overflow-y:auto}\
  #gate .gl-pics{height:32vh;min-height:210px;gap:6px;padding:0 6px;grid-template-columns:repeat(3,1fr)}#gate .gl-col.c4{display:none}#gate .gl-col{gap:6px}#gate .gl-t{border-radius:12px}\
  #gate .gl-t figcaption{left:8px;right:8px;bottom:6px;font-size:10.5px}#gate .gl-t figcaption b{font-size:9px;letter-spacing:1.4px}\
  #gate .gl-pics::before{height:30px}#gate .gl-pics::after{height:60px}\
  #gate .gl-side{padding:4px 20px 32px;align-items:flex-start;flex-direction:column;overflow:visible}#gate .gl-foot{position:static;transform:none;width:100%;margin-top:18px}\
  #gate .gate-box h2{font-size:27px}#gate .gate-box>p{margin:8px 0 14px;font-size:13.5px}#gate .gl-brands{margin-bottom:14px}#gate .gl-f{padding:14px}}\
@media(prefers-reduced-motion:reduce){#gate .gl-col,#gate .gl-t.p img{animation:none}}';
var st=document.createElement('style');st.id='glCss';st.textContent=css;document.head.appendChild(st);
function tile(p){return '<figure class="gl-t'+(p[3]?' p':'')+'"><img src="'+R+p[0]+'" alt="'+p[1]+' '+p[2]+'" loading="lazy" decoding="async"><figcaption><b>'+p[1]+'</b>'+p[2]+'</figcaption></figure>';}
var cols=['','','',''];P.forEach(function(p,i){cols[i%4]+=tile(p);});
var pics=document.createElement('div');pics.className='gl-pics';pics.setAttribute('aria-hidden','true');
/* 같은 사진을 네 번 이어 붙여 (칸마다 장 수가 달라도 빈틈 없게) (절반만큼 올라가면 처음과 같은 모양) 끊김 없이 천천히 흐르게 */
pics.innerHTML=cols.map(function(c,i){return '<div class="gl-col c'+(i+1)+'">'+c+c+c+c+'</div>';}).join('');
var side=document.createElement('div');side.className='gl-side';
g.insertBefore(pics,box);g.insertBefore(side,box);side.appendChild(box);
g.classList.add('gl');
/* 머리글: 같은 문구, 모양만 (AI 구독 + 계산기 강조) */
var h=box.querySelector('h2');if(h&&/AI 구독 계산기/.test(h.textContent)){h.innerHTML='AI 구독<br><em>견적 계산기</em>';
  var k=document.createElement('div');k.className='gl-kick';k.innerHTML='<i></i>ELECTROLAND';h.parentNode.insertBefore(k,h);}
var p0=box.querySelector(':scope>p');
/* 첫 화면에서 브랜드를 고르지 않으니 안내 문구만 맞춤 */
if(p0&&/계산기를 골라/.test(p0.textContent))p0.textContent='사번을 입력하고 입장해 주세요';
/* 입력 · 버튼 묶음을 반투명 카드로 (요소는 그대로 옮기기만) */
var f=document.createElement('div');f.className='gl-f';
var first=box.querySelector('#empIn')||box.querySelector('a.btn');
if(first){var stop=box.querySelector('.ft')||box.querySelector('.credit');
  first.parentNode.insertBefore(f,first);var n=f.nextSibling;
  while(n&&n!==stop){var nx=n.nextSibling;f.appendChild(n);n=nx;}}
/* 다른 브랜드 페이지(LG · 쿠쿠 · 코웨이) 안내: 브랜드 고르라는 말 없이 */
if(p0&&/골라 들어와/.test(p0.textContent))p0.textContent='첫 화면에서 사번을 입력하고 입장해 주세요';
var ab=box.querySelector('a.btn.pri');if(ab&&/사번 입력하러/.test(ab.textContent))ab.textContent='입장하기';
/* 입장 버튼은 '입장하기' 하나로 (브랜드별 문구는 계산기가 다시 써도 바로 되돌림) — 동욱 12/10 */
var eg=document.getElementById('empGo');
if(eg){var fix=function(){if(eg.textContent!=='입장하기')eg.textContent='입장하기';};fix();
  try{new MutationObserver(fix).observe(eg,{childList:true,characterData:true,subtree:true});}catch(e){}}
/* 아래쪽: Made by · ⚙ 관리자를 맨 아래 한 줄로 (요소 그대로 옮김) */
var cr=box.querySelector('.credit'),adm=box.querySelector('#gateAdm');
if(cr||adm){var ft=document.createElement('div');ft.className='gl-foot';if(cr)ft.appendChild(cr);if(adm)ft.appendChild(adm);side.appendChild(ft);}
})();
