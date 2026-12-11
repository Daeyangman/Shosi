"""리뷰 문장에서 결함 언급을 세는 분석기.

기본은 키워드 규칙이라 키 없이 돌아갑니다. ANTHROPIC_API_KEY가 있으면 --llm 옵션으로
Claude에게 같은 분류를 맡길 수 있습니다. 원문 리뷰는 분석에만 쓰고 저장하지 않습니다.
"""
import json, os, re, urllib.request

DEFECTS = {
    "odor": ("냄새·유해감", ["냄새", "악취", "화학", "독한", "smell", "odor", "stink", "chemical"]),
    "broken": ("파손·내구", ["부러", "깨졌", "깨짐", "파손", "망가", "고장", "찢어", "금방 끊", "broke", "broken", "crack", "ripped", "tear", "stopped working", "dead after"]),
    "finish": ("마감·불량", ["마감", "불량", "실밥", "엉성", "흠집", "스크래치", "조잡", "flimsy", "poor quality", "cheap quality", "scratch", "defect"]),
    "mismatch": ("설명과 다름", ["사진과 다", "설명과 다", "다른 제품", "가품", "짝퉁", "사이즈가 안", "not as described", "different from", "fake", "wrong size"]),
    "electric": ("발열·전기", ["발열", "뜨거", "탄내", "타는", "충전이 안", "충전 안", "스파크", "overheat", "too hot", "burn", "sparks", "won't charge"]),
}
POSITIVE = ["좋아", "좋네", "만족", "튼튼", "추천", "최고", "괜찮", "good", "great", "sturdy", "recommend", "perfect", "excellent", "love"]

def split_reviews(text):
    parts = [p.strip() for p in re.split(r"\n\s*\n|\n(?=[-•*\d]+[.)]?\s)|\n", text or "") if p.strip()]
    return [p for p in parts if len(p) >= 2]

def analyze_keywords(text):
    revs = split_reviews(text)
    counts = {k: 0 for k in DEFECTS}
    defect_reviews = positive = 0
    for r in revs:
        low = r.lower()
        hit = False
        for k, (_, kws) in DEFECTS.items():
            if any(w.lower() in low for w in kws):
                counts[k] += 1
                hit = True
        if hit:
            defect_reviews += 1
        elif any(w in low for w in POSITIVE):
            positive += 1
    return {"method": "keywords", "analyzed": len(revs), "defect_reviews": defect_reviews,
            "positive": positive, "counts": counts}

def analyze_llm(text, model=None):
    key = os.environ.get("ANTHROPIC_API_KEY")
    if not key:
        raise RuntimeError("ANTHROPIC_API_KEY가 없어요")
    prompt = ("다음은 한 상품의 구매 후기 목록이다. 후기 하나하나를 읽고 결함 유형을 센다. "
              "유형: odor(냄새·유해감), broken(파손·내구), finish(마감·불량), mismatch(설명과 다름), electric(발열·전기). "
              "부정문(예: 냄새 없어요)은 결함이 아니다. JSON만 출력: "
              '{"analyzed":n,"defect_reviews":n,"positive":n,"counts":{"odor":n,"broken":n,"finish":n,"mismatch":n,"electric":n}}\n\n'
              + text[:20000])
    body = json.dumps({"model": model or os.environ.get("SHOSHI_MODEL", "claude-sonnet-5-5"),
                       "max_tokens": 600, "messages": [{"role": "user", "content": prompt}]}).encode()
    req = urllib.request.Request("https://api.anthropic.com/v1/messages", data=body, headers={
        "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json"})
    with urllib.request.urlopen(req, timeout=60) as r:
        out = json.load(r)["content"][0]["text"]
    data = json.loads(out[out.find("{"): out.rfind("}") + 1])
    data["method"] = "llm"
    return data
