export const DEFECTS = {
  odor: ["냄새·유해감", ["냄새", "악취", "화학", "독한", "smell", "odor", "stink", "chemical"]],
  broken: ["파손·내구", ["부러", "깨졌", "깨짐", "파손", "망가", "고장", "찢어", "금방 끊", "broke", "broken", "crack", "ripped", "tear", "stopped working", "dead after"]],
  finish: ["마감·불량", ["마감", "불량", "실밥", "엉성", "흠집", "스크래치", "조잡", "flimsy", "poor quality", "cheap quality", "scratch", "defect"]],
  mismatch: ["설명과 다름", ["사진과 다", "설명과 다", "다른 제품", "가품", "짝퉁", "사이즈가 안", "not as described", "different from", "fake", "wrong size"]],
  electric: ["발열·전기", ["발열", "뜨거", "탄내", "타는", "충전이 안", "충전 안", "스파크", "overheat", "too hot", "burn", "sparks", "won't charge"]],
} as const;
export type DefectKey = keyof typeof DEFECTS;
export const DEFECT_KEYS = Object.keys(DEFECTS) as DefectKey[];
const POS = ["좋아", "좋네", "만족", "튼튼", "추천", "최고", "괜찮", "good", "great", "sturdy", "recommend", "perfect", "excellent", "love"];

export type ReviewStats = {
  method: "keywords" | "claude";
  analyzed: number; defect_reviews: number; positive: number;
  counts: Record<DefectKey, number>; summary?: string;
};

export const MAX_REVIEWS = 200;
export function splitReviews(text: string): string[] {
  return String(text || "").split(/\n+/).map((s) => s.trim()).filter((s) => s.length >= 2).slice(0, MAX_REVIEWS).map((s) => s.slice(0, 600));
}
export const emptyCounts = () => Object.fromEntries(DEFECT_KEYS.map((k) => [k, 0])) as Record<DefectKey, number>;

export function analyzeKeywords(text: string): ReviewStats {
  const rv = splitReviews(text);
  const counts = emptyCounts();
  let d = 0, p = 0;
  for (const r of rv) {
    const l = r.toLowerCase();
    let hit = false;
    for (const k of DEFECT_KEYS) if ((DEFECTS[k][1] as readonly string[]).some((w) => l.includes(w.toLowerCase()))) { counts[k]++; hit = true; }
    if (hit) d++; else if (POS.some((w) => l.includes(w))) p++;
  }
  return { method: "keywords", analyzed: rv.length, defect_reviews: d, positive: p, counts };
}
