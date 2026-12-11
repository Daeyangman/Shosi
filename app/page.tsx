import Link from "next/link";
import { Tag } from "@/components/Tag";
import { ProductCard } from "@/components/ScoreChip";
import { score } from "@/lib/score";
import { CHINA_SHARE, CATS, PUBLIC, RISK, ROUND, TOTAL_FAILED, TOTAL_TESTED } from "@/lib/categories";
import { listPublic } from "@/lib/repo";

export const dynamic = "force-dynamic";

const sample = score({ rating: 4.7, review_count: 3200, seller_positive: 97.5, kc_confirmed: true }, { analyzed: 60, defect_reviews: 3 }, RISK.electronics.level);
const kca = PUBLIC.recalls_kca_2024;
const worst = PUBLIC.findings.filter((f) => f.x).sort((a, b) => (b.x || 0) - (a.x || 0)).slice(0, 5);
const ym = (d: string) => `${d.slice(0, 4)}년 ${Number(d.slice(5, 7))}월`;

export default async function Home() {
  const recent = await listPublic({ limit: 6 }).catch(() => []);
  return (
    <>
      <section className="band">
        <div className="wrap hero">
          <div>
            <h1 className="h1">직구하기 전에,<br />3분만 검사하세요</h1>
            <p className="lead">알리·테무·쉬인 상품 링크를 붙여 넣으면 정부·지자체 안전검사 결과와 실제 구매 후기로 점수를 매겨 드려요.</p>
            <form action="/check" method="get" className="urlbox" style={{ marginTop: 28, maxWidth: 560 }} role="search">
              <label className="sr" htmlFor="home-url">상품 링크</label>
              <input id="home-url" name="url" type="url" inputMode="url" placeholder="상품 링크 붙여 넣기" autoComplete="off" />
              <button className="btn btn-tag" type="submit">검사 시작</button>
            </form>
            <p className="small" style={{ marginTop: 14 }}>로그인 없이 쓸 수 있고, 붙여 넣은 후기 원문은 저장하지 않아요.</p>
          </div>
          <div className="hero-tag">
            <Tag title="USB-C 65W 고속 충전기" total={sample.total} verdict={sample.verdict} parts={sample.parts} platform="알리익스프레스" cat="전자·충전기 · KC 표시 확인" sample animate />
            <p className="small" style={{ textAlign: "center", marginTop: 12 }}>예시 검사표예요. 실제 상품이 아니에요.</p>
          </div>
        </div>
      </section>

      <section className="band band-tag" aria-labelledby="pub-h">
        <div className="wrap">
          <h2 id="pub-h" className="h2" style={{ maxWidth: 760 }}>직구 상품 {TOTAL_TESTED}개를 검사했더니 {TOTAL_FAILED}개가 기준을 넘었어요</h2>
          <p style={{ margin: "10px 0 24px", maxWidth: 640, color: "rgba(0,0,0,.75)" }}>서울시가 2024~2026년 해외 플랫폼 상품을 사서 검사한 결과예요. 쇼시 점수의 안전 항목은 이 공개 자료로 계산해요.</p>
          <div className="stats">
            <div><b className="num">{TOTAL_TESTED}</b><span>서울시 안전성 검사 상품</span></div>
            <div><b className="num">{TOTAL_FAILED}</b><span>기준 초과·부적합</span></div>
            <div><b className="num">{kca.blocked.toLocaleString("ko-KR")}</b><span>2024년 소비자원 판매 차단</span></div>
            <div><b className="num">{CHINA_SHARE}%</b><span>차단 상품 중 중국산</span></div>
          </div>
          <p style={{ margin: "16px 0 0", fontSize: 14 }}><Link href="/radar" style={{ fontWeight: 700 }}>카테고리별 검사 결과 보기 →</Link></p>
        </div>
      </section>

      <section className="band" aria-labelledby="worst-h">
        <div className="wrap">
          <h2 id="worst-h" className="h2">최근 검사에서 기준을 가장 크게 넘은 상품</h2>
          <p className="muted" style={{ margin: "8px 0 20px", maxWidth: 640 }}>모두 알리·테무·쉬인에서 실제로 팔리던 상품이에요. 같은 종류를 사려는 중이라면 검사표에서 안전 점수가 낮게 나와요.</p>
          <ol className="worst">
            {worst.map((f, i) => (
              <li key={i}>
                <b className="num">{(f.x || 0).toLocaleString("ko-KR")}배</b>
                <div><p className="h3" style={{ margin: 0 }}>{f.item}</p><p className="muted" style={{ margin: "2px 0 0" }}>{f.what}</p></div>
                <span className="small">{ROUND[f.round] ? `${ROUND[f.round].agency} · ${ym(ROUND[f.round].date)}` : CATS[f.cat]}</span>
              </li>
            ))}
          </ol>
          <p style={{ margin: "16px 0 0", fontSize: 14 }}><Link href="/radar" style={{ fontWeight: 700 }}>공개된 사례 {PUBLIC.findings.length}건 모두 보기 →</Link></p>
        </div>
      </section>

      <section className="band band-surface" aria-labelledby="how-h">
        <div className="wrap" style={{ maxWidth: 760 }}>
          <h2 id="how-h" className="h2">점수는 네 가지를 더해요</h2>
          <p style={{ margin: "12px 0 0" }}>평점과 후기 수 35점, 후기에 나온 냄새·파손·발열 같은 결함 35점, 같은 종류 상품의 공공 검사 결과 20점, 판매자 평가 10점이에요. 80점을 넘어도 결함 후기가 많거나 안전 점수가 낮으면 통과로 보지 않아요.</p>
          <p className="muted" style={{ margin: "12px 0 0" }}>쇼시는 상품을 팔지 않고, 제휴 링크가 붙어도 점수는 그대로예요. 계산식은 <Link href="/how">점수 기준</Link>에 전부 적어 두었어요. 보던 상품 페이지에서 바로 검사하려면 <Link href="/extension">크롬 확장</Link>을 쓰면 돼요.</p>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="band" aria-labelledby="recent-h">
          <div className="wrap">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
              <h2 id="recent-h" className="h2">최근 검사된 상품</h2>
              <Link href="/list" className="btn btn-ghost btn-sm">전체 보기</Link>
            </div>
            <div className="plist">
              {recent.map((c) => <ProductCard key={c.slug} href={`/c/${c.slug}`} title={c.title} total={c.total} verdict={c.verdict} meta={<><span className="pill">{c.platform}</span><span className="small">{CATS[c.cat]}</span></>} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
