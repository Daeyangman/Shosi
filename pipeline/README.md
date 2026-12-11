# 쇼시 데이터 파이프라인

수집 → 분석 → 점수 → 게시. 파이썬 표준 라이브러리만 씁니다(설치할 것 없음).

## 지금 바로 되는 것
- `python3 run.py --fixtures` : 키 없이 시험 데이터로 끝까지 돌아갑니다(결과는 가짜 상품이라 게시용 아님).
- `python3 test_pipeline.py` : 점수 산식, 후기 분석, 위험 등급, 서명 함수 시험 7개.
- `data/public_tests.json` : 서울시·소비자원이 공개한 해외직구 안전성 조사 5회분(432개 시험, 51개 부적합)과
  부적합 항목 29건을 쇼시가 요약한 실제 데이터. 카테고리 위험 등급이 여기서 나옵니다.

## 키를 넣으면 되는 것 (가입은 직접 하셔야 해요)
| 환경변수 | 어디서 | 주는 것 |
|---|---|---|
| ALI_APP_KEY, ALI_APP_SECRET, ALI_TRACKING_ID | AliExpress Portals 가입 → Open Platform 앱 등록 | 상품명, 가격(원), 긍정률, 판매량, 제휴 링크 |
| COUPANG_ACCESS_KEY, COUPANG_SECRET_KEY | 쿠팡 파트너스 가입·승인 | 국내 유통 상품명, 가격, 로켓배송, 제휴 링크 |
| DATA_GO_KR_KEY, KC_RECALL_URL | 공공데이터포털 15116894 활용신청 | KC 인증·리콜 목록(모델명 매칭) |
| ANTHROPIC_API_KEY (선택) | Anthropic 콘솔 | `--llm` 후기 분석 |

```
export ALI_APP_KEY=... ALI_APP_SECRET=... ALI_TRACKING_ID=...
python3 run.py --keywords "보조배터리,텀블러,수납함" --checks checks.json
```
결과 `out/shoshi_products.json`을 앱의 관리자 화면 '파이프라인 결과 불러오기'에 붙여 넣으면 '검증 목록'에 올라갑니다.

## 하지 않는 것
- 알리·테무·쉬인 상품 페이지 자동 수집: 알리익스프레스 이용약관 3.2(a)가 로봇·자동 수단의 체계적 수집을 금지합니다.
- 공식 API는 후기 원문을 주지 않습니다. 그래서 후기 결함 점수(D)는 앱 사용자가 직접 붙여 넣어 검사한 결과(집계만 저장)와
  쇼시의 구매 테스트로 채웁니다. `--checks`가 그 합치는 단계입니다.

## 점수 산식
`shoshi/score.py` 맨 위 설명과 앱의 '점수는 이렇게' 화면이 같은 식입니다.
