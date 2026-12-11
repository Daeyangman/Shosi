import type { Verdict } from "@/lib/score";
import type { CatKey } from "@/lib/categories";
import { Art, artFor } from "@/components/Art";

export type TagProps = {
  title: string; total: number; verdict: Verdict; parts: { R: number; D: number; S: number; V: number };
  platform?: string; cat?: string; catKey?: CatKey; date?: string; no?: string; thin?: boolean; sample?: boolean; animate?: boolean; live?: boolean;
};
const SAY = { 통과: "사도 괜찮은 쪽이에요", 조건부: "약한 항목을 확인하세요", 제외: "지금은 권하지 않아요" } as const;
const PARTS: [keyof TagProps["parts"], string, number][] = [["R", "평판", 35], ["D", "후기 결함", 35], ["S", "안전", 20], ["V", "판매자", 10]];

/** 쇼시 검사표: 큰 점수, 판정, 항목별 점수 네 줄. 장식 없이 숫자 중심으로 보여 줘요. */
export function Tag(p: TagProps) {
  return (
    <article className="sheet" aria-label={`쇼시 검사 결과 ${p.total}점, ${p.verdict}`}>
      <div className="sheet-head"><span>쇼시 검사표{p.no ? ` No.${p.no}` : ""}</span><span>{p.platform || "직구 상품"}</span></div>
      {p.catKey ? <div className="sheet-id"><Art k={artFor(p.title || "", p.catKey)} cat={p.catKey} w={160} /><h2 className="sheet-title">{p.title || "상품 이름"}</h2></div> : <h2 className="sheet-title">{p.title || "상품 이름"}</h2>}
      <div className="sheet-score">
        <div className="big num" aria-live={p.live ? "polite" : undefined}>{p.total}<small>점</small></div>
        <div className={`sheet-verdict sv-${p.verdict}`}><b>{p.verdict}</b><span>{SAY[p.verdict]}</span></div>
      </div>
      <ul className="sheet-parts">
        {PARTS.map(([k, name, max]) => {
          const r = p.parts[k] / max;
          return <li key={k}><span>{name}</span><span className="t" aria-hidden="true"><i className={r < 0.5 ? "low" : ""} style={{ width: `${r * 100}%` }} /></span><em className="num">{Math.round(p.parts[k])}<small>/{max}</small></em></li>;
        })}
      </ul>
      <div className="sheet-foot"><span>{p.cat || "카테고리"}</span><span>{p.thin ? "후기 근거 부족" : p.sample ? "예시" : p.date || ""}</span></div>
    </article>
  );
}
