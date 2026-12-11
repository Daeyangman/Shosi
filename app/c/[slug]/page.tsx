import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Tag } from "@/components/Tag";
import { IInfo, IAlert } from "@/components/Icons";
import { getCheck } from "@/lib/repo";
import { CATS, PUBLIC, RISK_LABEL, ROUND, KC_RELEVANT } from "@/lib/categories";
import { DEFECTS, DEFECT_KEYS } from "@/lib/reviews";
import { ResultActions } from "./ResultActions";

type P = { params: Promise<{ slug: string }> };
const ok = (s: string) => /^[a-z0-9-]{6,48}$/.test(s);

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const c = ok(slug) ? await getCheck(slug).catch(() => null) : null;
  if (!c) return { title: "검사표를 찾을 수 없어요", robots: { index: false } };
  const desc = `쇼시 점수 ${c.total}점, ${c.verdict}. ${CATS[c.cat]} · ${c.platform}. 공공 안전검사와 후기로 계산한 참고 점수예요.`;
  return {
    title: `${c.title} ${c.total}점 ${c.verdict}`, description: desc,
    openGraph: { title: `${c.title} · ${c.total}점 ${c.verdict}`, description: desc, images: [`/c/${slug}/og`] },
    robots: c.status === "visible" && c.listed ? undefined : { index: false },
  };
}

const HEAD = { 통과: "사도 괜찮은 쪽이에요", 조건부: "조건을 확인하고 사세요", 제외: "지금은 권하지 않아요" } as const;
const ago = (iso: string) => new Date(iso).toLocaleDateString("ko-KR", { year: "numeric", month: "long", day: "numeric", timeZone: "Asia/Seoul" });

export default async function Result({ params }: P) {
  const { slug } = await params;
  if (!ok(slug)) notFound();
  const c = await getCheck(slug).catch(() => null);
  if (!c) notFound();
  if (c.status === "hidden") {
    return <section className="band"><div className="wrap prose"><h1 className="h2">신고가 들어와 잠시 가려 둔 검사표예요</h1><p>운영자가 확인한 뒤 다시 보이거나 삭제돼요. 문의는 <Link href="/report">신고·삭제 요청</Link>에서 해 주세요.</p></div></section>;
  }
  const s = c.signals || {};
  const an = c.reviews?.analyzed || 0;
  const findings = PUBLIC.findings.filter((f) => f.cat === c.cat);
  const maxDef = Math.max(1, ...DEFECT_KEYS.map((k) => c.reviews?.counts?.[k] || 0));
  const reasons: string[] = [];
  if (s.recall_match) reasons.push("리콜·판매 차단 목록과 일치해서 0점이에요.");
  if (c.parts.S === 0) reasons.push("이 카테고리는 공공 검사에서 기준을 크게 넘은 사례가 있어 안전 점수가 0점이에요. KC 인증 표시를 확인하면 올라가요.");
  if (an && c.parts.D < 20) reasons.push(`후기 ${an}개 중 ${c.reviews.defect_reviews}개가 결함을 말해요.`);
  if (c.parts.R < 15) reasons.push("평점이 낮거나 후기 수가 적어서 평판 점수가 낮아요.");
  if (c.thin) reasons.push("분석한 후기가 20개보다 적어서 근거가 부족해요.");

  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap resgrid">
        <div>
          <Tag title={c.title} total={c.total} verdict={c.verdict} parts={c.parts} platform={c.platform} cat={`${CATS[c.cat]} · 위험 ${RISK_LABEL[c.level]}`} date={ago(c.created_at)} no={c.slug.slice(0, 6).toUpperCase()} thin={c.thin} animate />
          <div className="mob-only" style={{ marginTop: 20 }}>
            <h2 className="h3" style={{ fontSize: 22 }}>왜 {c.total}점인가요</h2>
            {reasons.length ? <ul style={{ margin: "8px 0 0", paddingLeft: 20, color: "var(--ink-2)" }}>{reasons.slice(0, 2).map((r) => <li key={r}>{r}</li>)}</ul> : <p className="muted" style={{ margin: "6px 0 0" }}>평판, 후기, 카테고리 안전 기준을 모두 넘었어요.</p>}
          </div>
          <Suspense fallback={null}><ResultActions slug={c.slug} title={c.title} total={c.total} verdict={c.verdict} url={c.url} /></Suspense>
        </div>

        <div className="grid" style={{ gap: 20 }}>
          <div className="desk-blk">
            <p className="small" style={{ margin: 0 }}>{c.platform} · {ago(c.created_at)} 검사</p>
            <h1 className="h2" style={{ marginTop: 6 }}>왜 {c.total}점인가요</h1>
            {reasons.length ? <ul className="lead" style={{ paddingLeft: 22 }}>{reasons.map((r) => <li key={r} style={{ marginTop: 4 }}>{r}</li>)}</ul> : <p className="lead">{HEAD[c.verdict]}. 평판, 후기, 카테고리 안전 기준을 모두 넘었어요.</p>}
          </div>

          <div className="panel">
            <h2 className="h3">입력한 숫자</h2>
            <div className="scroll" style={{ marginTop: 8 }}>
              <table className="tbl"><tbody>
                <tr><th>평점</th><td className="num">{s.rating ?? (s.positive_rate != null ? `긍정률 ${s.positive_rate}%` : "모름")}</td><th>후기 수</th><td className="num">{s.review_count?.toLocaleString("ko-KR") ?? "모름"}</td></tr>
                <tr><th>판매자 평가</th><td className="num">{s.seller_positive != null ? `${s.seller_positive}%` : "모름"}</td><th>가격</th><td className="num">{c.price != null ? `${c.price.toLocaleString("ko-KR")}원` : "모름"}</td></tr>
                <tr><th>KC 표시</th><td>{s.kc_confirmed ? "확인함" : KC_RELEVANT.has(c.cat) ? "확인 안 함" : "해당 적음"}</td><th>리콜 일치</th><td>{s.recall_match ? "있음" : "없음"}</td></tr>
              </tbody></table>
            </div>
          </div>

          <div className="panel">
            <h2 className="h3">후기 결함 {an ? <span className="small num">· 후기 {an}개 중 {c.reviews.defect_reviews}개</span> : null}</h2>
            {an ? (
              <>
                <div className="bars" style={{ marginTop: 14 }}>
                  {DEFECT_KEYS.map((k) => { const n = c.reviews.counts?.[k] || 0; return <div key={k}><span>{DEFECTS[k][0]}</span><span className="t"><i className={n ? "hot" : ""} style={{ width: `${(n / maxDef) * 100}%` }} /></span><em className="num">{n}</em></div>; })}
                </div>
                {c.reviews.summary ? <p className="muted" style={{ margin: "14px 0 0" }}>{c.reviews.summary}</p> : null}
                <p className="small" style={{ margin: "10px 0 0" }}>{c.reviews.method === "claude" ? "AI가 후기를 읽고 센 숫자예요." : "낱말로 센 숫자라 '냄새 안 나요'도 셀 수 있어요."} 후기 원문은 저장하지 않았어요.</p>
              </>
            ) : <div className="callout" style={{ marginTop: 12 }}><IInfo /><span>후기를 넣지 않아서 후기 결함 점수가 0점이에요. 다시 검사하면 점수가 크게 오를 수 있어요.</span></div>}
          </div>

          <div className="panel">
            <h2 className="h3">{CATS[c.cat]} 공공 검사 결과</h2>
            {findings.length ? (
              <ul style={{ listStyle: "none", padding: 0, margin: "12px 0 0", display: "grid", gap: 10 }}>
                {findings.slice(0, 5).map((f, i) => (
                  <li key={i} style={{ display: "flex", gap: 10 }}><IAlert style={{ width: 18, flex: "none", color: "var(--fail)", marginTop: 3 }} /><span><b>{f.item}</b> · {f.what}{f.x ? <b className="num" style={{ color: "var(--fail)" }}> 기준의 {f.x}배</b> : null}<br /><span className="small">{ROUND[f.round]?.agency} {ROUND[f.round]?.date}{ROUND[f.round]?.sources?.[0] ? <> · <a href={ROUND[f.round].sources[0].url} target="_blank" rel="noopener noreferrer">{ROUND[f.round].sources[0].name}</a></> : null}</span></span></li>
                ))}
              </ul>
            ) : <p className="muted" style={{ margin: "8px 0 0" }}>공개된 서울시 검사에서 이 카테고리의 부적합 사례는 아직 없어요.</p>}
            <p className="small" style={{ margin: "12px 0 0" }}>이 상품 자체를 검사한 결과가 아니라 같은 카테고리의 공공 검사 결과예요. <Link href="/radar">전체 보기</Link></p>
          </div>
        </div>
      </div>
    </section>
  );
}
