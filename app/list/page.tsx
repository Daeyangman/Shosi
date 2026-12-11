import { Art, artFor } from "@/components/Art";
import type { Metadata } from "next";
import Link from "next/link";
import { ProductCard } from "@/components/ScoreChip";
import { listPublic, listProducts, canStore } from "@/lib/repo";
import { CATS, PUBLIC, ROUND } from "@/lib/categories";

export const metadata: Metadata = { title: "검사된 상품", description: "쇼시 사용자들이 검사하고 공유한 직구 상품 점수 목록이에요." };
export const dynamic = "force-dynamic";
const VERDICTS = ["통과", "조건부", "제외"] as const;
const ym = (d: string) => `${d.slice(0, 4)}.${d.slice(5, 7)}`;
const flagged = PUBLIC.findings.filter((f) => f.x).sort((a, b) => (b.x || 0) - (a.x || 0)).slice(0, 8);

export default async function List({ searchParams }: { searchParams: Promise<{ v?: string }> }) {
  const { v = "" } = await searchParams;
  const verdict = (VERDICTS as readonly string[]).includes(v) ? v : "";
  const [all, products] = await Promise.all([listPublic({ limit: 200 }).catch(() => []), listProducts(60).catch(() => [])]);
  const count = (k: string) => all.filter((c) => c.verdict === k).length;
  const checks = all.filter((c) => !verdict || c.verdict === verdict);
  const prod = products.filter((p) => !verdict || p.verdict === verdict);
  const tabs: [string, string, number][] = [["", "전체", all.length], ...VERDICTS.map((k) => [k, k, count(k)] as [string, string, number])];
  return (
    <>
      <section className="band" style={{ paddingTop: 28 }}>
        <div className="wrap">
          <span className="eyebrow">검사 목록</span>
          <h1 className="h2">사람들이 검사한 상품</h1>
          <p className="lead">검사하고 목록에 공유한 상품을 점수 높은 순서로 모았어요. 상품을 누르면 검사표가 열려요.</p>
          <nav className="segment" aria-label="판정으로 거르기" style={{ marginTop: 24 }}>
            {tabs.map(([k, t, n]) => <Link key={k} href={k ? `/list?v=${encodeURIComponent(k)}` : "/list"} aria-current={verdict === k ? "true" : undefined}>{t}{canStore() ? <span className="num cnt">{n}</span> : null}</Link>)}
          </nav>
          {checks.length ? (
            <div className="plist">
              {checks.map((c) => <ProductCard key={c.slug} href={`/c/${c.slug}`} title={c.title} total={c.total} verdict={c.verdict} meta={<><span className="pill">{c.platform}</span><span className="small">{CATS[c.cat]}</span>{c.thin ? <span className="small">· 근거 부족</span> : null}</>} />)}
            </div>
          ) : (
            <div className="empty">
              <p className="h3">{!canStore() ? "목록 공유는 아직 열리지 않았어요" : verdict ? `${verdict} 판정을 받은 상품이 아직 없어요` : "아직 공유된 검사가 없어요"}</p>
              <p className="muted" style={{ margin: "6px 0 18px" }}>{canStore() ? "검사를 마치고 목록에 올리면 여기에 쌓여요. 첫 번째로 올려 주세요." : "공유가 열리면 검사표가 여기에 쌓여요. 검사는 지금도 할 수 있어요."}</p>
              <Link className="btn btn-primary" href="/check">상품 검사하기</Link>
            </div>
          )}
          {prod.length ? (
            <>
              <div className="sec-h" style={{ marginTop: 40 }}><h2 className="h3">쇼시가 제휴 API로 모은 상품</h2></div>
              <div className="plist">{prod.map((p) => <ProductCard key={p.id} href={p.affiliate_url || p.url || "#"} title={p.title} total={p.total} verdict={p.verdict} meta={<><span className="pill">{p.platform}</span><span className="small">{CATS[p.cat]}</span></>} />)}</div>
            </>
          ) : null}
        </div>
      </section>
      <section className="band" aria-labelledby="flag-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="flag-h" className="h3">공공 검사에서 걸린 상품</h2><Link href="/radar">{PUBLIC.findings.length}건 모두 보기</Link></div>
          <p className="small photo-note">사진은 같은 종류 상품의 예시예요. 검사에서 걸린 그 상품의 사진은 아니에요.</p>
          <ol className="worst with-art">
            {flagged.map((f, i) => (
              <li key={i}>
                <Art k={artFor(f.item, f.cat)} cat={f.cat} w={160} />
                <div>
                  <div className="it">{f.item}</div>
                  <div className="wh">{f.what}</div>
                  <div className="src">{ROUND[f.round] ? `${ROUND[f.round].agency} ${ym(ROUND[f.round].date)} 발표` : ""} · {CATS[f.cat]}</div>
                </div>
                <div className="x num"><small>기준의</small>{(f.x || 0).toLocaleString("ko-KR")}배</div>
              </li>
            ))}
          </ol>
          <p className="sec-note">사람들이 검사한 상품이 아니라, 서울시가 직접 사서 검사한 상품이에요. 같은 종류를 검사하면 안전 점수가 낮게 나와요.</p>
        </div>
      </section>
    </>
  );
}
