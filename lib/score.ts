import type { RiskLevel } from "./categories";
import type { ReviewStats } from "./reviews";

/** 쇼시 점수 산식. pipeline/shoshi/score.py, /how 화면과 같은 식. */
export type Signals = {
  rating?: number | null; positive_rate?: number | null; review_count?: number | null;
  seller_positive?: number | null; kc_confirmed?: boolean; recall_match?: boolean;
};
export type Verdict = "통과" | "조건부" | "제외";
export type Score = { total: number; verdict: Verdict; thin: boolean; parts: { R: number; D: number; S: number; V: number }; conf: number; dr: number | null; level: RiskLevel };

const ratingPts = (r: number | null | undefined) => (r == null ? 0 : r >= 4.8 ? 35 : r >= 4.6 ? 28 : r >= 4.4 ? 20 : r >= 4.2 ? 12 : 4);
const r1 = (n: number) => Math.round(n * 10) / 10;

export function score(s: Signals, reviews: Pick<ReviewStats, "analyzed" | "defect_reviews"> | null, level: RiskLevel): Score {
  let rating = s.rating ?? null;
  if (rating == null && s.positive_rate != null) rating = 1 + (4 * s.positive_rate) / 100;
  const n = s.review_count || 0;
  const conf = Math.min(1, Math.log10(n + 1) / 3);
  const R = r1(ratingPts(rating) * conf);
  const an = reviews?.analyzed || 0;
  let dr: number | null = null, D = 0;
  if (an) { dr = (reviews!.defect_reviews || 0) / an; D = r1(35 * Math.max(0, 1 - dr / 0.3)); }
  const S = Math.min(20, { low: 20, mid: 10, high: 0 }[level] + (s.kc_confirmed ? 10 : 0));
  const sp = s.seller_positive;
  const V = sp == null ? 0 : sp >= 97 ? 10 : sp >= 95 ? 6 : 2;
  let total = Math.round(R + D + S + V);
  let verdict: Verdict;
  if (s.recall_match) { total = 0; verdict = "제외"; }
  else if (total >= 80 && D >= 20 && S >= 10) verdict = "통과";
  else if (total >= 60) verdict = "조건부";
  else verdict = "제외";
  return { total, verdict, thin: an < 20, parts: { R, D, S, V }, conf: Math.round(conf * 100) / 100, dr, level };
}

export const FORMULA = `총점 100 = 평판 R(35) + 후기 결함 D(35) + 카테고리 안전 S(20) + 판매자 V(10)

R  평점 구간 점수 × 신뢰도
   평점 4.8↑ 35 · 4.6↑ 28 · 4.4↑ 20 · 4.2↑ 12 · 그 아래 4
   긍정률 p%만 있으면 평점 = 1 + 4 × p/100 으로 환산
   신뢰도 = min(1, log10(후기 수 + 1) / 3)   → 후기 999개면 1, 30개면 0.5
D  35 × max(0, 1 − 결함 후기 비율 / 0.30)    → 결함 후기 30%면 0점, 분석한 후기가 없으면 0점
S  공공 조사 위험 등급 낮음 20 · 보통 10 · 높음 0, KC 인증 표시 확인 시 +10 (최대 20)
V  판매자 긍정률 97%↑ 10 · 95%↑ 6 · 그 아래 2 · 모르면 0

리콜·판매중단 목록과 일치하면 0점, 제외
판정  80점↑ 이고 D ≥ 20, S ≥ 10 → 통과  /  60점↑ → 조건부  /  그 아래 → 제외
분석한 후기가 20개 미만이면 '근거 부족' 표시`;
