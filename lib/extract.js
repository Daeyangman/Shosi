/* 쇼시 페이지 읽기 함수. 크롬 확장과 북마클릿에 그대로 들어가므로 바깥 변수나 import를 쓰지 않는다.
   사용자가 이미 열어 둔 페이지에서, 사용자가 버튼을 누른 순간 화면에 있는 내용만 읽는다.
   서버로 보내지 않고 결과만 돌려준다. 보내는 건 사용자가 쇼시 검사 화면에서 '검사하기'를 누를 때다. */
function shoshiExtract(doc, href) {
  var out = { v: 1, url: String(href || ""), title: "", price: null, currency: "", rating: null, reviewCount: null, sellerPositive: null, reviews: [] };
  function num(s) { var v = parseFloat(String(s == null ? "" : s).replace(/[^0-9.]/g, "")); return isFinite(v) ? v : null; }
  function clean(s) { return String(s || "").replace(/\s+/g, " ").trim(); }
  // 1) JSON-LD Product
  var nodes = [];
  var ld = doc.querySelectorAll('script[type="application/ld+json"]');
  for (var i = 0; i < ld.length; i++) {
    try {
      var j = JSON.parse(ld[i].textContent || "null");
      var stack = Array.isArray(j) ? j.slice() : [j];
      while (stack.length) {
        var n = stack.shift();
        if (!n || typeof n !== "object") continue;
        if (Array.isArray(n["@graph"])) stack = stack.concat(n["@graph"]);
        var t = n["@type"];
        if (t === "Product" || (Array.isArray(t) && t.indexOf("Product") >= 0)) nodes.push(n);
      }
    } catch (e) {}
  }
  var p = nodes[0];
  if (p) {
    out.title = clean(p.name).slice(0, 120);
    var of = Array.isArray(p.offers) ? p.offers[0] : p.offers;
    if (of) { out.price = num(of.price != null ? of.price : of.lowPrice); out.currency = clean(of.priceCurrency).slice(0, 8); }
    var ar = p.aggregateRating;
    if (ar) { out.rating = num(ar.ratingValue); out.reviewCount = num(ar.reviewCount != null ? ar.reviewCount : ar.ratingCount); var best = num(ar.bestRating); if (out.rating != null && best && best !== 5) out.rating = Math.round(out.rating / best * 50) / 10; }
    var rv = Array.isArray(p.review) ? p.review : p.review ? [p.review] : [];
    for (var k = 0; k < rv.length && out.reviews.length < 80; k++) { var b = clean(rv[k] && (rv[k].reviewBody || rv[k].description)); if (b.length >= 2) out.reviews.push(b.slice(0, 600)); }
  }
  // 2) meta
  function meta(name) { var m = doc.querySelector('meta[property="' + name + '"],meta[name="' + name + '"]'); return m ? m.getAttribute("content") : ""; }
  if (!out.title) out.title = clean(meta("og:title") || (doc.querySelector("h1") || {}).textContent || doc.title).slice(0, 120);
  if (out.price == null) out.price = num(meta("product:price:amount") || meta("og:price:amount"));
  if (!out.currency) out.currency = clean(meta("product:price:currency") || meta("og:price:currency")).slice(0, 8);
  // 3) 화면 글자에서 평점·후기 수·판매자 긍정률
  var body = clean(doc.body ? doc.body.innerText || doc.body.textContent : "").slice(0, 200000);
  if (out.rating == null) { var mr = body.match(/(\d\.\d)\s*(?:\/\s*5|점|out of 5|stars?)/i); if (mr) out.rating = num(mr[1]); }
  if (out.reviewCount == null) { var mc = body.match(/([\d,]{1,9})\s*(?:개의\s*)?(?:reviews?|ratings?|리뷰|후기|상품평)/i); if (mc) out.reviewCount = num(mc[1]); }
  var ms = body.match(/(\d{2}(?:\.\d)?)\s*%\s*(?:positive|긍정)/i) || body.match(/(?:positive feedback|긍정\s*평가)\D{0,12}(\d{2}(?:\.\d)?)\s*%/i);
  if (ms) out.sellerPositive = num(ms[1]);
  if (out.rating != null && (out.rating < 0 || out.rating > 5)) out.rating = null;
  if (out.sellerPositive != null && out.sellerPositive > 100) out.sellerPositive = null;
  // 4) 화면에 보이는 후기 글 (사용자가 펼쳐 둔 만큼만)
  if (out.reviews.length < 80) {
    var seen = {}; for (var s0 = 0; s0 < out.reviews.length; s0++) seen[out.reviews[s0]] = 1;
    var cand = doc.querySelectorAll('[class*="review" i] p,[class*="review" i] span,[class*="review" i] div,[class*="comment" i] p,[class*="feedback" i] p,[class*="feedback" i] div,[data-hook="review-body"],[itemprop="reviewBody"]');
    for (var c = 0; c < cand.length && out.reviews.length < 80; c++) {
      var el = cand[c];
      if (el.children && el.children.length > 2) continue;
      var tx = clean(el.innerText || el.textContent);
      if (tx.length < 8 || tx.length > 600 || seen[tx]) continue;
      if (/^(helpful|도움|신고|report|translate|번역|more|더보기)/i.test(tx)) continue;
      seen[tx] = 1; out.reviews.push(tx);
    }
  }
  return out;
}
if (typeof module !== "undefined") module.exports = { shoshiExtract: shoshiExtract };
