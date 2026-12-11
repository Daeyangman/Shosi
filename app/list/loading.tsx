export default function Loading() {
  return (
    <section className="band" style={{ paddingTop: 28 }} aria-busy="true" aria-label="목록 불러오는 중">
      <div className="wrap">
        <div className="sk" style={{ height: 14, width: 72 }} />
        <div className="sk" style={{ height: 28, width: 240, marginTop: 10 }} />
        <div className="sk" style={{ height: 18, width: "min(100%, 420px)", marginTop: 14 }} />
        <div style={{ marginTop: 28, borderBottom: "1px solid var(--line)", height: 42 }} />
        <div className="plist">{Array.from({ length: 6 }, (_, i) => <div key={i} className="pcard"><div className="sk" style={{ width: 40, height: 40 }} /><div><div className="sk" style={{ height: 15 }} /><div className="sk" style={{ height: 12, width: "45%", marginTop: 8 }} /></div></div>)}</div>
      </div>
    </section>
  );
}
