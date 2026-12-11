"""쇼시 점수 산식 (앱의 '점수는 이렇게 매겨요' 화면과 같은 식).

총점 100 = 평판 35 + 후기 결함 35 + 카테고리 안전 20 + 판매자 10
- 평판 R: 평점(또는 긍정률) 구간 점수 × 신뢰도. 신뢰도 = min(1, log10(후기 수+1)/3) → 후기 999개면 1.
    평점 4.8↑ 35 / 4.6↑ 28 / 4.4↑ 20 / 4.2↑ 12 / 그 아래 4. 긍정률 p%는 평점 = 1 + 4·p/100 로 환산.
- 후기 결함 D: 35 × max(0, 1 − 결함 후기 비율 / 0.30). 분석한 후기가 없으면 0.
- 카테고리 안전 S: 공공 조사 위험 low 20 / mid 10 / high 0. KC 인증을 확인하면 +10(최대 20).
- 판매자 V: 판매자 긍정률 97%↑ 10 / 95%↑ 6 / 그 아래 2 / 모르면 0.
리콜·판매중단 목록과 일치하면 0점, 판정 '제외'.
판정: 80점↑ 이면서 D≥20, S≥10 → 통과 / 60점↑ → 조건부 / 그 아래 → 제외.
분석한 후기가 20개 미만이면 '근거 부족' 표시를 붙입니다.
"""
import math

def rating_points(rating):
    if rating is None: return 0
    for cut, pts in ((4.8, 35), (4.6, 28), (4.4, 20), (4.2, 12)):
        if rating >= cut: return pts
    return 4

def score(p, risk_level):
    rating = p.get("rating")
    if rating is None and p.get("positive_rate") is not None:
        rating = 1 + 4 * p["positive_rate"] / 100
    n = p.get("review_count") or 0
    conf = min(1.0, math.log10(n + 1) / 3)
    R = round(rating_points(rating) * conf, 1)
    rv = p.get("reviews") or {}
    analyzed = rv.get("analyzed", 0)
    if analyzed:
        dr = rv.get("defect_reviews", 0) / analyzed
        D = round(35 * max(0.0, 1 - dr / 0.30), 1)
    else:
        dr, D = None, 0.0
    S = {"low": 20, "mid": 10, "high": 0}[risk_level] + (10 if p.get("kc_confirmed") else 0)
    S = min(20, S)
    sp = p.get("seller_positive")
    V = 0 if sp is None else 10 if sp >= 97 else 6 if sp >= 95 else 2
    total = round(R + D + S + V)
    if p.get("recall_match"):
        total, verdict = 0, "제외"
    elif total >= 80 and D >= 20 and S >= 10:
        verdict = "통과"
    elif total >= 60:
        verdict = "조건부"
    else:
        verdict = "제외"
    return {"total": total, "verdict": verdict, "thin_evidence": analyzed < 20,
            "parts": {"R": R, "D": D, "S": S, "V": V}, "confidence": round(conf, 2),
            "defect_rate": None if dr is None else round(dr, 3), "risk": risk_level}
