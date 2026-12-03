/* 🔢 모델명 채번 규칙 (삼성 가전) — 오른쪽 '채번 규칙' 탭을 처음 열 때만 불러와요 */
(function(){
const Y='D:2024년|C:2023년|B:2022년';
const YA='F:2025년|D:2024년|C:2023년|B:2022년|A:2021년|T:2020년|R:2019년';
const PY='25:25평|23:23평|20:20평|19:19평|18:18평|17:17평|16:16평';
const REF='A:인버터O · 냉난방O · R290|B:인버터O · 냉방전용 · R290|C:인버터O · 냉난방O · R32|D:인버터O · 냉방전용 · R32|E:인버터O · 냉난방O · R410a|F:인버터O · 냉방전용 · R410a|2:정속 · 냉난방O · R32|H:정속 · 냉방전용 · R32|J:정속 · 냉난방O · R410a|K:정속 · 냉방전용 · R410a';
const AI='4:VISION · 동영상 · 빅스비 · RADAR · WiFi|3:동영상 · 빅스비 · RADAR · WiFi|2:빅스비 · MDS/CSI · WiFi|B:빅스비 · WiFi|A:MDS · WiFi|1:WiFi만|0:AI 기능 없음';
const SET='R:홈멀티 SET|K:단품 SET|N:실내기|X:실외기';
const TVV='A:1st Version (기본)|B:미국 Walmart향|C:구주 에너지 인증 파생 모델|D:미국 클럽향|G:독일향';
const TVG='9:Flagship|8:Premium|7:Basic';
const TVP='X:완제품|S:반제품 SKD|C:반제품 CKD';
const EN='1:1등급|2:2등급|3:3등급';
const WC='S:다크스틸|T:실버스틸|Y:그레이지';
const DSP='9:7″ LCD|8:4.3″ LCD';
const FR_TYPE='RF:4도어|RS:양문형(SBS)';
const DOOR='5:F.Hub|4:싱글투명|2:D.FDSR|1:FDSR|0:일반';
const S=[
{c:'robot',t:'AI스팀 (로봇청소기)',ex:'VR7MD97716G',re:/^VR\d[A-Z]/,g:[
[2,'타입','VR:로봇청소기'],[1,'제품 구분①','7:올인원 (자동세척+먼지비움)'],[1,'제품 구분②','M:건습식'],[1,'년도',Y],[2,'시리즈','97:AI 스팀|96:스팀'],
[1,'특성① 센서 외','7:사물인식+사물감지(3D센서)+위치인식(LIDAR)+모니터링+음성인식(본체)|5:사물감지(dToF)+위치인식(LIDAR)+음성인식(모바일)'],
[1,'특성② 흡입력','1:10W'],[1,'특성③','6:회전물걸레+세자투+먼지백 UVC살균+항균 ACC.'],[0,'컬러','G:새틴그레이지|H:새틴차콜']]},
{c:'robot',t:'제트봇 AI (로봇청소기)',ex:'VR50C95A46S',re:/^VR\d\d/,g:[
[2,'타입','VR:로봇청소기'],[2,'메인 센서','50:사물인식+사물감지(3D센서)+위치인식(LIDAR)'],[1,'년도',Y],[2,'시리즈','95:제트봇 AI'],
[1,'특성① 기능','A:자동먼지배출+모니터링+음성인식+UVC'],[1,'특성② 흡입력','4:40W'],[1,'특성③','6:헤파필터+융브러시+WiFi+항균먼지백'],[0,'컬러','S:화이트/세이지그린|A:화이트/새틴베이지']]},
{c:'stick',t:'스틱청소기 (24년형 310W · 25년형 라이트)',ex:'VS28D950ACB',re:/^VS(2\d|30)/,g:[
[2,'타입','VS:스틱청소기'],[2,'흡입력','30:310W|28:280W|25:250W|22:220W'],[1,'년도',Y],[2,'시리즈','97:BESPOKE 제트 AI|95:BESPOKE 제트 AI 라이트'],
[1,'특성① 충전/거치/배터리','3:배터리 2개 (100분/60분)|2:배터리 2개 (60분/60분)|0:배터리 1개 (60분)'],
[1,'특성② 브러시','J:메인용 · 고온세척 · 펫|I:메인용 · 고온세척 · 침구|H:메인용 · 고온세척|D:메인용 · 물걸레|A:메인용'],
[1,'특성③','S:회전싸이클론O · 회전판O · UVC O · Cradle O|R:회전싸이클론O · 회전판O · UVC O · Cradle O|I:회전싸이클론X · 회전판X · UVC O · Cradle X|C:회전싸이클론X · 회전판O · UVC O · Cradle O'],
[0,'컬러','K:블랙|H:차콜|G:그레이지|E:베이지']]},
{c:'stick',t:'스틱청소기 (25년형 400W)',ex:'VS90D40CRG',re:/^VS9/,g:[
[2,'타입','VS:스틱청소기'],[2,'시리즈','90:400W 이상'],[1,'년도','D:2025년','원본 표에 "D : 25년"으로 적혀 있음'],[2,'흡입력','40:400W'],
[1,'충전/거치방식/지역','C:청정 스테이션 / 국내'],[1,'특성③','N:배터리 2B · 융 · Wet Brush · Mini Pet|R:배터리 1B · 융 · Wet Brush|S:배터리 2B · 융 · Wet Brush'],[0,'컬러','K:블랙|G:그레이지']]},
{c:'fac',t:'스탠드 에어컨 FAC · 25년형',ex:'AF80F19D25BN',re:/^AF[678]0/,g:[
[1,'제품 구분','A:에어컨'],[1,'제품 타입','F:FAC 스탠드'],[2,'시리즈','80:갤러리|70:클래식|60:Q9000'],[1,'연도',YA],[2,'용량(평형)',PY],
[1,'특성① 냉매',REF],[1,'특성② AI 레벨',AI],
[1,'특성③ Grade·필터','9:Premium · E-HEPA|8:Premium · PM1.0|7:Premium · 청정필터 없음|6:Deluxe · PM1.0|5:Deluxe · SEMI PM1.0|4:Deluxe · 청정필터 없음|3:Standard · PM1.0|2:Standard · SEMI PM1.0|1:Standard · 청정필터 없음'],
[1,'색상','B:베이지|C:샴페인|E:산토리니 베이지|G:그레이|I:메탈화이트|L:블루|R:로즈골드|S:사틴베이지|W:화이트'],[0,'세트 타입',SET]],
tip:'25년형부터 시리즈와 용량 자리가 서로 바뀜 (24년형: 용량이 앞, 시리즈가 뒤)'},
{c:'fac',t:'스탠드 에어컨 FAC · 24년형 이전',ex:'AF25DX838VSN',re:/^AF\d\d[A-Z]/,g:[
[1,'제품 구분','A:에어컨'],[1,'제품 타입','F:FAC 스탠드'],[2,'용량(평형)',PY],[1,'연도',YA.replace('F:2025년|','')],
[1,'시리즈','X:무풍갤러리|9:무풍클래식1|7:무풍클래식2|6:Q9000|5:슬림'],
[1,'Grade','9:무풍 프리미엄 (T1, B1, B2)|8:무풍 프리미엄 (T3)|7:무풍 STD (T2, AF6500N)|5:무풍 보급형 (B3)'],
[1,'특성① 단품/멀티+냉매','1:Inv.+CO+R32 / 단품|3:Inv.+CO+R32 / 멀티|5:Inv.+CO+R410A / 단품|6:Inv.+HP+R32 / 단품|7:Inv.+CO+R410A / 멀티|8:Inv.+HP+R32 / 멀티|9:Inv.+CO+R410A / 단품·멀티'],
[1,'특성② 에너지효율·음성','1:3등급+음성인식|2:3등급|3:3등급+무정홈멀티|4:1등급+음성인식|5:2등급+음성인식|6:1등급|7:2등급|8:2등급+무정홈멀티|9:1등급+무정홈멀티|0:등급 없음'],
[1,'색상','A:아이보리|G:그레이|B:샴페인|V:베이지|W:화이트|F:스노우포레스트 다크|E:스노우포레스트 라이트'],
[1,'특성③ 청정 유무','A:청정(PM1.0센서, 필터2) + 독립청정(e-HEPA 필터)|F:청정(PM1.0센서, 필터2)|S:청정(필터1)|Z:무청정'],[0,'세트 타입',SET]]},
{c:'rac',t:'벽걸이 에어컨 RAC · 25년형',ex:'AR60F07D12WNKO',re:/^AR[4-9]0/,g:[
[1,'제품 구분','A:에어컨'],[1,'제품 타입','R:RAC'],
[2,'Grade','90:Infinite · 청정필터 PM1.0 · 무풍O|80:Premium · 청정필터 PM1.0 · 무풍O|70:Deluxe · 청정필터 PM2.5 · 무풍O|60:Standard · 청정필터 없음 · 무풍O|50:Entry · 청정필터 없음 · 무풍X|40:Entry(보급) · 청정필터 없음 · 무풍X'],
[1,'연도',YA],[2,'용량(평형)','16:16평|15:15평|13:13평|11:11평|10:10평|09:9평|07:7평|06:6평'],
[1,'특성① 냉난방/냉매',REF],[1,'특성② AI 레벨',AI],
[1,'특성③ 에너지/파생','1:1등급 / 단품|2:2등급 / 단품|3:3등급 / 단품|4:4등급 / 단품|5:5등급 / 단품|A:첫 번째 파생모델','예) AR60F06D1A0Q → 홈멀티 RAC'],
[1,'색상/디자인','W:화이트 / GEO|H:화이트 / AIRISE|1:화이트 / GEO QMD1|0:화이트 / GEO QMD0'],
[1,'특성④ 세트','N:단품 실내기|X:단품 실외기|Q:홈멀티 RAC','이 자리가 없으면(/) 세트코드 — 예) AR60F07D12W/KO',1],[0,'국가','KO:한국']],
tip:'25년형부터 Grade와 용량 자리가 서로 바뀜 (24년형: 용량이 앞, Grade가 뒤)'},
{c:'rac',t:'벽걸이 에어컨 RAC · 24년형 이전',ex:'AR07D9150HZN',re:/^AR(0\d|1[0-6])/,g:[
[1,'제품 구분','A:에어컨'],[1,'제품 타입','R:RAC'],[2,'용량(평형)','16:16평|15:15평|13:13평|11:11평|10:10평|09:9평|07:7평|06:6평'],[1,'연도',YA.replace('F:2025년|','')],
[1,'Grade','9:무풍 프리미엄|7:무풍 STD|5:유풍'],
[1,'특성① 전원사양','0:110V / 60Hz|1:220V / 60Hz|2:208~230V / 30Hz|3:200~220V / 50Hz|4:220~240V / 50Hz|5:240V / 50Hz','국내는 보통 1(220V 60Hz)'],
[1,'특성② 냉매','9:Inv.+CO+R410A|8:Inv.+HP+R32|7:Inv.+CO+R410A|5:Inv.+CO+R32|3:Inv.+CO+R410A'],
[1,'특성③ 파생구분','0:RAC 단품|1:첫 번째 파생모델|2:두 번째 파생모델|3:세 번째 파생모델','예) AR06D9151HNQ → 홈멀티 RAC'],
[1,'색상','H:화이트|M:패브릭 화이트|E:베이지|G:그레이'],
[1,'특성④ 청정 유무','A:단품 · 액티브청정(PM1.0)O · 음성인식O · 인감지O|B:단품 · 액티브청정O · 음성인식X · 인감지O|C:단품 · 인감지만O|Z:단품 · 청정/음성/인감지 없음|D:홈멀티 · 액티브청정O · 음성인식O · 인감지O|E:홈멀티 · 액티브청정O · 음성인식X · 인감지O|N:홈멀티 · 인감지만O|F:홈멀티 · PM2.5 필터 · 음성/인감지 없음'],
[0,'세트 타입','3:세트코드|N:단품 실내기|X:단품 실외기|Q:홈멀티 RAC']]},
{c:'tv',t:'TV · Neo QLED',ex:'KQ85QNF87AFXKR',re:/^KQ\d\dQN/,g:[
[2,'제품','KQ:한국향'],[2,'인치','','숫자 그대로 인치 (85 → 85″)'],[1,'제품 구분','Q:QLED'],[1,'제품 구분','N:Neo'],[1,'년식','C:2023년|D:2024년|F:2025년'],
[1,'제품 Grade',TVG],[1,'Grade 세부','','표에 설명 없음 (세부 모델 번호)'],[1,'Version',TVV],[1,'Special','','표에 설명 없음'],[1,'생산방식',TVP],[0,'판매지역','KR:한국']]},
{c:'tv',t:'TV · OLED',ex:'KQ75SF90AFXKR',re:/^KQ\d\dS/,g:[
[2,'제품','KQ:한국향'],[2,'인치','','숫자 그대로 인치 (75 → 75″)'],[1,'제품 구분','S:OLED'],[1,'년식','C:2023년|D:2024년|F:2025년'],
[1,'제품 Grade',TVG],[1,'Grade 세부','','표에 설명 없음 (세부 모델 번호)'],[1,'Version',TVV],[1,'Special','','표에 설명 없음'],[1,'생산방식',TVP],[0,'판매지역','KR:한국']]},
{c:'tv',t:'TV · QLED',ex:'KQ75QF8DAFXKR',re:/^KQ\d\dQ/,g:[
[2,'제품','KQ:한국향'],[2,'인치','','숫자 그대로 인치 (75 → 75″)'],[1,'제품 구분','Q:QLED'],[1,'년식','C:2023년|D:2024년|F:2025년'],
[1,'제품 Grade',TVG],[1,'Grade 세부','','표에 설명 없음'],[1,'Version',TVV],[1,'Special','','표에 설명 없음'],[1,'생산방식',TVP],[0,'판매지역','KR:한국']]},
{c:'ref',t:'냉장고 · 25년형~ 새 규칙',ex:'RM80F91L1A',re:/^R[MSBTIF]\d\d[FHJ]/,g:[
[2,'타입','RM:멀티도어|RF:French Door (FDR)|RS:SBS (양문형)|RB:BMF|RT:TMF|RI:1도어|RK:김치냉장고'],
[2,'도어 타입','90:Screen (32″ LCD / 9″ LCD)|80:특화도어 (AOD 적용 도어)'],[1,'년도','F:2025년|H:2026년|J:2027년'],
[2,'용량 & 쿨링','91:F/S, 하이브리드, UV청정|90:F/S, 모노|64:K/F, 하이브리드, UV청정|63:K/F, 모노'],
[1,'도어옵션','B:Hub, 싱글오토+트레이|D:9″, S.FDSR, 싱글오토|E:9″, 싱글오토|H:투명 S.FDSR, 싱글오토|K:D.FDSR, 트레이|L:S.FDSR, 싱글오토|M:S.FDSR, 트레이|Q:일반, 싱글오토|R:일반, 트레이'],
[1,'에너지','1:1등급|2:2등급'],
[0,'색상','A:코타화이트|W:클린화이트|X:새틴화이트|Z:에센셜화이트|D:에센셜다크메탈 (원본 표에 "D : 벤딩"도 함께 있음)|J:새틴베이지|G:에센셜베이지|XJ:새틴화이트 + 새틴베이지|ZG:에센셜화이트 + 에센셜베이지']],
tip:'년도 글자가 F·H·J면 새 규칙, D·C·B면 이전 규칙'},
{c:'ref',t:'냉장고 · 4도어 (이전 규칙)',ex:'RF85DB9421AP',re:/^RF\d\d[BCD]/,g:[
[2,'타입',FR_TYPE],[2,'용량','91:900L (AI하이브리드)|90:900L (벤딩도어)|85:850L (4도어)|84:840L (양문형)|60:600L (키친핏)'],[1,'년도',Y],
[1,'BESPOKE','B:BESPOKE|G:일반'],[1,'시리즈','9:9000|8:8000|7:7000'],[1,'도어옵션',DOOR],[1,'내상옵션','','표에 설명 없음'],[1,'에너지등급',EN],
[0,'도어패널','AP:Panel Ready|01:코타화이트 (Fixed)|W6:새틴화이트 (Fixed)|35:글램화이트 (Fixed)']]},
{c:'ref',t:'냉장고 · 양문형 (이전 규칙)',ex:'RS84DB5602CW',re:/^RS\d\d[BCD]/,g:[
[2,'타입',FR_TYPE],[2,'용량','91:900L (하이브리드)|85:850L (4도어)|84:840L (양문형)|60:600L (키친핏)'],[1,'년도',Y],
[1,'BESPOKE','B:BESPOKE|G:일반'],[1,'시리즈','5:5000|4:4000'],[1,'도어옵션','6:푸드쇼케이스|0:양문형'],[1,'탈취기','0:UV|1:솔라파워'],[1,'에너지등급',EN],
[0,'외관컬러','CW:코타화이트|SL:실버']]},
{c:'kimchi',t:'김치냉장고 (스탠드)',ex:'RK70F42F2X',re:/^RK\d\d[CDF]\d/,g:[
[2,'타입','RK:스탠드'],[2,'시리즈','','표에 설명 없음'],[1,'년도','F:2025년|D:2024년|C:2023년'],[2,'용량','42:420L|49:490L','10L 단위 반올림 표기'],
[1,'옵션','F:냄새케어(상칸) 칸칸탈취'],[1,'에너지등급',EN],
[0,'도어색상 (25년)','A:COTTA WHITE|W:CLEAN WHITE2|X:SATIN WHITE|XJ:SATIN WHITE + SATIN BEIGE|ZG:ESSENTIAL WHITE + ESSENTIAL BEIGE|DD:벤딩, ESSENTIAL Dark Metal|GD:벤딩, ESSENTIAL BEIGE|ZD:벤딩, ESSENTIAL WHITE']]},
{c:'wash',t:'의류케어 · 원바디/분리형 패키지',ex:'WH90F2522AAHS',re:/^W[HF]\d\dF\d{4}/,g:[
[2,'타입','WH:원바디 패키지|WF:분리형 패키지'],[1,'디스플레이',DSP],[1,'BESPOKE','0:BESPOKE'],[1,'년도','F:2025년'],
[2,'세탁 용량','','KG (25 → 25kg)'],[2,'건조 용량','','KG (22 → 22kg)'],[1,'세탁기 스펙','A:오오도O, 세자투X|B:오오도X, 세자투O'],
[1,'건조기 스펙','A:직수파워오토클린O, 오오도O|B:직수파워오토클린O, 오오도X|C:오오도O|D:오오도X'],[1,'(빈칸)','','표에 설명 없음'],[0,'색상',WC]]},
{c:'wash',t:'의류케어 · 콤보 (일체형)',ex:'WD90F25AHS',re:/^WD/,g:[
[2,'타입','WD:콤보 (일체형)'],[1,'디스플레이',DSP],[1,'BESPOKE','0:BESPOKE'],[1,'년도','F:2025년'],[2,'용량','','KG (25 → 25kg)'],
[1,'스펙','A:오오도 + 히터 + AI홈|C:오오도X, 히터X, AI홈X'],[1,'유형','H:콤보|B:원바디|D:분리형'],[0,'본체색상','S:다크스틸|T:실버스틸|Y:그레이지|B:블랙캐비어|W:화이트']]},
{c:'wash',t:'의류케어 · 세탁기 (원바디/분리형)',ex:'WF90F25ADS',re:/^WF/,g:[
[2,'타입','WF:세탁기'],[1,'디스플레이',DSP],[1,'BESPOKE','0:BESPOKE'],[1,'년도','F:2025년'],[2,'용량','','KG'],
[1,'세탁기 스펙','A:오오도O, 세자투X|B:오오도X, 세자투O'],[1,'SEG','B:원바디|D:분리형'],[0,'본체색상',WC]]},
{c:'wash',t:'의류케어 · 건조기 (원바디/분리형)',ex:'DV90F25ADS',re:/^DV/,g:[
[2,'타입','DV:건조기'],[1,'디스플레이',DSP],[1,'BESPOKE','0:BESPOKE'],[1,'년도','F:2025년'],[2,'용량','','KG'],
[1,'건조기 스펙','A:직수파워오토클린O, 오오도O|B:직수파워오토클린O, 오오도X|C:오오도O|D:오오도X'],[1,'SEG','B:원바디|D:분리형'],[0,'본체색상',WC]]},
{c:'dw',t:'식기세척기',ex:'DW90F79F1UAP',re:/^DW/,g:[
[2,'타입','DW:식기세척기'],[2,'시리즈','99:Infinite Line|90:AOD + 열풍건조 + 컵맞춤세척 + AI세척|80:AOD + AI세척'],[1,'년도','F:2025년|D:2024년|C:2023년|B:2022년'],
[2,'사양','79:Premium (AOD+열풍건조+컵맞춤세척+AI세척)|75:Mid (AOD+AI세척)|73:일반|71:12인용'],
[1,'도어옵션',DOOR,'예시의 F는 원본 표 목록에 없음'],[1,'에너지등급',EN],[1,'설치타입','U:빌트인|F:프리스탠딩|B:풀빌트인|S:세미빌트인'],
[0,'도어패널','AP:Panel Ready|01:코타화이트 (Fixed)|EW:에센셜화이트 (Fixed)|00:풀빌트인']]}
];
const CATS={robot:'로봇청소기',stick:'스틱청소기',fac:'에어컨 FAC',rac:'에어컨 RAC',tv:'TV',ref:'냉장고',kimchi:'김치냉장고',wash:'의류케어',dw:'식기세척기'};
const HUE=['#3182F6','#0e8a63','#c26a00','#c4246f','#6d3ad6','#0a7f9c','#d22030','#4d7c0f','#4e5968','#b43d0c','#7c5c00','#2f5fb3'];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pm=s=>s?s.split('|').map(p=>{const i=p.indexOf(':');return [p.slice(0,i),p.slice(i+1)]}):[];
S.forEach((s,i)=>{s.id='mc-m'+i;s.g=s.g.map(([n,l,m,note,opt])=>({n,l,m:pm(m),note,opt}))});
const parse=(raw,s)=>{const str=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');let i=0;return s.g.map((g,k)=>{
 if(g.opt){const hit=g.m.find(([key])=>str.substr(i,key.length)===key);if(!hit)return {g,k,v:'',skip:1}}
 const n=g.n||str.length-i;const v=str.substr(i,n);i+=n;return {g,k,v}})};
const mean=p=>{if(p.skip)return esc('이 자리 없음 → '+(p.g.note||'생략'));if(!p.v)return '값 없음 (모델명이 짧아요)';const h=p.g.m.find(([k])=>k===p.v);return h?esc(h[1]):(p.g.m.length?'<span class="mc-warn">표에 없는 값</span>':esc(p.g.note||''))};
const col=k=>HUE[k%HUE.length];
const tiles=(parts,id)=>'<div class="mc-tiles">'+parts.map(p=>`<button type="button" class="mc-tile${p.skip?' skip':''}" style="--c:${col(p.k)}" data-card="${id}" data-k="${p.k}"><b>${p.skip?'–':esc(p.v||'?')}</b><small>${esc(p.g.l)}</small></button>`).join('')+'</div>';
const CSS=`
.mc-dec{background:#fff;border-radius:16px;padding:16px;margin-bottom:12px;box-shadow:0 1px 4px rgba(0,23,51,.06)}
.mc-dec label{font-weight:800;display:block;margin-bottom:8px;font-size:15px}
.mc-row{display:flex;gap:8px;flex-wrap:wrap}
.mc-in{flex:1 1 220px;min-width:0;font-family:inherit;font-size:20px;font-weight:700;line-height:1.2;letter-spacing:.05em;text-transform:uppercase;padding:10px 14px;border:2px solid #e5e8eb;border-radius:12px;min-height:50px;background:#fff;color:#191f28}
.mc-in:focus{outline:none;border-color:#3182F6}
.mc-btn{font:inherit;font-weight:700;min-height:44px;padding:8px 14px;border-radius:12px;border:1px solid #e5e8eb;background:#fff;color:#333d4b;cursor:pointer}
.mc-btn.pri{background:#3182F6;color:#fff;border-color:#3182F6}
.mc-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.mc-chips button{font-family:inherit;font-size:12.5px;font-weight:600;line-height:1;padding:8px 9px;border-radius:99px;border:1px solid #e5e8eb;background:#f9fafb;color:#4e5968;cursor:pointer}
.mc-tiles{display:flex;flex-wrap:wrap;gap:5px;margin:8px 0 12px}
.mc-tile{border:0;color:#fff;border-radius:10px;padding:8px 10px 7px;min-width:50px;background:var(--c);cursor:pointer;display:flex;flex-direction:column;align-items:center;font:inherit}
.mc-tile b{font-size:26px;line-height:1;font-weight:800;letter-spacing:.02em}
.mc-tile small{font-size:11.5px;margin-top:5px;white-space:nowrap;opacity:.95}
.mc-tile.skip{background:transparent;color:#8b95a1;border:2px dashed #d1d6db}
.mc-mean{display:grid;gap:5px;margin:0;padding:0;list-style:none}
.mc-mean li{display:grid;grid-template-columns:10px 4em 8.5em minmax(0,1fr);gap:8px;align-items:baseline;padding:7px 10px;border-radius:10px;background:#f9fafb;font-size:14px}
.mc-dot{width:10px;height:10px;border-radius:3px;background:var(--c);align-self:center}
.mc-mean .k{font-weight:800;font-size:16px;color:var(--c)}
.mc-mean .l{color:#6b7684;font-size:13px}
.mc-warn{color:#d22030;font-weight:700}
.mc-nav{position:sticky;top:-14px;z-index:2;background:#f8fafc;margin:0 -16px 10px;padding:8px 16px;display:flex;gap:6px;overflow-x:auto;align-items:center;border-bottom:1px solid #e5e8eb}
.mc-nav button{flex:none;font-family:inherit;font-size:13.5px;font-weight:600;line-height:1;padding:9px 12px;border-radius:99px;border:1px solid #e5e8eb;background:#fff;color:#333d4b;cursor:pointer;white-space:nowrap}
.mc-nav label{flex:none;display:flex;align-items:center;gap:5px;font-size:13.5px;font-weight:700;margin-left:auto;padding-left:8px;white-space:nowrap;cursor:pointer}
.mc-nav input{width:18px;height:18px}
.mc-sec h3{font-size:19px;margin:18px 0 8px}
.mc-card{background:#fff;border-radius:16px;padding:14px;margin-bottom:10px;box-shadow:0 1px 4px rgba(0,23,51,.06)}
.mc-card h4{margin:0;font-size:16px}
.mc-card .ex{color:#8b95a1;font-size:13px}
.mc-tip{font-size:13px;color:#b45309;background:#fff8eb;border-radius:8px;padding:6px 10px;margin:0 0 8px}
.mc-seg{display:grid;grid-template-columns:3.6em 8.5em minmax(0,1fr);gap:10px;padding:8px 4px;border-top:1px solid #f2f4f6;align-items:start;font-size:14px}
.mc-seg.on{background:#e8f3ff;border-radius:8px}
.mc-seg .v{font-weight:800;font-size:17px;color:var(--c)}
.mc-seg .l{font-weight:700;font-size:13.5px}
.mc-seg dl{margin:0;display:grid;grid-template-columns:auto minmax(0,1fr);gap:2px 8px}
.mc-seg dt{font-weight:800;color:#8b95a1}
.mc-seg dt.on{color:var(--c)}
.mc-seg dd{margin:0}
.mc-seg .note{color:#8b95a1;font-size:12.5px;grid-column:1/-1}
.mc-memo .mc-seg dd,.mc-memo .mc-mean .m{filter:blur(5px);cursor:pointer;transition:filter .2s}
.mc-memo .mc-seg dd.rv,.mc-memo .mc-mean .m.rv{filter:none}
.mc-q{background:#fff;border-radius:16px;padding:16px;box-shadow:0 1px 4px rgba(0,23,51,.06)}
.mc-q .qq{font-size:17px;font-weight:800;margin:10px 0}
.mc-opts{display:grid;gap:6px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.mc-opts button{text-align:left;font:inherit;font-size:14px;padding:11px 12px;border-radius:12px;border:1px solid #e5e8eb;background:#fff;cursor:pointer;color:#191f28}
.mc-opts .ok{background:#0e8a63;color:#fff;border-color:#0e8a63}
.mc-opts .no{background:#d22030;color:#fff;border-color:#d22030}
.mc-sc{color:#6b7684;font-size:13px}
@media(max-width:600px){.mc-mean li{grid-template-columns:10px 3.4em minmax(0,1fr)}.mc-mean .m{grid-column:2/-1}.mc-seg{grid-template-columns:3em minmax(0,1fr)}.mc-seg dl{grid-column:1/-1}.mc-tile b{font-size:21px}}
`;
function render(body){
 if(!document.getElementById('mcCss')){const st=document.createElement('style');st.id='mcCss';st.textContent=CSS;document.head.appendChild(st)}
 let navH='',secH='';
 for(const c in CATS){navH+=`<button type="button" data-go="mc-c-${c}">${CATS[c]}</button>`;secH+=`<div class="mc-sec" id="mc-c-${c}"><h3>${CATS[c]}</h3>`+S.filter(s=>s.c===c).map(s=>{const parts=parse(s.ex,s);
  return `<div class="mc-card" id="${s.id}"><h4>${esc(s.t)}</h4><div class="ex">예시 ${esc(s.ex)}</div>${tiles(parts,s.id)}${s.tip?`<p class="mc-tip">${esc(s.tip)}</p>`:''}`+parts.map(p=>`<div class="mc-seg" style="--c:${col(p.k)}" data-k="${p.k}"><div class="v">${p.skip?'–':esc(p.v)}</div><div class="l">${esc(p.g.l)}</div><dl>${p.g.m.map(([k,v])=>`<dt${k===p.v?' class="on"':''}>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}${p.g.note?`<div class="note">${esc(p.g.note)}</div>`:''}</dl></div>`).join('')+'</div>'}).join('')+'</div>'}
 body.innerHTML=`<div class="mc-dec"><label for="mcIn">모델명 해독기 <small style="font-weight:500;color:#8b95a1">모델명을 넣으면 자리별로 풀어 줘요</small></label><div class="mc-row"><input id="mcIn" class="mc-in" autocomplete="off" spellcheck="false" placeholder="예: AF80F19D25BN"><button type="button" class="mc-btn pri" id="mcGo">해독</button></div><div class="mc-chips" id="mcPre">${S.map(s=>`<button type="button" data-ex="${s.ex}">${s.ex}</button>`).join('')}</div><div id="mcOut" style="margin-top:12px"></div></div>
<div class="mc-nav">${navH}<button type="button" data-go="mc-quiz">🎯 퀴즈</button><label><input type="checkbox" id="mcMemo">암기 모드</label></div>
<div id="mcCards">${secH}</div>
<div class="mc-sec" id="mc-quiz"><h3>🎯 암기 퀴즈</h3><div class="mc-q" id="mcQ"></div></div>
<p class="mc-sc" style="margin-top:14px">원본: 삼성 가전 채번 규칙 자료. 표에 설명이 비어 있는 자리는 "표에 설명 없음"으로 표시했어요.</p>`;
 const $=q=>body.querySelector(q),inp=$('#mcIn'),out=$('#mcOut');
 const decode=()=>{const raw=inp.value.trim();if(!raw){out.innerHTML='';return}
  const str=raw.toUpperCase().replace(/[^A-Z0-9]/g,'');const s=S.find(x=>x.re.test(str));
  if(!s){out.innerHTML='<p class="mc-warn" style="margin:0">규칙표에 있는 품목과 맞지 않아요. 앞자리(AF · AR · VR · VS · KQ · RF · RS · RM · RK · WD · WF · DV · WH · DW)를 확인해 주세요.</p>';return}
  const parts=parse(str,s);
  out.innerHTML=`<b style="font-size:15px">${esc(s.t)}</b> <button type="button" class="mc-btn" data-go="${s.id}" style="min-height:32px;padding:4px 10px;font-size:12.5px">규칙표 보기</button>${tiles(parts,'dec')}<ul class="mc-mean">`+parts.map(p=>`<li style="--c:${col(p.k)}"><span class="mc-dot"></span><span class="k">${p.skip?'–':esc(p.v)}</span><span class="l">${esc(p.g.l)}</span><span class="m">${mean(p)}</span></li>`).join('')+'</ul>';
  try{localStorage.setItem('mc-last',raw)}catch(e){}};
 $('#mcGo').onclick=decode;inp.addEventListener('input',decode);inp.addEventListener('keydown',e=>{if(e.key==='Enter')decode()});
 let last='';try{last=localStorage.getItem('mc-last')||''}catch(e){}
 inp.value=last;decode();
 const memo=$('#mcMemo');try{memo.checked=localStorage.getItem('mc-memo')==='1'}catch(e){}
 const setMemo=()=>{body.classList.toggle('mc-memo',memo.checked);try{localStorage.setItem('mc-memo',memo.checked?'1':'0')}catch(e){}};
 memo.onchange=setMemo;setMemo();
 body.addEventListener('click',e=>{
  const pre=e.target.closest('#mcPre button');if(pre){inp.value=pre.dataset.ex;decode();return}
  const go=e.target.closest('[data-go]');if(go){const t=body.querySelector('#'+go.dataset.go);if(t)t.scrollIntoView({behavior:'smooth',block:'start'});return}
  const t=e.target.closest('.mc-tile');
  if(t&&t.dataset.card!=='dec'&&t.dataset.card!=='q'){const card=body.querySelector('#'+t.dataset.card);card.querySelectorAll('.mc-seg').forEach(r=>r.classList.toggle('on',r.dataset.k===t.dataset.k));const row=card.querySelector(`.mc-seg[data-k="${t.dataset.k}"]`);row&&row.scrollIntoView({block:'nearest',behavior:'smooth'})}
  const d=e.target.closest('.mc-memo dd,.mc-memo .mc-mean .m');if(d)d.classList.toggle('rv')});
 const pool=[];S.forEach(s=>s.g.forEach((g,k)=>{if(g.m.length>=2)g.m.forEach(([key,v])=>pool.push({s,g,k,key,v}))}));
 let sc=0,tot=0;const qb=$('#mcQ');
 const shuf=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const ask=()=>{const q=pool[Math.floor(Math.random()*pool.length)];
  const opts=shuf([q.v,...shuf(q.g.m.filter(([k,v])=>v!==q.v)).slice(0,3).map(x=>x[1])]);
  const ex=parse(q.s.ex,q.s).map(p=>p.k===q.k?{...p,v:q.key,skip:0}:p);
  qb.innerHTML=`<div class="mc-sc">${esc(q.s.t)} · 맞힘 ${sc} / ${tot}</div>${tiles(ex,'q')}<div class="qq">${esc(q.g.l)} 자리의 <span style="color:${col(q.k)}">${esc(q.key)}</span>는 무슨 뜻?</div><div class="mc-opts">`+opts.map(o=>`<button type="button" data-o="${esc(o)}">${esc(o)}</button>`).join('')+'</div><div style="margin-top:12px"><button type="button" class="mc-btn pri" id="mcNx">다음 문제</button></div>';
  qb.querySelectorAll('.mc-tile').forEach(t=>{if(t.dataset.k!==String(q.k))t.style.opacity='.3'});
  let done=0;qb.querySelector('.mc-opts').onclick=e=>{const b=e.target.closest('button');if(!b||done)return;done=1;tot++;
   if(b.dataset.o===q.v){sc++;b.classList.add('ok')}else{b.classList.add('no');qb.querySelectorAll('.mc-opts button').forEach(x=>{if(x.dataset.o===q.v)x.classList.add('ok')})}
   qb.querySelector('.mc-sc').textContent=`${q.s.t} · 맞힘 ${sc} / ${tot}`};
  qb.querySelector('#mcNx').onclick=ask};
 ask();
}
window.MCODE={render:render,S:S};
})();
