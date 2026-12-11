import { describe, it, expect } from "vitest";
import { score } from "@/lib/score";
import { analyzeKeywords, splitReviews } from "@/lib/reviews";
import { guessCategory, RISK, TOTAL_TESTED, TOTAL_FAILED } from "@/lib/categories";
import { platformOf, safeHttpsUrl, canonicalProductUrl } from "@/lib/platform";
import { CheckInput } from "@/lib/validate";
import { hit, _resetMemory } from "@/lib/ratelimit";

describe("score (pipeline/shoshi/score.py 와 같은 결과)", () => {
  it("pass case", () => {
    const s = score({ rating: 4.8, review_count: 1200, seller_positive: 98 }, { analyzed: 40, defect_reviews: 2 }, "low");
    expect(s.verdict).toBe("통과"); expect(s.total).toBe(94);
  });
  it("high risk needs KC", () => {
    const sig = { rating: 4.9, review_count: 5000, seller_positive: 99 };
    expect(score(sig, { analyzed: 50, defect_reviews: 0 }, "high").verdict).not.toBe("통과");
    expect(score({ ...sig, kc_confirmed: true }, { analyzed: 50, defect_reviews: 0 }, "high").verdict).toBe("통과");
  });
  it("recall zero", () => expect(score({ rating: 5, review_count: 9999, recall_match: true }, null, "low").total).toBe(0));
  it("positive rate conversion and fixtures parity", () => {
    // pipeline fixtures: 충전기 97.8%, 판매 5400, 후기 10개 중 결함 2 → 57 제외 (Python 결과와 같아야 함)
    const s = score({ positive_rate: 97.8, review_count: 5400 }, { analyzed: 10, defect_reviews: 2 }, RISK.electronics.level);
    expect([s.total, s.verdict]).toEqual([57, "제외"]);
  });
});
describe("reviews", () => {
  it("keywords", () => {
    const r = analyzeKeywords("냄새가 나요\n좋아요\nbroke after a week\n추천");
    expect([r.analyzed, r.defect_reviews, r.positive]).toEqual([4, 2, 2]);
  });
  it("caps", () => expect(splitReviews(Array(500).fill("좋아요").join("\n")).length).toBe(200));
});
describe("categories", () => {
  it("public totals", () => { expect(TOTAL_TESTED).toBe(432); expect(TOTAL_FAILED).toBe(51); });
  it("guess", () => { expect(guessCategory("USB-C 고속 충전기")).toBe("electronics"); expect(guessCategory("어린이 물안경")).toBe("kids_water"); });
  it("risk", () => { expect(RISK.kids_water.level).toBe("high"); expect(RISK.home.level).toBe("low"); });
});
describe("platform", () => {
  it("parses ids", () => {
    expect(platformOf("https://ko.aliexpress.com/item/1005006123456789.html?spm=x").pid).toBe("ali-1005006123456789");
    expect(platformOf("https://www.temu.com/kr/abc-g-601099512345678.html").pid).toBe("temu-601099512345678");
    expect(platformOf("https://www.coupang.com/vp/products/7012345?itemId=1").pid).toBe("cp-7012345");
  });
  it("rejects unsafe", () => { expect(safeHttpsUrl("javascript:alert(1)")).toBe(""); expect(safeHttpsUrl("http://x.com")).toBe(""); });
  it("strips tracking", () => expect(canonicalProductUrl("https://ko.aliexpress.com/item/1.html?spm=a&aff_fcid=b#x")).toBe("https://ko.aliexpress.com/item/1.html"));
});
describe("validate", () => {
  it("coerces numbers", () => {
    const v = CheckInput.parse({ title: "물안경", cat: "kids_water", price: "4,300", rating: "4.5", reviewCount: "1,240" });
    expect([v.price, v.rating, v.reviewCount]).toEqual([4300, 4.5, 1240]);
  });
  it("rejects bad rating", () => expect(CheckInput.safeParse({ title: "물안경", cat: "kids_water", rating: 7 }).success).toBe(false));
});
describe("rate limit (memory)", () => {
  it("blocks after max", async () => {
    _resetMemory();
    const r = [];
    for (let i = 0; i < 4; i++) r.push(await hit("t", 60, 3));
    expect(r).toEqual([true, true, true, false]);
  });
});
