import type { Metadata } from "next";
import { OPERATOR } from "@/lib/legal";
export const metadata: Metadata = { title: "신고·삭제 요청" };
export default function Report() {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap prose">
      <h1 className="h2">신고·삭제 요청</h1>
      <p>검사표가 사실과 다르거나 상표·저작권·개인정보를 침해한다면 알려 주세요.</p>
      <h2>가장 빠른 방법</h2>
      <p>해당 검사표 아래의 <b>잘못된 정보 신고</b>를 누르세요. 신고가 세 건 모이면 운영자가 확인할 때까지 자동으로 가려져요.</p>
      <h2>권리자 삭제 요청</h2>
      <p>{OPERATOR.email}로 검사표 링크, 권리를 증명하는 자료, 요청 내용을 보내 주세요. 정보통신망법 제44조의2에 따라 확인 후 지체 없이 가리거나 삭제하고 결과를 알려 드려요.</p>
      <h2>처리 순서</h2>
      <ol><li>신고 접수 (세 건이면 자동 가림)</li><li>운영자 확인: 문제없음, 가림 유지, 삭제 중 하나</li><li>처리 기록 보관</li></ol>
    </div></section>
  );
}
