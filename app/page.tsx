import Link from "next/link";
import { Tag } from "@/components/Tag";
import { ProductCard } from "@/components/ScoreChip";
import { ICheck, IPuzzle, IShield, ILab, IBox } from "@/components/Icons";
import { score } from "@/lib/score";
import { CHINA_SHARE, CATS, PUBLIC, RISK, TOTAL_FAILED, TOTAL_TESTED } from "@/lib/categories";
import { listPublic, canStore } from "@/lib/repo";

export const dynamic = "force-dynamic";

const sample = score({ rating: 4.7, review_count: 3200, seller_positive: 97.5, kc_confirmed: true }, { analyzed: 60, defect_reviews: 3 }, RISK.electronics.level);
const kca = PUBLIC.recalls_kca_2024;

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
            <div className="trust">
              <span><ICheck />점수 기준 전부 공개</span><span><ICheck />후기 원문은 저장하지 않아요</span><span><ICheck />로그인 없이 검사</span>
            </div>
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

      <section className="band" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h" className="h2">이렇게 검사해요</h2>
          <div className="steps" style={{ marginTop: 28 }}>
            <div className="step"><h3 className="h3">링크를 붙여 넣어요</h3><p>보고 있는 상품 링크를 넣으면 쇼핑몰과 카테고리를 알아봐요. 크롬 확장을 쓰면 버튼 한 번이면 돼요.</p></div>
            <div className="step"><h3 className="h3">평점과 후기를 확인해요</h3><p>평점·후기 수·판매자 평가를 넣고 후기를 붙여 넣으면 냄새, 파손, 발열 같은 결함 후기를 세요.</p></div>
            <div className="step"><h3 className="h3">공공 검사 결과와 맞춰 봐요</h3><p>같은 카테고리에서 유해물질이 나온 적이 있는지, KC 표시가 있는지에 따라 안전 점수가 달라져요.</p></div>
          </div>
          <div className="grid-3" style={{ marginTop: 36 }}>
            <div className="panel-soft"><IShield style={{ width: 28, height: 28 }} /><h3 className="h3" style={{ marginTop: 12 }}>판매자가 아니라서 공정해요</h3><p className="muted" style={{ margin: "6px 0 0" }}>쇼시는 상품을 팔지 않아요. 점수 계산식은 <Link href="/how">점수 기준</Link>에 모두 적어 두었어요.</p></div>
            <div className="panel-soft"><ILab style={{ width: 28, height: 28 }} /><h3 className="h3" style={{ marginTop: 12 }}>공공 검사 결과가 근거예요</h3><p className="muted" style={{ margin: "6px 0 0" }}>서울시 안전성 검사와 한국소비자원 판매 차단 자료를 출처와 함께 보여 드려요.</p></div>
            <div className="panel-soft"><IPuzzle style={{ width: 28, height: 28 }} /><h3 className="h3" style={{ marginTop: 12 }}>보던 페이지에서 바로</h3><p className="muted" style={{ margin: "6px 0 0" }}><Link href="/extension">크롬 확장</Link>을 누르면 지금 보는 상품의 평점과 후기를 채워서 검사 화면을 열어요.</p></div>
          </div>
        </div>
      </section>

      <section className="band band-surface" aria-labelledby="recent-h">
        <div className="wrap">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 16, flexWrap: "wrap", marginBottom: 20 }}>
            <h2 id="recent-h" className="h2">최근 검사된 상품</h2>
            <Link href="/list" className="btn btn-ghost btn-sm">전체 보기</Link>
          </div>
          {recent.length ? (
            <div className="plist">
              {recent.map((c) => <ProductCard key={c.slug} href={`/c/${c.slug}`} title={c.title} total={c.total} verdict={c.verdict} meta={<><span className="pill">{c.platform}</span><span className="small">{CATS[c.cat]}</span></>} />)}
            </div>
          ) : (
            <div className="empty"><IBox /><p className="h3">{canStore() ? "아직 공유된 검사가 없어요" : "검사 공유는 준비 중이에요"}</p><p className="muted" style={{ margin: "6px 0 18px" }}>{canStore() ? "첫 검사를 목록에 올리면 다른 사람에게도 도움이 돼요." : "지금은 점수 계산만 바로 해 볼 수 있어요."}</p><Link className="btn btn-primary" href="/check">{canStore() ? "첫 검사 하기" : "점수 계산해 보기"}</Link></div>
          )}
        </div>
      </section>
    </>
  );
}
