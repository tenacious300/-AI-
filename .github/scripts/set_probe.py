import json, urllib.request, urllib.parse, os
os.makedirs('probe', exist_ok=True)
H={'User-Agent':'Mozilla/5.0','Accept':'application/json, text/plain, */*','Origin':'https://www.samsung.com','Referer':'https://www.samsung.com/sec/'}
for c in ['WD90F25AHSN1','WH90F2520BBHS','WD90H25AHSN1']:
    body=urllib.parse.urlencode({'clientCode':'b2c','storeID':'1','countryCode':'sec','startIndex':'0','requestCount':'30','clientName':'scom','projection':'["*"]','keyword':c,'siteCd':'sec','version':'v2','firstSearchYN':'true'}).encode()
    try:
        r=urllib.request.urlopen(urllib.request.Request('https://sribsrch.ecom.samsung.com/estoresearch-api/v1/scom/sec/search',data=body,headers={**H,'Content-Type':'application/x-www-form-urlencoded'}),timeout=30).read()
        open(f'probe/{c}.search.json','wb').write(r)
    except Exception as e: open(f'probe/{c}.search.err','w').write(repr(e))
    try:
        r=urllib.request.urlopen(urllib.request.Request('https://www.samsung.com/sec/aisearch/?searchvalue='+c,headers={**H,'Accept':'text/html'}),timeout=30).read()
        open(f'probe/{c}.page.html','wb').write(r)
    except Exception as e: open(f'probe/{c}.page.err','w').write(repr(e))
# v2
