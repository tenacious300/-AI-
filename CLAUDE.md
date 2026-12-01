# 작업 원칙

## 모든 금액 · 정책은 엑셀(가이드) 기준
- 계산기 숫자(단가 · 할인 · 캐시백 · 기간 · 카드 혜택)는 담당자가 주는 **엑셀 원본을 그대로 따른다**. 코드에 손으로 숫자를 박아 넣지 않는다.
- 엑셀끼리 금액이 다르면 임의로 고르지 말고 다른 곳을 표로 보여 주고 담당자에게 확인한다.
- 엑셀에 없는 정책(이미지 · 공지로만 온 것)만 코드에 넣고, 엑셀이 오면 엑셀 값으로 바꾼다.
- 새 양식이 와서 관리자 업로드가 못 읽으면 데이터만 바꾸지 말고 **파서도 고쳐서** 다음 달엔 업로드만으로 되게 한다.

## 엑셀별 기준
| 엑셀 | 쓰는 곳 | 파서 |
|---|---|---|
| 삼성 AI 구독 상품가 (CEMX) | 삼성 단가 `data/price*.js` | `admin.js` parsePriceWB |
| 삼성 추가 판촉 대상 모델 | `data/promo.js` | `admin.js` parsePromoWB |
| LG 전자랜드 단가표 + 구독 활성화 요약 | `data/lg.js` | `lg-parse.js` |
| 쿠쿠 구독 모델별 내용 (+ 카드 판촉 시트) | 쿠쿠 단가 · 반값 · 패키지 · **구독 다품목 캐시백** · 제휴카드 `data/ck.js` | `ck-parse.js` build |
| 쿠쿠 다품목 캐시백 가이드 | 일시불 캐시백 · 더블 기간 · 제외 품목 · 대상카드 `data/ck-multi.js` (구독 캐시백은 단가 엑셀 칸이 비었을 때만) | `ck-parse.js` buildMulti |

## 작업 순서
README.md '수정 순서 (테스트 → 정식)' 대로: `test/` 수정 → `python3 tools/smoke.py` → `tools/bump.py next` → `tools/promote.py promote` → `tools/smoke.py prod` → main.
