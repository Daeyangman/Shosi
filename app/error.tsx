"use client";
import Link from "next/link";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap"><div style={{ maxWidth: 440 }}>
      <span className="eyebrow">오류</span>
      <h1 className="h2">화면을 불러오다 멈췄어요</h1>
      <p className="lead">대부분 다시 시도하면 돼요. 그래도 안 되면 잠시 뒤에 다시 와 주세요. 입력한 내용은 서버에 보내지 않았어요.</p>
      <div style={{ display: "flex", gap: 8, marginTop: 24, flexWrap: "wrap" }}><button className="btn btn-primary" onClick={reset}>다시 시도</button><Link className="btn btn-ghost" href="/">처음으로</Link></div>
    </div></div></section>
  );
}
