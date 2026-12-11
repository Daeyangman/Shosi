import { handle, json, fail, readJson } from "@/lib/http";
import { ImportInput } from "@/lib/validate";
import { upsertProducts, type ProductRow } from "@/lib/repo";
import { requireAdmin } from "@/lib/auth";
import { RISK, type CatKey } from "@/lib/categories";
import { canonicalProductUrl, platformOf } from "@/lib/platform";
import type { Verdict } from "@/lib/score";

/** pipeline/run.py 결과(out/shoshi_products.json)를 올리는 관리자 기능. 연습용 가짜 데이터는 받지 않는다. */
export const POST = handle(async (req) => {
  const { res } = await requireAdmin(); if (res) return res;
  const p = ImportInput.safeParse(await readJson(req, 2_000_000));
  if (!p.success) return fail("파이프라인 결과 형식이 아니에요.", 400);
  if (p.data.fixtures) return fail("연습용(fixtures) 결과는 올릴 수 없어요.", 400);
  const now = new Date().toISOString();
  const rows: ProductRow[] = p.data.products.map((x) => {
    const url = canonicalProductUrl(x.url || "");
    const verdict = (["통과", "조건부", "제외"].includes(x.score.verdict) ? x.score.verdict : "제외") as Verdict;
    const cat = x.cat as CatKey;
    return {
      id: x.id, slug: x.id, title: x.title, url, platform: platformOf(url).name || x.source, pid: x.id, cat, price: x.price_krw ?? null,
      signals: (x.signals || {}) as ProductRow["signals"], reviews: (x.reviews || { method: "keywords", analyzed: 0, defect_reviews: 0, positive: 0, counts: {} }) as ProductRow["reviews"],
      parts: { R: x.score.parts.R || 0, D: x.score.parts.D || 0, S: x.score.parts.S || 0, V: x.score.parts.V || 0 },
      total: x.score.total, verdict, level: RISK[cat].level, thin: !!x.score.thin_evidence, status: "visible", affiliate_url: null, generated_at: p.data.generated || now, created_at: now,
    };
  });
  return json({ imported: await upsertProducts(rows) });
});
