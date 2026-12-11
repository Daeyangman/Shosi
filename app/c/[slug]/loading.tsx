export default function Loading() {
  return (
    <section className="band" style={{ paddingTop: 28 }} aria-busy="true" aria-label="검사표 불러오는 중">
      <div className="wrap resgrid">
        <div>
          <div className="sheet" style={{ height: 360 }}><div className="sk" style={{ height: 12, width: "40%" }} /><div className="sk" style={{ height: 20, width: "85%", marginTop: 14 }} /><div className="sk" style={{ height: 56, width: 120, marginTop: 22 }} /></div>
          <div className="sk" style={{ height: 48, marginTop: 16 }} />
        </div>
        <div className="grid" style={{ gap: 18 }}>
          <div className="sk" style={{ height: 14, width: "20%" }} /><div className="sk" style={{ height: 28, width: "70%" }} />
          <div style={{ borderTop: "2px solid var(--line-2)", paddingTop: 14 }}><div className="sk" style={{ height: 120 }} /></div>
          <div style={{ borderTop: "2px solid var(--line-2)", paddingTop: 14 }}><div className="sk" style={{ height: 160 }} /></div>
        </div>
      </div>
    </section>
  );
}
