import json, urllib.request, urllib.parse, os
os.makedirs('probe', exist_ok=True)
H={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/130.0','Accept':'*/*','Referer':'https://www.samsung.com/sec/','X-Requested-With':'XMLHttpRequest','Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','Origin':'https://tenacious300.github.io'}
log=[]
for c,g in [('WD90F25AHSN1','G002910553'),('WH90F2520BBHS','G000436479'),('WD90H25AHSN1','G002961942')]:
    for name,url,d in [('spec','https://www.samsung.com/sec/xhr/goods/getGoodsSpecList',{'goodsId':g}),('cstrt','https://www.samsung.com/sec/xhr/goods/goodsSpec',{'goodsId':g,'goodsTpCd':'20'})]:
        try:
            r=urllib.request.urlopen(urllib.request.Request(url,data=urllib.parse.urlencode(d).encode(),headers=H),timeout=40)
            open(f'probe/{c}.{name}.html','wb').write(r.read()); log.append([c,name,r.status,{k:v for k,v in r.headers.items() if k.lower().startswith('access-control')}])
        except Exception as e: log.append([c,name,repr(e)])
json.dump(log,open('probe/log.json','w'),ensure_ascii=False,indent=1)
