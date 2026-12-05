const {chromium}=require('playwright');const fs=require('fs');(async()=>{fs.mkdirSync('probe',{recursive:true});const b=await chromium.launch();const p=await b.newPage();
await p.goto('https://tenacious300.github.io/-AI-/version.txt');
const r=await p.evaluate(async()=>{const out=[];const post=async(u,d,h)=>{try{const r=h==='get'?await fetch(u+'?'+new URLSearchParams(d),{referrerPolicy:'no-referrer'}):await fetch(u,{method:'POST',referrerPolicy:'no-referrer',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8'},body:new URLSearchParams(d).toString()});const t=await r.text();return {s:r.status,len:t.length,t:(t.match(/모델명[^<]*<\/[a-z]+>[\s\S]{0,120}/g)||[]).join(' | ').replace(/\s+/g,' ')+' || '+(t.match(/data-disp-nm="[^"]*"/g)||[]).join(','),acao:r.headers.get('access-control-allow-origin')};}catch(e){return {err:String(e)};}};
for(const c of ['WH90F2520AAHY','WH90F2520BBHS','WD90F25AHSN1']){
 const s=await post('https://sribsrch.ecom.samsung.com/estoresearch-api/v1/scom/sec/search',{clientCode:'b2c',storeID:1,countryCode:'sec',startIndex:0,requestCount:30,clientName:'scom',projection:'["*"]',keyword:c,siteCd:'sec',version:'v2',firstSearchYN:'true'});
 let g='';try{const j=JSON.parse((await (await fetch('https://sribsrch.ecom.samsung.com/estoresearch-api/v1/scom/sec/search',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({clientCode:'b2c',storeID:1,countryCode:'sec',startIndex:0,requestCount:30,clientName:'scom',projection:'["*"]',keyword:c,siteCd:'sec',version:'v2',firstSearchYN:'true'})})).text()));g=(j.searchResults||[]).map(a=>a.modelCode+':'+a.goodsId).join(',');}catch(e){g='ERR '+e;}
 const gid=(g.split(',').find(x=>x.startsWith(c+':'))||'').split(':')[1]||'';
 out.push({c,searchStatus:s.s,searchErr:s.err,g,gid,
  cstrt:gid?await post('https://www.samsung.com/sec/xhr/goods/goodsSpec',{goodsId:gid,goodsTpCd:'20'}):null,
  spec:gid?await post('https://www.samsung.com/sec/xhr/goods/getGoodsSpecList',{goodsId:gid}):null,specGet:gid?await post('https://www.samsung.com/sec/xhr/goods/getGoodsSpecList',{goodsId:gid},'get'):null});}
return out;});
fs.writeFileSync('probe/browser.json',JSON.stringify(r,null,1));await b.close();})();
