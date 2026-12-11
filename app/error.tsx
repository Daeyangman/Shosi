"use client";
export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <section className="band"><div className="wrap" style={{ textAlign: "center", maxWidth: 520 }}><h1 className="h2">잠깐 문제가 생겼어요</h1><p className="lead" style={{ marginInline: "auto" }}>다시 시도해도 안 되면 잠시 뒤에 와 주세요.</p><button className="btn btn-primary" style={{ marginTop: 20 }} onClick={reset}>다시 시도</button></div></section>;
}
