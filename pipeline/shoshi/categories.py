"""카테고리와 공공 조사 기반 위험 등급.

위험 등급은 data/public_tests.json의 실제 공공 조사 결과로 계산합니다.
- high: 기준의 10배 이상 초과한 부적합이 있었거나, 소비자원 해외리콜 차단 상위 품목(전자, 식품, 아동)
- mid : 부적합 기록이 있음
- low : 공개 조사에서 부적합 기록이 없음 (안전하다는 뜻이 아니라 근거가 없다는 뜻)
"""
import json, os

CATS = {
    "kids_shoes": "어린이 신발",
    "kids_water": "어린이 물놀이용품",
    "kids_school": "어린이 학용품·가방",
    "kids_toy": "완구·키링",
    "kids_apparel": "아동 의류·우산·모자",
    "cosmetics": "화장품·네일",
    "kitchen": "식기·주방",
    "apparel": "의류·속옷",
    "electronics": "전자·충전기",
    "food": "식품·영양제",
    "home": "생활·수납",
    "tools": "공구·자동차",
    "digital_acc": "케이스·케이블 등 디지털 액세서리",
    "other": "기타",
}

# 소비자원 2024 해외리콜 차단 실적에서 상위였던 묶음
KCA_HIGH = {"electronics", "food", "kids_shoes", "kids_water", "kids_school", "kids_toy", "kids_apparel"}
# 국내 정식 유통이라면 KC 표시를 확인해야 하는 묶음(어린이제품, 전기용품 등)
KC_RELEVANT = {"electronics", "kids_shoes", "kids_water", "kids_school", "kids_toy", "kids_apparel", "digital_acc"}

KEYWORDS = {
    "kids_shoes": ["어린이 신발", "아동 신발", "키즈 샌들", "kids shoes", "kids sandal", "children shoes"],
    "kids_water": ["물안경", "수영복", "튜브", "goggles", "swim", "float"],
    "kids_school": ["필통", "책가방", "색연필", "리코더", "pencil case", "school bag", "backpack kids"],
    "kids_toy": ["완구", "장난감", "키링", "스티커", "toy", "keychain", "sticker"],
    "kids_apparel": ["아동복", "우비", "우산", "모자", "kids raincoat", "kids umbrella"],
    "cosmetics": ["립스틱", "블러셔", "네일", "화장품", "lipstick", "nail", "makeup"],
    "kitchen": ["법랑", "식기", "그릇", "냄비", "프라이팬", "텀블러", "enamel", "cookware", "tumbler", "pan"],
    "apparel": ["속옷", "팬티", "티셔츠", "underwear", "t-shirt"],
    "electronics": ["충전기", "보조배터리", "어댑터", "전기", "charger", "power bank", "adapter", "led"],
    "food": ["영양제", "보충제", "식품", "supplement", "vitamin"],
    "digital_acc": ["케이블", "케이스", "거치대", "cable", "case", "stand"],
    "tools": ["공구", "드라이버", "렌치", "tool", "screwdriver"],
    "home": ["수납", "정리함", "조명", "storage", "organizer"],
}

def load_public(path=None):
    path = path or os.path.join(os.path.dirname(__file__), "..", "data", "public_tests.json")
    with open(path, encoding="utf-8") as f:
        return json.load(f)

def risk_table(public):
    table = {}
    for c in CATS:
        fs = [f for f in public["findings"] if f["cat"] == c]
        maxx = max([f["x"] for f in fs if f.get("x")] or [0])
        if maxx >= 10 or (c in KCA_HIGH and fs):
            level = "high"
        elif fs or c in KCA_HIGH:
            level = "mid"
        else:
            level = "low"
        table[c] = {"level": level, "findings": len(fs), "max_x": maxx or None}
    return table

def guess_category(text):
    t = (text or "").lower()
    best, hits = "other", 0
    for c, kws in KEYWORDS.items():
        n = sum(1 for k in kws if k.lower() in t)
        if n > hits:
            best, hits = c, n
    return best
