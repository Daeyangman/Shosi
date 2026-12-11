import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/ScoreChip";
import { IBox } from "@/components/Icons";
import { listPublic, listProducts, canStore } from "@/lib/repo";
import { CATS } from "@/lib/categories";

export const metadata: Metadata = { title: "검사된 상품", description: "쇼시 사용자들이 검사하고 공유한 직구 상품 점수 목록이에요." };
export const dynamic = "force-dynamic";
const TABS = [["", "전체"], ["통과", "통과"], ["조건부", "조건부"], ["제외", "제외"]] as const;

export default async function List({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v = "" } = await searchParams;
  const verdict = ["통과", "조건부", "제외"].includes(v) ? v : "";
  const [checks, products] = await Promise.all([listPublic({ verdict: verdict || undefined, limit: 120 }).catch(() => []), listProducts(60).catch(() => [])]);
  const prod = products.filter((p) => !verdict || p.verdict === verdict);
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <h1 className="h2">검사된 상품</h1>
        <p className="lead" style={{ marginTop: 8 }}>사람들이 검사하고 공유한 상품이에요. 점수가 높은 순서예요.</p>
        <nav className="segment" aria-label="판정으로 거르기" style={{ marginTop: 20 }}>
          {TABS.map(([k, t]) => <Link key={k} href={k ? `/list?v=${encodeURIComponent(k)}` : "/list"} aria-current={verdict === k ? "true" : undefined}>{t}</Link>)}
        </nav>
        {prod.length ? (
          <>
            <h2 className="h3" style={{ margin: "28px 0 12px" }}>쇼시가 제휴 API로 모은 상품</h2>
            <div className="plist">{prod.map((p) => <ProductCard key={p.id} href={p.affiliate_url || p.url || "#"} title={p.title} total={p.total} verdict={p.verdict} meta={<><span className="pill">{p.platform}</span><span className="small">{CATS[p.cat]}</span></>} />)}</div>
          </>
        ) : null}
        <h2 className="sr">사용자 검사</h2>
        {checks.length ? (
          <div className="plist" style={{ marginTop: 24 }}>
            {checks.map((c) => <ProductCard key={c.slug} href={`/c/${c.slug}`} title={c.title} total={c.total} verdict={c.verdict} meta={<><span className="pill">{c.platform}</span><span className="small">{CATS[c.cat]}</span>{c.thin ? <span className="small">· 근거 부족</span> : null}</>} />)}
          </div>
        ) : (
          <div className="empty" style={{ marginTop: 24 }}><IBox /><p className="h3">{!canStore() ? "검사 공유는 준비 중이에요" : verdict ? `${verdict} 판정을 받은 상품이 아직 없어요` : "아직 공유된 검사가 없어요"}</p><p className="muted" style={{ margin: "6px 0 18px" }}>{canStore() ? "검사하고 목록에 공유하면 여기에 나와요." : "공유가 열리면 사람들이 검사한 상품이 여기에 모여요."}</p><Link className="btn btn-primary" href="/check">검사하기</Link></div>
        )}
      </div>
    </section>
  );
}
