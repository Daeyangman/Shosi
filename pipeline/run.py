"""쇼시 파이프라인 실행기.

  python3 run.py --fixtures                 # 키 없이 시험 데이터로 끝까지
  python3 run.py --keywords "충전기,텀블러"   # 실제: 알리 공식 API(+쿠팡, KC가 설정돼 있으면 함께)
  옵션: --reviews reviews.json  상품 id → 후기 원문(사용자가 앱에서 붙여 넣은 검사 결과를 내보낸 것 등)
        --checks checks.json    앱의 공유 검사 기록(checks 컬렉션)을 내보낸 JSON. 같은 상품 id면 결함 비율을 합칩니다
        --llm                   후기 분석을 Claude API로 (ANTHROPIC_API_KEY 필요)
결과: out/shoshi_products.json  (앱 관리자 화면 '파이프라인 결과 불러오기'에 그대로 붙여 넣는 형식)
"""
import argparse, json, os, sys
from datetime import datetime, timezone
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from shoshi import categories, reviews, score, sources

HERE = os.path.dirname(os.path.abspath(__file__))

def collect(args):
    if args.fixtures:
        raw = json.load(open(os.path.join(HERE, "fixtures/aliexpress_query.json"), encoding="utf-8"))
        res = raw["aliexpress_affiliate_product_query_response"]["resp_result"]["result"]["products"]["product"]
        return [sources.ali_normalize(x) for x in res], ["fixtures(가짜 데이터)"]
    items, used = [], []
    for kw in [k.strip() for k in args.keywords.split(",") if k.strip()]:
        for fn, name in ((sources.ali_query, "aliexpress"), (sources.cp_search, "coupang")):
            try:
                items += fn(kw)
                used.append(name)
            except sources.KeyMissing as e:
                print(f"[건너뜀] {name}: {e}", file=sys.stderr)
    return items, sorted(set(used))

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--fixtures", action="store_true")
    ap.add_argument("--keywords", default="")
    ap.add_argument("--reviews")
    ap.add_argument("--checks")
    ap.add_argument("--llm", action="store_true")
    ap.add_argument("--out", default=os.path.join(HERE, "out/shoshi_products.json"))
    args = ap.parse_args()
    if not args.fixtures and not args.keywords:
        ap.error("--fixtures 또는 --keywords 가 필요해요")

    public = categories.load_public()
    risks = categories.risk_table(public)
    items, used = collect(args)
    revmap = {}
    rpath = args.reviews or (os.path.join(HERE, "fixtures/reviews.json") if args.fixtures else None)
    if rpath:
        revmap = json.load(open(rpath, encoding="utf-8"))
    checks = json.load(open(args.checks, encoding="utf-8")) if args.checks else []

    out = []
    for p in items:
        cat = categories.guess_category(p.get("category_hint") or p.get("title"))
        text = revmap.get(p["id"])
        if text:
            p["reviews"] = reviews.analyze_llm(text) if args.llm else reviews.analyze_keywords(text)
        for c in checks:  # 앱 사용자 검사 결과 합치기 (원문 없이 집계만)
            if c.get("pid") == p["id"] and c.get("reviews"):
                r = p.setdefault("reviews", {"method": "merged", "analyzed": 0, "defect_reviews": 0, "positive": 0})
                r["analyzed"] += c["reviews"].get("analyzed", 0)
                r["defect_reviews"] += c["reviews"].get("defect_reviews", 0)
        s = score.score(p, risks[cat]["level"])
        out.append({"id": p["id"], "source": p["source"], "title": p["title"], "url": p.get("url"),
                    "price_krw": p.get("price_krw"), "cat": cat, "cat_name": categories.CATS[cat],
                    "signals": {k: p.get(k) for k in ("rating", "positive_rate", "review_count", "seller_positive")},
                    "reviews": p.get("reviews"), "score": s})
    out.sort(key=lambda x: -x["score"]["total"])
    doc = {"generated": datetime.now(timezone.utc).isoformat(timespec="seconds"), "sources": used,
           "fixtures": bool(args.fixtures), "formula": score.__doc__.strip(), "products": out}
    os.makedirs(os.path.dirname(args.out), exist_ok=True)
    json.dump(doc, open(args.out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    for x in out:
        print(f'{x["score"]["total"]:>3} {x["score"]["verdict"]:<4} {x["cat_name"]:<12} {x["title"]}')
    print(f"→ {args.out}")

if __name__ == "__main__":
    main()
