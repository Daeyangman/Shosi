import Link from "next/link";
import { ProductCard } from "@/components/ScoreChip";
import { Art, artFor, CAT_ART } from "@/components/Art";
import { CHINA_SHARE, CATS, PUBLIC, RISK, ROUND, TOTAL_FAILED, TOTAL_TESTED, type CatKey } from "@/lib/categories";
import { listPublic } from "@/lib/repo";

export const dynamic = "force-dynamic";

const kca = PUBLIC.recalls_kca_2024;
const ranked = PUBLIC.findings.filter((f) => f.x).sort((a, b) => (b.x || 0) - (a.x || 0));
const hero = ranked[0];
const worst = ranked.slice(1, 9);
const ym = (d: string) => `${d.slice(0, 4)}.${d.slice(5, 7)}`;
const roundLabel = (id: string) => (ROUND[id] ? `${ROUND[id].agency} ${ym(ROUND[id].date)} 검사` : "공공 검사");
const firstWhat = (s: string) => s.split(",")[0].replace(/\s*최대.*$/, "").replace(/\s*[\d.]+배$/, "").trim();
const BROWSE: CatKey[] = ["kids_school", "kids_water", "kids_shoes", "cosmetics", "kitchen", "kids_toy", "kids_apparel", "apparel"];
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
      <section className="home-hero">
        <div className="wrap hero2">
          <div className="hero2-copy">
            <span className="eyebrow">알리·테무·쉬인 직구 검사</span>
            <h1 className="display">이 상품,<br />사도 될까요?</h1>
            <p className="lead">상품 링크를 붙여 넣으면 서울시·한국소비자원 검사 결과와 구매 후기로 100점 만점 점수를 매겨요.</p>
            <form action="/check" method="get" className="urlbox" style={{ marginTop: 22, maxWidth: 560 }} role="search">
              <label className="sr" htmlFor="home-url">상품 링크</label>
              <input id="home-url" name="url" type="url" inputMode="url" placeholder="상품 링크 붙여 넣기" autoComplete="off" />
              <button className="btn btn-primary" type="submit">검사</button>
            </form>
            <p className="small" style={{ marginTop: 10 }}>로그인 없이 쓸 수 있어요. 붙여 넣은 후기 원문은 저장하지 않아요.</p>
          </div>

          {hero && (
            <Link href="/radar" className="feature" aria-label={`${hero.item}, ${firstWhat(hero.what)} 기준의 ${hero.x}배. 공공 검사 결과 보기`}>
              <Art k={artFor(hero.item, hero.cat)} cat={hero.cat} className="feature-art" w={960} h={640} />
              <span className="stamp"><small>{firstWhat(hero.what)} 기준의</small><b className="num">{(hero.x || 0).toLocaleString("ko-KR")}배</b></span>
              <span className="feature-body">
                <span className="tagline">{roundLabel(hero.round)}에서 걸린 상품</span>
                <b>{hero.item}</b>
                <span className="small">알리·테무·쉬인에서 팔리던 상품이에요. 사진은 같은 종류의 예시예요.</span>
              </span>
            </Link>
          )}
        </div>
      </section>

      <section className="band" aria-labelledby="worst-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="worst-h" className="h2">이런 상품이 걸렸어요</h2><Link href="/radar">{PUBLIC.findings.length}건 모두 보기</Link></div>
          <p className="small photo-note">사진은 같은 종류 상품의 예시예요. 검사에서 걸린 그 상품의 사진은 아니에요.</p>
          <ul className="shelf" aria-label="기준을 크게 넘은 상품">
            {worst.map((f, i) => (
              <li key={i}>
                <Link href={`/radar?c=${f.cat}#case-h`} className="pc">
                  <Art k={artFor(f.item, f.cat)} cat={f.cat} w={360} />
                  <span className="pc-x num"><small>기준의</small>{(f.x || 0).toLocaleString("ko-KR")}배</span>
                  <b className="pc-t">{f.item}</b>
                  <span className="pc-w">{firstWhat(f.what)}</span>
                  <span className="pc-s">{roundLabel(f.round)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band" aria-labelledby="cat-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="cat-h" className="h2">종류별로 찾아보기</h2><Link href="/radar">전체 표</Link></div>
          <ul className="cats">
            {BROWSE.map((c) => (
              <li key={c}>
                <Link href={`/radar?c=${c}#case-h`} className="cat">
                  <Art k={CAT_ART[c]} cat={c} w={160} />
                  <span><b>{CATS[c]}</b><small className="num">{RISK[c].n ? `${RISK[c].n}건 적발${RISK[c].maxX ? ` · 최대 ${RISK[c].maxX.toLocaleString("ko-KR")}배` : ""}` : "공개된 적발 없음"}</small></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="numband">
            <div><b className="num">{TOTAL_TESTED}</b><span>서울시가 직접 사서 검사한 직구 상품</span></div>
            <div><b className="num hot">{TOTAL_FAILED}</b><span>그중 기준 초과·부적합</span></div>
            <div><b className="num">{kca.blocked.toLocaleString("ko-KR")}</b><span>2024년 소비자원 판매 차단</span></div>
            <div><b className="num">{CHINA_SHARE}%</b><span>차단 상품 중 중국산</span></div>
          </div>
          <p className="small" style={{ margin: "10px 0 0" }}>서울시 2024~2026년 {PUBLIC.rounds.length}차례 검사, 한국소비자원 2024년 실적</p>
        </div>
      </section>

      <section className="band" aria-labelledby="how-h">
        <div className="wrap" style={{ maxWidth: 760 }}>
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
