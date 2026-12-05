/* 🧪 삼성 계산기 '트렌드 UX' 시안 (test 전용 · 주소 끝에 ?ui=t)
   - 계산은 index.html 계산 코드(calcItems · cardSchedule · pkgCalc · lumpCalcAll · render가 만든 S._feel)를 그대로 씀. 여기서는 숫자를 새로 계산하지 않고 더하기만 함
   - 화면만 새로: ⌘K 커맨드 검색 · 바텀시트 조건 고르기 · 카드 지갑 캐러셀 · 실시간 영수증(숫자 롤링) · 진행 막대 · 모바일 아래 고정 요약
   - index.html 안에서 eval 로 실행 (admin.js와 같은 방식) → 계산기 변수 · 함수를 그대로 씀 */
(function(){
var TX={pal:0,pq:'',pcat:null,ptab:'sub',hl:0,hits:[],sheet:0,edit:-1,prev:{},rc:0,tools:0,flash:null};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var W=function(n){return won(n);};
var man=function(v){return v>=10000?(Math.round(v/1000)/10).toLocaleString()+'만':v.toLocaleString();};
var RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var CUSTS=[['single','신규 단건'],['combo','신규 결합'],['exist','기존 구독']],BUYS=[['sub','구독'],['lump','일시불'],['both','구독 + 일시불']];

/* ---------- 스타일 ---------- */
var css=document.createElement('style');css.id='txCss';css.textContent=[
'body.tx{background:#f2f4f6}',
'body.tx>.wrap,body.tx>header.top,body.tx>.promo-bn,body.tx>#bar,body.tx>.foot,body.tx>.side-tabs,body.tx>#boxFab,body.tx .callbar{display:none!important}',
'#tx{--ink:#191f28;--sub:#4e5968;--mute:#8b95a1;--line:#e5e8eb;--bg:#f2f4f6;--pri:#3182f6;--pri-d:#1b64da;--soft:#e8f3ff;--red:#f04452;--grn:#00a661;--amb:#ff9f0a;color:var(--ink);font-feature-settings:"tnum";min-height:100vh}',
':where(#tx) *{box-sizing:border-box}:where(#tx) button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}',
/* 상단 바 */
'.tx-top{position:sticky;top:0;z-index:50;display:flex;align-items:center;gap:14px;padding:10px 28px;background:rgba(242,244,246,.82);backdrop-filter:saturate(180%) blur(16px);-webkit-backdrop-filter:saturate(180%) blur(16px);border-bottom:1px solid rgba(0,0,0,.04)}',
'.tx-logo{display:flex;align-items:center;gap:8px;font-weight:800;font-size:17px;letter-spacing:-.4px;white-space:nowrap}',
'.tx-logo i{font-style:normal;font-size:11px;font-weight:700;color:var(--pri);background:var(--soft);padding:3px 7px;border-radius:999px}',
'.tx-seg{display:inline-flex;background:#e5e8eb;border-radius:12px;padding:3px;gap:2px}',
'.tx-seg button{padding:7px 12px;border-radius:9px;font-size:13.5px;font-weight:600;color:var(--sub);white-space:nowrap;transition:background .15s,color .15s}',
'.tx-seg button.on{background:#fff;color:var(--ink);box-shadow:0 1px 3px rgba(0,0,0,.08)}',
'.tx-srch{flex:1;max-width:560px;margin:0 auto;display:flex;align-items:center;gap:10px;height:44px;padding:0 10px 0 16px;border-radius:14px;background:#fff;box-shadow:0 0 0 1px var(--line),0 2px 8px rgba(0,0,0,.03);color:var(--mute);font-size:15px;text-align:left}',
'.tx-srch:hover{box-shadow:0 0 0 2px var(--pri)}.tx-srch span{flex:1}',
'.tx-srch kbd,.tx-pal kbd{font:600 11.5px/1 inherit;color:var(--sub);background:var(--bg);border:1px solid var(--line);border-radius:6px;padding:4px 6px}',
'.tx-tr{display:flex;gap:6px;align-items:center}',
'.tx-ib{height:36px;padding:0 12px;border-radius:10px;font-size:13.5px;font-weight:600;color:var(--sub)!important;white-space:nowrap}.tx-ib:hover{background:#e5e8eb}',
'.tx-old{font-size:12.5px;color:var(--mute);text-decoration:none;white-space:nowrap}.tx-old:hover{text-decoration:underline}',
'.tx-menu{position:absolute;right:28px;top:56px;background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.16);padding:8px;min-width:220px;display:none;z-index:60}',
'.tx-menu.on{display:block}.tx-menu button{display:flex;width:100%;text-align:left;padding:10px 12px;border-radius:10px;font-size:14px;gap:10px}.tx-menu button:hover{background:var(--bg)}',
/* 본문 */
'.tx-body{display:grid;grid-template-columns:minmax(0,1fr) 400px;gap:24px;max-width:1360px;margin:0 auto;padding:20px 28px 60px}',
'.tx-main{min-width:0;display:flex;flex-direction:column;gap:16px}',
'.tx-blk{background:#fff;border-radius:22px;padding:22px 24px}',
'.tx-h{display:flex;align-items:center;gap:8px;margin:0 0 14px;font-size:19px;font-weight:800;letter-spacing:-.5px}',
'.tx-h small{font-size:13px;font-weight:600;color:var(--mute);letter-spacing:0}.tx-h .sp{flex:1}',
'.tx-cond{display:flex;flex-wrap:wrap;align-items:center;gap:10px 18px;background:#fff;border-radius:22px;padding:14px 18px}',
'.tx-cond .k{font-size:12.5px;font-weight:700;color:var(--mute);margin-right:8px}.tx-cond>div{display:flex;align-items:center}',
'.tx-cond .per{margin-left:auto;font-size:12.5px;color:var(--mute);font-weight:600}',
'.tx-hint{font-size:13px;color:var(--sub);line-height:1.55;padding:0 6px}.tx-hint b{color:var(--ink)}',
/* AI 제안 */
'.tx-nudge{display:flex;align-items:center;gap:12px;padding:14px 18px;border-radius:18px;background:linear-gradient(100deg,#eef4ff,#f5efff);font-size:14px;line-height:1.45}',
'.tx-nudge .ic{width:34px;height:34px;flex:none;border-radius:11px;background:#fff;display:grid;place-items:center;font-size:17px;box-shadow:0 2px 6px rgba(49,130,246,.18)}',
'.tx-nudge>div{flex:1}.tx-nudge b{color:var(--pri-d)}',
'.tx-btn{height:40px;padding:0 16px;border-radius:12px;font-size:14px;font-weight:700;white-space:nowrap}',
'.tx-btn.pri{background:var(--pri);color:#fff!important}.tx-btn.pri:hover{background:var(--pri-d)}',
'.tx-btn.gh{background:var(--bg);color:var(--ink)}.tx-btn.gh:hover{background:#e5e8eb}',
/* 빠른 담기 벤토 */
'.tx-bento{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:10px}',
'.tx-tile{display:flex;flex-direction:column;align-items:flex-start;gap:8px;padding:14px;border-radius:16px;background:var(--bg);text-align:left;transition:transform .12s,background .12s}',
'.tx-tile:hover{background:#e8ebee;transform:translateY(-2px)}.tx-tile .e{font-size:22px;line-height:1}.tx-tile b{font-size:14px;font-weight:700}.tx-tile small{font-size:11.5px;color:var(--mute)}',
'.tx-quick-c .tx-bento{display:flex;overflow-x:auto;scrollbar-width:none;gap:8px}.tx-quick-c .tx-bento::-webkit-scrollbar{display:none}.tx-quick-c .tx-tile{flex:none;flex-direction:row;align-items:center;padding:9px 14px;border-radius:999px;gap:6px}.tx-quick-c .tx-tile small{display:none}.tx-quick-c .tx-tile .e{font-size:17px}.tx-quick-c .tx-h{font-size:16px;margin-bottom:10px}.tx-quick-c{padding:16px 20px!important}',
'.tx-tile.on{background:var(--soft);box-shadow:inset 0 0 0 2px var(--pri)}',
'.tx-recent{display:flex;gap:6px;flex-wrap:wrap;margin-top:12px}.tx-chip{height:32px;padding:0 12px;border-radius:999px;background:var(--bg);font-size:13px;font-weight:600;color:var(--sub)!important;white-space:nowrap}.tx-chip:hover{background:#e5e8eb}.tx-chip.on{background:var(--ink);color:#fff!important}',
/* 담은 모델 카드 */
'.tx-empty{display:flex;flex-direction:column;align-items:center;gap:10px;padding:34px 10px;border:2px dashed var(--line);border-radius:18px;color:var(--mute);font-size:14px;text-align:center}',
'.tx-item{position:relative;display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;padding:16px 0;border-top:1px solid var(--line);animation:txIn .3s ease}',
'.tx-item:first-of-type{border-top:0;padding-top:4px}',
'.tx-item.flash{animation:txFlash 1.4s ease}',
'@keyframes txIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}',
'@keyframes txFlash{0%{background:#e8f3ff}100%{background:transparent}}',
'.tx-th{width:64px;height:64px;border-radius:16px;background:var(--bg);display:grid;place-items:center;font-size:28px;overflow:hidden}.tx-th img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}',
'.tx-nm b{font-size:16px;font-weight:800;letter-spacing:-.3px}.tx-nm .n{font-size:13px;color:var(--sub);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.tx-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:8px}.tx-tag{font-size:11.5px;font-weight:700;padding:3px 8px;border-radius:7px;background:var(--bg);color:var(--sub)}.tx-tag.b{background:var(--soft);color:var(--pri-d)}.tx-tag.o{background:#fff4e5;color:#c25e00}.tx-tag.g{background:#e6f8ef;color:#008a50}',
'.tx-pr{text-align:right;white-space:nowrap}.tx-pr s{display:block;font-size:12.5px;color:var(--mute)}.tx-pr b{font-size:19px;font-weight:800;letter-spacing:-.4px}.tx-pr small{display:block;font-size:11.5px;color:var(--mute);margin-top:2px}',
'.tx-ops{grid-column:2/4;display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px}',
'.tx-mini{display:inline-flex;background:var(--bg);border-radius:10px;padding:2px}.tx-mini button{padding:5px 9px;border-radius:8px;font-size:12.5px;font-weight:600;color:var(--sub)}.tx-mini button.on{background:#fff;color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.1)}',
'.tx-ol{font-size:12.5px;font-weight:700;color:var(--mute);margin-right:-6px}',
'.tx-ops .lk{font-size:13px;font-weight:600;color:var(--sub)!important;text-decoration:none}.tx-ops .lk:hover{color:var(--pri)!important}.tx-ops .sp{flex:1}',
'.tx-x{width:30px;height:30px;border-radius:9px;color:var(--mute)!important;font-size:14px}.tx-x:hover{background:#ffeef0;color:var(--red)!important}',
/* 진행 막대 (스마트 패키지) */
'.tx-prog{margin-top:14px;padding:14px 16px;border-radius:16px;background:linear-gradient(180deg,#fffaf0,#fff6e6)}',
'.tx-prog .t{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;font-weight:700}.tx-prog .t em{font-style:normal;color:#c25e00}',
'.tx-bar{position:relative;height:8px;border-radius:99px;background:#ffe7c2;margin:10px 0 6px;overflow:hidden}.tx-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:linear-gradient(90deg,#ffb020,#ff7a00);transition:width .5s cubic-bezier(.2,.8,.2,1)}',
'.tx-prog .s{font-size:12.5px;color:#8a5a00}',
/* 제휴카드 지갑 */
'.tx-usage{display:flex;align-items:center;gap:14px;margin-bottom:14px}.tx-usage .v{min-width:92px;font-size:15px;font-weight:800}',
'.tx-usage input[type=range]{flex:1;accent-color:var(--pri);height:24px}',
'.tx-sw{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;color:var(--sub);cursor:pointer;white-space:nowrap}.tx-sw input{accent-color:var(--pri)}',
'.tx-wallet{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:4px 2px 10px;margin:0 -2px;scrollbar-width:thin}',
'.tx-cc{scroll-snap-align:start;flex:0 0 214px;border-radius:18px;padding:14px;background:var(--bg);text-align:left;display:flex;flex-direction:column;gap:8px;transition:transform .15s,box-shadow .15s;position:relative}',
'.tx-cc:hover{transform:translateY(-3px)}.tx-cc.on{background:#fff;box-shadow:0 0 0 2px var(--pri),0 10px 24px rgba(49,130,246,.18)}',
'.tx-cc .im{height:84px;display:flex;align-items:center;justify-content:center}.tx-cc .im img{max-height:84px;max-width:100%;border-radius:8px;box-shadow:0 6px 14px rgba(0,0,0,.18)}',
'.tx-cc .nm{font-size:13px;font-weight:700;line-height:1.3;min-height:34px}.tx-cc .v{font-size:20px;font-weight:800;color:var(--pri-d);letter-spacing:-.4px}.tx-cc .v.z{font-size:14px;color:var(--mute)}.tx-cc small{font-size:11.5px;color:var(--mute)}',
'.tx-cc .bst{position:absolute;top:10px;left:10px;font-size:10.5px;font-weight:800;color:#fff;background:var(--red);padding:3px 7px;border-radius:6px;z-index:1}',
'.tx-cc .ap{position:absolute;top:10px;right:10px;font-size:11px;font-weight:800;color:#fff;background:var(--pri);padding:3px 8px;border-radius:6px}',
'.tx-cnote{font-size:12.5px;color:var(--mute);line-height:1.5;margin-top:4px}',
/* 일시불 */
'.tx-lrow{display:grid;grid-template-columns:52px minmax(0,1fr) 150px 110px 30px;gap:12px;align-items:center;padding:12px 0;border-top:1px solid var(--line);animation:txIn .3s ease}',
'.tx-lrow .tx-th{width:52px;height:52px;border-radius:14px;font-size:22px}',
'.tx-in{display:flex;align-items:center;height:38px;border-radius:11px;background:var(--bg);padding:0 10px;gap:4px}.tx-in:focus-within{box-shadow:0 0 0 2px var(--pri);background:#fff}',
'.tx-in input{flex:1;min-width:0;border:0!important;background:transparent!important;outline:0;font:700 14.5px inherit;text-align:right;color:var(--ink);padding:0!important;box-shadow:none!important;height:auto!important;min-height:0!important}.tx-in em{font-style:normal;font-size:12.5px;color:var(--mute)}',
'.tx-in.ov{background:#fff8e6}.tx-lrow .f{text-align:right;font-weight:800;font-size:15.5px;white-space:nowrap}.tx-lrow .f small{display:block;font-size:11.5px;font-weight:600;color:var(--red)}',
'.tx-ben{display:flex;flex-direction:column;gap:2px;margin-top:14px;padding:12px 14px;border-radius:16px;background:var(--bg)}',
'.tx-ben>div{display:flex;align-items:center;gap:10px;font-size:13.5px;padding:4px 0}.tx-ben>div>span{flex:1;color:var(--sub)}.tx-ben .tx-in{height:32px;width:140px;background:#fff}.tx-ben a{font-size:12px;color:var(--pri)}',
'.tx-tvp{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px;padding:12px 14px;border-radius:16px;background:#f3f0ff;font-size:13px}',
'.tx-tvp b{font-weight:800;margin-right:4px}.tx-tvp .tx-chip:not(.on){background:#fff}',
/* 영수증 */
'.tx-side{position:relative}.tx-rcpt{position:sticky;top:76px;border-radius:26px;padding:22px;color:#fff;background:radial-gradient(120% 80% at 100% 0%,rgba(49,130,246,.5),rgba(49,130,246,0) 55%),radial-gradient(90% 60% at 0% 100%,rgba(140,90,255,.28),rgba(140,90,255,0) 60%),#141a23;box-shadow:0 20px 50px rgba(20,26,35,.25);max-height:calc(100vh - 96px);overflow:auto;scrollbar-width:none}',
'.tx-rcpt::-webkit-scrollbar{display:none}',
'.tx-rh{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.6);font-weight:600}.tx-rh b{color:#fff;font-size:15px;font-weight:800}.tx-rh .sp{flex:1}',
'.tx-rh .x{display:none;width:32px;height:32px;border-radius:10px;background:rgba(255,255,255,.1);color:#fff}',
'.tx-rseg{display:flex;background:rgba(255,255,255,.08);border-radius:12px;padding:3px;margin:16px 0 4px}.tx-rseg button{flex:1;padding:7px;border-radius:9px;font-size:13px;font-weight:700;color:rgba(255,255,255,.6)!important}.tx-rseg button.on{background:rgba(255,255,255,.16);color:#fff!important}',
'.tx-hero{padding:10px 2px 4px}.tx-hero .c{font-size:13px;color:rgba(255,255,255,.65)}.tx-hero .n{font-size:40px;font-weight:800;letter-spacing:-1.4px;line-height:1.15;margin:4px 0}.tx-hero .s{font-size:13px;color:rgba(255,255,255,.6)}.tx-hero .s b{color:#6ee7b7}',
'.tx-tl{margin:14px 0 4px}.tx-tl .bar{display:flex;gap:3px;height:10px}.tx-tl .bar i{border-radius:99px;background:#3182f6}.tx-tl .bar i:nth-child(2){background:#8b5cf6}.tx-tl .bar i:nth-child(3){background:#22c55e}.tx-tl .bar i:nth-child(4){background:#f59e0b}',
'.tx-tl .lg{display:flex;flex-wrap:wrap;gap:4px 12px;margin-top:8px;font-size:12px;color:rgba(255,255,255,.65)}.tx-tl .lg b{color:#fff}',
'.tx-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}',
'.tx-g{border-radius:16px;padding:12px 13px;background:rgba(255,255,255,.07)}.tx-g>span{display:block;font-size:11.5px;color:rgba(255,255,255,.58);font-weight:600}.tx-g b{display:block;font-size:16.5px;font-weight:800;margin-top:3px;letter-spacing:-.3px}',
'.tx-g.m b{color:#ffb4bb}.tx-g.p b{color:#6ee7b7}.tx-g.w{grid-column:1/3}',
'.tx-det{margin-top:12px;border-radius:16px;background:rgba(255,255,255,.05)}.tx-det summary{list-style:none;cursor:pointer;padding:12px 14px;font-size:13px;font-weight:700;color:rgba(255,255,255,.75)}.tx-det summary::-webkit-details-marker{display:none}.tx-det summary:after{content:" ▾"}.tx-det[open] summary:after{content:" ▴"}',
'.tx-det .rw{display:flex;justify-content:space-between;gap:10px;padding:5px 14px;font-size:13px;color:rgba(255,255,255,.75)}.tx-det .rw b{color:#fff;font-weight:700;white-space:nowrap}.tx-det .rw.m b{color:#ffb4bb}.tx-det .rw.p b{color:#6ee7b7}.tx-det .hd{padding:10px 14px 2px;font-size:11.5px;font-weight:800;color:rgba(255,255,255,.45);letter-spacing:.3px}.tx-det .end{height:10px}',
'.tx-lb{margin-top:14px;border-radius:18px;padding:14px;background:rgba(255,255,255,.07)}.tx-lb .c{font-size:12.5px;color:rgba(255,255,255,.6);font-weight:600}.tx-lb .n{font-size:28px;font-weight:800;letter-spacing:-1px;margin:2px 0}.tx-lb .s{font-size:12.5px;color:rgba(255,255,255,.6)}',
'.tx-tot{margin-top:12px;display:flex;justify-content:space-between;align-items:baseline;padding:14px;border-radius:16px;background:#fff;color:var(--ink)}.tx-tot span{font-size:13px;font-weight:700;color:var(--sub)}.tx-tot b{font-size:22px;font-weight:800}',
'.tx-act{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:16px}.tx-act button{height:44px;border-radius:13px;background:rgba(255,255,255,.1);color:#fff!important;font-size:13.5px;font-weight:700}.tx-act button:hover{background:rgba(255,255,255,.18)}',
'.tx-act .big{grid-column:1/3;height:50px;background:#3182f6;font-size:15px}.tx-act .big:hover{background:#1b64da}',
'.tx-rnote{margin-top:12px;font-size:11.5px;color:rgba(255,255,255,.42);line-height:1.5}',
'.tx-r0{padding:26px 4px 10px;text-align:center;color:rgba(255,255,255,.55);font-size:14px;line-height:1.6}.tx-r0 .n{font-size:40px;font-weight:800;color:#fff;letter-spacing:-1.4px}',
/* 커맨드 검색 */
'.tx-scrim{position:fixed;inset:0;background:rgba(15,20,28,.42);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px);z-index:80;opacity:0;pointer-events:none;transition:opacity .2s}.tx-scrim.on{opacity:1;pointer-events:auto}',
'.tx-pal{position:fixed;left:50%;top:9vh;transform:translate(-50%,-8px) scale(.98);width:min(720px,calc(100vw - 32px));max-height:76vh;display:flex;flex-direction:column;background:#fff;border-radius:22px;box-shadow:0 30px 80px rgba(0,0,0,.3);z-index:90;opacity:0;pointer-events:none;transition:opacity .16s,transform .16s;overflow:hidden}',
'.tx-pal.on{opacity:1;pointer-events:auto;transform:translate(-50%,0) scale(1)}',
'.tx-pi{display:flex;align-items:center;gap:10px;padding:16px 18px;border-bottom:1px solid var(--line)}.tx-pi input{flex:1;border:0!important;outline:0;font:600 18px inherit;color:var(--ink);background:transparent!important;box-shadow:none!important;padding:0!important;min-height:0!important;height:auto!important}',
'.tx-ptab{display:flex;gap:6px;padding:10px 18px 0;flex-wrap:wrap}',
'.tx-pcats{display:flex;gap:6px;padding:10px 18px;overflow-x:auto;scrollbar-width:none;flex:none}.tx-pcats::-webkit-scrollbar{display:none}',
'.tx-pl{overflow:auto;padding:4px 10px 12px;flex:1}.tx-pg{padding:12px 10px 6px;font-size:12px;font-weight:800;color:var(--mute)}',
'.tx-pr2{display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:12px;text-align:left}.tx-pr2.hl,.tx-pr2:hover{background:var(--bg)}',
'.tx-pr2 .e{width:40px;height:40px;flex:none;border-radius:11px;background:var(--bg);display:grid;place-items:center;font-size:19px}.tx-pr2.hl .e{background:#fff}',
'.tx-pr2 .m{flex:1;min-width:0}.tx-pr2 .m b{display:block;font-size:15px;font-weight:700}.tx-pr2 .m small{display:block;font-size:12.5px;color:var(--mute);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
'.tx-pr2 .r{text-align:right;font-size:13.5px;font-weight:700;white-space:nowrap}.tx-pr2 .r small{display:block;font-size:11.5px;color:var(--mute);font-weight:600}',
'.tx-rk{font-size:10.5px;font-weight:800;color:#c25e00;background:#fff4e5;padding:2px 6px;border-radius:5px;margin-left:6px;vertical-align:2px}',
'.tx-pf{display:flex;gap:14px;padding:10px 18px;border-top:1px solid var(--line);font-size:12px;color:var(--mute)}',
'.tx-pmsg{padding:30px;text-align:center;color:var(--mute);font-size:14px}',
/* 바텀시트 (조건 고르기) */
'.tx-sheet{position:fixed;right:0;top:0;bottom:0;width:min(480px,100vw);background:#fff;z-index:95;box-shadow:-20px 0 60px rgba(0,0,0,.2);transform:translateX(105%);transition:transform .28s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column}',
'.tx-sheet.on{transform:none}.tx-grab{display:none}',
'.tx-sh{display:flex;gap:14px;align-items:center;padding:22px 22px 16px}.tx-sh .tx-th{width:72px;height:72px}.tx-sh b{font-size:19px;font-weight:800;display:block}.tx-sh small{display:block;font-size:13px;color:var(--sub);margin-top:2px}.tx-sh .x{margin-left:auto;align-self:flex-start;width:36px;height:36px;border-radius:11px;background:var(--bg)}',
'.tx-sb{flex:1;overflow:auto;padding:0 22px 20px}.tx-sl{font-size:13px;font-weight:800;color:var(--sub);margin:18px 0 8px}',
'.tx-opts{display:flex;flex-wrap:wrap;gap:8px}.tx-opt{min-height:46px;padding:8px 14px;border-radius:14px;background:var(--bg);text-align:left;font-size:14px;font-weight:700;display:flex;flex-direction:column;justify-content:center}',
'.tx-opt small{font-size:12px;font-weight:600;color:var(--mute);margin-top:1px}.tx-opt.on{background:var(--soft);box-shadow:inset 0 0 0 2px var(--pri);color:var(--pri-d)}.tx-opt.on small{color:var(--pri)}',
'.tx-sf{padding:14px 22px calc(14px + env(safe-area-inset-bottom));border-top:1px solid var(--line);background:#fff}',
'.tx-sp{display:flex;align-items:baseline;justify-content:space-between;margin-bottom:12px}.tx-sp span{font-size:13px;color:var(--sub)}.tx-sp b{font-size:26px;font-weight:800;letter-spacing:-.6px}.tx-sp em{font-style:normal;font-size:14px;color:var(--pri);font-weight:800;margin-left:6px}',
'.tx-sf .row{display:flex;gap:8px}.tx-sf .row .tx-btn{flex:1;height:52px;font-size:15.5px;border-radius:15px}',
'.tx-snote{font-size:12px;color:var(--mute);margin-top:8px;line-height:1.5}',
/* 모바일 */
'.tx-isl{display:none}',
'@media (max-width:1100px){.tx-body{grid-template-columns:minmax(0,1fr) 360px;padding:16px}.tx-top{padding:10px 16px}.tx-logo i{display:none}}',
'@media (max-width:860px){',
' .tx-top{flex-wrap:wrap;gap:8px;padding:8px 12px}#txMe{display:none}.tx-tr{gap:0}.tx-logo{font-size:15.5px}.tx-srch{order:5;flex-basis:100%;max-width:none;height:46px}.tx-srch kbd{display:none}.tx-tr{margin-left:auto}.tx-old,.tx-ib.rs{display:none}.tx-top .tx-seg button{padding:6px 9px;font-size:12.5px}',
' .tx-menu{right:12px;top:52px}',
' .tx-body{display:block;padding:12px 12px 120px}.tx-main{gap:12px}.tx-blk{padding:18px 16px;border-radius:20px}.tx-cond{padding:12px 14px}.tx-cond .per{margin-left:0}',
' .tx-cond>div{flex-wrap:wrap;gap:6px}.tx-cond .k{flex-basis:100%}.tx-cond .tx-seg{width:100%;display:flex}.tx-cond .tx-seg button{flex:1;padding:8px 4px}',
' .tx-item{grid-template-columns:52px minmax(0,1fr) auto;gap:10px}.tx-th{width:52px;height:52px}.tx-ops{grid-column:1/4}',
' .tx-lrow{grid-template-columns:44px minmax(0,1fr) 30px;gap:8px 10px}.tx-lrow .tx-th{width:44px;height:44px}.tx-lrow .tx-in{grid-column:2/3}.tx-lrow .f{grid-column:2/4;text-align:left}.tx-lrow .tx-x{grid-row:1;grid-column:3}',
' .tx-cc{flex-basis:72%}',
' .tx-side{position:static}.tx-rcpt{position:fixed;left:0;right:0;bottom:0;top:auto;border-radius:26px 26px 0 0;max-height:88vh;z-index:96;transform:translateY(105%);transition:transform .3s cubic-bezier(.2,.8,.2,1);padding:12px 18px calc(18px + env(safe-area-inset-bottom))}',
' body.tx-ro .tx-rcpt{transform:none}.tx-rh .x{display:block}.tx-rcpt:before{content:"";display:block;width:40px;height:5px;border-radius:9px;background:rgba(255,255,255,.25);margin:0 auto 10px}',
' .tx-isl{display:flex;position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:70;align-items:center;gap:12px;padding:10px 10px 10px 18px;border-radius:22px;color:#fff;background:rgba(20,26,35,.92);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);box-shadow:0 12px 30px rgba(0,0,0,.28)}',
' .tx-isl .l{flex:1;min-width:0}.tx-isl small{display:block;font-size:11.5px;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.tx-isl b{font-size:20px;font-weight:800;letter-spacing:-.5px}',
' .tx-isl button{height:44px;padding:0 16px;border-radius:15px;background:#3182f6;color:#fff!important;font-weight:800;font-size:14px}',
' .tx-pal{top:0;left:0;transform:translateY(12px);width:100vw;max-height:none;height:100%;border-radius:0}.tx-pal.on{transform:none}',
' .tx-sheet{top:auto;left:0;right:0;width:100vw;max-height:90vh;border-radius:24px 24px 0 0;transform:translateY(105%)}.tx-sheet.on{transform:none}.tx-grab{display:block;width:40px;height:5px;border-radius:9px;background:#d1d6db;margin:10px auto 0}',
' .tx-sh{padding:14px 18px 10px}.tx-sb{padding:0 18px 16px}.tx-sf{padding:12px 18px calc(12px + env(safe-area-inset-bottom))}',
' .rc-peek{bottom:96px!important}',
'}',
'@media (prefers-reduced-motion:reduce){#tx *{animation:none!important;transition:none!important}}'
].join('\n');
document.head.appendChild(css);

/* ---------- 뼈대 ---------- */
var root=document.createElement('div');root.id='tx';
root.innerHTML='<header class="tx-top">'
  +'<div class="tx-logo">AI 구독 계산기<i>새 화면 시안</i></div>'
  +'<div class="tx-seg" id="txBrand"><button class="on" data-b="ss">삼성</button><button data-b="lg">LG</button><button data-b="ck">쿠쿠</button></div>'
  +'<button class="tx-srch" id="txSrch" type="button"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>모델명 · 품목으로 찾기</span><kbd>⌘K</kbd></button>'
  +'<div class="tx-tr"><button class="tx-ib" id="txTools" type="button">도구 ▾</button><button class="tx-ib" id="txMe" type="button"></button><button class="tx-ib rs" id="txReset" type="button">초기화</button><a class="tx-old" id="txOld" href="#">기존 화면</a></div>'
  +'<div class="tx-menu" id="txMenu"></div></header>'
  +'<div class="tx-body"><main class="tx-main">'
  +'<section class="tx-cond" id="txCond"></section><div id="txNudge"></div>'
  +'<section class="tx-blk" id="txQuick"></section><section class="tx-blk" id="txCart"></section><section class="tx-blk" id="txLump"></section><section class="tx-blk" id="txCards"></section>'
  +'</main><aside class="tx-side"><section class="tx-rcpt" id="txR" aria-label="견적"></section></aside></div>'
  +'<div class="tx-isl" id="txIsl"></div><div class="tx-scrim" id="txScrim"></div>'
  +'<div class="tx-pal" id="txPal" role="dialog" aria-label="모델 찾기"><div class="tx-pi"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#8b95a1" stroke-width="2.4"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input id="txPq" type="text" autocomplete="off" placeholder="모델명 · 품목 · 줄임말 (예: 비스포크 4도어, 김냉, KQ65)"><kbd>Esc</kbd></div><div class="tx-ptab" id="txPtab"></div><div class="tx-pcats" id="txPcats"></div><div class="tx-pl" id="txPl"></div><div class="tx-pf"><span>↑↓ 이동</span><span>Enter 고르기</span><span>Esc 닫기</span></div></div>'
  +'<div class="tx-sheet" id="txSheet" role="dialog" aria-label="구독 조건 고르기"></div>';
document.body.insertBefore(root,document.body.firstChild);
document.body.classList.add('tx');
var tb=document.querySelector('.testbar');if(tb)document.body.insertBefore(tb,root);

/* ---------- 공통 ---------- */
function thumb(code,cat){var o=INFO[code];if(o&&o.st==='ok'&&o.img)return '<div class="tx-th"><img src="'+esc(o.img)+'" alt="" loading="lazy"></div>';return '<div class="tx-th">'+(CAT_IC[cat]||'📦')+'</div>';}
function pname(code,fb){var o=INFO[code];return o&&o.st==='ok'&&o.name?o.name:fb;}
function rankOf(code){try{var R=ssRankMap()[code];return R&&R[0]<=10?R[0]:0;}catch(e){return 0;}}
function proxy(sel){var e=document.querySelector(sel);if(e)e.click();}
function polPer(){var e=$('#polPer');return e?e.textContent:'';}

/* 구독 숫자: 계산기 render()가 만든 S._feel 과 엔진 함수 결과를 모아서 보여 주기만 함 */
function subNums(){var items=calcItems(),n=items.length;if(!n)return null;var F=S._feel||{};
  var card=CARDS.filter(function(c){return c.id===S.card;})[0],cs=null;
  if(S.multi&&S._mc){card=S._mc.card;cs=S._mc.cs;}else if(card)cs=cardSchedule(card,items,S.usage,S.promo);
  var sum=function(k){return items.reduce(function(a,i){return a+i[k];},0);};
  var first=cs&&cs.months.length?cs.months[0]:null,firstCard=first?first.b+first.p:0,cardTot=cs?cs.baseSum+cs.promoSum:0,extra=cs?cs.extra:0;
  var PK=pkgCalc(items),recPts=sum('recPt'),winPts=sum('winPt'),allPts=F.pts||0;
  var sched;if(cs&&cs.tier)sched=cs.months;else{sched=[];for(var m=1;m<=F.N;m++)sched.push({m:m,pay:items.reduce(function(a,i){return a+(m<=i.N?i.mon2:0);},0),b:0,p:0});}
  var segs=[];sched.forEach(function(x){var nt=x.pay-x.b-x.p,l=segs[segs.length-1];if(l&&l.net===nt)l.to=x.m;else segs.push({from:x.m,to:x.m,net:nt});});
  return {items:items,n:n,F:F,card:card,cs:cs,hasCard:!!(card&&cs&&cs.tier),mon:sum('mon'),mon1:sum('mon1'),mon2:sum('mon2'),pre:sum('P'),disc:sum('disc'),T:sum('T'),firstCard:firstCard,cardTot:cardTot,extra:extra,
    PK:PK,recPts:recPts,winPts:winPts,allPts:allPts,basePts:allPts-recPts-winPts-PK.pts,segs:segs,totPay:items.reduce(function(a,i){return a+i.mon2*i.N+i.P;},0)};}
function lumpNums(){return S.buy!=='sub'&&(S.lumps||[]).length?lumpCalcAll():null;}

/* 숫자 굴리기 */
function roll(){$$('#tx [data-cnt]').forEach(function(el){var k=el.dataset.cnt,to=+el.dataset.v,fr=TX.prev[k];TX.prev[k]=to;var pre=el.dataset.pre||'',suf=el.dataset.suf==null?'원':el.dataset.suf;
  var f=function(v){return pre+Math.round(v).toLocaleString('ko-KR')+suf;};
  if(RM||fr==null||fr===to){el.textContent=f(to);return;}var t0=performance.now(),d=480;
  (function st(t){var p=Math.min(1,(t-t0)/d),e=1-Math.pow(1-p,3);el.textContent=f(fr+(to-fr)*e);if(p<1)requestAnimationFrame(st);})(t0);});}
function cnt(k,v,pre,suf){return '<span data-cnt="'+k+'" data-v="'+Math.round(v)+'"'+(pre?' data-pre="'+pre+'"':'')+(suf!=null?' data-suf="'+suf+'"':'')+'>'+(pre||'')+Math.round(v).toLocaleString('ko-KR')+(suf==null?'원':suf)+'</span>';}

/* ---------- 상단 ---------- */
function paintTop(){var me=typeof meGet==='function'?meGet():null;$('#txMe').textContent=me&&me.name?(me.br?me.br+' ':'')+me.name:'사번';}
var TOOLS=[['#careTab','🛠','케어 가이드'],['#rankTab','🛒','구독 판매순위'],['#specTab','📋','스펙 비교'],['#cmpTab','💰','가격 비교'],['#bestBtn','🧮','최저 조합 찾기'],['#cmpSubBtn','🔄','구독 비교 (일시불 → 구독)'],['#xTab','⚖️','삼성 vs LG'],['#mcTab','🔢','채번 규칙'],['#boxFab','📁','견적 보관함'],['#instBtn','📲','앱 설치']];
$('#txMenu').innerHTML=TOOLS.map(function(t){return '<button type="button" data-px="'+t[0]+'"><span>'+t[1]+'</span>'+t[2]+'</button>';}).join('');
$('#txTools').onclick=function(e){e.stopPropagation();$('#txMenu').classList.toggle('on');};
$('#txMenu').onclick=function(e){var b=e.target.closest('[data-px]');if(!b)return;$('#txMenu').classList.remove('on');var t=document.querySelector(b.dataset.px);if(t){t.style.display=t.style.display==='none'?'':t.style.display;t.click();}};
document.addEventListener('click',function(e){if(!e.target.closest('#txMenu,#txTools'))$('#txMenu').classList.remove('on');});
$('#txBrand').onclick=function(e){var b=e.target.closest('[data-b]');if(!b||b.dataset.b==='ss')return;proxy('#brandSw [data-b="'+b.dataset.b+'"]');};
$('#txMe').onclick=function(){proxy('#meBtn');};
$('#txReset').onclick=function(){reset();toast('처음부터 다시 시작해요');};
$('#txOld').onclick=function(e){e.preventDefault();try{localStorage.setItem('uiTrend','0');}catch(x){}location.href=location.pathname+location.search.replace(/([?&])ui=t\b&?/,'$1').replace(/[?&]$/,'');};
$('#txSrch').onclick=function(){palOpen();};

/* ---------- 조건 ---------- */
function seg(id,list,v){return '<div class="tx-seg" data-seg="'+id+'">'+list.map(function(x){return '<button type="button" class="'+(x[0]===v?'on':'')+'" data-v="'+x[0]+'">'+x[1]+'</button>';}).join('')+'</div>';}
function paintCond(){var b=S.buy||'sub';
  $('#txCond').innerHTML='<div><span class="k">구매 방식</span>'+seg('buy',BUYS,b)+'</div>'+(b!=='lump'?'<div><span class="k">고객 유형</span>'+seg('cust',CUSTS,S.cust)+'</div>':'')+'<span class="per">'+esc(polPer())+'</span>';
  var items=b==='lump'?[]:calcItems(),CG=comboGain(items),h='';
  if(CG)h='<div class="tx-nudge"><span class="ic">💡</span><div>지금은 <b>신규 단건</b>으로 계산 중이에요. <b>신규 결합</b>으로 바꾸면 '+(CG.mon>0?'<b>월 −'+W(CG.mon)+'</b> (계약기간 −'+W(CG.tot)+')':'')+(CG.mon>0&&CG.pts?' · ':'')+(CG.pts?'<b>스마트 패키지 +'+CG.pts.toLocaleString()+'P</b>':'')+'</div><button class="tx-btn pri" type="button" data-combo="1">바꾸기</button></div>';
  else if(b!=='lump'){var am=$('#autoMsg');if(am){var c=am.cloneNode(true);$$('div,button',c).forEach(function(x){x.remove();});h='<div class="tx-hint">'+c.innerHTML+'</div>';}}
  $('#txNudge').innerHTML=h;}
$('#txCond').onclick=function(e){var bt=e.target.closest('[data-seg] button');if(!bt)return;var g=bt.parentNode.dataset.seg,v=bt.dataset.v;
  if(g==='buy'){proxy('#buyType .chip[data-v="'+v+'"]');TX.ptab=v==='lump'?'lump':'sub';}
  if(g==='cust'){S.cust=v;setOn($('#custType'),v);render();}};

/* ---------- 빠른 담기 (품목 타일) ---------- */
function paintQuick(){var b=S.buy||'sub',has=S.cart.length||(S.buy!=='sub'&&(S.lumps||[]).length);$('#txQuick').classList.toggle('tx-quick-c',!!has);var h='<h2 class="tx-h">'+(has?'품목으로 더 담기':'무엇을 찾으세요?')+'<span class="sp"></span><small>'+(has?'':'품목을 누르면 바로 골라요 · 검색은 ⌘K 또는 /')+'</small></h2><div class="tx-bento">';
  if(b!=='lump'){var cnt2={};MODELS.forEach(function(m){var c=catOf(m);cnt2[c]=(cnt2[c]||0)+1;});
    h+=D.cats.filter(function(c){return cnt2[c];}).map(function(c){return '<button class="tx-tile" type="button" data-qc="'+esc(c)+'"><span class="e">'+(CAT_IC[c]||'📦')+'</span><b>'+esc(c)+'</b><small>'+cnt2[c]+'개 모델</small></button>';}).join('');}
  else{var C=lCatItems();h+=LCAT_ORDER.concat(Object.keys(C).filter(function(c){return LCAT_ORDER.indexOf(c)<0;})).filter(function(c){return C[c];}).map(function(c){return '<button class="tx-tile" type="button" data-qc="'+esc(c)+'"><span class="e">'+(CAT_IC[c]||CAT_IC[c.replace('로봇','')]||'🛒')+'</span><b>'+esc(c)+'</b><small>'+C[c].length+'개 · 일시불</small></button>';}).join('');}
  h+='</div>';
  var R=recentList(),F=favList();if(b!=='lump'&&!has&&(R.length||F.length))h+='<div class="tx-recent">'+F.map(function(c){return '<button class="tx-chip" type="button" data-qm="'+esc(c)+'">⭐ '+esc(c)+'</button>';}).join('')+R.filter(function(c){return F.indexOf(c)<0;}).slice(0,8).map(function(c){return '<button class="tx-chip" type="button" data-qm="'+esc(c)+'">🕘 '+esc(c)+'</button>';}).join('')+'</div>';
  $('#txQuick').innerHTML=h;}
$('#txQuick').onclick=function(e){var c=e.target.closest('[data-qc]');if(c){palOpen(c.dataset.qc,S.buy==='lump'?'lump':'sub');return;}var m=e.target.closest('[data-qm]');if(m)sheetOpen(m.dataset.qm);};

/* ---------- 담은 구독 모델 ---------- */
function progHtml(PK,lump){var tiers=lump?((LD.smartPkg||{}).tiers||{}):PKG.tiers,max=lump?21:PKG.tiers.length-1,get=function(k){return lump?(tiers[String(k)]||0):(tiers[k]||0);};
  var n=Math.min(PK.n,max),pct=Math.round(Math.max(0,n)/max*100),nxt=n<max?(lump?PK.nextGain:PK.nextGain):0,u=lump?function(v){return '−'+man(v)+'원';}:function(v){return '+'+man(v)+'P';};
  return '<div class="tx-prog"><div class="t"><span>🎁 '+(lump?'일시불 다품목 · 스마트 패키지':esc(PKG.name))+' · '+PK.n+'품목'+(PK.bonus.length?' + '+PK.bonus.length+'대':'')+'</span><em>'+(PK.pts?u(PK.pts):(lump&&!PK.five?'5대 카드만':'2품목부터'))+'</em></div>'
    +'<div class="tx-bar"><i style="width:'+pct+'%"></i></div><div class="s">'+(n<max&&nxt>0?'1품목 더 담으면 <b>'+u(nxt)+'</b> 더 · '+(n+1)+'품목 '+u(get(Math.max(2,n+1))):n>=max?'최대 구간이에요':'')+(PK.dup?' · 같은 품목 '+PK.dup+'대는 품목 수에서 빠짐':'')+(PK.skip.length?' · 대상 아님: '+PK.skip.map(esc).join(', '):'')+'</div></div>';}
function paintCart(){var el=$('#txCart');if(S.buy==='lump'){el.style.display='none';return;}el.style.display='';
  var items=calcItems(),h='<h2 class="tx-h">구독으로 담은 모델 <small>'+(items.length?items.length+'개':'')+'</small><span class="sp"></span><button class="tx-btn gh" type="button" data-pal="1">+ 모델 추가</button></h2>';
  if(!items.length)h+='<div class="tx-empty"><div style="font-size:30px">🛒</div><div>아직 담은 모델이 없어요<br><b style="color:#191f28">⌘K</b> 또는 위 품목을 눌러 찾아 보세요</div></div>';
  h+=items.map(function(it,i){var pm=it.pm;
    return '<div class="tx-item'+(TX.flash===i?' flash':'')+'">'+thumb(it.code,it.cat)+'<div class="tx-nm" style="min-width:0"><b>'+esc(it.code)+'</b><div class="n">'+esc(pname(it.code,it.cat+' · '+it.sub))+'</div>'
      +'<div class="tx-tags"><span class="tx-tag">'+it.y+'년</span><span class="tx-tag">'+esc(it.type)+'</span>'+it.parts.map(function(p){return '<span class="tx-tag '+(p[0]==='선납할인'?'o':'b')+'">'+p[0]+' '+pct(p[1])+'</span>';}).join('')
      +(!promoOff()&&(pm.fest||pm.fin)?'<span class="tx-tag g">'+(it.winOn?'🏆 '+PN+' '+pm.fin:BN+' '+pm.fest)+'개월'+(it.isMax?'':' · 최장 계약만')+'</span>':'')+'</div></div>'
      +'<div class="tx-pr">'+(it.mon2<it.mon?'<s>월 '+W(it.mon)+'</s>':'')+'<b>월 '+W(it.mon2)+'</b>'+(it.P?'<small>선납금 '+W(it.P)+'</small>':'<small>'+it.N+'개월</small>')+'</div>'
      +'<div class="tx-ops"><span class="tx-ol">선납</span><span class="tx-mini" data-pre="'+i+'">'+preOpts(it.cat).map(function(v){return '<button type="button" class="'+(it.pre===v?'on':'')+'" data-v="'+v+'">'+(v?v+'%':'안 함')+'</button>';}).join('')+'</span>'
      +(!promoOff()&&pm.fin&&promoLive()?'<label class="tx-sw"><input type="checkbox" data-win="'+i+'" '+(it.win?'checked':'')+'>🏆 '+esc(PN)+'</label>':'')
      +'<span class="sp"></span><a class="lk" href="#" data-ed="'+i+'">✎ 조건 바꾸기</a><a class="lk" href="#" data-care="'+esc(careKey(it.cat,it.sub))+'">🛠 케어</a><a class="lk" target="_blank" rel="noopener" href="'+stockUrl(it.code)+'">재고 ↗</a><button class="tx-x" type="button" data-del="'+i+'" aria-label="빼기">✕</button></div></div>';}).join('');
  var PK=pkgCalc(items);if(PK.on&&items.length)h+=progHtml(PK,false);
  el.innerHTML=h;TX.flash=null;}
$('#txCart').addEventListener('click',function(e){var t;
  if((t=e.target.closest('[data-pal]'))){palOpen();return;}
  if((t=e.target.closest('[data-pre] button'))){var i=+t.parentNode.dataset.pre;S.cart[i].pre=+t.dataset.v;render();return;}
  if((t=e.target.closest('[data-del]'))){S.cart.splice(+t.dataset.del,1);S.cmpY=null;render();return;}
  if((t=e.target.closest('[data-ed]'))){e.preventDefault();var it=S.cart[+t.dataset.ed];if(it)sheetOpen(it.code,+t.dataset.ed);return;}
  if((t=e.target.closest('[data-care]'))){e.preventDefault();careOpen(t.dataset.care);}});
$('#txCart').addEventListener('change',function(e){var t=e.target;if(t.dataset.win!=null){S.cart[+t.dataset.win].win=t.checked;render();}});

/* ---------- 제휴카드 지갑 ---------- */
function paintCards(){var el=$('#txCards');if(S.buy==='lump'){el.style.display='none';return;}el.style.display='';
  var items=calcItems(),n=items.length,ui=USAGES.indexOf(S.usage);if(ui<0)ui=4;
  var h='<h2 class="tx-h">💳 구독 제휴카드<span class="sp"></span><label class="tx-sw"><input type="checkbox" id="txPromo" '+(S.promo?'checked':'')+'>카드사 프로모션 포함</label></h2>';
  if(S.multi){h+='<div class="tx-cnote">카드 여러 장 나눠 결제 중이에요 ('+esc((S._mc&&S._mc.card&&S._mc.card.name)||'')+'). 나눠 결제 설정은 <a href="#" id="txOldCard">기존 화면</a>에서 바꿀 수 있어요.</div>';el.innerHTML=h;return;}
  h+='<div class="tx-usage"><span class="v">전월 '+S.usage+'만↑</span><input type="range" id="txUse" min="0" max="'+(USAGES.length-1)+'" step="1" value="'+ui+'" aria-label="전월 이용금액"><small style="color:var(--mute);white-space:nowrap">바꾸면 최적 카드 자동</small></div>';
  var list=CARDS.map(function(c){var r=cardSchedule(c,items,S.usage,S.promo),t=r.tier,f=r.months&&r.months[0]?r.months[0].b+r.months[0].p:0,tl=c.tiers[c.tiers.length-1];
    return {c:c,t:t,f:n?f:(t?t[1]+(S.promo?t[2]:0):0),tot:r.baseSum+r.promoSum+(r.extra||0),max:tl[1]+(S.promo?tl[2]:0),r:r};});
  var ranked=list.slice().sort(function(a,b){return b.tot-a.tot||b.f-a.f;}),best=ranked[0]&&ranked[0].tot>0?ranked[0].c.id:'';
  h+='<div class="tx-wallet">'+ranked.map(function(x){var c=x.c,X=SSCARD_X[c.id]||{},on=S.card===c.id;
    return '<button type="button" class="tx-cc'+(on?' on':'')+'" data-cd="'+c.id+'">'+(c.id===best&&n?'<span class="bst">BEST</span>':'')+(on?'<span class="ap">✓ 적용 중</span>':'')
      +'<div class="im">'+(X.img?'<img src="'+SSCARD_IMG+X.img+'.png" alt="" loading="lazy" onerror="this.style.display=\'none\'">':'')+'</div><div class="nm">'+esc(X.full||c.name)+'</div>'
      +(x.t?'<div class="v">월 −'+W(x.f)+'</div><small>'+(n?'계약기간 '+W(x.tot)+(x.r.extra?' (캐시백 포함)':''):x.t[0]+'만↑ 구간')+'</small>':'<div class="v z">'+c.tiers[0][0]+'만↑부터</div><small>최대 월 '+W(x.max)+'</small>')+'</button>';}).join('')+'</div>';
  var cur=CARDS.filter(function(c){return c.id===S.card;})[0];
  h+='<div class="tx-cnote">'+(cur?esc(cur.note):'카드를 누르면 바로 적용돼요. 순서는 지금 담은 모델 · 계약기간 · 전월 이용금액 기준 카드 할인 합계가 큰 순이에요.')+(cur&&cur.id==='samsung'&&n&&items.reduce(function(a,i){return a+i.mon2;},0)<70000&&S.promo&&S.usage>=70?'<br>⚠️ 월 납부액이 7만원 미만이라 삼성카드 프로모션 캐시백은 빠져요 (30만원 구간은 적용)':'')+'</div>';
  el.innerHTML=h;}
$('#txCards').addEventListener('click',function(e){var c=e.target.closest('[data-cd]');if(c){var v=c.dataset.cd;S.card=S.card===v?'none':v;if(S.card!=='none'){CXO.open=v;fuLog('card:'+v);}render();return;}
  if(e.target.id==='txOldCard'){e.preventDefault();$('#txOld').click();}});
$('#txCards').addEventListener('input',function(e){if(e.target.id==='txUse'){var v=USAGES[+e.target.value];var s=e.target.parentNode.querySelector('.v');if(s)s.textContent='전월 '+v+'만↑';}});
$('#txCards').addEventListener('change',function(e){if(e.target.id==='txUse'){S.usage=USAGES[+e.target.value];CXO.auto=1;render();}if(e.target.id==='txPromo'){S.promo=e.target.checked;var p=$('#promoOn');if(p)p.checked=S.promo;render();}});

/* ---------- 일시불 ---------- */
function paintLump(){var el=$('#txLump');if(S.buy==='sub'){el.style.display='none';return;}el.style.display='';
  var LC=lumpCalcAll(),L=LC.items,P=LC.pay,TP=LD.tvPremium||{};
  var h='<h2 class="tx-h">🛒 일시불로 담은 모델 <small>'+(L.length?L.length+'대':'')+'</small><span class="sp"></span><button class="tx-btn gh" type="button" data-pal="1">+ 일시불 모델</button></h2>';
  h+='<div style="display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;margin-bottom:12px"><span style="font-size:12.5px;font-weight:700;color:var(--mute)">결제 수단</span>'+'<div class="tx-seg" data-seg="lpay">'+LPAY.map(function(x){var off=x[0]==='payco'&&!lLive(LD.payco);return '<button type="button" class="'+(P===x[0]?'on':'')+'" data-v="'+x[0]+'"'+(off?' disabled style="opacity:.4"':'')+'>'+x[1]+'</button>';}).join('')+'</div>'
    +(P==='samsung'?'<label class="tx-sw"><input type="checkbox" data-lo="lLite" '+(S.lLite?'checked':'')+'>라이트 할부 24만↑</label><label class="tx-sw"><input type="checkbox" data-lo="lNew" '+(S.lNew?'checked':'')+'>신규 발급</label>':'')+'</div>';
  if(P==='payco')h+='<div class="tx-hint" style="margin:-4px 0 10px;color:#c2410c">⚠️ PAYCO 결제는 캐시백 적용 불가 · PAYCO 즉시 할인만 들어가요</div>';
  if(lLive(TP)&&(TP.base||[]).length){var on=(TP.base||[]).filter(function(c){return (S.lumps||[]).some(function(l){return l.code===c;});})[0];
    h+='<div class="tx-tvp"><b>📺 TV 프리미엄 세트</b><small style="color:var(--sub)">'+fmtMD(TP.start)+'~'+fmtMD(TP.end)+' · 기본 TV를 누르면 세트로 담겨요</small><span style="flex-basis:100%"></span>'
      +TP.base.map(function(c){var r=lRow(c)||{};return '<button type="button" class="tx-chip'+(c===on?' on':'')+'" data-tvp="'+esc(c)+'">'+esc(c.replace(/AEXKR$|AFXKR$/,''))+(r.p?' · '+man(r.p):'')+'</button>';}).join('')
      +'<span style="color:var(--mute)">+ 세컨드</span>'+Object.keys(TP.addon||{}).map(function(c){return '<button type="button" class="tx-chip'+(S.tvp2===c?' on':'')+'" data-tv2="'+esc(c)+'">'+esc(c.replace(/AFXKR$|AXXKR$/,''))+'</button>';}).join('')
      +Object.keys(TP.soundbar||{}).map(function(c){var ok=!on||!TP.soundbarBase||TP.soundbarBase.indexOf(on)>=0;return '<label class="tx-sw"'+(ok?'':' style="opacity:.45"')+'><input type="checkbox" data-tsb="1" '+(S.tvpSb&&ok?'checked':'')+(ok?'':' disabled')+'>사운드바 '+esc(c.replace('/KR',''))+'</label>';}).join('')+'</div>';}
  if(!L.length)h+='<div class="tx-empty"><div style="font-size:30px">🧾</div><div>일시불 모델을 담으면 판매가 · 캐시백 · 다품목 혜택이 자동으로 들어가요</div></div>';
  h+=L.map(function(it,i){var b=LC.noCB?0:it.cb-it.cbt.sc+it.at.card+it.at.s3+it.at.bs+it.at.prem+it.at.sbar;
    var tg=[];['pcb','mcb','acb','scb'].forEach(function(k){if(!LC.noCB&&it.cbt[k])tg.push('<span class="tx-tag g">'+({pcb:'제품',mcb:'월',acb:'추가',scb:'동시'})[k]+' '+man(it.cbt[k])+'</span>');});
    [['card',(LCARDKO[P]||'')+'카드'],['s3','삼세판'],['bs','BESPOKE'],['prem','프리미엄'],['sbar','사운드바']].forEach(function(x){if(!LC.noCB&&it.at[x[0]])tg.push('<span class="tx-tag b">'+x[1]+' '+man(it.at[x[0]])+'</span>');});
    if(it.spk&&it.spk!=='+3만')tg.push('<span class="tx-tag o">다품목 '+esc(it.spk)+'</span>');if(it.lite)tg.push('<span class="tx-tag o">라이트 3만</span>');
    return '<div class="tx-lrow">'+thumb(it.code,it.cat)+'<div class="tx-nm" style="min-width:0"><b style="font-size:15px">'+esc(it.code)+'</b>'+(it.sold?' <span class="tx-tag" style="color:#f04452">소진</span>':'')+'<div class="n">'+esc(it.sub||it.cat)+(it.src?' · '+esc(it.src):(it.manual?' · 직접 입력':' · 판매가 입력 필요'))+'</div><div class="tx-tags">'+tg.join('')+'</div></div>'
      +'<label class="tx-in'+(it.manual?' ov':'')+'"><input type="text" inputmode="numeric" data-k="lp'+i+'" data-lpi="'+i+'" value="'+(it.lump?it.lump.toLocaleString():'')+'" placeholder="판매가" aria-label="'+esc(it.code)+' 판매가"><em>원</em>'+(it.manual&&it.auto?'<a href="#" data-lpr="'+i+'" title="자동 금액으로">↺</a>':'')+'</label>'
      +'<div class="f">'+W((it.lump||0)-b)+(b?'<small>혜택 −'+W(b)+'</small>':'')+'</div><button class="tx-x" type="button" data-ldel="'+i+'" aria-label="빼기">✕</button></div>';}).join('');
  if(L.length){if(LC.PK.on)h+=progHtml(LC.PK,true);
    h+='<div class="tx-ben"><div style="font-weight:800;color:var(--ink)"><span style="color:var(--ink)">혜택 내역 <small style="font-weight:500;color:var(--mute)">· 금액을 눌러 고칠 수 있어요</small></span></div>'+LC.lines.filter(function(x){return x.show;}).map(function(x){return '<div><span>'+x.label+(x.ov?' <a href="#" data-lovr="'+x.k+'">↺ 기준 '+W(x.auto)+'</a>':'')+'</span><label class="tx-in'+(x.ov?' ov':'')+'"><em>−</em><input type="text" inputmode="numeric" data-k="lv'+x.k+'" data-lov="'+x.k+'" value="'+x.v.toLocaleString()+'" aria-label="'+esc(String(x.label).replace(/<[^>]+>/g,''))+'"><em>원</em></label></div>';}).join('')+'</div>'
      +'<div class="tx-hint" style="margin-top:10px">주력모델이 아닌 경우 닷컴 기준가로 세팅되니 ELIS 전산가 확인 바랍니다.</div>';}
  el.innerHTML=h;}
var numIn=function(e){var t=e.target;if(t.dataset.lpi==null&&t.dataset.lov==null)return;var v=t.value.replace(/[^0-9]/g,'');t.value=v?(+v).toLocaleString():'';};
$('#txLump').addEventListener('input',numIn);
$('#txLump').addEventListener('change',function(e){var t=e.target,v=+(String(t.value).replace(/[^0-9]/g,''))||0;
  if(t.dataset.lpi!=null){var l=S.lumps[+t.dataset.lpi];if(l){l.lump=v;l.manual=!!v;render();}return;}
  if(t.dataset.lov!=null){S.lov=S.lov||{};S.lov[t.dataset.lov]=v;fuLog('lump:edit');render();return;}
  if(t.dataset.lo){S[t.dataset.lo]=t.checked;render();return;}
  if(t.dataset.tsb){S.tvpSb=t.checked;var TP=LD.tvPremium||{},on=(TP.base||[]).filter(function(c){return (S.lumps||[]).some(function(l){return l.code===c;});})[0];if(on)tvpAdd(on);else render();}});
$('#txLump').addEventListener('click',function(e){var t;
  if((t=e.target.closest('[data-pal]'))){palOpen(null,'lump');return;}
  if((t=e.target.closest('[data-seg="lpay"] button'))){if(!t.disabled)proxy('#lPay .chip[data-v="'+t.dataset.v+'"]');return;}
  if((t=e.target.closest('[data-ldel]'))){S.lov={};S.lumps.splice(+t.dataset.ldel,1);render();return;}
  if((t=e.target.closest('[data-lpr]'))){e.preventDefault();var l=S.lumps[+t.dataset.lpr];if(l){l.manual=false;l.lump=0;render();}return;}
  if((t=e.target.closest('[data-lovr]'))){e.preventDefault();if(S.lov)delete S.lov[t.dataset.lovr];render();return;}
  if((t=e.target.closest('[data-tvp]'))){tvpAdd(t.dataset.tvp);return;}
  if((t=e.target.closest('[data-tv2]'))){S.tvp2=t.dataset.tv2;var TP=LD.tvPremium||{},on=(TP.base||[]).filter(function(c){return (S.lumps||[]).some(function(l){return l.code===c;});})[0];if(on)tvpAdd(on);else render();}});

/* ---------- 실시간 영수증 ---------- */
function paintReceipt(){var N=subNums(),LC=lumpNums(),h='',isl='';
  var cust={single:'신규 단건',combo:'신규 결합',exist:'기존 구독'}[S.cust]||'';
  h+='<div class="tx-rh"><b>맞춤 견적</b><span>'+(S.buy==='lump'?'일시불':esc(cust))+(N?' · 구독 '+N.n+'개':'')+(LC?' · 일시불 '+LC.items.length+'대':'')+'</span><span class="sp"></span><button class="x" type="button" data-rc="0" aria-label="닫기">✕</button></div>';
  if(!N&&!LC){h+='<div class="tx-r0"><div class="n">0원</div>모델을 담으면 여기서 바로 계산돼요<br><small>매달 결제 · 체감가 · 카드 · 포인트 · 일시불까지 한 번에</small></div>';
    $('#txR').innerHTML=h;$('#txIsl').innerHTML='<div class="l"><small>모델을 담아 주세요</small><b>0원</b></div><button type="button" data-pal="1">🔍 모델 찾기</button>';return;}
  if(N){var F=N.F,feel=!!S.showFeel,big=feel?F.M:F.net;
    h+='<div class="tx-rseg"><button type="button" class="'+(feel?'':'on')+'" data-feel="0">매달 결제</button><button type="button" class="'+(feel?'on':'')+'" data-feel="1">🔥 월 체감가</button></div>';
    h+='<div class="tx-hero"><div class="c">'+(feel?'선납 · 카드 · 포인트 모두 반영한 월 평균':(N.hasCard?esc(N.card.name)+' 적용 월 실 납부 (첫 달)':'할인 적용 후 월 납부액'))+'</div><div class="n">'+cnt('big',big)+'</div>'
      +'<div class="s">정상 월 '+W(N.mon)+(feel?' 대비 <b>'+Math.max(0,Math.round((1-F.M/N.mon)*100))+'% ↓</b> · 실제 매달 '+W(F.net):(N.pre?' · 선납금 '+W(N.pre)+' 별도':''))+'</div></div>';
    if(N.segs.length>1){var tot=N.segs.reduce(function(a,s){return a+s.to-s.from+1;},0);
      h+='<div class="tx-tl"><div class="bar">'+N.segs.slice(0,4).map(function(s){return '<i style="flex:'+(s.to-s.from+1)+'" title="'+s.from+'~'+s.to+'개월"></i>';}).join('')+'</div><div class="lg">'+N.segs.map(function(s){return '<span>'+s.from+'~'+s.to+'개월 <b>'+W(s.net)+'</b></span>';}).join('')+'</div></div>';}
    h+='<div class="tx-grid"><div class="tx-g"><span>정상 월 구독료</span><b>'+W(N.mon)+'</b></div><div class="tx-g m"><span>정책 할인 (월)</span><b>−'+W(N.mon-N.mon1)+'</b></div>'
      +(N.pre?'<div class="tx-g m"><span>선납 차감 (월)</span><b>−'+W(N.mon1-N.mon2)+'</b></div><div class="tx-g"><span>선납금 (계약 시)</span><b>'+W(N.pre)+'</b></div>':'')
      +(N.hasCard?'<div class="tx-g m"><span>카드 할인 (첫 달)</span><b>−'+W(N.firstCard)+'</b></div>':'<div class="tx-g"><span>제휴카드</span><b style="font-size:13.5px;color:rgba(255,255,255,.6)">선택 안 함</b></div>')
      +'<div class="tx-g p"><span>포인트 적립</span><b>'+cnt('pts',N.allPts,'+','P')+'</b></div>'
      +'<div class="tx-g w"><span>'+(F.sameN?'':'최장 ')+F.N+'개월 실부담 총액 (선납 · 카드 · 포인트 반영)</span><b>'+cnt('ft',F.T)+'</b></div></div>';
    var rw=function(l,v,c){return '<div class="rw'+(c?' '+c:'')+'"><span>'+l+'</span><b>'+v+'</b></div>';},yy=F.N%12?F.N+'개월':(F.N/12)+'년 · '+F.N+'개월';
    h+='<details class="tx-det"'+(TX.det?' open':'')+'><summary>계산 근거 보기</summary>'
      +'<div class="hd">월 구독료</div>'+rw('정상 월 구독료',W(N.mon))+rw('정책 할인 (월)','−'+W(N.mon-N.mon1),'m')+(N.pre?rw('선납 차감 (월)','−'+W(N.mon1-N.mon2),'m'):'')+rw('할인 후 월 납부액',W(N.mon2))
      +(N.hasCard?'<div class="hd">제휴카드 · '+esc(N.card.name)+'</div>'+rw('카드 월 할인 (첫 달)','−'+W(N.firstCard),'m')+rw('카드 적용 월 실 납부액',W(Math.max(0,N.mon2-N.firstCard)))+rw('계약기간 카드 할인 합계','−'+W(N.cardTot),'m')+(N.extra?rw(N.card.once?'연회비 캐시백':'런칭 캐시백','+'+W(N.extra),'p'):''):'')
      +(N.allPts?'<div class="hd">포인트</div>'+(N.basePts?rw('구독포인트 (약 '+PT_RATE+'%)','+'+N.basePts.toLocaleString()+'P','p'):'')+(N.recPts?rw(esc(BN)+' 지원','+'+N.recPts.toLocaleString()+'P','p'):'')+(N.winPts?rw('🏆 '+esc(PN)+' 지원','+'+N.winPts.toLocaleString()+'P','p'):'')
        +(N.PK.tierPts?rw('🎁 '+esc(PKG.name)+' ('+N.PK.n+'품목)','+'+N.PK.tierPts.toLocaleString()+'P','p'):'')+(N.PK.bonusPts?rw('🎁 모니터·카운터탑 추가 ('+N.PK.bonus.length+'대)','+'+N.PK.bonusPts.toLocaleString()+'P','p'):'')+rw('포인트 합계',N.allPts.toLocaleString()+'P','p'):'')
      +'<div class="hd">월 체감가 ('+(F.sameN?'':'최장 ')+yy+' 평균)</div>'+rw('할인 후 총 납부액 (선납 포함)',W(N.totPay))+(N.hasCard?rw('− 카드 할인 · 캐시백','−'+W(N.cardTot+N.extra),'m'):'')+(N.allPts?rw('− 포인트 (1P=1원)','−'+W(N.allPts),'m'):'')+rw('= 실부담 총액 ÷ '+F.N+'개월','월 '+W(F.M))
      +'<div class="hd">총액</div>'+rw('정상 총 구독료',W(N.T))+rw('정책 할인 총액','−'+W(N.disc),'m')+rw('고객 총 혜택',W(N.disc+N.cardTot+N.extra)+(N.allPts?' + '+N.allPts.toLocaleString()+'P':''),'p')+'<div class="end"></div></details>';
    isl='<div class="l"><small>구독 '+N.n+'개 · '+(feel?'🔥 월 체감가':(N.hasCard?'카드 적용 월':'월 납부액'))+(LC?' · 일시불 '+W(LC.net):'')+'</small><b>'+cnt('isl',big)+'</b></div>';}
  if(LC){h+='<div class="tx-lb"><div class="c">🛒 일시불 최종 혜택가 · '+LC.items.length+'대 · '+esc((LPAY.filter(function(x){return x[0]===LC.pay;})[0]||['',''])[1])+'</div><div class="n">'+cnt('lnet',LC.net)+'</div><div class="s">결제 '+W(LC.tot)+' − 혜택 '+W(LC.ben)+(LC.pkgV?' (다품목 '+W(LC.pkgV)+' 포함)':'')+(LC.ok?'':' · 판매가 빈 모델 '+(LC.items.length-LC.have)+'대')+'</div></div>';
    if(!N)isl='<div class="l"><small>일시불 '+LC.items.length+'대 · 최종 혜택가</small><b>'+cnt('isl',LC.net)+'</b></div>';}
  if(N&&LC)h+='<div class="tx-tot"><span>고객 총 부담<br><small style="font-weight:500">구독 '+N.F.N+'개월 실부담 + 일시불</small></span><b>'+cnt('all',N.F.T+LC.net)+'</b></div>';
  h+='<div class="tx-act"><button class="big" type="button" data-act="#viewBtn">🖥 고객에게 크게 보여 주기</button><button type="button" data-act="#printBtn">🖨 견적 인쇄</button><button type="button" data-act="cap">📸 캡처 · 카톡</button><button type="button" data-act="#saveBtn">💾 보관</button><button type="button" data-act="#copyBtn">📋 복사</button></div>'
    +'<div class="tx-rnote">금액은 기존 계산기와 같은 계산 코드로 나와요 (삼성닷컴 방식 · 공급가 기준 100원 단위). 참고용 견적 · 최종 금액은 계약 시 확인.</div>';
  $('#txR').innerHTML=h;$('#txIsl').innerHTML=isl+'<button type="button" data-rc="1">견적 보기 ▴</button>';}
$('#txR').addEventListener('click',function(e){var t;
  if((t=e.target.closest('[data-feel]'))){S.showFeel=t.dataset.feel==='1';if(S.showFeel)fuLog('feel');render();return;}
  if((t=e.target.closest('[data-rc]'))){rcOpen(false);return;}
  if((t=e.target.closest('[data-act]'))){var a=t.dataset.act;if(a==='cap'){if(!calcItems().length){toast(S.buy==='lump'?'캡처는 구독 견적만 돼요 · 인쇄를 써 주세요':'담은 모델이 없어요');return;}capSave(capDraw());return;}
    var b=document.querySelector(a);if(b){var w=b.closest('#viewRow');if(w)w.classList.add('on');b.click();}return;}});
$('#txR').addEventListener('toggle',function(e){if(e.target.classList.contains('tx-det'))TX.det=e.target.open;},true);
$('#txIsl').onclick=function(e){if(e.target.closest('[data-pal]')){palOpen();return;}if(e.target.closest('[data-rc]'))rcOpen(true);};
function rcOpen(on){document.body.classList.toggle('tx-ro',on);scrim();}

/* ---------- ⌘K 커맨드 검색 ---------- */
function palOpen(cat,tab){TX.pal=1;TX.pcat=cat||null;TX.ptab=tab||(S.buy==='lump'?'lump':'sub');if(S.buy==='sub')TX.ptab='sub';$('#txPq').value='';TX.hl=0;palPaint();$('#txPal').classList.add('on');scrim();setTimeout(function(){$('#txPq').focus();},30);fuLog('search');}
function palClose(){TX.pal=0;$('#txPal').classList.remove('on');scrim();}
function palPaint(){var q=$('#txPq').value.trim(),tab=TX.ptab,both=S.buy==='both';
  $('#txPtab').innerHTML=both?['sub','lump'].map(function(k){return '<button type="button" class="tx-chip'+(tab===k?' on':'')+'" data-pt="'+k+'">'+(k==='sub'?'구독 모델':'일시불 판매가표')+'</button>';}).join(''):'';
  var cats=tab==='sub'?D.cats.filter(function(c){return MODELS.some(function(m){return catOf(m)===c;});}):(function(){var C=lCatItems();return LCAT_ORDER.concat(Object.keys(C).filter(function(c){return LCAT_ORDER.indexOf(c)<0;})).filter(function(c){return C[c];});})();
  $('#txPcats').innerHTML=cats.map(function(c){return '<button type="button" class="tx-chip'+(TX.pcat===c?' on':'')+'" data-pc="'+esc(c)+'">'+(CAT_IC[c]||'')+' '+esc(c)+'</button>';}).join('');
  var hits=[],h='';
  if(tab==='sub'){var ms=q?smartSearch(q):(TX.pcat?MODELS.filter(function(m){return catOf(m)===TX.pcat;}):[]);if(q&&TX.pcat)ms=ms.filter(function(m){return catOf(m)===TX.pcat;});
    if(!q&&TX.pcat){ms=ms.slice().sort(function(a,b){var ra=rankOf(a[0])||99,rb=rankOf(b[0])||99;return ra-rb;});}
    ms=ms.slice(0,80);
    if(!q&&!TX.pcat){var R=favList().concat(recentList().filter(function(c){return favList().indexOf(c)<0;})).slice(0,10);ms=R.map(function(c){return byCode[c];}).filter(Boolean);if(ms.length)h+='<div class="tx-pg">⭐ 즐겨찾기 · 최근 본 모델</div>';}
    else if(ms.similar)h+='<div class="tx-pg">정확히 맞는 모델이 없어 비슷한 모델을 보여 드려요</div>';else if(ms.length)h+='<div class="tx-pg">'+(TX.pcat?esc(TX.pcat)+' · ':'')+ms.length+'개'+(!q&&TX.pcat?' · 삼성닷컴 판매순':'')+'</div>';
    ms.forEach(function(m){hits.push({k:'s',code:m[0]});var rk=rankOf(m[0]);
      h+='<button type="button" class="tx-pr2" data-h="'+(hits.length-1)+'"><span class="e">'+(CAT_IC[catOf(m)]||'📦')+'</span><span class="m"><b>'+esc(m[0])+(rk?'<span class="tx-rk">닷컴 판매 '+rk+'위</span>':'')+'</b><small>'+esc(catOf(m)+' · '+subOf(m))+'</small></span><span class="r">월 '+W(minPrice(m))+'~<small>정상 월 · 최저 조건</small></span></button>';});}
  else{var ls=q?lSearch(q):(TX.pcat?(lCatItems()[TX.pcat]||[]):[]);if(q&&TX.pcat)ls=ls.filter(function(x){return lCatOf(x)===TX.pcat;});
    if(ls.length)h+='<div class="tx-pg">일시불 '+ls.length+'개 · 12월 판매가</div>';
    ls.forEach(function(x){hits.push({k:'l',code:x.m});var sp=lSpOf(x.m),cb=(x.mcb||0)+(x.acb||0)+(x.scb||0)+(x.sc||0);
      h+='<button type="button" class="tx-pr2" data-h="'+(hits.length-1)+'"><span class="e">'+(CAT_IC[x.g]||'🛒')+'</span><span class="m"><b>'+esc(x.m)+(x.sold?' <span class="tx-rk" style="color:#f04452;background:#ffeef0">소진</span>':'')+'</b><small>'+esc(x.g+' · '+x.s)+(sp?' · 다품목 '+esc(sp[0]):'')+(x.lite?' · 라이트 3만':'')+(cb?' · 캐시백 '+man(cb):'')+(x.sub?' · 구독 모델 (닷컴 기준가)':'')+'</small></span><span class="r">'+(x.p?W(x.p):'직접 입력')+(x.fin&&x.fin<x.p?'<small>혜택가 '+W(x.fin)+'</small>':'')+'</span></button>';});
    if(q&&!ls.length)h+='<div class="tx-pmsg">판매가표에 없는 모델이에요<br><button class="tx-btn gh" style="margin-top:10px" type="button" data-lx="'+esc(q.toUpperCase().replace(/\s+/g,''))+'">'+esc(q.toUpperCase())+' 직접 추가</button></div>';}
  if(!hits.length&&!h)h='<div class="tx-pmsg">'+(q?'일치하는 모델이 없어요':'모델명을 입력하거나 위 품목을 골라 보세요')+'</div>';
  if(q&&!hits.length&&tab==='sub')h='<div class="tx-pmsg">일치하는 모델이 없어요'+(S.buy!=='sub'?' · 일시불 판매가표도 찾아볼까요? <button class="tx-chip" type="button" data-pt="lump">일시불에서 찾기</button>':'')+'</div>';
  TX.hits=hits;if(TX.hl>=hits.length)TX.hl=0;$('#txPl').innerHTML=h;palHl();}
function palHl(){$$('#txPl .tx-pr2').forEach(function(b,i){b.classList.toggle('hl',i===TX.hl);if(i===TX.hl)b.scrollIntoView({block:'nearest'});});}
function palPick(i){var x=TX.hits[i];if(!x)return;if(x.k==='s'){palClose();sheetOpen(x.code);}else{lumpAdd(x.code);toast(x.code+' 일시불로 담았어요');palPaint();}}
$('#txPq').addEventListener('input',function(){TX.hl=0;palPaint();});
$('#txPq').addEventListener('keydown',function(e){if(e.key==='ArrowDown'){TX.hl=Math.min(TX.hl+1,TX.hits.length-1);palHl();e.preventDefault();}else if(e.key==='ArrowUp'){TX.hl=Math.max(TX.hl-1,0);palHl();e.preventDefault();}else if(e.key==='Enter'){e.preventDefault();palPick(TX.hl);}});
$('#txPal').addEventListener('click',function(e){var t;if((t=e.target.closest('[data-h]'))){palPick(+t.dataset.h);return;}
  if((t=e.target.closest('[data-pc]'))){TX.pcat=TX.pcat===t.dataset.pc?null:t.dataset.pc;TX.hl=0;palPaint();$('#txPq').focus();return;}
  if((t=e.target.closest('[data-pt]'))){TX.ptab=t.dataset.pt;TX.pcat=null;TX.hl=0;palPaint();$('#txPq').focus();return;}
  if((t=e.target.closest('[data-lx]'))){var m=t.dataset.lx;S.lov={};S.lumps.push({code:m,lump:0,manual:false});fuLog('add:lumpx');lumpLogSoon();if(!CUST)fetchInfo(m);toast(m+' 담았어요 · 판매가를 입력해 주세요');palClose();render();}});
document.addEventListener('keydown',function(e){var tg=e.target,typing=tg&&(/INPUT|TEXTAREA|SELECT/.test(tg.tagName));
  if((e.metaKey||e.ctrlKey)&&(e.key==='k'||e.key==='K')){e.preventDefault();TX.pal?palClose():palOpen();return;}
  if(e.key==='/'&&!typing&&!TX.pal&&!$('#gate.on')){e.preventDefault();palOpen();return;}
  if(e.key==='Escape'){if(TX.pal)palClose();else if(TX.sheet)sheetClose();else if(document.body.classList.contains('tx-ro'))rcOpen(false);}});

/* ---------- 바텀시트: 구독 조건 고르기 ---------- */
function sheetOpen(code,edit){if(!byCode[code])return;pickModel(code);TX.sheet=1;TX.edit=edit==null?-1:edit;
  if(TX.edit>=0){var it=S.cart[TX.edit];S.sel.y=it.y;var ti=D.types.indexOf(it.type);S.sel.t=ti>=0?ti:null;S.sel.pre=it.pre||0;renderPicked();}
  sheetPaint();$('#txSheet').classList.add('on');scrim();}
function sheetClose(){TX.sheet=0;TX.edit=-1;S.sel={m:null,y:null,t:null,pre:0};var p=$('#picked');if(p)p.style.display='none';$('#txSheet').classList.remove('on');scrim();}
function sheetPaint(){var m=S.sel.m;if(!m)return;var cat=catOf(m),ys=uniqYears(m),plans=m[3].filter(function(p){return p[0]===S.sel.y;});
  var curT=splitType(D.types[S.sel.t]),cares=[];plans.forEach(function(p){var c=splitType(D.types[p[1]]).care;if(cares.indexOf(c)<0)cares.push(c);});
  var CO=['무상수리 서비스','셀프케어','방문케어 라이트','방문케어','방문+셀프케어'];cares.sort(function(a,b){var x=CO.indexOf(a),y=CO.indexOf(b);return (x<0?9:x)-(y<0?9:y);});
  var cyc=plans.filter(function(p){return splitType(D.types[p[1]]).care===curT.care;}).sort(function(a,b){return (parseInt(splitType(D.types[b[1]]).cyc)||0)-(parseInt(splitType(D.types[a[1]]).cyc)||0);});
  var hasCyc=cyc.length>1||(cyc.length===1&&splitType(D.types[cyc[0][1]]).cyc);
  var p=plans.filter(function(x){return x[1]===S.sel.t;})[0];if(!p)return;
  var c=calcPlan(p[2],p[0],partsFor(cat,p[0],S.sel.pre,1),S.sel.pre),lp=infoLp(m[0]),pm=promoOf(m[0]),mx=maxYears(cat),rk=rankOf(m[0]);
  var h='<div class="tx-grab"></div><div class="tx-sh">'+thumb(m[0],cat)+'<div style="min-width:0"><b>'+esc(m[0])+'</b><small>'+esc(pname(m[0],cat+' · '+subOf(m)))+'</small><small>'+esc(cat+' · '+subOf(m))+(lp?' · 닷컴 기준가 '+W(lp):'')+(rk?' · 닷컴 판매 '+rk+'위':'')+'</small></div><button class="x" type="button" data-sx="1" aria-label="닫기">✕</button></div><div class="tx-sb">';
  h+='<div class="tx-sl">계약 기간</div><div class="tx-opts" data-g="y">'+ys.map(function(y){return '<button type="button" class="tx-opt'+(y===S.sel.y?' on':'')+'" data-v="'+y+'">'+y+'년<small>'+(y===mx?'최장 · 할인 최대':y*12+'개월')+'</small></button>';}).join('')+'</div>';
  h+='<div class="tx-sl">구독케어</div><div class="tx-opts" data-g="t">'+cares.map(function(cr){var ps=plans.filter(function(x){return splitType(D.types[x[1]]).care===cr;}),mn=Math.min.apply(null,ps.map(function(x){return x[2];}));return '<button type="button" class="tx-opt'+(cr===curT.care?' on':'')+'" data-v="'+esc(cr)+'">'+esc(careLabel(cr))+'<small>월 '+W(mn)+(ps.length>1?'~':'')+'</small></button>';}).join('')+'</div>';
  if(hasCyc)h+='<div class="tx-sl">방문 주기</div><div class="tx-opts" data-g="c">'+cyc.map(function(x){var t=splitType(D.types[x[1]]);return '<button type="button" class="tx-opt'+(x[1]===S.sel.t?' on':'')+'" data-v="'+x[1]+'">'+esc(t.cyc||'기본')+'<small>월 '+W(x[2])+'</small></button>';}).join('')+'</div>';
  h+='<div class="tx-sl">선납</div><div class="tx-opts" data-g="p">'+preOpts(cat).map(function(v){var pe=v?Math.round(p[2]/1.1*v/100/100)*100*p[0]*12*1.1:0;return '<button type="button" class="tx-opt'+(S.sel.pre===v?' on':'')+'" data-v="'+v+'">'+(v?v+'%':'안 함')+'<small>'+(v?W(r10(pe))+' · 할인 '+PRE_RATE[v]*100+'%':'매달만 내요')+'</small></button>';}).join('')+'</div>';
  if(!promoOff()&&(pm.fest||pm.fin))h+='<div class="tx-snote">🎁 '+(pm.fest?esc(BN)+' '+pm.fest+'개월':'')+(pm.fin&&promoLive()?' · 🏆 '+esc(PN)+' 최종 '+pm.fin+'개월':'')+' · '+mx+'년 계약 시 지급</div>';
  h+='</div><div class="tx-sf"><div class="tx-sp"><span>정상 월 '+W(p[2])+' · '+p[0]*12+'개월'+(S.sel.pre?'<br>선납금 '+W(c.P)+' 별도':'')+'</span><div><b>월 '+W(c.mon2)+'</b>'+(c.rate?'<em>'+pct(c.rate)+'↓</em>':'')+'</div></div>'
    +'<div class="row">'+(S.buy==='both'&&TX.edit<0?'<button class="tx-btn gh" type="button" data-sa="lump">일시불로 담기</button>':'')+'<button class="tx-btn pri" type="button" data-sa="sub">'+(TX.edit>=0?'이 조건으로 바꾸기':'구독으로 담기')+'</button></div>'
    +'<div class="tx-snote">'+(S.cart.length&&TX.edit<0?'기본 할인 적용가예요. 다품목 할인 · 카드 · 포인트는 담은 뒤 견적에 반영돼요.':'기본 할인 적용가예요. 카드 · 포인트는 담은 뒤 견적에 반영돼요.')+'</div></div>';
  $('#txSheet').innerHTML=h;}
$('#txSheet').addEventListener('click',function(e){var t;
  if(e.target.closest('[data-sx]')){sheetClose();return;}
  if((t=e.target.closest('[data-g] .tx-opt'))){var g=t.parentNode.dataset.g,v=t.dataset.v;
    if(g==='y'){S.sel.y=+v;renderPicked();}else if(g==='t'){proxy('#types .chip[data-v="'+v.replace(/"/g,'\\"')+'"]');}else if(g==='c'){S.sel.t=+v;renderPicked();}else if(g==='p'){S.sel.pre=+v;renderPicked();}
    sheetPaint();return;}
  if((t=e.target.closest('[data-sa]'))){var m=S.sel.m;if(!m)return;
    if(t.dataset.sa==='lump'){$('#addLumpBtn').click();sheetClose();return;}
    if(TX.edit>=0){var i=TX.edit,old=S.cart[i],p=m[3].filter(function(x){return x[0]===S.sel.y&&x[1]===S.sel.t;})[0];
      S.cart[i]={code:m[0],cat:catOf(m),sub:subOf(m),y:p[0],type:D.types[p[1]],mon:p[2],rec:0,win:old.win,cmp:old.cmp,pre:S.sel.pre};if(old.pc!==undefined)S.cart[i].pc=old.pc;
      fuLog('pre:'+(S.sel.pre||0));S.cmpY=null;TX.flash=i;sheetClose();render();toast(m[0]+' 조건을 바꿨어요');return;}
    $('#addBtn').click();TX.flash=S.cart.length-1;sheetClose();render();}});

function scrim(){var on=TX.pal||TX.sheet||document.body.classList.contains('tx-ro');$('#txScrim').classList.toggle('on',!!on);}
$('#txScrim').onclick=function(){if(TX.sheet)sheetClose();if(TX.pal)palClose();rcOpen(false);};

/* ---------- 그리기 (계산기 render() 다음에 항상) ---------- */
function paint(){var ae=document.activeElement,k=ae&&ae.dataset&&ae.dataset.k,ss=k?[ae.selectionStart,ae.selectionEnd]:null;
  try{paintTop();paintCond();paintQuick();paintCart();paintLump();paintCards();paintReceipt();roll();if(TX.sheet)sheetPaint();}catch(err){try{console.error('trend',err);}catch(x){}}
  if(k){var el=document.querySelector('#tx [data-k="'+k+'"]');if(el){el.focus();try{el.setSelectionRange(ss[0],ss[1]);}catch(x){}}}
  $$('#txBrand button').forEach(function(b){b.classList.toggle('on',b.dataset.b==='ss');});}
var _render=render;
render=function(){var r=_render.apply(this,arguments);paint();return r;};
render();
fuLog('ui:trend');
})();
