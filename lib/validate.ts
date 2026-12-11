import { z } from "zod";
import { CAT_KEYS } from "./categories";

const optNum = (min: number, max: number) =>
  z.preprocess((v) => (v === "" || v == null ? null : typeof v === "string" ? Number(v.replace(/[^0-9.]/g, "")) : v), z.number().min(min).max(max).nullable());

export const CheckInput = z.object({
  title: z.string().trim().min(2, "상품 이름을 적어 주세요.").max(120),
  url: z.string().trim().max(1000).optional().default(""),
  cat: z.enum(CAT_KEYS as [string, ...string[]]),
  price: optNum(0, 100_000_000).optional().default(null),
  rating: optNum(0, 5).optional().default(null),
  positiveRate: optNum(0, 100).optional().default(null),
  reviewCount: optNum(0, 100_000_000).optional().default(null),
  sellerPositive: optNum(0, 100).optional().default(null),
  kcConfirmed: z.boolean().optional().default(false),
  recallMatch: z.boolean().optional().default(false),
  reviewsText: z.string().max(120_000).optional().default(""),
  useAi: z.boolean().optional().default(true),
  listed: z.boolean().optional().default(false),
  source: z.enum(["web", "extension", "bookmarklet", "share"]).optional().default("web"),
});
export type CheckInputT = z.infer<typeof CheckInput>;

export const REPORT_REASONS = { wrong: "점수·정보가 틀려요", spam: "광고·도배", rights: "권리 침해(상표·저작권 등)", privacy: "개인정보가 들어 있어요", other: "기타" } as const;
export const ReportInput = z.object({
  slug: z.string().regex(/^[a-z0-9]{6,16}$/),
  reason: z.enum(Object.keys(REPORT_REASONS) as [keyof typeof REPORT_REASONS, ...(keyof typeof REPORT_REASONS)[]]),
  detail: z.string().trim().max(500).optional().default(""),
});

export const EVENT_NAMES = ["page_view", "check_started", "check_submitted", "check_shared", "check_listed", "report_submitted", "ext_prefill", "login_started", "install_prompt"] as const;
export const EventInput = z.object({
  name: z.enum(EVENT_NAMES),
  anon: z.string().regex(/^[a-z0-9]{8,32}$/),
  path: z.string().max(200).optional().default(""),
  props: z.record(z.string(), z.union([z.string().max(100), z.number(), z.boolean()])).optional().default({}),
});

export const ModerateInput = z.object({
  slug: z.string().regex(/^[a-z0-9]{6,16}$/),
  action: z.enum(["hide", "restore", "remove", "dismiss"]),
  note: z.string().max(300).optional().default(""),
});

export const ImportInput = z.object({
  generated: z.string().optional(),
  fixtures: z.boolean().optional(),
  products: z.array(z.object({
    id: z.string().regex(/^[a-z]{2,6}-[0-9A-Za-z_-]{1,40}$/),
    source: z.string().max(20),
    title: z.string().min(2).max(200),
    url: z.string().max(1000).nullable().optional(),
    price_krw: z.number().nullable().optional(),
    cat: z.enum(CAT_KEYS as [string, ...string[]]),
    signals: z.record(z.string(), z.any()).optional(),
    reviews: z.record(z.string(), z.any()).nullable().optional(),
    score: z.object({ total: z.number(), verdict: z.string(), thin_evidence: z.boolean().optional(), parts: z.record(z.string(), z.number()), risk: z.string().optional() }),
  })).min(1).max(500),
});
