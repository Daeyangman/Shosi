import type { Metadata } from "next";
import Link from "next/link";
import { FORMULA } from "@/lib/score";

export const metadata: Metadata = { title: "점수 기준", description: "쇼시 점수를 계산하는 식을 모두 공개해요." };
const ROWS = [
  ["평판", "35점", "평점과 후기 수. 후기가 적으면 평점이 높아도 덜 믿어요."],
  ["후기 결함", "35점", "붙여 넣은 후기 중 냄새·파손·마감·설명 불일치·발열을 말한 비율. 30%면 0점이에요."],
  ["카테고리 안전", "20점", "같은 카테고리의 공공 검사 결과. KC 인증 표시를 확인하면 10점을 더해요."],
  ["판매자", "10점", "판매자 긍정 평가 비율."],
];
export default function How() {
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <h1 className="h2">점수는 이렇게 매겨요</h1>
        <p className="lead">100점 만점에 네 가지를 더해요. 80점이 넘어도 후기 결함이나 안전 점수가 낮으면 통과가 아니에요.</p>
        <div className="grid-3" style={{ marginTop: 24 }}>
          {ROWS.map(([a, b, c]) => <div key={a} className="panel"><div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}><h2 className="h3">{a}</h2><b className="num" style={{ fontSize: 22 }}>{b}</b></div><p className="muted" style={{ margin: "8px 0 0" }}>{c}</p></div>)}
        </div>
        <div className="grid-3" style={{ marginTop: 16 }}>
          <div className="panel" style={{ borderColor: "var(--pass)" }}><span className="v v-통과">통과</span><p className="muted" style={{ margin: "8px 0 0" }}>80점 이상, 후기 결함 20점 이상, 안전 10점 이상</p></div>
          <div className="panel" style={{ borderColor: "var(--cond)" }}><span className="v v-조건부">조건부</span><p className="muted" style={{ margin: "8px 0 0" }}>60점 이상이지만 통과 조건 중 하나가 모자라요</p></div>
          <div className="panel" style={{ borderColor: "var(--fail)" }}><span className="v v-제외">제외</span><p className="muted" style={{ margin: "8px 0 0" }}>60점 미만이거나 리콜·판매 차단 목록과 일치해요</p></div>
        </div>
        <details className="panel-soft" style={{ marginTop: 24 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>계산식 전체 보기</summary>
          <pre className="scroll" style={{ whiteSpace: "pre", fontSize: 13.5, lineHeight: 1.7, margin: "12px 0 0" }}>{FORMULA}</pre>
        </details>
        <p className="muted" style={{ marginTop: 24 }}>쇼시는 상품을 팔지 않아요. 제휴 링크가 붙어도 점수는 바뀌지 않아요. <Link href="/radar">공공 검사 자료 보기</Link></p>
      </div>
    </section>
  );
}
