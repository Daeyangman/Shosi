// @vitest-environment jsdom
import { describe, it, expect } from "vitest";
import { shoshiExtract } from "@/lib/extract.js";

const page = `<!doctype html><html><head><title>t</title>
<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"Product","name":"Kids Swim Goggles Anti-fog","offers":{"@type":"Offer","price":"4300","priceCurrency":"KRW"},"aggregateRating":{"ratingValue":"4.5","reviewCount":"320"},"review":[{"reviewBody":"Strap broke after 2 days"},{"reviewBody":"아이가 좋아해요"}]}]}</script>
</head><body><h1>Kids Swim Goggles</h1><div class="store">Store 94.2% Positive feedback</div>
<div class="feedback-list"><div class="feedback-item"><p>냄새가 너무 독해요</p></div><div class="feedback-item"><p>버클이 부러졌어요 ㅠㅠ</p></div><div class="feedback-item"><p>Helpful (3)</p></div></div></body></html>`;

describe("shoshiExtract", () => {
  it("reads JSON-LD, seller rate and visible reviews", () => {
    document.open(); document.write(page); document.close();
    const r = shoshiExtract(document, "https://ko.aliexpress.com/item/1.html");
    expect(r.title).toBe("Kids Swim Goggles Anti-fog");
    expect([r.price, r.currency, r.rating, r.reviewCount, r.sellerPositive]).toEqual([4300, "KRW", 4.5, 320, 94.2]);
    expect(r.reviews).toEqual(["Strap broke after 2 days", "아이가 좋아해요", "냄새가 너무 독해요", "버클이 부러졌어요 ㅠㅠ"]);
  });
  it("falls back to meta and text", () => {
    document.open(); document.write(`<html><head><meta property="og:title" content="충전기 65W"></head><body><p>4.7 / 5 · 1,240 reviews</p></body></html>`); document.close();
    const r = shoshiExtract(document, "https://x.com");
    expect([r.title, r.rating, r.reviewCount]).toEqual(["충전기 65W", 4.7, 1240]);
  });
});
