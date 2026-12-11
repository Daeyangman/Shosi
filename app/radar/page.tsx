import type { Metadata } from "next";
import Link from "next/link";
import { Art, artFor } from "@/components/Art";
import { CHINA_SHARE, CATS, PUBLIC, RISK, RISK_LABEL, ROUND, TOTAL_FAILED, TOTAL_TESTED, CAT_KEYS, isCat } from "@/lib/categories";

export const metadata: Metadata = { title: "공공 검사 결과", description: "서울시와 한국소비자원이 공개한 해외 직구 상품 안전검사 결과를 카테고리별로 모았어요." };
const ym = (d: string) => `${d.slice(0, 4)}.${d.slice(5, 7)}`;

export default async function Radar({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const sp = await searchParams;
  const pick = isCat(sp.c) ? sp.c : null;
  const cats = CAT_KEYS.filter((c) => c !== "other").sort((a, b) => RISK[b].maxX - RISK[a].maxX || RISK[b].n - RISK[a].n);
  const maxX = Math.max(...cats.map((c) => RISK[c].maxX), 1);
  const kca = PUBLIC.recalls_kca_2024;
  const rows = [...PUBLIC.findings].filter((f) => !pick || f.cat === pick).sort((a, b) => (b.x || 0) - (a.x || 0));
  const withFind = cats.filter((c) => RISK[c].n);
  const rounds = [...PUBLIC.rounds].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <>
      <section className="band" style={{ paddingTop: 28 }}>
        <div className="wrap">
          <span className="eyebrow">공공 검사 결과</span>
          <h1 className="h2">어린이 용품에서 가장 많이 걸렸어요</h1>
          <p className="lead">서울시가 {PUBLIC.rounds.length}차례에 걸쳐 직구 상품 {TOTAL_TESTED}개를 사서 검사했고, {TOTAL_FAILED}개가 기준을 넘거나 부적합이었어요.</p>
          <div className="stats" style={{ marginTop: 24, maxWidth: 560 }}>
            <div><b className="num">{TOTAL_TESTED}</b><span>서울시가 검사한 상품</span></div>
            <div><b className="num" style={{ color: "var(--fail)" }}>{TOTAL_FAILED}</b><span>기준 초과·부적합</span></div>
            <div><b className="num">{kca.blocked.toLocaleString("ko-KR")}</b><span>2024년 소비자원 판매 차단</span></div>
            <div><b className="num">{CHINA_SHARE}%</b><span>차단 상품 중 중국산</span></div>
          </div>
        </div>
      </section>

      <section className="band" aria-labelledby="cat-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="cat-h" className="h3">종류별로 기준을 가장 크게 넘은 배수</h2></div>
          <div className="bars bars-wide">
            {cats.map((c) => (
              <div key={c}>
                <span>{CATS[c]}</span>
                <span className="t"><i className={RISK[c].level === "high" ? "hot" : ""} style={{ width: `${RISK[c].maxX ? (Math.log10(RISK[c].maxX + 1) / Math.log10(maxX + 1)) * 100 : 0}%` }} /></span>
                <em className="num">{RISK[c].maxX ? `${RISK[c].maxX.toLocaleString("ko-KR")}배` : RISK_LABEL[RISK[c].level]}</em>
              </div>
            ))}
          </div>
          <p className="sec-note">막대 길이는 로그 눈금이에요. 부적합 {TOTAL_FAILED}개 가운데 세부 내용이 공개된 {PUBLIC.findings.length}건으로 계산했어요.</p>
        </div>
      </section>

      <section className="band" aria-labelledby="case-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="case-h" className="h3">{pick ? `${CATS[pick]} 부적합 사례 ${rows.length}건` : `공개된 부적합 사례 ${rows.length}건`}</h2></div>
          <nav className="chips" aria-label="종류로 거르기">
            <Link href="/radar#case-h" aria-current={!pick ? "true" : undefined}>전체 {PUBLIC.findings.length}</Link>
            {withFind.map((c) => <Link key={c} href={`/radar?c=${c}#case-h`} aria-current={pick === c ? "true" : undefined}>{CATS[c]} {RISK[c].n}</Link>)}
          </nav>
          <p className="small photo-note">사진은 같은 종류 상품의 예시예요. 검사에서 걸린 그 상품의 사진은 아니에요.</p>
          <ol className="worst with-art">
            {rows.map((f, i) => {
              const r = ROUND[f.round]; const src = r?.sources?.[0];
              return (
                <li key={i}>
                  <Art k={artFor(f.item, f.cat)} cat={f.cat} w={160} />
                  <div>
                    <div className="it">{f.item}</div>
                    <div className="wh">{f.what}</div>
                    <div className="src">{CATS[f.cat]} · {src ? <a href={src.url} target="_blank" rel="noopener noreferrer">{r.agency} {ym(r.date)} 발표</a> : r ? `${r.agency} ${ym(r.date)} 발표` : ""}</div>
                  </div>
                  <div className={`x num${f.x && f.x >= 10 ? "" : " x-mild"}`}>{f.x ? <><small>기준의</small>{f.x.toLocaleString("ko-KR")}배</> : <small>부적합</small>}</div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="band" aria-labelledby="round-h">
        <div className="wrap">
          <div className="sec-h"><h2 id="round-h" className="h3">검사 차수</h2></div>
          <table className="parts-tbl">
            <tbody>{rounds.map((r) => (
              <tr key={r.id}><td className="num">{ym(r.date)}</td><td>{r.scope}<div className="small">{r.agency}{r.sources?.[0] ? <> · <a href={r.sources[0].url} target="_blank" rel="noopener noreferrer">출처</a></> : null}</div></td><td className="num">{r.failed}/{r.tested}</td></tr>
            ))}</tbody>
          </table>
          <p className="sec-note">오른쪽 숫자는 부적합 수 / 검사한 상품 수예요.</p>
          <div className="sec-h" style={{ marginTop: 40 }}><h2 className="h3">2024년 한국소비자원 판매 차단 {kca.blocked.toLocaleString("ko-KR")}건</h2></div>
          <p className="muted" style={{ marginTop: 12 }}>처음 적발 {kca.first_detected}건, 다시 팔리다 걸린 상품 {kca.resold}건이었고, 원산지가 확인된 상품의 {CHINA_SHARE}%가 중국산이었어요. 출처: <a href={kca.source.url} target="_blank" rel="noopener noreferrer">{kca.source.name}</a></p>
          <p className="small">검사 결과의 사실만 옮기고 출처를 붙였어요. 서울시 자료는 공공누리 제4유형이라 원문 표를 그대로 싣지 않아요.</p>
        </div>
      </section>
    </>
  );
}
