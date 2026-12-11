export default function Loading() {
  return (
    <section className="band" style={{ paddingTop: 28 }} aria-busy="true" aria-label="목록 불러오는 중">
      <div className="wrap">
        <div className="sk" style={{ height: 36, width: 220 }} /><div className="sk" style={{ height: 20, width: 360, marginTop: 14 }} />
        <div className="plist" style={{ marginTop: 32 }}>{Array.from({ length: 6 }, (_, i) => <div key={i} className="pcard"><div className="sk" style={{ width: 64, height: 64, borderRadius: 16 }} /><div><div className="sk" style={{ height: 16 }} /><div className="sk" style={{ height: 14, width: "60%", marginTop: 10 }} /></div></div>)}</div>
      </div>
    </section>
  );
}
