import Link from "next/link";
export default function NotFound() {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap"><div style={{ maxWidth: 440 }}>
      <div className="sheet nf-sheet" aria-hidden="true">
        <div className="sheet-head"><span>쇼시 검사표</span><span>번호 없음</span></div>
        <div className="sheet-title">찾는 페이지</div>
        <div className="sheet-score"><span className="big num">404</span><span className="sheet-verdict"><b className="sv-제외">없음</b><span>주소를 확인해 주세요</span></span></div>
      </div>
      <h1 className="h2" style={{ marginTop: 28 }}>찾는 페이지가 없어요</h1>
      <p className="lead">검사표가 지워졌거나 주소가 바뀌었을 수 있어요. 같은 상품이면 다시 검사하는 게 가장 빨라요.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap" }}><Link className="btn btn-primary" href="/check">새로 검사하기</Link><Link className="btn btn-ghost" href="/list">검사 목록</Link></div>
    </div></div></section>
  );
}
