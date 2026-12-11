import type { Metadata } from "next";
import { Bookmarklet } from "./Bookmarklet";
import { IPuzzle, IShare } from "@/components/Icons";
export const metadata: Metadata = { title: "크롬 확장과 공유", description: "보고 있는 상품 페이지에서 버튼 한 번으로 쇼시 검사를 시작해요." };
export default function Ext() {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap">
      <h1 className="h2">보던 페이지에서 바로 검사하기</h1>
      <p className="lead">버튼을 누른 그 순간 화면에 있는 평점·후기만 읽어서 검사 화면에 채워요. 쇼시 서버로는 아무것도 보내지 않고, 검사 화면에서 저장을 눌러야 보내져요.</p>
      <div className="grid-3" style={{ marginTop: 28 }}>
        <div className="panel">
          <IPuzzle style={{ width: 28, height: 28 }} /><h2 className="h3" style={{ marginTop: 12 }}>크롬 확장</h2>
          <p className="muted">상품 페이지에서 노란 쇼시 아이콘을 누르면 새 탭에 검사 화면이 열려요. 권한은 '누른 탭 읽기' 하나뿐이에요.</p>
          <p className="small">크롬 웹 스토어 등록 전이에요. 지금은 개발자 모드로 설치할 수 있어요: 확장 프로그램 관리 → 개발자 모드 켜기 → 압축해제된 확장 프로그램을 로드 → extension/dist 폴더 선택.</p>
        </div>
        <div className="panel">
          <h2 className="h3">북마크 버튼 (PC 어디서나)</h2>
          <p className="muted">아래 노란 버튼을 북마크바로 끌어다 놓으세요. 상품 페이지에서 그 북마크를 누르면 돼요.</p>
          <Bookmarklet />
        </div>
        <div className="panel">
          <IShare style={{ width: 28, height: 28 }} /><h2 className="h3" style={{ marginTop: 12 }}>휴대폰에서</h2>
          <p className="muted">쇼시를 홈 화면에 추가하면, 쇼핑 앱의 공유 버튼에서 쇼시를 골라 링크를 바로 보낼 수 있어요(안드로이드). 아이폰은 링크를 복사해 검사 화면에 붙여 넣으세요.</p>
        </div>
      </div>
      <div className="panel-soft prose" style={{ marginTop: 28, maxWidth: "none" }}>
        <h2 style={{ marginTop: 0 }}>읽는 것과 읽지 않는 것</h2>
        <p>읽어요: 상품 이름, 가격, 평점, 후기 수, 판매자 긍정 평가, 화면에 펼쳐진 후기 글(최대 80개).</p>
        <p>읽지 않아요: 상품 사진, 상세 설명, 다른 탭, 로그인 정보, 다음 페이지 후기. 자동으로 다른 페이지를 열거나 반복해서 읽지 않아요.</p>
      </div>
    </div></section>
  );
}
