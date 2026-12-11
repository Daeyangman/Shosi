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
        <span className="eyebrow">점수 기준</span>
        <h1 className="h2">점수는 이렇게 매겨요</h1>
        <p className="lead">100점 만점에 네 가지를 더해요. 80점이 넘어도 후기 결함이나 안전 점수가 낮으면 통과가 아니에요.</p>
        <table className="parts-tbl" style={{ marginTop: 24, maxWidth: 720 }}>
          <tbody>{ROWS.map(([a, b, c]) => <tr key={a}><td>{a}</td><td>{c}</td><td>{b}</td></tr>)}</tbody>
        </table>
        <h2 className="h3" style={{ marginTop: 36, paddingBottom: 10, borderBottom: "2px solid var(--line-2)", maxWidth: 720 }}>판정</h2>
        <table className="parts-tbl" style={{ maxWidth: 720 }}>
          <tbody>
            <tr><td><span className="v v-통과">통과</span></td><td>80점 이상, 후기 결함 20점 이상, 안전 10점 이상</td><td></td></tr>
            <tr><td><span className="v v-조건부">조건부</span></td><td>60점 이상이지만 통과 조건 중 하나가 모자라요</td><td></td></tr>
            <tr><td><span className="v v-제외">제외</span></td><td>60점 미만이거나 리콜·판매 차단 목록과 일치해요</td><td></td></tr>
          </tbody>
        </table>
        <details className="panel-soft" style={{ marginTop: 32, maxWidth: 720 }}>
          <summary style={{ cursor: "pointer", fontWeight: 700 }}>계산식 전체 보기</summary>
          <pre className="scroll" style={{ whiteSpace: "pre", fontSize: 13.5, lineHeight: 1.7, margin: "12px 0 0" }}>{FORMULA}</pre>
        </details>
        <p className="muted" style={{ marginTop: 24 }}>쇼시는 상품을 팔지 않아요. 제휴 링크가 붙어도 점수는 바뀌지 않아요. <Link href="/radar">공공 검사 자료 보기</Link></p>
      </div>
    </section>
  );
}
