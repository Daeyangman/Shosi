import type { Verdict } from "@/lib/score";

export type TagProps = {
  title: string; total: number; verdict: Verdict; parts: { R: number; D: number; S: number; V: number };
  platform?: string; cat?: string; date?: string; no?: string; thin?: boolean; sample?: boolean; animate?: boolean; live?: boolean;
};
const SAY = { 통과: "사도 괜찮은 쪽이에요", 조건부: "약한 항목을 확인하세요", 제외: "지금은 권하지 않아요" } as const;
const PARTS: [keyof TagProps["parts"], string, number][] = [["R", "평판", 35], ["D", "후기 결함", 35], ["S", "안전", 20], ["V", "판매자", 10]];

/** 쇼시의 대표 그림: 공장 검사원이 다는 노란 검사 태그. 점수 고리와 판정 도장, 항목별 막대. */
export function Tag(p: TagProps) {
  const C = 2 * Math.PI * 54;
  const off = C * (1 - Math.max(0, Math.min(100, p.total)) / 100);
  return (
    <article className={`tag ${p.animate ? "tag-in" : ""}`} aria-label={`쇼시 검사 결과 ${p.total}점, ${p.verdict}`}>
      <div className="tag-head"><span>쇼시 검사표{p.no ? ` · ${p.no}` : ""}</span><span>{p.platform || "직구 상품"}</span></div>
      <h2 className="tag-title">{p.title || "상품 이름"}</h2>
      <div className="tag-body">
        <div className="ring">
          <svg viewBox="0 0 132 132" role="img" aria-hidden="true">
            <circle className="track" cx="66" cy="66" r="54" fill="none" strokeWidth="12" />
            <circle className="bar" cx="66" cy="66" r="54" fill="none" strokeWidth="12" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off} transform="rotate(-90 66 66)" />
          </svg>
          <div className="val" aria-live={p.live ? "polite" : undefined}><b className="num">{p.total}</b><i>/ 100점</i></div>
        </div>
        <div className="tag-verdict">
          <span className={`stamp stamp-${p.verdict} ${p.animate ? "stamp-in" : ""}`}>{p.verdict}</span>
          <p>{SAY[p.verdict]}</p>
        </div>
      </div>
      <div className="parts">
        {PARTS.map(([k, name, max]) => (
          <div key={k}><span>{name}</span><span className="t"><i style={{ width: `${(p.parts[k] / max) * 100}%` }} /></span><em className="num">{Math.round(p.parts[k])}<small>/{max}</small></em></div>
        ))}
      </div>
      <div className="tag-foot"><span>{p.cat || "카테고리"}</span><span>{p.thin ? "후기 근거 부족" : p.sample ? "예시 검사표" : p.date || ""}</span></div>
    </article>
  );
}
