import type { Sec } from "@/lib/legal";
import { OPERATOR } from "@/lib/legal";
export function LegalDoc({ title, secs }: { title: string; secs: Sec[] }) {
  const draft = OPERATOR.effective.startsWith("[");
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap"><div className="prose">
      <span className="eyebrow">쇼시 {title}</span>
      <h1 className="h2">{title}</h1>
      <p className="small" style={{ marginTop: 8 }}>{draft ? "시행일 미정 · 법률 검토 전 초안" : `${OPERATOR.effective}부터 시행`}</p>
      {draft ? <p className="callout callout-warn" style={{ marginTop: 16 }}>정식 운영 전에 운영자 정보([ ]로 표시한 곳)를 채우고 전문가 검토를 받을 초안이에요.</p> : null}
      <nav className="toc" aria-label="목차">
        <ol>{secs.map((s, i) => <li key={s.h}><a href={`#s${i + 1}`}>{s.h.replace(/^(제\d+조|\d+\.)\s*/, "")}</a></li>)}</ol>
      </nav>
      {secs.map((s, i) => (
        <div key={s.h} id={`s${i + 1}`} className="lsec">
          <h2>{s.h}</h2>
          {s.p.map((p) => <p key={p}>{p}</p>)}
        </div>
      ))}
    </div></div></section>
  );
}
