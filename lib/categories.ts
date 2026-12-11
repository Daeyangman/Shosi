import pub from "@/data/public_tests.json";

export type CatKey =
  | "kids_shoes" | "kids_water" | "kids_school" | "kids_toy" | "kids_apparel" | "cosmetics" | "kitchen"
  | "apparel" | "electronics" | "food" | "home" | "tools" | "digital_acc" | "other";
export type RiskLevel = "low" | "mid" | "high";

export const CATS: Record<CatKey, string> = {
  kids_shoes: "어린이 신발", kids_water: "어린이 물놀이용품", kids_school: "어린이 학용품·가방",
  kids_toy: "완구·키링", kids_apparel: "아동 의류·우산·모자", cosmetics: "화장품·네일", kitchen: "식기·주방",
  apparel: "의류·속옷", electronics: "전자·충전기", food: "식품·영양제", home: "생활·수납",
  tools: "공구·자동차", digital_acc: "케이스·케이블 등 디지털 액세서리", other: "기타",
};
export const CAT_KEYS = Object.keys(CATS) as CatKey[];
export const isCat = (v: unknown): v is CatKey => typeof v === "string" && v in CATS;

const KCA_HIGH = new Set<CatKey>(["electronics", "food", "kids_shoes", "kids_water", "kids_school", "kids_toy", "kids_apparel"]);
export const KC_RELEVANT = new Set<CatKey>(["electronics", "kids_shoes", "kids_water", "kids_school", "kids_toy", "kids_apparel", "digital_acc"]);

const KW: Partial<Record<CatKey, string[]>> = {
  kids_shoes: ["어린이 신발", "아동 신발", "키즈 샌들", "kids shoes", "kids sandal", "children shoes"],
  kids_water: ["물안경", "수영복", "튜브", "goggles", "swim", "float"],
  kids_school: ["필통", "책가방", "색연필", "리코더", "pencil case", "school bag"],
  kids_toy: ["완구", "장난감", "키링", "스티커", "toy", "keychain", "sticker"],
  kids_apparel: ["아동복", "우비", "우산", "모자", "kids raincoat", "kids umbrella"],
  cosmetics: ["립스틱", "블러셔", "네일", "화장품", "lipstick", "nail", "makeup"],
  kitchen: ["법랑", "식기", "그릇", "냄비", "프라이팬", "텀블러", "enamel", "cookware", "tumbler", "pan"],
  apparel: ["속옷", "팬티", "티셔츠", "underwear", "t-shirt"],
  electronics: ["충전기", "보조배터리", "어댑터", "전기", "charger", "power bank", "adapter", "led"],
  food: ["영양제", "보충제", "식품", "supplement", "vitamin"],
  digital_acc: ["케이블", "케이스", "거치대", "cable", "case", "stand"],
  tools: ["공구", "드라이버", "렌치", "tool", "screwdriver"],
  home: ["수납", "정리함", "조명", "storage", "organizer"],
};

export function guessCategory(text: string): CatKey {
  const t = (text || "").toLowerCase();
  let best: CatKey = "other", hits = 0;
  for (const [c, kws] of Object.entries(KW) as [CatKey, string[]][]) {
    const n = kws.filter((w) => t.includes(w.toLowerCase())).length;
    if (n > hits) { best = c; hits = n; }
  }
  return best;
}

export type Finding = { round: string; cat: CatKey; item: string; kind: string; what: string; x: number | null };
export type Round = { id: string; date: string; agency: string; platforms: string[]; scope: string; tested: number; failed: number; sources: { name: string; url: string }[] };
export const PUBLIC = pub as unknown as {
  updated: string; rounds: Round[]; findings: Finding[];
  recalls_kca_2024: { source: { name: string; url: string }; blocked: number; first_detected: number; resold: number; by_cat: Record<string, number>; reasons: Record<string, string>; origin_china_share: number };
};
export const ROUND = Object.fromEntries(PUBLIC.rounds.map((r) => [r.id, r])) as Record<string, Round>;

export const RISK: Record<CatKey, { level: RiskLevel; n: number; maxX: number }> = Object.fromEntries(
  CAT_KEYS.map((c) => {
    const fs = PUBLIC.findings.filter((f) => f.cat === c);
    const maxX = Math.max(0, ...fs.map((f) => f.x || 0));
    const level: RiskLevel = maxX >= 10 || (KCA_HIGH.has(c) && fs.length) ? "high" : fs.length || KCA_HIGH.has(c) ? "mid" : "low";
    return [c, { level, n: fs.length, maxX }];
  }),
) as Record<CatKey, { level: RiskLevel; n: number; maxX: number }>;
export const RISK_LABEL: Record<RiskLevel, string> = { high: "높음", mid: "보통", low: "낮음" };
/** 소비자원 차단 상품 중 중국산 비율(%) */
export const CHINA_SHARE = Math.round((PUBLIC.recalls_kca_2024.origin_china_share <= 1 ? PUBLIC.recalls_kca_2024.origin_china_share * 100 : PUBLIC.recalls_kca_2024.origin_china_share) * 10) / 10;
export const TOTAL_TESTED = PUBLIC.rounds.reduce((a, r) => a + r.tested, 0);
export const TOTAL_FAILED = PUBLIC.rounds.reduce((a, r) => a + r.failed, 0);
