#!/usr/bin/env python3
"""삼성 일시불 DB 만들기 → data/lump.js · test/data/lump.js

  python3 tools/lump_build.py [엑셀 ...]

엑셀은 내용으로 알아봐요 (파일 이름 상관없음):
  - 삼스패 대상모델 (스마트패키지 품목 수 혜택 대상모델 · 『3만 혜택』 라이트 모델 · 품목수별 혜택)
  - 삼.세.판 모델별 캐시백
  - 삼성냉장고 판촉 · BESPOKE 패키지 (12월 대상모델 O/X)
엑셀이 없는 항목(판매가 단가표 · 카드 · PAYCO · 김냉 스마트체인지 · TV 프리미엄)은 아래 표(12월 이미지 · 공지 기준)를 써요.
판매가 단가표 엑셀이 오면 이 표 대신 엑셀을 읽도록 고쳐 주세요 (CLAUDE.md '엑셀 기준').
"""
import json, re, sys, os, warnings
warnings.filterwarnings('ignore')
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
import json,re
# row: (품목, 종류/세부, 브랜드, 모델, 다품목, 랜드온리, 판매가, 월CB, 추가CB, 동시구매CB, 스마트체인지CB, 최종혜택가, 시상금, ⚡, 소진(빨간 모델), 비고)  금액 단위 천원
R=[]
def add(g,sub,b,m,mu,la,p,mcb=0,acb=0,scb=0,sc=0,fin=None,sp=0,hot=0,sold=0,note=''):
    R.append(dict(g=g,sub=sub,b=b,m=m,mu=mu,la=la,p=p,mcb=mcb,acb=acb,scb=scb,sc=sc,fin=fin,sp=sp,hot=hot,sold=sold,note=note))
# ── 냉장고
K='냉장고'
add(K,'키친핏 & Fit&Max','삼성','RM90F64E2W',1,0,3890,fin=3890,sp=30)
add(K,'키친핏 & Fit&Max','삼성','RM70F64R1X',1,0,3290,fin=3290,sp=30,hot=1,note='경쟁사 339만 / 당사 329만 / 10만 우위 ※ 롯데제휴 결제시 추가 12만 CB')
add(K,'키친핏 & Fit&Max','삼성','RM70F64M2ZG',1,0,3430,fin=3430,sp=20,hot=1,note='경쟁사 343만 / 당사 343만 / 동일가')
add(K,'키친핏 & Fit&Max','삼성','RM70F63R2XJ',1,0,2590,fin=2590,sp=20,note='경쟁사 263만 / 당사 259만 / 4만 우위')
add(K,'키친핏 & Fit&Max','LG','M626GBB052.AKOR',1,0,4050,fin=4050)
add(K,'키친핏 & Fit&Max','LG','D646GBB081.CKOR',1,1,4700,fin=4700)
add(K,'키친핏 & Fit&Max','LG','D646GBB021.CKOR',1,1,3850,fin=3850,sp=20,note='경쟁사 401.7만 / 당사 385만 / 16.7만 우위 ※ 삼성제휴 결제시 추가 12만 CB')
add(K,'키친핏 & Fit&Max','LG','G646GBB081.AKOR',1,1,4450,fin=4450,note='STEM 1등급')
add(K,'키친핏 & Fit&Max','LG','G646GBB031.AKOR',0,0,3950,fin=3950,sp=20,note='경쟁사 401.7만 / 당사 395만 / 6.7만 우위 ※ 삼성제휴 결제시 추가 12만 CB')
add(K,'키친핏 & Fit&Max','LG','G646GBB032.AKOR',0,0,3950,fin=3950)
add(K,'프리스탠딩','삼성','RM80F91K1A',1,0,3750,fin=3750,sp=20,hot=1,note='경쟁사 K1X 389만 / 당사 375만 / 14만 우위')
add(K,'프리스탠딩','삼성','RM80F91M1XJ',1,0,3550,fin=3550,sp=30,note='※ 롯데제휴 결제시 추가 15만 CB')
add(K,'프리스탠딩','삼성','RM70F90Q2A',0,0,2550,fin=2550,sp=20)
add(K,'프리스탠딩','삼성','RM70F91R1ZG',1,0,2790,fin=2790,sp=30,note='경쟁사 282만 / 당사 279만 / 3만 우위 ※ 롯데제휴 결제시 추가 12만 CB')
add(K,'프리스탠딩','LG','M876GBB131.AKOR',0,0,4090,fin=4090)
add(K,'프리스탠딩','LG','M876GBB232.AKOR',1,0,3700,fin=3700,sp=20,hot=1,note='경쟁사 동일모델 370.7만 / 당사 370만 / 0.7만 우위 ※ 삼성제휴 결제시 추가 9만 CB')
add(K,'프리스탠딩','LG','H876GBB111.CKOR',0,0,3150,fin=3150,note='경쟁사 동일모델 동일가 운영')
add(K,'프리스탠딩','LG','H876GGA031.CKOR',0,0,2490,fin=2490,sp=30,note='물류재고 한정 ※ 삼성제휴 결제시 추가 15만 CB')
add(K,'프리스탠딩','LG','T876MRQ012.CKOR',0,0,1950,fin=1950,sp=30,note='※ NH카드 결제시 추가 15만 CB')
add(K,'프리스탠딩','LG','T876MEE1S1.CKOR',0,0,2560,fin=2560,sp=20)
add(K,'양문형','삼성','RS84DG5022B4',0,0,1690,fin=1690,sp=30,note='※ 롯데제휴 결제시 추가 9만 CB')
add(K,'양문형','LG','S834MQQ141.CKOR',0,0,2450,fin=2450)
add(K,'양문형','LG','S836GBB132.CKOR',0,0,2450,fin=2450)
add(K,'양문형','LG','S656MEE132.CKOR',0,0,1950,fin=1950,sp=30,note='※ NH카드 결제시 추가 15만 CB')
add(K,'일반','삼성','RT53DB7A1CET',0,0,1290,fin=1290,sp=20)
add(K,'일반','삼성','RT42CG6024S9',0,0,790,fin=790,sp=10)
add(K,'일반','LG','B502S53.AKOR',0,0,810,fin=810)
add(K,'중소브랜드','캐리어','MRNF601SPM2',0,0,990,fin=990,sp=20)
add(K,'중소브랜드','캐리어','KRNF618YPS1',0,0,1090,fin=1090,sp=30)
add(K,'중소브랜드','캐리어','MRNS525SPM1',0,0,699,fin=699,sp=20)
add(K,'중소브랜드','쿠쿠','CRG-CR4810MS',0,0,830,fin=830,sp=20)
add(K,'중소브랜드','쿠쿠','CRG-AT5110MS',0,0,719,fin=719,sp=20)
add(K,'중소브랜드','쿠쿠','CKR-DFFD1830MGW',0,0,799,fin=799,sp=20,note='경쟁사 동일모델 95.9만 / 당사 84.9만 / 11만 우위')
add(K,'중소브랜드','쿠쿠','CFZ-CF2310MS',0,0,599,fin=599,sp=30)
# ── 김치냉장고 (스마트체인지 CB)
K='김치냉장고'
add(K,'키친핏 & Fit&Max','삼성','RK70F42F2X',1,0,3150,sc=300,fin=2850,sp=20,note='경쟁사 285만 / 당사 285만 / 동일가 ※ 롯데제휴 결제시 추가 15만 CB')
add(K,'키친핏 & Fit&Max','삼성','RK70F42F2XJ',1,0,3330,sc=300,fin=3030,sp=20)
add(K,'키친핏 & Fit&Max','삼성','RK70F42F2ZG',1,0,3090,sc=300,fin=2790,sp=20)
add(K,'키친핏 & Fit&Max','삼성','RQ33DB74B1EW',1,0,2090,sc=200,fin=1890,sp=20,note='경쟁사 7411W6 225만 / 당사 74B1EW 189만 / 36만 우위 ※ 롯데제휴 결제시 추가 12만 CB')
add(K,'키친핏 & Fit&Max','LG','Z484GBB153S.AKOR',0,0,3290,sc=300,fin=2990,sp=20)
add(K,'키친핏 & Fit&Max','LG','Z484GBB152.AKOR',1,1,3510,acb=60,sc=300,fin=3150,sp=20,note='경쟁사 348만 / 당사 315만 / 33만 우위 ※ 삼성제휴 결제시 추가 9만 CB')
add(K,'키친핏 & Fit&Max','LG','Z386GBB241.AKOR',1,1,2930,acb=40,sc=200,fin=2690,sp=20,note='경쟁사 292.3만 / 당사 269만 / 23.3만 우위 ※ 삼성제휴 결제시 추가 9만 CB')
add(K,'키친핏 & Fit&Max','LG','Z334GBB151.AKOR',0,0,2990,sc=200,fin=2790,sold=1,note='진열 소진')
add(K,'프리스탠딩','삼성','RK70F49F1X',1,0,2790,sc=200,fin=2590,sp=20)
add(K,'프리스탠딩','삼성','RK70F49F1XJ',1,0,2790,sc=200,fin=2590,sp=20)
add(K,'프리스탠딩','삼성','RK70F49F1ZG',1,0,2310,sc=200,fin=2110,sp=20,note='경쟁사 D1A 239만 / 당사 F1ZG 211만 / 28만 우위 · 당사 : 에센셜, 맞춤숙성X, 일반 쿨링 커버')
add(K,'프리스탠딩','삼성','RK70F49F1DD',1,0,2390,sc=200,fin=2190,sp=20)
add(K,'프리스탠딩','삼성','RK70F58M1ZG',1,0,2590,sc=200,fin=2390,sp=20,note='※ 롯데제휴 결제시 추가 9만 CB')
add(K,'프리스탠딩','삼성','RQ33DG71G1S9',1,0,1850,sc=100,fin=1750,sp=20,note='경쟁사 175만 / 당사 175만 / 동일가')
add(K,'프리스탠딩','LG','Z509MHHF23.AKOR',0,0,2350,acb=60,sc=200,fin=2090,sp=20,note='경쟁사 MEEF33 219.6만 / 당사 MHHF23 209만 / 10.6만 우위 · 경쟁사 베이지, 상칸 김치통 6개 / 당사 크림 화이트, 상칸 김치통 3개 ※ 삼성제휴 결제시 추가 15만 CB')
add(K,'프리스탠딩','LG','Z495GBB251.AKOR',1,1,3950,acb=60,sc=300,fin=3590,sp=20,note='경쟁사 386.7만 / 당사 359만 / 27.7만 우위 ※ 삼성제휴 결제시 추가 15만 CB')
add(K,'프리스탠딩','LG','Z490MEEF11.AKOR',1,0,2930,acb=60,sc=200,fin=2670,sp=20,note='경쟁사 267.3만 / 당사 267만 / 0.3만 우위')
add(K,'프리스탠딩','LG','Z330MEEF21.AKOR',0,0,2140,acb=40,sc=200,fin=1900,sp=20,note='경쟁사 MQQF21 196.9만 / 당사 MEEF21 190만 / 6.9만 우위')
add(K,'프리스탠딩','LG','Z330MPSF21.AKOR',0,0,2290,sc=200,fin=2090,sp=20)
add(K,'뚜껑식','삼성','RP22C3111Z1',0,0,1020,sc=100,fin=920,sp=10,note='경쟁사 108만 / 당사 92만 / 16만 우위')
add(K,'뚜껑식','삼성','RP13C1022Z1',0,0,690,fin=690,sp=10)
add(K,'뚜껑식','LG','K225S121.AKOR',0,0,1140,acb=20,sc=100,fin=1020,sp=10,note='경쟁사 112.2만 / 당사 102만 / 10.2만 우위')
add(K,'뚜껑식','LG','K225LW121.AKOR',0,0,1220,sc=100,fin=1120,sp=10)
add(K,'기타브랜드','하이얼','ARK338MNWE',0,0,1290,fin=1290,sp=50,note='※ NH카드 결제시 추가 15만 CB')
add(K,'기타브랜드','쿠쿠','CKR-BFFD1230GEG',0,0,699,fin=699,sp=40)
# ── TV
K='TV'
for m,s,mu,p,hot,note in [('KQ83SH90AEXKR','OLED',1,6790,1,'경쟁사 동일모델 707만 / 당사 679만 / 28만 우위 ※ 롯데제휴 결제시 추가 15만 CB'),
 ('KQ77SH85AEXKR','OLED',1,3990,1,'프리미엄 PKG 적극 활용 ※ 롯데제휴 결제시 추가 15만 CB'),
 ('KQ65SH85AEXKR','OLED',1,2590,0,'경쟁사 동일모델 259만 / 당사 259만 / 동일가'),
 ('KQ55SH85AEXKR','OLED',1,2000,0,''),('KQ48SH85AEXKR','OLED',0,1800,0,''),
 ('KMR75RH85AFXKR','Micro RGB',1,3590,0,'경쟁사 동일모델 364만 / 당사 359만 / 5만 우위'),
 ('KQ75QNH80AFXKR','QLED',1,2890,0,'경쟁사 동일모델 289만 / 당사 289만 / 동일가'),
 ('KU85MH80AFXKR','미니 LED',1,2690,0,'경쟁사 동일모델 269만 / 당사 269만 / 동일가'),
 ('KU75MH80AFXKR','미니 LED',1,2000,0,''),
 ('KU65MH80AFXKR','미니 LED',0,1590,0,'경쟁사 동일모델 169만 / 당사 159만 / 10만 우위'),
 ('KU43MH70AFXKR','미니 LED',1,1000,0,'')]:
    add(K,s,'삼성',m,mu,0,p,fin=p,hot=hot,note=note)
for m,s,p,note in [('KQ83SF90AEXKR','OLED',5000,'보유점 : 청주현대, 서신'),('KQ77SF90AFXKR','OLED',3740,'보유점 : 익산'),
 ('KQ65SF90AFXKR','OLED',1530,'보유점 : 운정, 스페이스, 덕진'),('KQ65SF85AEXKR','OLED',2400,'보유점 : 포천'),
 ('KMR85RH85AFXKR','Micro RGB',5990,'진열소진'),('KQ75QNF85AFXKR','QLED',2690,'전시소진'),
 ('KQ75QND87AFXKR','QLED',3060,'보유점 : 운정'),('KQ85QD80AFXKR','QLED',2720,'보유점 : 상무'),
 ('KQ85QD70AFXKR','QLED',2040,'보유점 : 양주, 비산, 김포'),('KQ75QF8DAFXKR','QLED',1960,'보유점 : 비산')]:
    add(K,'소진 · '+s,'삼성',m,1,0,p,fin=p,sold=1,note=note)
# ── 세탁기 · 건조기 · 의류관리기
K='세탁기'
add(K,'콤보','삼성','WD90F25AHS',1,0,3900,acb=100,fin=3800,hot=1,note='경쟁사 AHY 379.9만 / 당사 AHS 380만 / 0.1만 열위')
add(K,'콤보','삼성','WD90H25BHY',1,0,4100,acb=100,fin=4000)
add(K,'콤보','삼성','WD90H25BHW',1,0,4000,acb=100,fin=3900,note='경쟁사 BHB 395.9만 / 당사 BHW 390만 / 5.9만 우위')
add(K,'콤보','LG','FC2521SX6CX.CKOR',1,1,5990,mcb=300,fin=5690,note='경쟁사 587만 / 당사 569만 / 18만 우위')
add(K,'콤보','LG','FC2521EQ6CX.CKOR',1,0,5890,mcb=300,fin=5590,note='트루스팀 X')
add(K,'콤보','LG','FH25EAX.CKOR',1,1,4040,mcb=300,fin=3740,hot=1,note='경쟁사 동일모델 454만 / 당사 374만 / 80만 우위 · 경쟁사 ESEFX 420만(스팀O, 자동세제X) · 양품 포함 진열 소진')
add(K,'일체형','삼성','WH90F2520BBHS',1,0,3400,fin=3400,hot=1,note='물류 재고 한정 ※ 롯데제휴 결제시 추가 15만 CB')
add(K,'일체형','삼성','WH90F2520AAHY',1,0,3800,fin=3800,hot=1,note='※ 롯데제휴 결제시 추가 15만 CB')
add(K,'일체형','삼성','WH90F2522BBHT',1,0,4100,fin=4100,note='BB모델 : 오토오픈도어X / 건조용량 22Kg')
add(K,'일체형','삼성','WH90F2120GBHW',0,0,2600,fin=2600,note='도어버스터')
add(K,'일체형','LG','WL22GEHU.AKOR',1,1,4290,fin=4290,note='경쟁사 GEHUR 439만 / 당사 429만 / 10만 우위')
add(K,'일체형','LG','WA2525GEP6H.AKOR',1,0,5090,fin=5090)
add(K,'일체형','LG','WA2525GEP6R.AKOR',1,1,5290,fin=5290,note='워시타워 신모델')
add(K,'일체형','LG','WA2525GEHF.AKOR',1,1,4690,fin=4690,hot=1,note='경쟁사 489만 / 당사 469만 / 20만 우위 ※ 물류 재고 한정 판매')
add(K,'일체형','LG','WA2525EGHF.AKOR',1,1,4490,fin=4490,note='※ 지점 보유재고 한정')
add(K,'일체형','LG','W2520WHM.AKOR',1,1,3390,fin=3390,hot=1,note='경쟁사 AKOR3 341만 · 물류재고 30대 한정 판매 ※ 삼성제휴 결제시 추가 15만 CB')
add(K,'분리형','삼성','WF80H24ADS',1,0,1750,fin=1750,note='당사 경쟁사비 가격 열위로 WF80F25BDY 전환 판매')
add(K,'분리형','삼성','DV80H22CDS',0,0,1750,fin=1750,note='당사 경쟁사비 가격 열위로 DV80F20DDY 전환 판매')
add(K,'분리형','삼성','WF80F25BDY',1,0,1650,fin=1650,note='물류 양품 및 진열소진 동일가 특가 진행 ※ 롯데제휴 결제시 추가 9만 CB')
add(K,'분리형','삼성','DV80F20DDY',0,0,1650,fin=1650,note='물류 양품 및 진열소진 동일가 특가 진행 ※ 롯데제휴 결제시 추가 9만 CB')
add(K,'분리형','LG','FX25EF.AKOR',1,1,2100,fin=2100,note='세트코드 : FX25EF-5GS.AKOR')
add(K,'분리형','LG','RD25GS.AKOR',1,1,2440,fin=2440)
add('건조기','건조기','삼성','DV20CB8800BV',0,0,1550,fin=1550,note='물류 양품 및 진열소진 동일가 특가 진행 ※ 롯데제휴 결제시 추가 9만 CB')
add('의류관리기','의류관리기','삼성','DF80H24R1D',1,0,1950,fin=1950,note='에어드레서 신모델')
add('의류관리기','의류관리기','삼성','DF80H24R1P',1,0,1950,fin=1950,note='에어드레서 신모델')
add('의류관리기','의류관리기','LG','SC5GMR81S.AKOR',1,1,2640,fin=2640,note='※ 단종 / 진열 소진시 MD 별도 문의')
add('의류관리기','의류관리기','LG','SC5MBR71.AKOR',0,0,1590,fin=1590,sold=1,note='양품 & 진열 동일가 운영')
add('의류관리기','의류관리기','LG','SC5MBR71S.AKOR',1,1,2350,fin=2350,hot=1,note='※ 단종 / 진열 소진시 MD 별도 문의')
K='전자동'
add(K,'전자동','삼성','WA80F19SKC',0,0,950,fin=950,note='경쟁사 SKB 102.9만')
add(K,'전자동','삼성','WA80F19SKW',0,0,920,fin=920,note='경쟁사 SKB 102.9만')
add(K,'전자동','삼성','WA80F19S8W',0,0,650,fin=650,hot=1,note='도어버스터')
add(K,'전자동','LG','T22PZ9.AKOR',0,0,1290,fin=1290)
add(K,'전자동','LG','T21OZ0.AKOR',0,0,1290,fin=1290,note='(모델명 이미지 판독 확인 필요)')
add(K,'전자동','LG','T19MX8B.AKOR',0,0,850,fin=850,note='경쟁사 동일모델 89.9만 / 당사 85만 / 4.9만 우위 ※ 삼성제휴 결제시 추가 6만 CB')
add(K,'전자동','LG','T17DX3A.AKOR',0,0,690,fin=690)
add(K,'전자동','캐리어','KWMT-190AWMWW',0,0,579,fin=579,note='※ NH카드 결제시 추가 9만 CB')
add(K,'전자동','캐리어','KWMT-160AWNWW',0,0,449,fin=449)
add(K,'전자동','캐리어','KWMT-120AWNAW',0,0,369,fin=369,note='※ NH카드 결제시 추가 6만 CB')
add(K,'전자동','쿠쿠','CWM-ATFF1210B',0,0,479,fin=479)
# ── 에어컨
for m,mu,p,hot,sold,note in [('AF90H19D24SRS',1,3200,0,0,''),('AF90H17D24GRS',1,3400,0,0,''),('AF80F19D25WRS',1,3500,0,1,''),
 ('AF70F19D11WRS',1,2450,0,0,''),('AF70F17D11WRS',1,2300,1,0,''),('AF60F19D11WRS',0,2100,1,0,''),('AF60F17D11WRS',0,1980,0,0,''),
 ('AF90H22D35WRS',1,3200,0,1,'물류 완박, 진열 동일가'),('AF80F19D25BRS',1,2400,1,1,'진열소진')]:
    add('에어컨','에어컨','삼성',m,mu,0,p,fin=p,hot=hot,sold=sold,note=note)
# ── 소형가전
def bOf(m): return 'LG' if re.search(r'\.[A-Z]KOR\d?$',m) else '삼성'
for sub,rows in [('청소기',[('VR80F01ADG',1,0,1760,''),('VR80F01ADH',1,0,1760,''),('AI927BA.BKOR',1,1,1330,''),('AI948WA.BKOR',1,1,1610,''),
   ('A520HC.CKOR',1,1,790,''),('A720WA.CKOR',1,1,900,'※ 삼성제휴 결제시 추가 6만 CB'),('AS520WA.CKOR',1,0,590,''),
   ('B95AWBTH.CKOR',1,0,950,'진열 소진'),('B95AWBTH.CKOR1',1,0,950,'진열 소진'),('B95AWBH.CKOR',1,0,850,'진열 소진'),('B95AWBH.CKOR1',1,0,850,'진열 소진'),
   ('VS28D950ACB',1,0,860,'진열 소진'),('VS28D950ACA',1,0,790,'진열소진'),('AX958BWE.AKOR',0,0,759,'진열소진')]),
 ('전기레인지',[('NZ63DB553CFT',1,0,1810,''),('CC80H63U1HS',1,0,1540,''),('BEI3ANHLE.AKOR',1,1,1740,''),('BEI3ASB4E.AKOR',1,0,1590,''),
   ('BEI3AMB4E.AKOR',1,1,1769,'경쟁사 동일가 운영'),('BEI3ASMLE.AKOR',1,1,1690,'※ 삼성제휴 결제시 추가 6만 CB'),('BEI3QRBLE.AKOR',0,0,914,'경쟁사 동일가 운영')]),
 ('식기세척기',[('DUE6BGH1E.AKOR',1,1,1990,'경쟁사 209만 / 당사 199만 / 10만 우위 ※ 삼성제휴 결제시 추가 15만 CB'),('DW80F73Y1FEWT',0,0,1320,''),('DW90F79P1U01T',1,0,1870,'※ 롯데제휴 결제시 추가 9만 CB')]),
 ('공기청정기',[('AP90H10198UDD',1,0,1699,'※ 롯데제휴 결제시 추가 15만 CB'),('AP90H10163EDD',1,0,1499,''),('AP90F08163EDD',1,0,1329,''),
   ('AP90H03193UGD',1,0,899,'※ 롯데제휴 결제시 추가 9만 CB'),('AS356NSHH.AKOR',1,1,1749,'※ 삼성제휴 결제시 추가 15만 CB'),('AS186HWWA.AKOR',1,0,449,''),
   ('AX100DB990UDD',1,0,890,''),('AX033DB900EGD',0,0,499,'진열소진')])]:
    for m,mu,la,p,note in rows:
        sold=1 if m.startswith(('B95AW','VS28D950','AX958','AX100','AX033')) else 0
        add('소형가전',sub,bOf(m),m,mu,la,p,fin=p,sold=sold,note=note)

# ── 벽걸이 자재 (TV 설치 자재 · 캐시백 · 다품목 없음, 동욱 2026-12-04)
for m,p in [('WMN-B05FB/KR',100),('WMN-B16FB/KR',100),('WMN-B30FB/KR',200)]:
    add('벽걸이 자재','TV 벽걸이','삼성',m,0,0,p,fin=p,note='TV 벽걸이 설치 자재 · 캐시백 · 다품목 대상 아님')

# ── 엑셀 읽기 (내용으로 종류 판단)
def read_xl(paths):
    import openpyxl
    got = {}
    for p in paths:
        wb = openpyxl.load_workbook(p, data_only=True)
        for ws in wb.worksheets:
            vals = [[c for c in r] for r in ws.iter_rows(values_only=True)]
            flat = ' '.join(str(c) for r in vals[:12] for c in r if c is not None)
            if '스마트패키지 품목 수 혜택 대상모델' in flat:
                hdr = None
                for i, r in enumerate(vals):
                    if '품목' in r and '모델명' in r: hdr = i; break
                ci = list(vals[hdr]); kc = ci.index('품목'); gc = ci.index('모델군'); mc = ci.index('모델명')
                lk = [j for j, v in enumerate(ci) if v == '품목' and j > mc]
                models, lite, tiers = [], [], {}
                for r in vals[hdr + 1:]:
                    if r[kc] and r[mc] and r[kc] != '필터': models.append([str(r[kc]).strip(), str(r[gc] or '').strip(), str(r[mc]).strip().upper()])
                    if lk and r[lk[0]] and r[lk[0] + 2] and r[lk[0]] != '필터': lite.append([str(r[lk[0]]).strip(), str(r[lk[0] + 1] or '').strip(), str(r[lk[0] + 2]).strip().upper()])
                # 품목수 · 혜택(만) 표
                for i, r in enumerate(vals):
                    if '품목수' in r:
                        j = r.index('품목수')
                        for r2 in vals[i + 1:]:
                            if isinstance(r2[j], int) and isinstance(r2[j + 1], (int, float)): tiers[str(r2[j])] = int(r2[j + 1] * 10000)
                            elif r2[j] is None: break
                        break
                got['smart'] = {'models': models, 'lite': lite, 'tiers': tiers}
            elif '삼.세.판' in flat and '모델별' in flat:
                hdr = next(i for i, r in enumerate(vals) if '모델명' in r)
                ci = list(vals[hdr]); kc = ci.index('품목'); mc = ci.index('모델명'); ac = next(j for j, v in enumerate(ci) if v and '정책' in str(v))
                got['sam3'] = [[str(r[kc]).strip(), str(r[mc]).strip().upper(), int(r[ac])] for r in vals[hdr + 1:] if r[mc] and isinstance(r[ac], (int, float))]
            elif '비스포크' in ws.title or ('12월 대상모델' in flat):
                hdr = next((i for i, r in enumerate(vals) if '12월 대상모델' in r), None)
                if hdr is None: continue
                ci = list(vals[hdr]); kc = ci.index('품목'); mc = ci.index('모델'); ac = ci.index('12월'); oc = ci.index('12월 대상모델')
                inc, exc = [], []
                for r in vals[hdr + 1:]:
                    if not r[mc] or not r[kc]: continue
                    if r[oc] == 'O' and isinstance(r[ac], (int, float)): inc.append([str(r[kc]).strip(), str(r[mc]).strip().upper(), int(r[ac])])
                    elif r[oc] == 'X': exc.append(str(r[mc]).strip().upper())
                got['bespoke'] = {'models': inc, 'exclude': exc}
    return got

XL = read_xl(sys.argv[1:])
print('엑셀:', {k: (len(v) if isinstance(v, list) else {kk: len(vv) for kk, vv in v.items()}) for k, v in XL.items()})
# 검증 · 변환
out=[];bad=[]
seen=set()
for r in R:
    assert r['m'] not in seen,r['m'];seen.add(r['m'])
    ben=r['mcb']+r['acb']+r['scb']+r['sc']
    if r['p']-ben!=r['fin']: bad.append((r['m'],r['p'],ben,r['fin']))
    cards=[[c,int(float(a)*10000)] for c,a in re.findall(r'(롯데|삼성|NH)(?:제휴|카드) 결제시 추가 ([\d.]+)만 CB',r['note'])]
    o={'g':r['g'],'s':r['sub'],'b':r['b'],'m':r['m'],'p':r['p']*1000}
    for k in ('mcb','acb','scb','sc'):
        if r[k]:o[k]=r[k]*1000
    if ben:o['ben']=ben*1000
    o['fin']=r['fin']*1000
    if r['mu']:o['mu']=1
    if r['la']:o['la']=1
    if r['sp']:o['sp']=r['sp']*1000
    if r['hot']:o['hot']=1
    if r['sold']:o['sold']=1
    cards=[c for c in cards if c[0]!='롯데']  # 롯데 모델별 추가 CB는 lotteSpecial 표(기간 한정)가 기준
    if cards:o['card']=cards
    if r['note']:o['note']=r['note']
    out.append(o)
print('rows',len(out),'mismatch',bad)
from collections import Counter

DB={'label':'2026.12','src':'12월 일시불 판매 단가표 이미지 (2026-12-04 받음 · 엑셀 오면 엑셀 값으로 교체)',
 'unit':'원','cols':{'p':'판매가','mcb':'월 C/B','acb':'추가 C/B','scb':'동시구매 C/B','sc':'스마트체인지 C/B (김치냉장고)','ben':'혜택 합','fin':'최종 혜택가','mu':'다품목 ●','la':'랜드온리 ●','sp':'시상금 (직원용, 고객 화면 X)','hot':'⚡ 표시','sold':'빨간 모델 (소진 · 진열 · 보유점 한정)','card':'제휴카드 결제시 추가 CB [카드, 원]'},
 'kimchiSC':{'name':'김치냉장고 스마트체인지 캐시백 (12월)','brands':['삼성','LG'],'tiers':[[1000000,100000],[2000000,200000],[3000000,300000]],
   'rules':['결제 100만원부터 1구간 (이상 기준)','AP/AA 모델은 패널 포함 합산 결제가로 구간 판단','구독은 스마트체인지 미대상','판매DB 확인 후 수기 정산 (전산등록 X) · 판매 기준']},
 'cards':[
  {'id':'samsung','name':'전자랜드 라이트 삼성카드 (삼성제휴)','start':'2026-12-01','end':'2026-12-31',
   'tiers':[[1000000,50000,0],[2000000,100000,0],[3000000,150000,0],[5000000,250000,60000],[7000000,350000,60000],[10000000,500000,60000],[15000000,690000,60000],[20000000,940000,60000]],
   'tierCols':['결제 금액 이상','금액대별 기본 캐시백','라이트 할부 캐시백'],'newCB':50000,
   'max':[[1000000,100000],[2000000,150000],[3000000,200000],[5000000,360000],[7000000,460000],[10000000,610000],[15000000,800000],[20000000,1050000]],
   'monthly':{'max':24,'note':'라이트 할부 이용 고객 한정 · 카드사 승인실적 기준','tiers':[[300000,10000,3000,3000],[700000,14000,5000,5000],[1500000,20000,8000,8000]],'cols':['전월 이용 이상','기본','생활요금 정기결제','주유/쇼핑몰 할인']},
   'rules':['라이트 할부 캐시백 6만: 라이트 할부 24만 이상 이용 + 500만↑ 결제 (기존 발급 고객 동일 적용)','신규 발급 캐시백 5만: 삼성카드 전체 상품 대상 6개월 내 무실적 고객 한정 / 라이트 할부 24만 이상 이용 조건','1,500만↑ · 2,000만↑ 구간은 라이트 할부 이용 필수 (미이용 시 1,000만↑ 50만 혜택 적용)','월중 동일 전표 내 동일 카드 2회 이상 결제/매칭 시 총 합산 결제 금액 기준 금액대별 캐시백']},
  {'id':'lotte','name':'전자랜드 스페셜 롯데카드 (롯데제휴)','start':'2026-12-01','end':'2026-12-31',
   'tiers':[[1000000,70000],[2000000,120000],[3000000,170000],[5000000,250000],[7000000,350000],[10000000,500000],[15000000,500000],[20000000,500000]],
   'tierCols':['결제 금액 이상','일반결제 캐시백'],
   'monthly':{'max':36,'note':'6, 12, 24개월 할부 결제 & 유지 필수 · 카드사 승인실적 기준','tiers':[[300000,13000],[700000,17000],[1200000,23000]],'cols':['전월 이용 이상','월 캐시백']},
   'rules':['당월 발급 + 당월 결제 (일시불, 6, 12, 24개월 할부 결제 조건)','카드발급 시 유치자 사번 미입력건 → 캐시백 미적용','상조 연계: 상조 결제 금액(110, 220, 330, 440만)을 제외한 차액에 대해 금액대별 캐시백','6개월 할부 40만원 결제 & 일시불 500만원 결제 시 → 금액대별 캐시백 & 이용조건 캐시백 중복적용 가능','월중 동일 전표 내 동일 카드 2회 이상 결제/매칭 시 총 합산 결제 금액 기준 (단, 합산 1,000만↑ 및 각 결제건별 일시불, 6, 12, 24개월 할부 조건)']}],
 'payco':{'name':'PAYCO 포인트 충전 결제 즉시 할인','start':'2026-12-01','end':'2026-12-13','rate':0.08,
   'tiers':[[50000,4000],[100000,8000],[300000,24000],[500000,40000],[1000000,80000],[2000000,160000]],
   'rules':['PAYCO 회원 기준 행사 기간 내 1인 1회','PAYCO 포인트 충전 및 결제 시에만 적용 (카드 결제 X)','기간 내 중복 결제 시 최초 결제건 1회만','당사 및 제휴사 사정에 따라 조기 종료 또는 연장 가능']},
 'smartPkg':{'name':'삼성 스마트 패키지 26.12월 (일시불 다품목)','start':'2026-12-01','end':'2026-12-31','cards':['삼성','롯데','신한','NH농협','우리'],
   'tiers':{str(n):v*10000 for n,v in [(2,10),(3,15),(4,25),(5,65),(6,80),(7,95),(8,145),(9,165),(10,185),(11,245),(12,270),(13,295),(14,320),(15,350),(16,420),(17,450),(18,480),(19,510),(20,540),(21,570)]},
   'lite':{'each':30000,'max':3,'models':[['모니터','스마트모니터','LS43FM702UKXKR'],['모니터','스마트모니터','LS43FM1E3UKXKR'],['모니터','스마트모니터','LS32FM803UKXKR'],['모니터','스마트모니터','LS32FM702UKXKR'],['모니터','스마트모니터','LS32FM703UKXKR'],['모니터','스마트모니터','LS32FM1E3UKXKR'],['식기세척기','카운터탑','DW30CB305CW0'],['식기세척기','카운터탑','DW30CB305CE0'],['식기세척기','카운터탑','DW30FB305CW0'],['식기세척기','카운터탑','DW30FB305CE0']]},
   'rules':['대상모델 2품목↑ 동시 구매시부터, 품목수 구간별 혜택','라이트 모델은 품목 수 카운팅 제외 · 라이트 모델 포함 2품목 이상 동시구매시 라이트 모델 대당 3만 (최대 3대, 라이트 내 품목 중복 불가)','동일 품목 불가 (같은 품목은 1품목)','5대 카드 한정 (삼성, 롯데, 신한, NH농협, 우리)','12, 27.1월 인도 → 2월 반영 / 2, 3월 인도 → 4월 반영 (지급조건 불충족시 반영해도 미지급) · 27.3월 이후 배송 건 지급 불가','삼성(제휴) · 롯데(제휴)카드 카드사 캐시백은 당월결제시 익월 말 또는 익익월 초 지급','주문취소 · 반품 · 특판 · SMB 판매 건 제외 / 판매전표 기준 배송지(우편번호) 2개 이하 건만 정산'],
   'modelList':'(별첨) 삼성_스마트_26.12월_모델리스트 — 아직 못 받음 (그 전에는 단가표의 다품목 ● 모델로 계산)'},
 'tvPremium':{'name':'삼성 TV 프리미엄 패키지 (판촉 예시)','start':'2026-12-04','end':'2026-12-07','rule':'기본 TV(KQ77SH85 · KQ83SH90) + 세컨드 TV 택1 → 고른 TV에 따라 프리미엄 CB (KU50MH70 35만 · KU27LSFM7 30만) · 사운드바 HW-Q800H 같이 사면 동시 61만 (해당 모델만) · 금액은 예시 기준 (동욱 확인 2026-12-04)',
   'base':['KQ77SH85AEXKR','KQ83SH90AEXKR'],'addon':{'KU50MH70AFXKR':350000,'KU27LSFM7AXXKR':300000},'soundbar':{'HW-Q800H/KR':610000},'soundbarBase':['KQ77SH85AEXKR'],
   'soundbarPairs':[{'tv':['KU65MH80AFXKR','KU75MH80AFXKR','KU85MH80AFXKR'],'sb':'HW-Q800H/KR','amt':410000,'note':'미니 LED MH80 + 사운드바 HW-Q800H 동시구매 41만 (동욱 공지 2026-12-04 · 이 3모델만)'}],
   'secondTV':['KU43MH70AFXKR','KU50MH70AFXKR','KU27LSFM7AXXKR'],'secondTVNote':'삼성은 대형 TV와 세컨드(작은) TV를 다른 품목으로 셈 — 모델표 받기 전까지 이 2개만 세컨드 TV',
   'extraModels':{'KU50MH70AFXKR':{'p':1190000,'lotteAdd':90000},'KU27LSFM7AXXKR':{'p':1490000},'HW-Q800H/KR':{'p':860000}},
   'examples':[
    {'models':['KQ77SH85AEXKR','KU50MH70AFXKR','HW-Q800H/KR'],'pay':6040000,'lotteTier':250000,'lotteAdd':[150000,90000,0],'premium':350000,'soundbar':610000,'multi':150000,'final':4440000},
    {'models':['KQ77SH85AEXKR','KU27LSFM7AXXKR','HW-Q800H/KR'],'pay':6340000,'lotteTier':250000,'lotteAdd':[150000,0,0],'premium':300000,'soundbar':610000,'multi':150000,'final':4880000},
    {'models':['KQ83SH90AEXKR','KU50MH70AFXKR'],'pay':7980000,'lotteTier':350000,'lotteAdd':[150000,90000],'premium':350000,'multi':100000,'final':6940000,'online':7471520},
    {'models':['KQ83SH90AEXKR','KU27LSFM7AXXKR'],'pay':8280000,'lotteTier':350000,'lotteAdd':[150000,0],'premium':300000,'multi':100000,'final':7380000,'online':7764000}]},
 'sam3':{'name':'12월 新 삼.세.판 캐시백','start':'2026-12-01','end':'2026-12-31','minCat':3,'cards':['삼성','롯데','농협','신한','우리'],
   'rules':['행사모델 3품목 이상 구매 시 모델별 캐시백','구독모델 제외 (구독 판매 모델은 대상 아님)','동일전표 품목당 1건 집계 (동일모델 2대 = 1품목)','청소기(로봇/스틱)는 한 품목 (스마트패키지 품목 기준과 다름) · 2nd TV는 TV와 다른 품목','대상카드 삼성 · 롯데 · 농협 · 신한 · 우리','배송지 2개 이하 판매건 · 판매 12월 · 인도 12월~27.3월 (27.3월 이후 인도건 소급 불가)','모델코드 끝 N(에어컨)은 단가표 RS 세트코드와 같은 모델로 봄'],
   'models':[['냉장고', 'RM80F91K1A', 150000], ['냉장고', 'RM80F91M1XJ', 150000], ['냉장고', 'RM70F91R1ZG', 150000], ['냉장고', 'RM70F64M2ZG', 150000], ['냉장고', 'RM70F64R1X', 150000], ['김치냉장고', 'RK70F58M1ZG', 120000], ['김치냉장고', 'RK70F49F1ZG', 120000], ['김치냉장고', 'RK70F42F2X', 120000], ['김치냉장고', 'RQ33DB74B1EW', 70000], ['김치냉장고', 'RQ33DB74B1AP', 70000], ['세탁기', 'WD90F25AHS', 180000], ['세탁기', 'WD90H25BHY', 180000], ['세탁기', 'WD90H25BHW', 180000], ['세탁기', 'WF90F25BBT', 180000], ['세탁기', 'WF90F25ABY', 180000], ['세탁기', 'WF90F25BBS', 160000], ['세탁기', 'WF80H24ADS', 150000], ['에어드레서', 'DF90H24R4D', 120000], ['에어드레서', 'DF80H24R1D', 100000], ['에어드레서', 'DF80H24R1P', 100000], ['에어컨', 'AF90H22D35WN', 200000], ['에어컨', 'AF90H19D24SN', 150000], ['에어컨', 'AF80F19D25BN', 120000], ['에어컨', 'AF80F19D25WN', 120000], ['에어컨', 'AF70F19D11WN', 100000], ['에어컨', 'AF70F17D11WN', 100000], ['SAC', 'AJ050RXH5BC1', 250000], ['SAC', 'AJ050MXHNBC1', 250000], ['SAC', 'AJ060MXHNBC1', 250000], ['SAC', 'AJ030RXH4BC1', 200000], ['SAC', 'AJ030MXHNBC1', 200000], ['SAC', 'AJ040RXH4BC1', 200000], ['SAC', 'AJ040MXHNBC1', 200000], ['SAC', 'AJ025RXH3BC1', 150000], ['SAC', 'AJ025MXHNBC1', 150000], ['TV', 'KMR85RH85AFXKR', 150000], ['TV', 'KMR75RH85AFXKR', 150000], ['TV', 'KQ100QNH80FXKR', 150000], ['TV', 'KQ83SH90AEXKR', 150000], ['TV', 'KQ77SH85AEXKR', 150000], ['TV', 'KQ65SH85AEXKR', 50000], ['2nd TV', 'KU43MH70AFXKR', 50000], ['2nd TV', 'KU50MH70AFXKR', 50000], ['공기청정기', 'AP90H10198UDD', 100000], ['공기청정기', 'AP90H10163EDD', 80000], ['공기청정기', 'AP90F08163EDD', 70000], ['공기청정기', 'AP90H03193UGD', 50000], ['공기청정기', 'AP90H03163EGD', 40000], ['제습기', 'AY70H21100GVD', 30000], ['제습기', 'AY70H23100GTD', 30000], ['제습기', 'AY18CG7500GGD', 30000], ['식기세척기', 'DW90F79P1UAP', 50000], ['식기세척기', 'DW90F79P1U01', 50000], ['전기레인지', 'NZ63DB553CFT', 50000], ['전기레인지', 'CC80H63G1HS', 50000], ['전기레인지', 'CC80H63U1HS', 50000], ['청소기', 'VR80F01SDG', 20000], ['청소기', 'VR80F01ADG', 20000], ['청소기', 'VR80F01ADH', 20000], ['청소기', 'VR90F01SAG', 20000], ['청소기', 'VS90F40CRG', 20000], ['청소기', 'VS90F40CRK', 20000], ['청소기', 'VS28D950ACB', 20000], ['청소기', 'VS28D950HCB', 20000]]},
 'bespoke':{'name':'12월 삼성 BESPOKE 패키지 (냉장고 + 김치냉장고)','start':'2026-12-01','end':'2026-12-31','minModels':2,
   'rules':['냉장고 · 김치냉장고 대상모델 2개 이상 구매 시 모델별 캐시백 (대당) · 냉장고끼리 · 김치냉장고끼리도 적용','동일모델 2개 구매는 적용 불가 (같은 모델 2대 = 대상 아님)','다품목 중복 적용','인도완료 후 지급 · 배송지 우편번호 3개 이상 지급 불가','11월 모델 15개 12월 제외 (아래 exclude)'],
   'models':[['김치냉장고', 'RK70F42F2X', 140000], ['김치냉장고', 'RK70F42F2XJ', 140000], ['김치냉장고', 'RK70F42F2ZG', 140000], ['김치냉장고', 'RQ33DB74B1EW', 100000], ['김치냉장고', 'RK70F58M1ZG', 100000], ['김치냉장고', 'RK70F49F1X', 100000], ['김치냉장고', 'RK70F49F1XJ', 100000], ['김치냉장고', 'RK70F49F1ZG', 100000], ['김치냉장고', 'RQ34C7835AP', 90000], ['김치냉장고', 'RQ34C7935AP', 90000], ['김치냉장고', 'RQ33DB74B1AP', 90000], ['냉장고', 'RW24B5920AP', 150000], ['냉장고', 'RR40A7985AP', 150000], ['냉장고', 'RM80F91M1XJ', 150000], ['냉장고', 'RM90F64E2W', 150000], ['냉장고', 'RM70F64M2ZG', 150000], ['냉장고', 'RM70F64R1X', 150000], ['냉장고', 'RM70F64R1G', 120000], ['냉장고', 'RM70F63R2XJ', 120000], ['냉장고', 'RM70F91R1ZG', 100000], ['냉장고', 'RM80F91K1A', 100000], ['냉장고', 'RM80F91L1XJ', 100000], ['냉장고', 'RM70F90M2ZG', 100000], ['냉장고', 'RM70F90Q2A', 100000], ['냉장고', 'RR40C7885AP', 70000], ['냉장고', 'RR40C7985AP', 70000], ['냉장고', 'RZ34C7855AP', 70000], ['냉장고', 'RZ34C7955AP', 70000]],
   'exclude':'RQ49C9401AP RQ49DB940101 RQ42DB94J2AP RQ49DB9401EW RR40B9981APG RW33B9981APG RZ38B9881APG RZ34A7955AP RF60DB9KF1W6 RZ24C59G0AP RF85DB91F1W6 RZ24C58G0AP RF80DB934235 RF85DB91F1AP RF85DB91F1H6'.split()},
 'cardSpecial':[{'card':'롯데','name':'26.12월 전자랜드 & 롯데제휴카드 특별캐시백 한정 판촉','start':'2026-12-04','end':'2026-12-07',
   'rules':['롯데제휴카드 결제만 (일반 롯데카드 제외)','전표 전체 금액의 1회 50% 이상 결제 시 적용','삼성 · LG 구독은 미적용','조건 미준수 누락건 · 기간 외 모델 변경 재등록건 소급 불가','카드 매칭기간 준수'],
   'models':{'KQ83SH90AEXKR':150000,'KQ77SH85AEXKR':150000,'KU50MH70AFXKR':90000,'WH90F2520BBHS':150000,'WH90F2520AAHY':150000,'WF80F25BDY':90000,
     'DV20CB8800BV':90000,'DV80F20DDY':90000,'RK70F58M1ZG':90000,'RK70F49F1ZG':60000,'RQ33DB74B1EW':120000,'RK70F42F2X':150000,
     'RS84DG5022B4':90000,'RM70F64R1X':120000,'RM70F91R1ZG':120000,'RM80F91M1XJ':150000,'AP90H10198UDD':150000,'AP90H03193UGD':90000,'DW90F79P1U01T':90000}}],
 'alias':{'WH90F2520BBHS':'WF90F25BBS','WH90F2520AAHY':'WF90F25ABY','WH90F2522BBHT':'WF90F25BBT'},
 'aliasNote':'세트코드 → 단품 모델 (동욱 확인 2026-12-04): 세트코드로 담아도 다품목 · 삼세판은 단품 모델로 계산',
 'items':out}
# 엑셀 값으로 덮기 (엑셀 = 기준)
if 'sam3' in XL:
    img = {m[1]: m[2] for m in DB['sam3']['models']}; xs = {m[1]: m[2] for m in XL['sam3']}
    if img != xs: print('⚠️ 삼세판 이미지 ≠ 엑셀:', {k: (img.get(k), xs.get(k)) for k in set(img) | set(xs) if img.get(k) != xs.get(k)})
    DB['sam3']['models'] = XL['sam3']; DB['sam3']['src'] = '엑셀'
if 'bespoke' in XL:
    img = {m[1]: m[2] for m in DB['bespoke']['models']}; xs = {m[1]: m[2] for m in XL['bespoke']['models']}
    if img != xs: print('⚠️ BESPOKE 이미지 ≠ 엑셀:', {k: (img.get(k), xs.get(k)) for k in set(img) | set(xs) if img.get(k) != xs.get(k)})
    DB['bespoke']['models'] = XL['bespoke']['models']; DB['bespoke']['exclude'] = XL['bespoke']['exclude']; DB['bespoke']['src'] = '엑셀'
if 'smart' in XL:
    sp = DB['smartPkg']; t = dict(sp['tiers']); xt = XL['smart']['tiers']
    diff = {k: (t.get(k), xt.get(k)) for k in xt if t.get(k) != xt.get(k)}
    if diff: print('⚠️ 스마트 패키지 구간 공지 ≠ 엑셀:', diff)
    t.update(xt); sp['tiers'] = t
    sp['models'] = XL['smart']['models']; sp['lite']['models'] = XL['smart']['lite'] or sp['lite']['models']
    sp['modelList'] = '엑셀 (삼스패 대상모델) %d개 · 품목 = 다품목 품목 수 기준' % len(sp['models'])
    sp['rules'].append('스마트모니터 LS32FM700MKXKR · LS43FM703UKXKR는 무빙스탠드(HA-MTS2S32WRM · HA-MTS2S43WHT) 같은 전표 동시구매 건만 삼스패 적용')
    if '21' not in xt: sp['rules'].append('21품목 570만은 엑셀 표에 없어 공지 이미지 값')
js='/* 일시불 판매가 · 캐시백 DB 2026.12 (12월 일시불 단가표 이미지 기준 · 엑셀이 오면 엑셀 값으로 교체) — 다품목 판촉 모델 리스트는 따로 받을 예정 */\nwindow.LUMP_DATA='+json.dumps(DB,ensure_ascii=False,separators=(',',':'))+';\n'
[open(os.path.join(ROOT, f),'w',encoding='utf-8').write(js) for f in ('data/lump.js','test/data/lump.js')]
import csv
with open(os.path.join(ROOT, 'tools', 'lump-2612.csv') if not os.path.isdir('/mnt/project-files/ss-lump') else '/mnt/project-files/ss-lump/lump-2612.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f);w.writerow(['품목','종류','브랜드','모델','다품목','랜드온리','판매가','월CB','추가CB','동시구매CB','스마트체인지CB','혜택합','최종혜택가','시상금','⚡','소진·한정','제휴카드 추가CB','비고'])
    for o in out: w.writerow([o['g'],o['s'],o['b'],o['m'],'●' if o.get('mu') else '','●' if o.get('la') else '',o['p'],o.get('mcb',''),o.get('acb',''),o.get('scb',''),o.get('sc',''),o.get('ben',''),o['fin'],o.get('sp',''),'⚡' if o.get('hot') else '','●' if o.get('sold') else '',' · '.join('%s %d'%(c,a) for c,a in o.get('card',[])),o.get('note','')])
