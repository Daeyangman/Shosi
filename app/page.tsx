import Link from "next/link";
import { ProductCard } from "@/components/ScoreChip";
import { CHINA_SHARE, CATS, PUBLIC, RISK, ROUND, TOTAL_FAILED, TOTAL_TESTED, type CatKey } from "@/lib/categories";
import { listPublic } from "@/lib/repo";

export const dynamic = "force-dynamic";

const kca = PUBLIC.recalls_kca_2024;
const worst = PUBLIC.findings.filter((f) => f.x).sort((a, b) => (b.x || 0) - (a.x || 0)).slice(0, 5);
const ym = (d: string) => `${d.slice(0, 4)}.${d.slice(5, 7)}`;
const riskCats = (Object.keys(CATS) as CatKey[]).filter((c) => RISK[c].maxX).sort((a, b) => RISK[b].maxX - RISK[a].maxX).slice(0, 6);
const maxX = Math.max(...riskCats.map((c) => RISK[c].maxX), 1);
const PARTS = [
  ["평판", "평점과 후기 수. 후기가 적으면 평점이 높아도 덜 믿어요.", 35],
  ["후기 결함", "냄새·파손·마감·발열을 말한 후기의 비율", 35],
  ["안전", "같은 종류 상품의 공공 검사 결과와 KC 표시", 20],
  ["판매자", "판매자 긍정 평가 비율", 10],
] as const;

export default async function Home() {
  const recent = await listPublic({ limit: 6 }).catch(() => []);
  return (
    <>
      <section className="band">
        <div className="wrap hero">
          <div>
            <span className="eyebrow">알리·테무·쉬인 직구 검사</span>
            <h1 className="h1">이 상품, 사도 될까요?</h1>
            <p className="lead">상품 링크를 붙여 넣으면 서울시·한국소비자원 검사 결과와 구매 후기로 100점 만점 점수를 매겨요.</p>
            <form action="/check" method="get" className="urlbox" style={{ marginTop: 24, maxWidth: 560 }} role="search">
              <label className="sr" htmlFor="home-url">상품 링크</label>
              <input id="home-url" name="url" type="url" inputMode="url" placeholder="https://ko.aliexpress.com/item/…" autoComplete="off" />
              <button className="btn btn-primary" type="submit">검사</button>
            </form>
            <p className="small" style={{ marginTop: 10 }}>로그인 없이 쓸 수 있어요. 붙여 넣은 후기 원문은 저장하지 않아요.</p>
          </div>
          <div>
            <div className="stats">
              <div><b className="num">{TOTAL_TESTED}</b><span>서울시가 사서 검사한 직구 상품</span></div>
              <div><b className="num" style={{ color: "var(--fail)" }}>{TOTAL_FAILED}</b><span>그중 기준 초과·부적합</span></div>
              <div><b className="num">{kca.blocked.toLocaleString("ko-KR")}</b><span>2024년 소비자원 판매 차단</span></div>
              <div><b className="num">{CHINA_SHARE}%</b><span>차단 상품 중 중국산</span></div>
            </div>
            <p className="small" style={{ margin: "8px 0 0" }}>서울시 2024~2026년 {PUBLIC.rounds.length}차례 검사, 한국소비자원 2024년 실적</p>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="worst-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="worst-h" className="h2">기준을 가장 크게 넘은 상품</h2><Link href="/radar">{PUBLIC.findings.length}건 모두 보기</Link></div>
          <ol className="worst">
            {worst.map((f, i) => (
              <li key={i}>
                <div>
                  <div className="it">{f.item}</div>
                  <div className="wh">{f.what}</div>
                  <div className="src">{ROUND[f.round] ? `${ROUND[f.round].agency} ${ym(ROUND[f.round].date)} 발표` : CATS[f.cat]} · {CATS[f.cat]}</div>
                </div>
                <div className="x num"><small>기준의</small>{(f.x || 0).toLocaleString("ko-KR")}배</div>
              </li>
            ))}
          </ol>
          <p className="sec-note">모두 알리·테무·쉬인에서 실제로 팔리던 상품이에요. 같은 종류를 검사하면 안전 점수가 낮게 나와요.</p>
        </div>
      </section>

      <section className="band" aria-labelledby="cat-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="cat-h" className="h2">종류별로 보면</h2><Link href="/radar">전체 표</Link></div>
          <div className="bars bars-wide">
            {riskCats.map((c) => (
              <div key={c}>
                <span>{CATS[c]}</span>
                <span className="t"><i className={RISK[c].level === "high" ? "hot" : ""} style={{ width: `${(Math.log10(RISK[c].maxX + 1) / Math.log10(maxX + 1)) * 100}%` }} /></span>
                <em className="num">{RISK[c].maxX.toLocaleString("ko-KR")}배</em>
              </div>
            ))}
          </div>
          <p className="sec-note">종류마다 기준을 가장 크게 넘은 배수예요. 어린이 용품이 위쪽을 차지해요.</p>
        </div>
      </section>

      <section className="band" aria-labelledby="how-h">
        <div className="wrap" style={{ maxWidth: 720, marginInline: 0 }}>
          <div className="sec-h"><h2 id="how-h" className="h2">점수는 네 가지를 더해요</h2><Link href="/how">계산식</Link></div>
          <table className="parts-tbl">
            <tbody>{PARTS.map(([a, b, n]) => <tr key={a}><td>{a}</td><td>{b}</td><td>{n}점</td></tr>)}</tbody>
          </table>
          <p className="sec-note">80점을 넘어도 결함 후기가 많거나 안전 점수가 낮으면 통과로 보지 않아요. 쇼시는 상품을 팔지 않고, 제휴 링크가 붙어도 점수는 그대로예요. 보던 상품 페이지에서 바로 검사하려면 <Link href="/extension">크롬 확장</Link>을 쓰면 돼요.</p>
        </div>
      </section>

      {recent.length > 0 && (
        <section className="band" aria-labelledby="recent-h">
          <div className="wrap">
            <div className="sec-h"><h2 id="recent-h" className="h2">최근 검사된 상품</h2><Link href="/list">전체 보기</Link></div>
            <div className="plist">
              {recent.map((c) => <ProductCard key={c.slug} href={`/c/${c.slug}`} title={c.title} total={c.total} verdict={c.verdict} meta={<><span className="pill">{c.platform}</span><span className="small">{CATS[c.cat]}</span></>} />)}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
