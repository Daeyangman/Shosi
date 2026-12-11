import { CheckInput } from "./validate";
import { analyzeReviews } from "./analyze";
import { score } from "./score";
import { RISK, type CatKey } from "./categories";
import { canonicalProductUrl, platformOf } from "./platform";
import { insertCheck, type CheckRow } from "./repo";
import { newSlug } from "./slug";

/** 입력 검증 → 후기 분석(원문은 버림) → 점수 → 저장. 저장되는 것은 숫자와 상품 이름·링크뿐. */
export async function createCheck(raw: unknown, userId: string | null) {
  const parsed = CheckInput.safeParse(raw);
  if (!parsed.success) return { ok: false as const, error: parsed.error.issues[0]?.message || "입력을 확인해 주세요." };
  const v = parsed.data;
  const cat = v.cat as CatKey;
  const url = canonicalProductUrl(v.url);
  if (v.url && !url) return { ok: false as const, error: "https로 시작하는 상품 주소를 넣어 주세요." };
  const plat = platformOf(url);
  const rv = await analyzeReviews(v.reviewsText, { allowAi: v.useAi });
  const level = RISK[cat].level;
  const signals = { rating: v.rating, positive_rate: v.positiveRate, review_count: v.reviewCount, seller_positive: v.sellerPositive, kc_confirmed: v.kcConfirmed, recall_match: v.recallMatch };
  const s = score(signals, rv.analyzed ? rv : null, level);
  const row: Omit<CheckRow, "status" | "report_count" | "created_at"> = {
    slug: newSlug(10), user_id: userId, title: v.title, url, platform: plat.name || "기타", pid: plat.pid, cat, price: v.price,
    signals, reviews: { method: rv.method, analyzed: rv.analyzed, defect_reviews: rv.defect_reviews, positive: rv.positive, counts: rv.counts, summary: rv.summary },
    parts: s.parts, total: s.total, verdict: s.verdict, level, thin: s.thin, source: v.source, listed: v.listed,
  };
  await insertCheck(row);
  return { ok: true as const, slug: row.slug, total: s.total, verdict: s.verdict, note: rv.note };
}
