import type { Sec } from "@/lib/legal";
import { IAlert } from "./Icons";
export function LegalDoc({ title, secs }: { title: string; secs: Sec[] }) {
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap prose">
      <div className="callout" style={{ background: "var(--cond-soft)", color: "var(--cond)" }}><IAlert /><span><b>법률 검토 필요 초안이에요.</b> 출시 전에 운영자 정보([ ] 표시)를 채우고 전문가 검토를 받아 주세요.</span></div>
      <h1 className="h2" style={{ marginTop: 20 }}>{title}</h1>
      {secs.map((s) => <div key={s.h}><h2>{s.h}</h2>{s.p.map((p) => <p key={p}>{p}</p>)}</div>)}
    </div></section>
  );
}
