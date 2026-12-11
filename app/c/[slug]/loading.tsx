export default function Loading() {
  return (
    <section className="band" style={{ paddingTop: 28 }} aria-busy="true" aria-label="검사표 불러오는 중">
      <div className="wrap resgrid">
        <div><div className="sk" style={{ height: 380, borderRadius: 22 }} /><div className="sk" style={{ height: 48, marginTop: 18, borderRadius: 999 }} /></div>
        <div className="grid" style={{ gap: 20 }}>
          <div className="sk" style={{ height: 22, width: "30%" }} /><div className="sk" style={{ height: 40, width: "70%" }} />
          <div className="sk" style={{ height: 140 }} /><div className="sk" style={{ height: 200 }} />
        </div>
      </div>
    </section>
  );
}
