import type { Metadata } from "next";
import Link from "next/link";
import { OPERATOR } from "@/lib/legal";
export const metadata: Metadata = { title: "신고·삭제 요청", description: "검사표가 사실과 다르거나 권리를 침해하면 신고하거나 삭제를 요청할 수 있어요." };
const hasMail = !OPERATOR.email.startsWith("[");
export default function Report() {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap"><div className="prose">
      <span className="eyebrow">신고·삭제 요청</span>
      <h1 className="h2">검사표가 틀렸다면 알려 주세요</h1>
      <p className="lead">사실과 다르거나 상표·저작권·개인정보를 침해하는 검사표는 가리거나 지워요.</p>

      <div className="sect-h" style={{ marginTop: 36 }}><b>01</b><h2 className="h3">검사표에서 바로 신고</h2></div>
      <p>검사표의 공유 버튼 아래에 있는 <b>잘못된 정보 신고</b>를 누르면 돼요. 로그인은 필요 없어요. 신고가 세 건 모이면 운영자가 확인할 때까지 검사표가 자동으로 가려져요.</p>

      <div className="sect-h" style={{ marginTop: 32 }}><b>02</b><h2 className="h3">권리자 삭제 요청</h2></div>
      <p>{hasMail ? <><a href={`mailto:${OPERATOR.email}`}>{OPERATOR.email}</a>로</> : "운영자 메일로"} 아래 세 가지를 보내 주세요. 정보통신망법 제44조의2에 따라 확인한 뒤 바로 가리거나 지우고 결과를 알려 드려요.</p>
      <ul className="finds">
        <li>문제가 된 검사표 링크</li>
        <li>권리를 가진 사람임을 보여 주는 자료</li>
        <li>가리기와 삭제 중 원하는 조치</li>
      </ul>
      {hasMail ? null : <p className="callout" style={{ marginTop: 14 }}>운영자 메일 주소를 준비하고 있어요. 그동안은 01의 신고 버튼을 써 주세요.</p>}

      <div className="sect-h" style={{ marginTop: 32 }}><b>03</b><h2 className="h3">처리 순서</h2></div>
      <ol className="reasons">
        <li>신고를 받아요. 세 건이 모이면 자동으로 가려요.</li>
        <li>운영자가 보고 문제없음, 가림 유지, 삭제 중 하나로 정해요.</li>
        <li>처리한 기록을 남겨 둬요.</li>
      </ol>
      <p className="small" style={{ marginTop: 24 }}>점수를 매기는 방식이 궁금하면 <Link href="/how">점수 기준</Link>을 보세요.</p>
    </div></div></section>
  );
}
