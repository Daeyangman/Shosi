import type { Metadata } from "next";
import { CHINA_SHARE, CATS, PUBLIC, RISK, RISK_LABEL, ROUND, TOTAL_FAILED, TOTAL_TESTED, CAT_KEYS } from "@/lib/categories";

export const metadata: Metadata = { title: "공공 검사 결과", description: "서울시와 한국소비자원이 공개한 해외 직구 상품 안전검사 결과를 카테고리별로 모았어요." };

export default function Radar() {
  const cats = CAT_KEYS.filter((c) => c !== "other").sort((a, b) => RISK[b].maxX - RISK[a].maxX || RISK[b].n - RISK[a].n);
  const maxX = Math.max(...cats.map((c) => RISK[c].maxX), 1);
  const kca = PUBLIC.recalls_kca_2024;
  return (
    <>
      <section className="band" style={{ paddingTop: 28 }}>
        <div className="wrap">
          <h1 className="h2">어린이 용품과 전자제품이 가장 위험했어요</h1>
          <p className="lead">서울시가 {PUBLIC.rounds.length}차례에 걸쳐 직구 상품 {TOTAL_TESTED}개를 검사해 {TOTAL_FAILED}개가 부적합이었어요. 막대는 카테고리별로 기준을 가장 크게 넘은 배수예요(로그 눈금).</p>
          <div className="panel" style={{ marginTop: 24 }}>
            <div className="bars bars-wide">
              {cats.map((c) => (
                <div key={c}>
                  <span>{CATS[c]}</span>
                  <span className="t"><i className={RISK[c].level === "high" ? "hot" : ""} style={{ width: `${RISK[c].maxX ? (Math.log10(RISK[c].maxX + 1) / Math.log10(maxX + 1)) * 100 : 0}%` }} /></span>
                  <em className="num">{RISK[c].maxX ? `${RISK[c].maxX.toLocaleString("ko-KR")}배` : RISK_LABEL[RISK[c].level]}</em>
                </div>
              ))}
            </div>
            <p className="small" style={{ margin: "14px 0 0" }}>부적합 제품 {TOTAL_FAILED}개 가운데 기사·보도자료에 세부 내용이 공개된 {PUBLIC.findings.length}건으로 계산했어요.</p>
          </div>
        </div>
      </section>
      <section className="band band-surface">
        <div className="wrap">
          <h2 className="h2">공개된 부적합 사례</h2>
          <div className="scroll" style={{ marginTop: 18 }}>
            <table className="tbl stack">
              <thead><tr><th>카테고리</th><th>품목</th><th>문제</th><th>기준 대비</th><th>출처</th></tr></thead>
              <tbody>{PUBLIC.findings.map((f, i) => (
                <tr key={i}><td data-l="카테고리">{CATS[f.cat]}</td><td data-l="품목">{f.item}</td><td data-l="문제">{f.what}</td><td data-l="기준 대비" className="num" style={{ whiteSpace: "nowrap", fontWeight: 700, color: f.x && f.x >= 10 ? "var(--fail)" : undefined }}>{f.x ? `${f.x.toLocaleString("ko-KR")}배` : "-"}</td><td data-l="출처">{ROUND[f.round]?.sources?.[0] ? <a href={ROUND[f.round].sources[0].url} target="_blank" rel="noopener noreferrer">{ROUND[f.round].agency} {ROUND[f.round].date}</a> : ROUND[f.round]?.agency}</td></tr>
              ))}</tbody>
            </table>
          </div>
          <h2 className="h3" style={{ marginTop: 36 }}>2024년 한국소비자원 판매 차단 {kca.blocked.toLocaleString("ko-KR")}건</h2>
          <p className="muted">처음 적발 {kca.first_detected}건, 다시 팔리다 걸린 상품 {kca.resold}건이었고, 원산지가 확인된 상품의 {CHINA_SHARE}%가 중국산이었어요. 출처: <a href={kca.source.url} target="_blank" rel="noopener noreferrer">{kca.source.name}</a></p>
          <p className="small">검사 결과의 사실만 옮기고 출처를 붙였어요. 서울시 자료는 공공누리 제4유형이라 원문 표를 그대로 싣지 않아요.</p>
        </div>
      </section>
    </>
  );
}
