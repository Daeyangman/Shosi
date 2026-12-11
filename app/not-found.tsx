import Link from "next/link";
export default function NotFound() {
  return <section className="band"><div className="wrap" style={{ textAlign: "center", maxWidth: 520 }}><div className="tag" style={{ display: "inline-block", padding: "20px 28px", transform: "rotate(-3deg)" }}><b style={{ fontSize: 44 }}>404</b></div><h1 className="h2" style={{ marginTop: 24 }}>찾는 페이지가 없어요</h1><p className="lead" style={{ marginInline: "auto" }}>검사표가 지워졌거나 주소가 잘못됐을 수 있어요.</p><div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 24 }}><Link className="btn btn-primary" href="/check">새로 검사하기</Link><Link className="btn btn-ghost" href="/">홈으로</Link></div></div></section>;
}
