/* 🧪 삼성 계산기 '새 틀' 시안 (test 전용 · 주소 끝에 ?ui=pro · 동욱 2026-12-12)
   - 참고: 견적 SaaS 화면 (왼쪽 메뉴 · 위쪽 품목군 탭 + 개수 · 왼쪽 담은 목록 + 합계 · 오른쪽 사진 카드 + 검색)
   - 색 · 글자 크기 · 카드 · 버튼 모두 새로. 예전 화면은 숨겨 두고 계산만 그대로 씀
   - 계산: index.html 계산 코드(calcItems · render가 그린 #sBig · #sList · #sPhase)를 읽기만 함. 담기 · 조건 · 카드는 예전 버튼을 대신 눌러 줌
   - index.html 안에서 eval 로 실행 (trend.js · admin.js와 같은 방식) → 계산기 변수 · 함수를 그대로 씀 */
(function(){
var PX={cat:null,sub:null,q:'',lim:40,sheet:0,cartOpen:0,nav:0,edit:-1};
var $$=function(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));};
var T=function(e){return e?e.textContent.replace(/\s+/g,' ').trim():'';};
var proxy=function(sel){var e=typeof sel==='string'?document.querySelector(sel):sel;if(e)e.click();};
var W=function(n){return won(n);};
var CAT_IC={'TV':'📺','냉장고':'🧊','김치냉장고':'🥬','세탁기':'🧺','건조기':'🌀','에어드레서':'👔','에어컨':'❄️','공기청정기':'🍃','제습기':'💧','청소기':'🧹','식기세척기':'🍽️','전기레인지':'🔥','후드':'🍳','오븐':'♨️','정수기':'🚰','모니터':'🖥️','오디오':'🔊','갤럭시 탭':'📱','갤럭시 북':'💻','세탁건조기':'🧺'};

/* ---------- 디자인 (새 색 · 새 글자 크기) ---------- */
var css=document.createElement('style');css.id='pxCss';css.textContent=[
'html body.px{background:#f4f5f9!important;background-image:none!important}body.px::before,body.px::after{display:none!important}.px-scr2{display:none}',
'body.px>.wrap,body.px>header.top,body.px>.promo-bn,body.px>#bar,body.px>.foot,body.px>.side-tabs,body.px>#boxFab,body.px .callbar,body.px .nx-sw,body.px>.o1-bar,body.px>.o1-tabs{display:none!important}',
'#px{--bg:#f4f5f9;--sf:#fff;--ln:#e7e9f0;--ln2:#eef0f5;--ink:#161a2b;--sub:#565d73;--mu:#9aa0b4;--pri:#3b5bfd;--pri2:#2f49d8;--ps:#eef1ff;--pv:#7c5cff;--vs:#f2eeff;--or:#f08a24;--os:#fff3e6;--gr:#0fa968;--gs:#e7f8f0;--rd:#ef4456;',
'  color:var(--ink);font-size:14px;line-height:1.45;font-feature-settings:"tnum";display:grid;grid-template-columns:236px minmax(0,1fr);min-height:calc(100vh - 34px)}',
':where(#px) *{box-sizing:border-box}:where(#px) button{font:inherit;color:inherit;cursor:pointer;border:0;background:none}:where(#px) input,:where(#px) select{font:inherit;color:inherit}',
/* 왼쪽 메뉴 */
'.px-nav{background:var(--sf);border-right:1px solid var(--ln);display:flex;flex-direction:column;position:sticky;top:0;height:100vh;overflow:auto;padding:18px 14px}',
'.px-logo{display:flex;align-items:center;gap:10px;padding:4px 8px 18px}.px-logo i{width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#3b5bfd,#7c5cff);display:grid;place-items:center;color:#fff;font-style:normal;font-weight:800;font-size:15px}',
'.px-logo b{font-size:15.5px;letter-spacing:-.3px;display:block}.px-logo small{font-size:11.5px;color:var(--mu);font-weight:600}',
'.px-sec{font-size:11.5px;font-weight:700;color:var(--mu);padding:12px 10px 6px;letter-spacing:.3px}',
'.px-mi{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:10px;font-size:14px;font-weight:600;color:var(--sub);text-align:left}',
'.px-mi:hover{background:var(--bg)}.px-mi.on{background:var(--ps);color:var(--pri)}.px-mi .ic{width:20px;text-align:center;font-size:15px}.px-mi .ar{margin-left:auto;font-size:11px;opacity:.6}',
'.px-sm{display:block;width:100%;text-align:left;padding:7px 10px 7px 40px;font-size:13px;color:var(--sub);border-radius:8px}.px-sm.on{color:var(--rd);font-weight:700}.px-sm:hover{background:var(--bg)}',
'.px-nb{margin-top:auto;display:flex;flex-direction:column;gap:8px;padding-top:16px}',
'.px-cta{display:flex;align-items:center;justify-content:center;gap:6px;height:42px;border-radius:11px;background:var(--pri);color:#fff!important;font-weight:700;font-size:14px}.px-cta:hover{background:var(--pri2)}',
'.px-cta.ln{background:var(--sf);color:var(--pri)!important;box-shadow:inset 0 0 0 1.5px #cfd7ff}.px-cta.ln:hover{background:var(--ps)}',
'.px-me{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:12.5px;color:var(--mu);padding:10px 4px 0}.px-me a{color:var(--mu)}',
/* 본문 머리 */
'.px-main{min-width:0;display:flex;flex-direction:column}',
'.px-hd{background:var(--sf);border-bottom:1px solid var(--ln);padding:0 28px}',
'.px-hr{display:flex;align-items:center;gap:14px;height:62px}.px-hr h1{font-size:19px;font-weight:800;letter-spacing:-.4px;margin:0}',
'.px-hr .per{font-size:12px;font-weight:700;color:var(--pv);background:var(--vs);border-radius:99px;padding:4px 10px}',
'.px-hr .sp{flex:1}.px-tot{display:flex;align-items:baseline;gap:8px;font-size:13px;color:var(--sub);font-weight:600}.px-tot b{font-size:20px;color:var(--ink);font-weight:800;letter-spacing:-.4px}',
'.px-ham{display:none;width:38px;height:38px;border-radius:10px;font-size:18px}',
'.px-tabs{display:flex;gap:26px;font-size:14.5px;font-weight:600;color:var(--sub)}.px-tabs button{padding:12px 0;border-bottom:2.5px solid transparent}.px-tabs button.on{color:var(--pri);border-color:var(--pri)}',
/* 품목군 탭 */
'.px-body{padding:18px 28px 28px;display:flex;flex-direction:column;gap:16px;min-height:0;flex:1}',
'.px-cats{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:7px}',
'.px-cat{display:flex;align-items:center;justify-content:center;gap:8px;height:40px;border-radius:10px;background:var(--sf);box-shadow:inset 0 0 0 1px var(--ln);font-weight:700;font-size:13.5px;color:var(--ink);white-space:nowrap}',
'.px-cat:hover{box-shadow:inset 0 0 0 1.5px #c9d1ff}.px-cat.on{background:var(--ps);box-shadow:inset 0 0 0 1.5px var(--pri);color:var(--pri)}',
'.px-cat .n{min-width:20px;height:20px;border-radius:99px;background:var(--vs);color:var(--pv);font-size:11.5px;font-weight:800;display:inline-grid;place-items:center;padding:0 6px}.px-cat .n.z{display:none}',
/* 두 판 */
'.px-two{display:grid;grid-template-columns:minmax(360px,.74fr) minmax(0,1.26fr);gap:16px;min-height:0;flex:1}',
'.px-pane{background:var(--sf);border-radius:16px;box-shadow:0 1px 2px rgba(22,26,43,.04),0 0 0 1px var(--ln2);display:flex;flex-direction:column;min-height:0;max-height:calc(100vh - 34px - 62px - 46px - 120px - 36px);position:sticky;top:12px}',
'.px-ph{display:flex;align-items:center;gap:10px;padding:18px 22px;border-bottom:1px solid var(--ln2);flex-wrap:wrap}',
'.px-ph h2{font-size:16.5px;font-weight:800;margin:0;letter-spacing:-.3px}.px-ph .sp{flex:1}',
'.px-sm2{font-size:13.5px;color:var(--sub);font-weight:600}.px-sm2 b{color:var(--pri);font-size:16px;margin-left:6px}.px-ph .cnt{font-size:13.5px;font-weight:700;color:var(--pri)}',
'.px-pb{overflow:auto;padding:16px 22px;flex:1;min-height:0;scrollbar-width:thin}',
'.px-seg{display:grid;grid-template-columns:repeat(3,1fr);background:var(--bg);border-radius:11px;padding:3px;gap:3px;margin-bottom:14px}',
'.px-seg button{height:36px;border-radius:9px;font-size:13.5px;font-weight:700;color:var(--sub)}.px-seg button.on{background:var(--sf);color:var(--pri);box-shadow:0 1px 3px rgba(22,26,43,.1)}',
'.px-note{font-size:12.5px;color:var(--sub);background:var(--bg);border-radius:10px;padding:9px 12px;margin:-4px 0 14px;line-height:1.5}',
/* 담은 줄 */
'.px-row{position:relative;display:grid;grid-template-columns:18px 44px minmax(0,1fr) auto 30px;align-items:center;gap:10px;padding:12px 12px;border-radius:12px;box-shadow:0 0 0 1px var(--ln),0 2px 6px rgba(22,26,43,.04);margin-bottom:10px;background:var(--sf)}',
'.px-row .hb{color:var(--mu);font-size:14px;text-align:center}',
'.px-th{width:44px;height:44px;border-radius:10px;background:var(--bg);display:grid;place-items:center;overflow:hidden;font-size:22px}.px-th img{width:100%;height:100%;object-fit:contain;mix-blend-mode:multiply}',
'.px-row .nm{min-width:0}.px-row .nm b{display:block;font-size:14px;font-weight:800;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.px-row .nm small{display:block;font-size:12px;color:var(--mu);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.px-row .pr{text-align:right;font-weight:800;color:var(--pri);font-size:15px;white-space:nowrap}.px-row .pr small{display:block;font-size:11.5px;color:var(--mu);font-weight:600;text-decoration:line-through}',
'.px-row .x{position:absolute;top:6px;right:8px;width:22px;height:22px;border-radius:6px;color:var(--mu);font-size:13px}.px-row .x:hover{background:var(--bg);color:var(--rd)}',
'.px-row .lk{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;color:var(--sub)}.px-row .lk:hover{background:var(--bg)}',
'.px-row.fl{animation:pxf 1.2s}@keyframes pxf{0%{box-shadow:0 0 0 2px var(--pri)}100%{box-shadow:0 0 0 1px var(--ln)}}',
'.px-emp{border:1.5px dashed var(--ln);border-radius:14px;padding:28px 16px;text-align:center;color:var(--mu);font-size:13.5px;line-height:1.6;margin-bottom:12px}.px-emp b{display:block;font-size:30px;margin-bottom:4px}',
/* 카드 · 합계 */
'.px-blk{border-radius:12px;background:var(--bg);padding:14px;margin-bottom:12px}',
'.px-blk h3{font-size:13.5px;font-weight:800;margin:0 0 10px;display:flex;align-items:center;gap:6px}',
'.px-f{display:grid;grid-template-columns:1fr 132px;gap:8px}',
'.px-sel{height:40px;border-radius:10px;border:1px solid var(--ln);background:var(--sf);padding:0 10px;font-weight:600;font-size:13.5px;width:100%}',
'.px-ck{display:flex;align-items:center;gap:6px;font-size:12.5px;color:var(--sub);margin-top:8px}',
'.px-rec{display:flex;align-items:center;gap:8px;margin-top:10px;font-size:12.5px;color:var(--sub);background:var(--sf);border-radius:10px;padding:8px 10px;box-shadow:inset 0 0 0 1px var(--ln)}.px-rec b{color:var(--ink)}.px-rec .v{color:var(--gr);font-weight:800}',
'.px-rec button{margin-left:auto;height:28px;padding:0 10px;border-radius:8px;background:var(--pri);color:#fff;font-size:12px;font-weight:700;white-space:nowrap}',
'.px-ln{display:flex;justify-content:space-between;gap:10px;font-size:13px;padding:3px 0;color:var(--sub)}.px-ln span:last-child{font-weight:700;color:var(--ink);white-space:nowrap}',
'.px-ln.b{color:var(--ink);font-weight:700}.px-ln .minus{color:var(--rd)!important}.px-ln .plus{color:var(--gr)!important}',
'.px-g{padding:6px 0;border-bottom:1px dashed var(--ln)}.px-g:last-child{border:0}.px-g>i{display:block;font-style:normal;font-size:12px;font-weight:800;color:var(--mu);margin-bottom:2px}',
'.px-big{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;padding:14px 16px;border-radius:12px;background:linear-gradient(135deg,#3b5bfd,#6a5cff);color:#fff;margin-bottom:12px}',
'.px-big small{display:block;font-size:12px;opacity:.85;font-weight:600}.px-big b{font-size:28px;font-weight:800;letter-spacing:-.6px;line-height:1.1}.px-big em{font-style:normal;font-size:12px;font-weight:700;background:rgba(255,255,255,.18);border-radius:99px;padding:4px 9px;white-space:nowrap}',
'.px-pf{padding:14px 22px;border-top:1px solid var(--ln2);display:grid;grid-template-columns:1.4fr 1fr 1fr 1fr;gap:8px}',
'.px-btn{height:44px;border-radius:11px;font-weight:700;font-size:13.5px;background:var(--bg);color:var(--ink)!important;white-space:nowrap}.px-btn:hover{background:#e9ebf2}',
'.px-btn.pri{background:var(--pri);color:#fff!important}.px-btn.pri:hover{background:var(--pri2)}',
/* 오른쪽: 모델 */
'.px-ctl{display:flex;gap:8px;align-items:center;flex:1;justify-content:flex-end;min-width:280px}',
'.px-in{height:40px;border-radius:10px;border:1px solid var(--ln);background:var(--bg);padding:0 12px;font-size:13.5px;flex:1;max-width:300px;outline:0}.px-in:focus{border-color:var(--pri);background:var(--sf);box-shadow:0 0 0 3px var(--ps)}',
'.px-ctl .px-sel{width:140px}.px-go{height:40px;padding:0 18px;border-radius:10px;background:var(--pri);color:#fff!important;font-weight:700}',
'.px-cg{display:grid;grid-template-columns:136px minmax(0,1fr);gap:16px;min-height:0;flex:1;overflow:hidden}',
'.px-subs{display:flex;flex-direction:column;gap:6px;overflow:auto;padding:16px 0 16px 18px}',
'.px-sub{display:flex;align-items:center;justify-content:space-between;gap:6px;padding:10px 12px;border-radius:10px;font-size:13px;font-weight:600;color:var(--sub);box-shadow:inset 0 0 0 1px var(--ln);text-align:left;line-height:1.3}',
'.px-sub span{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}.px-sub i{flex:none;font-style:normal;font-size:11.5px;color:var(--mu)}.px-sub.on{background:var(--ps);color:var(--pri);box-shadow:inset 0 0 0 1.5px #c4cdff}.px-sub.on i{color:var(--pri)}',
'.px-sub.fv{background:var(--os);color:var(--or);box-shadow:none}',
'.px-grid{overflow:auto;padding:16px 18px 18px 0;display:grid;grid-template-columns:repeat(auto-fill,minmax(136px,1fr));gap:12px;align-content:start;scrollbar-width:thin}',
'.px-card{position:relative;border-radius:14px;box-shadow:0 0 0 1px var(--ln);background:var(--sf);padding:12px 12px 12px;display:flex;flex-direction:column;align-items:center;text-align:center;transition:box-shadow .15s,transform .15s}',
'.px-card:hover{box-shadow:0 0 0 1.5px #c4cdff,0 8px 20px rgba(59,91,253,.1);transform:translateY(-1px)}',
'.px-card .st{position:absolute;top:9px;left:10px;font-size:15px;color:#d5d8e2;z-index:2}.px-card .st.on{color:#ffb020}',
'.px-card .ad{position:absolute;top:9px;right:9px;font-size:10.5px;font-weight:800;color:#fff;background:var(--or);border-radius:6px;padding:2px 6px;z-index:2}',
'.px-card .rk{position:absolute;top:9px;right:9px;font-size:10.5px;font-weight:800;color:var(--pv);background:var(--vs);border-radius:6px;padding:2px 6px;z-index:1}',
'.px-ph2{width:100%;aspect-ratio:1.25;border-radius:10px;background:linear-gradient(160deg,#f6f7fb,#eceffa);display:grid;place-items:center;overflow:hidden;font-size:42px;margin-bottom:10px}',
'.px-ph2 img{width:88%;height:88%;object-fit:contain;mix-blend-mode:multiply}',
'.px-card .cd{font-size:13px;font-weight:800;letter-spacing:-.2px;word-break:break-all;line-height:1.3}',
'.px-card .nmx{font-size:11.5px;color:var(--mu);margin-top:3px;height:2.7em;overflow:hidden;line-height:1.35}',
'.px-tag{display:inline-block;font-size:11px;font-weight:700;color:var(--pv);background:var(--vs);border-radius:6px;padding:2px 7px;margin-top:7px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
'.px-card .pp{font-size:13.5px;font-weight:800;color:var(--ink);margin-top:7px}.px-card .pp small{font-size:11px;color:var(--mu);font-weight:600}',
'.px-see{margin-top:10px;width:100%;height:36px;border-radius:9px;background:var(--bg);font-weight:700;font-size:13px;display:flex;align-items:center;justify-content:center;gap:6px}',
'.px-see:hover{background:var(--ps);color:var(--pri)}.px-see .n{min-width:18px;height:18px;border-radius:99px;background:var(--vs);color:var(--pv);font-size:11px;display:inline-grid;place-items:center;padding:0 5px}',
'.px-more{grid-column:1/-1;height:42px;border-radius:11px;box-shadow:inset 0 0 0 1px var(--ln);font-weight:700;color:var(--sub)}',
'.px-none{grid-column:1/-1;text-align:center;color:var(--mu);padding:40px 0}',
/* 옵션 창 */
'.px-scr{position:fixed;inset:0;background:rgba(22,26,43,.42);z-index:70;display:none;-webkit-backdrop-filter:blur(2px);backdrop-filter:blur(2px)}.px-scr.on{display:block}',
'.px-sh{position:fixed;z-index:71;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 32px));max-height:calc(100vh - 48px);overflow:auto;background:var(--sf);border-radius:20px;box-shadow:0 24px 60px rgba(22,26,43,.25);display:none;color:var(--ink)}',
'.px-sh.on{display:block;animation:pxu .18s ease-out}@keyframes pxu{from{opacity:0;transform:translate(-50%,-46%)}to{opacity:1;transform:translate(-50%,-50%)}}',
'.px-shh{display:grid;grid-template-columns:84px minmax(0,1fr) 34px;gap:14px;align-items:center;padding:20px 22px 16px;border-bottom:1px solid var(--ln2)}',
'.px-shh .px-ph2{margin:0;font-size:36px}.px-shh b{font-size:17px;font-weight:800;display:block}.px-shh small{display:block;font-size:12.5px;color:var(--mu);margin-top:2px}',
'.px-shh .x{width:34px;height:34px;border-radius:10px;font-size:16px;color:var(--sub);align-self:start}.px-shh .x:hover{background:var(--bg)}',
'.px-shb{padding:16px 22px}.px-og{margin-bottom:16px}.px-og>i{display:block;font-style:normal;font-size:12.5px;font-weight:800;color:var(--sub);margin-bottom:8px}',
'.px-ops{display:flex;flex-wrap:wrap;gap:6px}.px-op{min-height:40px;padding:6px 14px;border-radius:10px;box-shadow:inset 0 0 0 1px var(--ln);font-weight:700;font-size:13.5px;display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.2}',
'.px-op small{font-size:11px;color:var(--mu);font-weight:600}.px-op:hover{box-shadow:inset 0 0 0 1.5px #c4cdff}.px-op.on{background:var(--pri);color:#fff;box-shadow:none}.px-op.on small{color:rgba(255,255,255,.8)}',
'.px-shf{position:sticky;bottom:0;background:var(--sf);display:flex;align-items:center;gap:12px;padding:14px 22px 18px;border-top:1px solid var(--ln2)}',
'.px-shf .pv{flex:1;min-width:0}.px-shf .pv small{display:block;font-size:12px;color:var(--mu)}.px-shf .pv b{font-size:22px;font-weight:800;letter-spacing:-.4px}',
'.px-shf .px-btn{height:48px;padding:0 26px;font-size:15px}',
'.px-tg2{display:flex;flex-wrap:wrap;gap:6px;margin-top:-4px;margin-bottom:14px}.px-tg2 span{font-size:11.5px;font-weight:700;border-radius:6px;padding:3px 8px;background:var(--os);color:var(--or)}',
/* 휴대폰 */
'.px-mb{display:none}',
'@media (max-width:900px){',
'  #px{grid-template-columns:1fr;font-size:14px}',
'  .px-nav{position:fixed;left:0;top:0;bottom:0;width:260px;z-index:80;transform:translateX(-100%);transition:transform .2s;box-shadow:0 0 40px rgba(0,0,0,.2)}#px.nav .px-nav{transform:none}',
'  #px.nav .px-scr2{display:block}.px-scr2{position:fixed;inset:0;z-index:79;background:rgba(22,26,43,.4);display:none}',
'  .px-ham{display:grid;place-items:center}',
'  .px-hd{padding:0 14px;position:sticky;top:0;z-index:30}.px-hr{height:56px;gap:8px}.px-hr h1{font-size:17px}.px-hr .per,.px-tot{display:none}.px-tabs{display:none}',
'  .px-body{padding:12px 12px 96px;gap:12px}',
'  .px-cats{display:flex;overflow-x:auto;gap:6px;margin:0 -12px;padding:0 12px;scrollbar-width:none}.px-cat{flex:none;padding:0 14px;height:38px;font-size:13.5px}',
'  .px-two{display:block}.px-pane{max-height:none;position:static}',
'  .px-cart{position:fixed!important;left:0;right:0;bottom:0;top:auto;z-index:75;border-radius:20px 20px 0 0;max-height:88vh!important;transform:translateY(105%);transition:transform .22s;box-shadow:0 -16px 40px rgba(22,26,43,.2)}',
'  #px.cart .px-cart{transform:none}#px.cart .px-scr{display:block;z-index:74}',
'  .px-ph{padding:14px 16px}.px-pb{padding:12px 16px}.px-pf{padding:12px 16px calc(12px + env(safe-area-inset-bottom));grid-template-columns:1fr 1fr}',
'  .px-ph h2{display:none}.px-cart .px-ph h2{display:block}.px-rec{flex-wrap:wrap}.px-ctl{min-width:0;width:100%;flex-wrap:nowrap}.px-ctl .px-sel{display:none}.px-in{max-width:none}',
'  .px-cg{display:block}.px-subs{flex-direction:row;overflow-x:auto;padding:12px 14px 0;scrollbar-width:none}.px-sub{flex:none;padding:7px 12px}',
'  .px-grid{grid-template-columns:repeat(2,minmax(0,1fr));padding:12px 14px 16px;gap:10px;overflow:visible}',
'  .px-mb{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:60;align-items:center;gap:10px;padding:10px 14px calc(10px + env(safe-area-inset-bottom));background:var(--sf);border-top:1px solid var(--ln);box-shadow:0 -6px 20px rgba(22,26,43,.06)}',
'  .px-mb .l{flex:1;min-width:0}.px-mb .l small{display:block;font-size:12px;color:var(--mu);font-weight:600}.px-mb .l b{font-size:20px;font-weight:800;letter-spacing:-.4px}',
'  .px-mb button{height:46px;padding:0 18px;border-radius:12px;background:var(--pri);color:#fff;font-weight:800;font-size:15px;display:flex;align-items:center;gap:6px}.px-mb button i{font-style:normal;background:#fff;color:var(--pri);border-radius:99px;min-width:20px;height:20px;font-size:12px;display:grid;place-items:center;padding:0 5px}',
'  .px-sh{left:0;right:0;bottom:0;top:auto;transform:none;width:100%;max-height:90vh;border-radius:20px 20px 0 0}.px-sh.on{animation:pxs .2s ease-out}@keyframes pxs{from{transform:translateY(30px)}to{transform:none}}',
'  .px-shh{grid-template-columns:64px minmax(0,1fr) 34px;padding:16px}.px-shb{padding:14px 16px}.px-shf{padding:12px 16px calc(14px + env(safe-area-inset-bottom))}',
'}',
'@media print{#px,.px-sh,.px-scr{display:none!important}}'
].join('\n');document.head.appendChild(css);

/* ---------- 뼈대 ---------- */
var app=document.createElement('div');app.id='px';
app.innerHTML=
 '<aside class="px-nav"><div class="px-logo"><i>AI</i><div><b>구독 계산기</b><small>전자랜드 직원용</small></div></div>'
+'<div class="px-sec">주요 업무</div>'
+'<button class="px-mi on" type="button"><span class="ic">📝</span>삼성 구독 견적<span class="ar">▾</span></button>'
+'<button class="px-sm on" type="button" data-pm="new">new 견적 만들기</button>'
+'<button class="px-sm" type="button" data-px="#boxFab">견적 보관함</button>'
+'<button class="px-sm" type="button" data-old="1">일시불 · 다품목 (지금 화면)</button>'
+'<div class="px-sec">다른 브랜드</div><div id="pxBrand"></div>'
+'<div class="px-sec">도구</div><div id="pxTools"></div>'
+'<div class="px-nb"><button class="px-cta" type="button" data-pm="new">＋ 새 견적 시작하기</button><button class="px-cta ln" type="button" data-px="#boxFab">📁 견적 보관함</button>'
+'<div class="px-me"><span id="pxMe">사번</span><a href="#" id="pxOld">예전 화면 ↩</a></div></div></aside>'
+'<div class="px-scr2"></div>'
+'<div class="px-main"><header class="px-hd"><div class="px-hr"><button class="px-ham" type="button" id="pxHam">☰</button><h1>삼성 구독 · 견적 만들기</h1><span class="per" id="pxPer"></span><span class="sp"></span><div class="px-tot">월 합계<b id="pxTot">0원</b></div></div>'
+'<nav class="px-tabs"><button class="on" type="button">견적 편집</button><button type="button" data-px="#cpOpen2">카드 혜택 비교</button><button type="button" data-px="#cmpOpen2">월 구독료 비교</button><button type="button" data-px="#specBtn">스펙 비교</button></nav></header>'
+'<div class="px-body"><div class="px-cats" id="pxCats"></div>'
+'<div class="px-two">'
+ '<section class="px-pane px-cart" id="pxCart"></section>'
+ '<section class="px-pane"><div class="px-ph"><h2>구독 모델</h2><div class="px-ctl"><select class="px-sel" id="pxCatSel"></select><input class="px-in" id="pxQ" placeholder="모델명 · 품목 · 상품명 (예: WH90F, 85인치)" autocomplete="off" enterkeyhint="search"><button class="px-go" type="button" id="pxGo">검색</button></div></div>'
+ '<div class="px-cg"><div class="px-subs" id="pxSubs"></div><div class="px-grid" id="pxGrid"></div></div></section>'
+'</div></div></div>'
+'<div class="px-mb"><div class="l"><small id="pxMbC">담은 모델이 없어요</small><b id="pxMbV">0원</b></div><button type="button" id="pxMbB">견적 보기 <i id="pxMbN">0</i></button></div>'
+'<div class="px-scr" id="pxScr"></div><div class="px-sh" id="pxSh" role="dialog" aria-label="모델 조건 고르기"></div>';
document.body.appendChild(app);document.body.classList.add('px');
var $p=function(id){return document.getElementById(id);};

var BR=[['lg','LG 구독','🟥'],['ck','쿠쿠','🍚'],['cw','코웨이','💧'],['sac','시스템 에어컨','🏢']];
$p('pxBrand').innerHTML=BR.map(function(b){return '<button class="px-mi" type="button" data-br="'+b[0]+'"><span class="ic">'+b[2]+'</span>'+b[1]+'</button>';}).join('');
var TOOLS=[['#careTab','🛠','케어 가이드'],['#rankTab','🛒','판매순위 · 재고'],['#specTab','📋','스펙 비교'],['#cmpTab','💰','가격 비교'],['#bestBtn','🧮','최저 조합 찾기'],['#xTab','⚖️','삼성 vs LG'],['#mcTab','🔢','채번 규칙']];
$p('pxTools').innerHTML=TOOLS.filter(function(t){return document.querySelector(t[0]);}).map(function(t){return '<button class="px-mi" type="button" data-px="'+t[0]+'"><span class="ic">'+t[1]+'</span>'+t[2]+'</button>';}).join('');

/* ---------- 데이터 도우미 (읽기만) ---------- */
var CATS=[];MODELS.forEach(function(m){var c=catOf(m);if(CATS.indexOf(c)<0)CATS.push(c);});
var RANK={};try{RANK=ssRankMap();}catch(e){}
function info(code){var o=INFO[code];return o&&o.st==='ok'?o:null;}
function pic(code,cat){var o=info(code);return o&&o.img?'<img src="'+esc(o.img)+'" alt="" loading="lazy">':(CAT_IC[cat]||'📦');}
function pname(code){var o=info(code);return (o&&o.name)||ssName(code)||'';}
function lowAtMax(m){var ys=uniqYears(m),y=ys[0];return Math.min.apply(null,m[3].filter(function(p){return p[0]===y;}).map(function(p){return p[2];}));}
function cartCnt(code){return S.cart.filter(function(c){return c.code===code;}).length;}
function catCnt(cat){return S.cart.filter(function(c){return c.cat===cat;}).length;}
function isFav(code){return favList().indexOf(code)>=0;}

/* 사진: 보이는 카드만 조금씩 (삼성닷컴 상품 정보 · 하루 동안 이 기기에 기억) */
var FQ=[],FL=0;
function want(code){if(INFO[code])return;if(FQ.indexOf(code)<0)FQ.push(code);pump();}
function pump(){while(FL<2&&FQ.length){var c=FQ.shift();if(INFO[c])continue;FL++;var p=fetchInfo(c);(p&&p.then?p:Promise.resolve()).then(function(){FL--;pump();},function(){FL--;pump();});}}
var IO=window.IntersectionObserver?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){IO.unobserve(e.target);want(e.target.dataset.code);}});},{rootMargin:'120px'}):null;

/* ---------- 그리기 ---------- */
function paintCats(){
  var h='<button class="px-cat'+(!PX.cat&&!PX.q?' on':'')+'" type="button" data-cat="">전체 <span class="n'+(S.cart.length?'':' z')+'">'+S.cart.length+'</span></button>'
   +CATS.map(function(c){var n=catCnt(c);return '<button class="px-cat'+(PX.cat===c?' on':'')+'" type="button" data-cat="'+esc(c)+'">'+esc(c)+' <span class="n'+(n?'':' z')+'">'+n+'</span></button>';}).join('');
  $p('pxCats').innerHTML=h;
  $p('pxCatSel').innerHTML='<option value="">전체 품목</option>'+CATS.map(function(c){return '<option'+(PX.cat===c?' selected':'')+'>'+esc(c)+'</option>';}).join('');
}
function list(){
  var base;
  if(PX.q){base=smartSearch(PX.q);if(PX.cat)base=base.filter(function(m){return catOf(m)===PX.cat;});}
  else if(PX.sub==='★')base=favList().map(function(c){return byCode[c];});
  else{base=MODELS.filter(function(m){return !PX.cat||catOf(m)===PX.cat;});
    base=base.map(function(m,i){var r=RANK[m[0]];return [r?r[0]:9999,i,m];}).sort(function(a,b){return a[0]-b[0]||a[1]-b[1];}).map(function(x){return x[2];});}
  return base;
}
function paintGrid(){
  var all=list(),subs={},order=[];
  all.forEach(function(m){var s=PX.cat||PX.q?subOf(m):catOf(m);if(!subs[s]){subs[s]=0;order.push(s);}subs[s]++;});
  var rows=PX.sub&&PX.sub!=='★'?all.filter(function(m){return (PX.cat||PX.q?subOf(m):catOf(m))===PX.sub;}):all;
  var fv=favList().length;
  $p('pxSubs').innerHTML='<button class="px-sub'+(!PX.sub?' on':'')+'" type="button" data-sub="">전체 <i>'+all.length+'</i></button>'
    +(fv&&!PX.q?'<button class="px-sub fv'+(PX.sub==='★'?' on':'')+'" type="button" data-sub="★">★ 즐겨찾기 <i>'+fv+'</i></button>':'')
    +order.map(function(s){return '<button class="px-sub'+(PX.sub===s?' on':'')+'" type="button" data-sub="'+esc(s)+'" title="'+esc(s)+'"><span>'+esc(s)+'</span><i>'+subs[s]+'</i></button>';}).join('');
  var vis=rows.slice(0,PX.lim);
  var h=vis.map(function(m){var c=m[0],cat=catOf(m),n=cartCnt(c),r=RANK[c],nm=pname(c);
    return '<div class="px-card" data-code="'+esc(c)+'"><button class="st'+(isFav(c)?' on':'')+'" type="button" data-fav="'+esc(c)+'" aria-label="즐겨찾기">★</button>'
      +(n?'<span class="ad">담음</span>':(r&&r[0]<=10?'<span class="rk">판매 '+r[0]+'위</span>':''))
      +'<div class="px-ph2">'+pic(c,cat)+'</div><div class="cd">'+esc(c)+'</div><div class="nmx">'+esc(nm||cat)+'</div>'
      +'<span class="px-tag">'+esc(subOf(m))+'</span><div class="pp">월 '+W(lowAtMax(m))+'<small>~</small></div>'
      +'<button class="px-see" type="button" data-see="'+esc(c)+'">보기'+(n?' <span class="n">'+n+'</span>':'')+'</button></div>';}).join('');
  if(!vis.length)h='<div class="px-none">'+(PX.q?'‘'+esc(PX.q)+'’ 에 맞는 모델이 없어요':'모델이 없어요')+'</div>';
  if(rows.length>PX.lim)h+='<button class="px-more" type="button" data-more="1">더 보기 ('+(rows.length-PX.lim)+'개 더)</button>';
  $p('pxGrid').innerHTML=h;
  if(IO)$$('#pxGrid .px-card').forEach(function(e){if(!INFO[e.dataset.code])IO.observe(e);});
}
function sumGroups(){
  return $$('#sList .sgrp').map(function(g){
    var rows=$$(':scope>div:not(.sg-h)',g).map(function(r){var sp=$$(':scope>span',r);if(sp.length<2)return '';var v=sp[1];
      return '<div class="px-ln'+(r.querySelector('b')?' b':'')+'"><span>'+esc(T(sp[0]))+'</span><span class="'+esc(v.className||'')+'">'+esc(T(v))+'</span></div>';}).join('');
    return '<div class="px-g"><i>'+esc(T(g.querySelector('.sg-h')))+'</i>'+rows+'</div>';}).join('');
}
function paintCart(){
  var its=calcItems(),n=its.length,big=T($('#sBig'))||'0원',cap=T($('#sCap'))||'할인 적용 후 월 납부액';
  var cv=S.cust;
  var h='<div class="px-ph"><h2>담은 모델</h2><span class="sp"></span><span class="px-sm2">월 합계 :<b>'+esc(big)+'</b></span><span class="cnt">'+n+' 개 모델</span></div><div class="px-pb">'
   +'<div class="px-seg" id="pxCust">'+[['single','신규 (단건)'],['combo','신규 결합'],['exist','기존 구독']].map(function(c){return '<button type="button" class="'+(cv===c[0]?'on':'')+'" data-cust="'+c[0]+'">'+c[1]+'</button>';}).join('')+'</div>';
  var am=T($('#autoMsg'));if(am)h+='<div class="px-note">'+esc(am.length>120?am.slice(0,120)+'…':am)+'</div>';
  if(!n)h+='<div class="px-emp"><b>🛒</b>오른쪽에서 모델을 골라 <b style="display:inline;font-size:inherit;color:var(--pri)">보기 → 담기</b>를 눌러 주세요<br>2개 이상이면 신규 결합으로 다품목 할인이 붙어요</div>';
  h+=its.map(function(it,i){var o=calcPlanLbl(it);
    return '<div class="px-row'+(PX.flash===i?' fl':'')+'"><span class="hb">≡</span><div class="px-th">'+pic(it.code,it.cat)+'</div><div class="nm"><b>'+esc(it.code)+'</b><small>'+esc(o)+'</small></div>'
      +'<div class="pr">'+(it.mon2<it.mon?'<small>'+W(it.mon)+'</small>':'')+'월 '+W(it.mon2)+'</div><button class="lk" type="button" data-edit="'+i+'" title="조건 바꾸기">🔍</button><button class="x" type="button" data-del="'+i+'" aria-label="빼기">✕</button></div>';}).join('');
  PX.flash=null;
  if(n){
    /* 제휴카드 */
    var cards=(CARDS||[]);
    h+='<div class="px-blk"><h3>💳 제휴카드</h3>'
      +(S.multi?'<div class="px-note" style="margin:0">모델마다 다른 카드로 나눠 결제 중이에요 · 바꾸려면 예전 화면에서</div>':
       '<div class="px-f"><select class="px-sel" id="pxCard"><option value="none">카드 사용 안 함</option>'+cards.map(function(c){var t=tierOf(c,S.usage);return '<option value="'+c.id+'"'+(S.card===c.id?' selected':'')+'>'+esc(c.name)+(t?' · 월 최대 −'+W(t[1]+(S.promo?t[2]:0)):'')+'</option>';}).join('')+'</select>'
       +'<select class="px-sel" id="pxUse">'+USAGES.map(function(u){return '<option value="'+u+'"'+(S.usage===u?' selected':'')+'>전월 '+u+'만↑</option>';}).join('')+'</select></div>'
       +'<label class="px-ck"><input type="checkbox" id="pxPromo"'+(S.promo?' checked':'')+'> 신규 발급 · 프로모션 대상 고객</label>');
    var rb=$('#cxRecBox [data-cxs]'),rm=$('#cxRecBox .cx-rec-m');
    if(rb&&rm&&!S.multi){var nm2=T(rm.querySelector('b')),v2=T(rm.querySelector('.cx-rec-v'));h+='<div class="px-rec">💡 추천 <b>'+esc(nm2)+'</b> <span class="v">월 '+esc(v2)+'</span><button type="button" data-rec="'+esc(rb.dataset.cxs)+'">적용</button></div>';}
    h+='</div>';
    /* 합계 */
    var ph=$$('#sPhase .phase>div').slice(1).map(function(d){return '<div class="px-ln"><span>'+esc(T(d.querySelector('span')))+'</span><span>'+esc(T(d.querySelector('b')))+'</span></div>';}).join('');
    var saved=T($('#sSub'));
    h+='<div class="px-big"><div><small>'+esc(cap)+'</small><b>'+esc(big)+'</b></div>'+(saved?'<em>'+esc(saved)+'</em>':'')+'</div>'
      +'<div class="px-blk" style="background:#fff;box-shadow:inset 0 0 0 1px var(--ln)">'+sumGroups()+(ph?'<div class="px-g"><i>기간별 월 실 납부액</i>'+ph+'</div>':'')+'</div>';
  }
  h+='</div><div class="px-pf"><button class="px-btn pri" type="button" data-px="#printBtn">🖨 견적 인쇄</button><button class="px-btn" type="button" data-cap="1">📸 캡처</button><button class="px-btn" type="button" data-px="#viewBtn">🖥 고객 화면</button><button class="px-btn" type="button" data-px="#saveBtn">💾 보관</button></div>';
  var pb=$('#pxCart .px-pb'),st=pb?pb.scrollTop:0;
  $p('pxCart').innerHTML=h;var pb2=$('#pxCart .px-pb');if(pb2)pb2.scrollTop=st;
  $p('pxTot').textContent=n?big:'0원';$p('pxMbV').textContent=n?big:'0원';$p('pxMbN').textContent=n;
  $p('pxMbC').textContent=n?cap:'담은 모델이 없어요';
}
function calcPlanLbl(it){return [it.cat,it.y+'년',(it.type||'').replace('무상수리 서비스','무상수리').replace(/\s+/g,' '),it.pre?'선납 '+it.pre+'%':''].filter(Boolean).join(' · ');}

/* 옵션 창: 예전 화면의 '모델 고르기'(#picked) 버튼을 그대로 비춰 보여 주고 누르면 대신 눌러 줌 */
function ops(sel,g){return $$(sel+' .chip').map(function(b){var sm=b.querySelector('small'),lab=T(b).replace(sm?T(sm):'','').trim();
  return '<button type="button" class="px-op'+(b.classList.contains('on')?' on':'')+'" data-g="'+g+'" data-v="'+esc(b.dataset.v)+'">'+esc(lab)+(sm?'<small>'+esc(T(sm))+'</small>':'')+'</button>';}).join('');}
function sheetPaint(){var m=S.sel.m;if(!m)return;var c=m[0],cat=catOf(m);
  var cyc=$('#cycWrap'),cycOn=cyc&&cyc.style.display!=='none'&&$$('#cycles .chip').length>1;
  var tags=$$('#pkPromo .tag,#pkPromo span').map(function(t){return '<span>'+esc(T(t))+'</span>';}).join('');
  var nm=pname(c),r=RANK[c];
  $p('pxSh').innerHTML='<div class="px-shh"><div class="px-ph2">'+pic(c,cat)+'</div><div style="min-width:0"><b>'+esc(c)+'</b><small>'+esc(nm||'')+'</small><small>'+esc(cat+' · '+subOf(m))+(r?' · 닷컴 판매 '+r[0]+'위':'')+'</small></div><button class="x" type="button" data-sx="1" aria-label="닫기">✕</button></div>'
   +'<div class="px-shb">'+(tags?'<div class="px-tg2">'+tags+'</div>':'')
   +'<div class="px-og"><i>계약 기간</i><div class="px-ops">'+ops('#terms','y')+'</div></div>'
   +'<div class="px-og"><i>구독케어 유형</i><div class="px-ops">'+ops('#types','t')+'</div></div>'
   +(cycOn?'<div class="px-og"><i>구독케어 주기</i><div class="px-ops">'+ops('#cycles','c')+'</div></div>':'')
   +'<div class="px-og"><i>선납 <small style="font-weight:600;color:var(--mu)">(삼성닷컴 선납금 기준)</small></i><div class="px-ops">'+ops('#pkPre','p')+'</div></div>'
   +'<div class="px-ln" style="font-size:12.5px"><span>'+esc(T($('#pkSub1')))+'</span><span>'+esc(T($('#pkSub2')))+'</span></div></div>'
   +'<div class="px-shf"><div class="pv"><small>'+(PX.edit>=0?'바꾼 조건':'이 조건으로 담으면')+'</small><b>'+esc(T($('#pkPrice')).replace(/\s*\d+%↓.*/,''))+'</b></div>'
   +'<button class="px-btn" type="button" data-px="#stockLink">재고 ↗</button><button class="px-btn pri" type="button" data-add="1">'+(PX.edit>=0?'바꾸기':'+ 담기')+'</button></div>';
}
function sheetOpen(code,edit){PX.edit=edit==null?-1:edit;pickModel(code);
  if(PX.edit>=0){var it=S.cart[PX.edit];if(it){S.sel.y=it.y;S.sel.pre=it.pre||0;renderPicked();var tb=$$('#types .chip').filter(function(b){return D.types[b.dataset.v]===it.type||b.dataset.v===it.type;})[0];if(tb)tb.click();}}
  want(code);PX.sheet=1;$p('pxSh').classList.add('on');$p('pxScr').classList.add('on');sheetPaint();}
function sheetClose(){PX.sheet=0;PX.edit=-1;$p('pxSh').classList.remove('on');if(!app.classList.contains('cart'))$p('pxScr').classList.remove('on');}
new MutationObserver(function(){if(PX.sheet)sheetPaint();}).observe($('#picked'),{childList:true,subtree:true,attributes:true,attributeFilter:['class','style']});

/* ---------- 누르기 ---------- */
app.addEventListener('click',function(e){var t;
  if((t=e.target.closest('[data-cat]'))){PX.cat=t.dataset.cat||null;PX.sub=null;PX.q='';$p('pxQ').value='';PX.lim=40;paintCats();paintGrid();$p('pxGrid').scrollTop=0;return;}
  if((t=e.target.closest('[data-sub]'))){PX.sub=t.dataset.sub||null;PX.lim=40;paintGrid();$p('pxGrid').scrollTop=0;return;}
  if((t=e.target.closest('[data-more]'))){PX.lim+=40;paintGrid();return;}
  if((t=e.target.closest('[data-fav]'))){var c=t.dataset.fav,F=favList(),i=F.indexOf(c);if(i>=0)F.splice(i,1);else{F.unshift(c);fuLog('fav');}lsPut('favM',F.slice(0,20));toast(i>=0?'즐겨찾기에서 뺐어요':'⭐ 즐겨찾기에 넣었어요');paintGrid();return;}
  if((t=e.target.closest('[data-see]'))){sheetOpen(t.dataset.see);return;}
  if((t=e.target.closest('.px-card'))&&!e.target.closest('button')){sheetOpen(t.dataset.code);return;}
  if((t=e.target.closest('[data-edit]'))){var it=S.cart[+t.dataset.edit];if(it)sheetOpen(it.code,+t.dataset.edit);return;}
  if((t=e.target.closest('[data-del]'))){proxy('#cart [data-del="'+t.dataset.del+'"]');return;}
  if((t=e.target.closest('[data-cust]'))){proxy('#custType .chip[data-v="'+t.dataset.cust+'"]');return;}
  if((t=e.target.closest('[data-rec]'))){proxy('#cxRecBox [data-cxs="'+t.dataset.rec+'"]');return;}
  if((t=e.target.closest('[data-g]'))){var g=t.dataset.g,v=t.dataset.v,map={y:'#terms',t:'#types',c:'#cycles',p:'#pkPre'};proxy(map[g]+' .chip[data-v="'+String(v).replace(/"/g,'\\"')+'"]');sheetPaint();return;}
  if((t=e.target.closest('[data-add]'))){var m=S.sel.m;if(!m)return;
    if(PX.edit>=0){var k=PX.edit,old=S.cart[k];$('#addBtn').click();var nw=S.cart.pop();if(nw&&old){['win','cmp','pc','rec'].forEach(function(f){if(old[f]!==undefined)nw[f]=old[f];});S.cart[k]=nw;}PX.flash=k;sheetClose();S.cmpY=null;render();toast(m[0]+' 조건을 바꿨어요');return;}
    $('#addBtn').click();PX.flash=S.cart.length-1;sheetClose();
    setTimeout(function(){var x=document.querySelector('.rc-pk-x');if(x)x.click();},50);render();return;}
  if(e.target.closest('[data-sx]')){sheetClose();return;}
  if((t=e.target.closest('[data-cap]'))){if(!calcItems().length){toast('담은 모델이 없어요');return;}capSave(capDraw());return;}
  if((t=e.target.closest('[data-px]'))){var el=document.querySelector(t.dataset.px);app.classList.remove('nav');if(el){if(t.dataset.px==='#stockLink'){window.open(el.href,'_blank','noopener');return;}el.click();}return;}
  if((t=e.target.closest('[data-br]'))){proxy('#brandSw [data-b="'+t.dataset.br+'"]');return;}
  if(e.target.closest('[data-pm="new"]')){reset();PX.cat=null;PX.sub=null;PX.q='';$p('pxQ').value='';app.classList.remove('nav');render();toast('새 견적을 시작해요');return;}
  if(e.target.closest('[data-old]')||e.target.closest('#pxOld')){e.preventDefault();location.href=location.pathname+location.search.replace(/([?&])ui=pro\b&?/,'$1').replace(/[?&]$/,'');return;}
  if(e.target.closest('#pxHam')){app.classList.add('nav');return;}
  if(e.target.closest('.px-scr2')){app.classList.remove('nav');return;}
  if(e.target.closest('#pxMbB')){app.classList.add('cart');$p('pxScr').classList.add('on');return;}
  if(e.target.closest('#pxScr')){if(PX.sheet)sheetClose();else{app.classList.remove('cart');$p('pxScr').classList.remove('on');}return;}
  if(e.target.closest('#pxGo')){doSearch();return;}
});
app.addEventListener('change',function(e){var t=e.target;
  if(t.id==='pxCard'){S.card=t.value;if(S.card!=='none')fuLog('card:'+S.card);render();return;}
  if(t.id==='pxUse'){S.usage=+t.value;CXO.auto=1;render();return;}
  if(t.id==='pxPromo'){var p=$('#promoOn');p.checked=t.checked;p.dispatchEvent(new Event('change'));return;}
  if(t.id==='pxCatSel'){PX.cat=t.value||null;PX.sub=null;PX.lim=40;paintCats();paintGrid();return;}
});
function doSearch(){PX.q=$p('pxQ').value.trim();PX.sub=null;if(PX.q)PX.cat=null;PX.lim=40;paintCats();paintGrid();$p('pxGrid').scrollTop=0;}
var qT=0;$p('pxQ').addEventListener('input',function(){clearTimeout(qT);qT=setTimeout(doSearch,180);});
$p('pxQ').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();doSearch();var f=document.querySelector('#pxGrid [data-see]');if(f&&list().length===1)f.click();}});
document.addEventListener('keydown',function(e){if(e.key==='Escape'){if(PX.sheet)sheetClose();else if(app.classList.contains('cart')){app.classList.remove('cart');$p('pxScr').classList.remove('on');}}
  if(e.key==='/'&&!/INPUT|TEXTAREA|SELECT/.test((document.activeElement||{}).tagName||'')){e.preventDefault();$p('pxQ').focus();}});

/* ---------- 계산기 render() 다음에 항상 다시 그림 ---------- */
var pend=0;
function paint(){try{paintCats();paintCart();paintGrid();if(PX.sheet)sheetPaint();
  $p('pxPer').textContent=T($('#polPer'));var me=typeof meGet==='function'?meGet():null;$p('pxMe').textContent=me&&me.name?(me.br?me.br+' ':'')+me.name:'사번';}catch(err){try{console.error('pro',err);}catch(x){}}}
var _render=render;
render=function(){var r=_render.apply(this,arguments);if(!pend){pend=1;requestAnimationFrame(function(){pend=0;paint();});}return r;};
if(S.buy!=='sub')proxy('#buyType .chip[data-v="sub"]');
render();paint();
fuLog('ui:pro');
})();
