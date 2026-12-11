import type { Metadata } from "next";
import { CheckForm } from "./CheckForm";
import { CATS, RISK, PUBLIC } from "@/lib/categories";
import { canStore } from "@/lib/repo";

export const metadata: Metadata = { title: "상품 검사하기", description: "상품 링크와 후기로 쇼시 점수를 매겨 보세요." };

export default async function CheckPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || "";
  const findings = Object.fromEntries(Object.keys(CATS).map((c) => [c, PUBLIC.findings.filter((f) => f.cat === c).slice(0, 3).map((f) => `${f.item}: ${f.what}${f.x ? ` (기준의 ${f.x}배)` : ""}`)]));
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <CheckForm initialUrl={one(sp.url).slice(0, 1000)} initialTitle={one(sp.title).slice(0, 120)} risk={RISK} findings={findings} canSave={canStore()} />
      </div>
    </section>
  );
}
