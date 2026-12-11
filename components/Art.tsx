/* 쇼시 상품 사진·그림
   - 화면에는 lib/photos.ts의 실사 예시 사진(Unsplash 무료 라이선스)을 먼저 써요. 사진이 없는 종류만 아래 그림으로 그려요.
   - 공공 검사 보도자료의 사진은 저작권 표시("all rights reserved")가 있어 쓰지 않아요.
   - 모든 그림은 120×120 칸, 검은 선(2.6) + 평평한 색. 배경 칸 색은 종류(CatKey)마다 정해져 있어요.
   - 출처와 사용 조건은 docs/IMAGES.md에 적어 두었어요. */
import type { CatKey } from "@/lib/categories";
import { PHOTOS, photoUrl } from "@/lib/photos";

const K = "#141414";
const S = { stroke: K, strokeWidth: 2.6, strokeLinejoin: "round" as const, strokeLinecap: "round" as const };
const C = { red: "#E8483F", yellow: "#FFD400", blue: "#3B82C4", sky: "#9FD3F0", pink: "#F59AB8", green: "#3FA66A", mint: "#9ED9B3", orange: "#F59A3C", purple: "#8B6CD6", cream: "#FFF6E0", white: "#FFFFFF", brown: "#B9824F", gray: "#C9CDD2" };

export type ArtKey =
  | "keyring" | "goggles" | "sandal" | "sneaker" | "nail" | "enamel" | "backpack" | "recorder" | "pencilcase" | "pencils"
  | "sticker" | "umbrella" | "raincoat" | "float" | "swimsuit" | "lipstick" | "blush" | "underwear" | "hat" | "blocks"
  | "bubble" | "melodion" | "charger" | "cable" | "box";

export const CAT_BG: Record<CatKey, string> = {
  kids_school: "#FFEBA6", kids_water: "#CFE9F7", kids_shoes: "#FAD6C8", kids_toy: "#E6DCF6", kids_apparel: "#FCE2B8",
  cosmetics: "#F8D3E0", kitchen: "#D6ECD9", apparel: "#EFE4D6", electronics: "#DCE3EC", food: "#E9EFC9",
  home: "#E4E7DF", tools: "#E3DED6", digital_acc: "#DDE1F3", other: "#ECEAE4",
};

export const CAT_ART: Record<CatKey, ArtKey> = {
  kids_school: "backpack", kids_water: "goggles", kids_shoes: "sneaker", kids_toy: "blocks", kids_apparel: "umbrella",
  cosmetics: "nail", kitchen: "enamel", apparel: "underwear", electronics: "charger", food: "box", home: "box",
  tools: "box", digital_acc: "cable", other: "box",
};

const BY_WORD: [RegExp, ArtKey][] = [
  [/키링|방울/, "keyring"], [/물안경/, "goggles"], [/샌들/, "sandal"], [/신발/, "sneaker"], [/네일/, "nail"],
  [/법랑|식기|그릇/, "enamel"], [/책가방|가방/, "backpack"], [/리코더/, "recorder"], [/멜로디언/, "melodion"],
  [/필통/, "pencilcase"], [/색연필|연필/, "pencils"], [/스티커/, "sticker"], [/우양산|우산/, "umbrella"], [/우비/, "raincoat"],
  [/튜브/, "float"], [/수영복/, "swimsuit"], [/립스틱/, "lipstick"], [/블러셔/, "blush"], [/속옷/, "underwear"],
  [/모자/, "hat"], [/원목|블록/, "blocks"], [/버블/, "bubble"], [/충전|배터리|어댑터/, "charger"], [/케이블/, "cable"],
];
export function artFor(item: string, cat: CatKey): ArtKey {
  for (const [re, k] of BY_WORD) if (re.test(item)) return k;
  return CAT_ART[cat] || "box";
}

function Draw({ k }: { k: ArtKey }) {
  switch (k) {
    case "keyring":
      return <g {...S}>
        <circle cx="60" cy="24" r="12" fill="none" stroke={C.gray} strokeWidth="5" /><circle cx="60" cy="24" r="12" fill="none" />
        <path d="M60 36v8" /><circle cx="60" cy="47" r="3" fill={C.gray} />
        <path d="M60 50c-16 0-22 14-22 26h44c0-12-6-26-22-26z" fill={C.yellow} />
        <path d="M34 76h52v7a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4z" fill={C.orange} />
        <circle cx="60" cy="95" r="6" fill={C.orange} />
        <path d="M50 62c3-4 7-5 10-5" fill="none" stroke={C.white} strokeWidth="3" />
        <path d="M86 58l4 8 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z" fill={C.pink} />
      </g>;
    case "goggles":
      return <g {...S}>
        <path d="M10 62c0-6 6-8 14-8M110 62c0-6-6-8-14-8" fill="none" stroke={C.blue} strokeWidth="7" /><path d="M10 62c0-6 6-8 14-8M110 62c0-6-6-8-14-8" fill="none" />
        <rect x="20" y="44" width="36" height="30" rx="14" fill={C.purple} /><rect x="64" y="44" width="36" height="30" rx="14" fill={C.purple} />
        <rect x="26" y="50" width="24" height="18" rx="9" fill={C.sky} /><rect x="70" y="50" width="24" height="18" rx="9" fill={C.sky} />
        <path d="M56 58h8" /><path d="M31 55l6-1M75 55l6-1" stroke={C.white} strokeWidth="3" />
      </g>;
    case "sandal":
      return <g {...S} transform="translate(-10 -22) scale(1.16)">
        <path d="M14 84c0-6 4-9 12-9h58c12 0 22 3 22 9v4c0 3-2 5-5 5H19c-3 0-5-2-5-5z" fill={C.blue} />
        <path d="M16 80h88" stroke={C.sky} strokeWidth="4" /><path d="M14 84c0-6 4-9 12-9h58c12 0 22 3 22 9" fill="none" />
        <path d="M40 75c2-18 14-26 26-24s14 10 14 24" fill="none" stroke={C.pink} strokeWidth="9" /><path d="M40 75c2-18 14-26 26-24s14 10 14 24" fill="none" />
        <path d="M84 75c0-12 6-20 14-20" fill="none" stroke={C.pink} strokeWidth="7" /><path d="M84 75c0-12 6-20 14-20" fill="none" />
        <circle cx="62" cy="52" r="7" fill={C.yellow} /><path d="M62 47v10M57 52h10" strokeWidth="2" />
      </g>;
    case "sneaker":
      return <g {...S}>
        <path d="M14 82V56c0-4 3-6 7-6h14l8 10c6 8 14 10 26 12l24 4c9 2 14 6 14 12v2H14z" fill={C.red} />
        <path d="M12 82h96v6a4 4 0 0 1-4 4H16a4 4 0 0 1-4-4z" fill={C.white} />
        <path d="M14 66h22" stroke={C.white} strokeWidth="5" /><path d="M43 62l6-5M51 66l6-5M59 69l6-5" />
        <circle cx="86" cy="78" r="5" fill={C.yellow} />
      </g>;
    case "nail":
      return <g {...S}>
        <rect x="46" y="16" width="28" height="34" rx="4" fill={K} />
        <path d="M50 22v22" stroke="#555" strokeWidth="3" />
        <path d="M34 58c0-6 5-10 11-10h30c6 0 11 4 11 10v36c0 6-5 10-11 10H45c-6 0-11-4-11-10z" fill={C.pink} />
        <path d="M42 62v28" stroke={C.white} strokeWidth="4" /><path d="M34 70h52" fill="none" stroke="#d8698d" strokeWidth="2" />
        <rect x="50" y="76" width="20" height="12" rx="2" fill={C.white} />
      </g>;
    case "enamel":
      return <g {...S}>
        <path d="M18 54h84c0 26-18 42-42 42S18 80 18 54z" fill={C.white} />
        <path d="M24 70c8 4 16 6 36 6s28-2 36-6" fill="none" stroke={C.blue} strokeWidth="5" />
        <path d="M18 54h84c0 26-18 42-42 42S18 80 18 54z" fill="none" />
        <ellipse cx="60" cy="54" rx="42" ry="8" fill={C.white} /><ellipse cx="60" cy="54" rx="34" ry="5" fill={C.cream} />
        <path d="M18 54c0 4 18 8 42 8s42-4 42-8" fill="none" stroke={C.blue} strokeWidth="2" />
        <circle cx="44" cy="84" r="3" fill={C.red} strokeWidth="0" /><circle cx="76" cy="84" r="3" fill={C.red} strokeWidth="0" />
        <path d="M54 30c-2-6 4-8 2-14M66 30c-2-6 4-8 2-14" fill="none" stroke="#9aa" />
      </g>;
    case "backpack":
      return <g {...S}>
        <path d="M44 30c0-10 32-10 32 0" fill="none" strokeWidth="5" />
        <path d="M26 52c0-14 12-24 34-24s34 10 34 24v40c0 4-3 6-6 6H32c-3 0-6-2-6-6z" fill={C.blue} />
        <path d="M36 68h48v22c0 3-2 5-5 5H41c-3 0-5-2-5-5z" fill={C.sky} /><path d="M36 76h48" />
        <circle cx="60" cy="49" r="10" fill={C.yellow} /><circle cx="56" cy="47" r="1.6" fill={K} /><circle cx="64" cy="47" r="1.6" fill={K} />
        <path d="M56 52c2 2 6 2 8 0" fill="none" strokeWidth="2" />
      </g>;
    case "recorder":
      return <g {...S}>
        <path d="M30 100L92 22l8 6-62 78z" fill={C.green} /><path d="M33 102l-6-5" />
        <path d="M86 30l8 6" stroke={C.white} strokeWidth="3" />
        <path d="M92 22l8 6 6-8-8-6z" fill={C.cream} />
        <circle cx="76" cy="50" r="2.6" fill={K} strokeWidth="0" /><circle cx="68" cy="60" r="2.6" fill={K} strokeWidth="0" />
        <circle cx="60" cy="70" r="2.6" fill={K} strokeWidth="0" /><circle cx="52" cy="80" r="2.6" fill={K} strokeWidth="0" />
      </g>;
    case "pencilcase":
      return <g {...S}>
        <rect x="14" y="44" width="92" height="40" rx="18" fill={C.pink} />
        <path d="M22 54h76" /><path d="M24 54h72" stroke={C.yellow} strokeWidth="4" strokeDasharray="3 3" />
        <rect x="88" y="46" width="8" height="14" rx="2" fill={C.gray} />
        <circle cx="44" cy="70" r="6" fill={C.white} /><circle cx="64" cy="72" r="4" fill={C.yellow} />
      </g>;
    case "pencils":
      return <g {...S}>
        {[[28, C.red], [48, C.yellow], [68, C.blue], [88, C.green]].map(([x, c]) => (
          <g key={x as number}><path d={`M${x as number - 7} 92V40h14v52z`} fill={c as string} /><path d={`M${x as number - 7} 40l7-16 7 16z`} fill={C.cream} /><path d={`M${x as number - 2} 30l2-6 2 6z`} fill={c as string} /></g>
        ))}
        <path d="M14 92h92v8H14z" fill={C.white} />
      </g>;
    case "sticker":
      return <g {...S}>
        <rect x="22" y="18" width="76" height="86" rx="6" fill={C.white} />
        <path d="M44 36l5 10 11 2-8 7 2 11-10-6-10 6 2-11-8-7 11-2z" fill={C.yellow} />
        <circle cx="76" cy="48" r="12" fill={C.pink} /><path d="M72 46h0M80 46h0" strokeWidth="3" />
        <path d="M34 84c6-12 18-12 24 0" fill={C.sky} /><path d="M62 74h24v18H62z" fill={C.mint} transform="rotate(-8 74 83)" />
        <path d="M98 80l-14 24" fill="none" />
      </g>;
    case "umbrella":
      return <g {...S}>
        <path d="M14 58c4-24 24-36 46-36s42 12 46 36c-6-4-12-4-15 0-4-4-11-4-15 0-4-4-12-4-16 0-4-4-11-4-15 0-4-4-10-4-15 0-3-4-10-4-16 0z" fill={C.yellow} />
        <path d="M60 22c-10 10-14 22-16 36M60 22c10 10 14 22 16 36" fill="none" />
        <path d="M60 58v34c0 6-10 6-10 0" fill="none" /><path d="M60 14v8" />
      </g>;
    case "raincoat":
      return <g {...S}>
        <path d="M44 24c0-6 32-6 32 0l14 8 14 30-12 6-6-12v52H34V56l-6 12-12-6 14-30z" fill={C.yellow} />
        <path d="M60 30v66" fill="none" /><circle cx="54" cy="46" r="2" fill={K} /><circle cx="54" cy="62" r="2" fill={K} /><circle cx="54" cy="78" r="2" fill={K} />
        <path d="M44 24c4 8 28 8 32 0" fill="none" />
      </g>;
    case "float":
      return <g {...S}>
        <circle cx="60" cy="62" r="38" fill={C.red} /><circle cx="60" cy="62" r="16" fill="#CFE9F7" />
        <path d="M60 24a38 38 0 0 1 32 18l-14 8a16 16 0 0 0-18-10zM60 100a38 38 0 0 1-32-18l14-8a16 16 0 0 0 18 10z" fill={C.white} />
        <path d="M34 40c6-6 12-8 18-9" fill="none" stroke={C.white} strokeWidth="4" />
      </g>;
    case "swimsuit":
      return <g {...S}>
        <path d="M40 20v18c0 6 8 10 20 10s20-4 20-10V20l8 2v26l-6 14 6 30c-8 6-18 8-28 8s-20-2-28-8l6-30-6-14V22z" fill={C.orange} />
        <path d="M32 74c10 4 46 4 56 0" fill="none" stroke={C.white} strokeWidth="4" />
        <circle cx="50" cy="60" r="3" fill={C.white} /><circle cx="70" cy="86" r="3" fill={C.white} /><circle cx="74" cy="58" r="3" fill={C.white} />
      </g>;
    case "lipstick":
      return <g {...S}>
        <path d="M46 40l4-22c1-4 18-6 20 0v22z" fill={C.red} />
        <rect x="42" y="40" width="36" height="14" rx="2" fill={C.yellow} />
        <rect x="38" y="54" width="44" height="50" rx="4" fill={K} /><path d="M46 60v38" stroke="#555" strokeWidth="3" />
      </g>;
    case "blush":
      return <g {...S}>
        <ellipse cx="60" cy="74" rx="42" ry="22" fill={C.gray} /><ellipse cx="60" cy="68" rx="42" ry="22" fill={K} />
        <ellipse cx="60" cy="68" rx="32" ry="14" fill={C.pink} /><path d="M40 66c6-6 18-8 26-6" fill="none" stroke={C.white} strokeWidth="3" />
        <path d="M18 54c-2-22 18-34 42-34s44 12 42 34" fill="none" />
      </g>;
    case "underwear":
      return <g {...S}>
        <path d="M18 34h84v14c-14 6-24 24-28 46H46c-4-22-14-40-28-46z" fill={C.pink} />
        <path d="M18 42h84" stroke={C.white} strokeWidth="5" /><path d="M18 34h84v14" fill="none" />
        <path d="M56 54c2 4 6 4 8 0" fill="none" />
      </g>;
    case "hat":
      return <g {...S}>
        <path d="M24 74c0-30 14-46 36-46s36 16 36 46z" fill={C.green} />
        <path d="M24 74h80c8 0 10 10 0 12H24c-8 0-8-12 0-12z" fill={C.mint} />
        <circle cx="60" cy="28" r="5" fill={C.yellow} /><path d="M40 52c4-10 10-16 20-18" fill="none" stroke={C.white} strokeWidth="3" />
      </g>;
    case "blocks":
      return <g {...S}>
        <rect x="18" y="64" width="38" height="38" rx="3" fill={C.red} /><rect x="62" y="64" width="38" height="38" rx="3" fill={C.blue} />
        <rect x="40" y="24" width="38" height="38" rx="3" fill={C.yellow} />
        <path d="M30 76h14l-7 16z" fill={C.white} /><circle cx="81" cy="83" r="8" fill={C.white} /><path d="M52 36h14v14H52z" fill={C.white} />
      </g>;
    case "bubble":
      return <g {...S}>
        <circle cx="44" cy="38" r="20" fill={C.sky} fillOpacity=".6" /><circle cx="78" cy="30" r="11" fill={C.pink} fillOpacity=".6" /><circle cx="84" cy="60" r="7" fill={C.mint} />
        <circle cx="44" cy="80" r="12" fill="none" /><path d="M52 89l28 22" strokeWidth="6" stroke={C.purple} /><path d="M52 89l28 22" fill="none" />
        <path d="M36 32c2-5 6-8 10-8" fill="none" stroke={C.white} strokeWidth="3" />
      </g>;
    case "melodion":
      return <g {...S}>
        <rect x="10" y="40" width="100" height="44" rx="6" fill={C.blue} />
        <rect x="18" y="50" width="84" height="26" rx="2" fill={C.white} />
        {[28, 38, 48, 58, 68, 78, 88].map((x) => <path key={x} d={`M${x} 50v26`} strokeWidth="1.6" />)}
        {[24, 34, 54, 64, 74, 94].map((x) => <rect key={x} x={x} y="50" width="6" height="14" fill={K} strokeWidth="0" />)}
        <path d="M14 40c0-10 10-14 18-14" fill="none" />
      </g>;
    case "charger":
      return <g {...S}>
        <rect x="34" y="40" width="52" height="52" rx="10" fill={C.white} />
        <path d="M48 40V26M72 40V26" strokeWidth="5" /><path d="M54 58l-6 12h12l-6 12" fill="none" stroke={C.orange} strokeWidth="4" />
        <path d="M60 92v10c0 6 10 8 24 8" fill="none" />
      </g>;
    case "cable":
      return <g {...S}>
        <path d="M24 30c40 0 50 30 20 46s-8 34 50 30" fill="none" strokeWidth="5" stroke={C.purple} /><path d="M24 30c40 0 50 30 20 46s-8 34 50 30" fill="none" />
        <rect x="12" y="24" width="16" height="12" rx="3" fill={C.white} /><rect x="92" y="100" width="18" height="12" rx="3" fill={C.white} />
      </g>;
    default:
      return <g {...S}>
        <path d="M20 42l40-16 40 16v48l-40 16-40-16z" fill={C.cream} /><path d="M20 42l40 16 40-16M60 58v48" fill="none" />
        <path d="M40 34l40 16v12" fill="none" stroke={C.brown} strokeWidth="5" />
      </g>;
  }
}

/** 상품 사진 한 칸. 같은 종류 상품의 실사 예시 사진을 쓰고, 사진이 없는 종류만 그림으로 그려요. */
export function Art({ k, cat, label, className = "", w = 400, h }: { k: ArtKey; cat: CatKey; label?: string; className?: string; w?: number; h?: number }) {
  const p = PHOTOS[k] ?? PHOTOS[CAT_ART[cat]];
  if (p) {
    const hh = h ?? w;
    return (
      <span className={`art photo ${className}`} style={{ background: CAT_BG[cat] }}>
        <img src={photoUrl(p, w, hh)} srcSet={`${photoUrl(p, w, hh)} 1x, ${photoUrl(p, w * 2, hh * 2)} 2x`} alt={label ?? ""} loading="lazy" decoding="async" width={w} height={hh} />
      </span>
    );
  }
  return (
    <span className={`art ${className}`} style={{ background: CAT_BG[cat] }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <svg viewBox="0 0 120 120"><Draw k={k} /></svg>
    </span>
  );
}
