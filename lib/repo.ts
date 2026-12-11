import { adminClient } from "./supabase/admin";
import { env } from "./env";
import type { CatKey, RiskLevel } from "./categories";
import type { ReviewStats } from "./reviews";
import type { Signals, Verdict } from "./score";

export type CheckRow = {
  slug: string; user_id: string | null; title: string; url: string; platform: string; pid: string; cat: CatKey; price: number | null;
  signals: Signals; reviews: Omit<ReviewStats, "summary"> & { summary?: string }; parts: { R: number; D: number; S: number; V: number };
  total: number; verdict: Verdict; level: RiskLevel; thin: boolean; source: string; listed: boolean;
  status: "visible" | "hidden" | "removed"; report_count: number; created_at: string;
};
export type ProductRow = Omit<CheckRow, "user_id" | "listed" | "report_count" | "source"> & { id: string; affiliate_url: string | null; generated_at: string };

/* ---- 메모리 저장소: DB 키가 없는 로컬 개발·시험용 ---- */
type Mem = { checks: CheckRow[]; reports: { id: number; slug: string; reason: string; detail: string; reporter: string; status: string; created_at: string }[]; events: unknown[]; products: ProductRow[] };
const g = globalThis as unknown as { __shoshiMem?: Mem };
export const mem = (): Mem => (g.__shoshiMem ??= { checks: [], reports: [], events: [], products: [] });
export function storageMode(): "db" | "memory" | "none" {
  if (adminClient()) return "db";
  return env.allowMemory ? "memory" : "none";
}
/** 검사표를 저장·공유할 수 있는지. Supabase 연결 전 공개 미리보기에서는 false. */
export const canStore = () => storageMode() !== "none";
export class StorageUnavailable extends Error {}
const need = () => { const m = storageMode(); if (m === "none") throw new StorageUnavailable("DB 연결 전"); return m; };

export async function insertCheck(row: Omit<CheckRow, "status" | "report_count" | "created_at">): Promise<void> {
  if (need() === "memory") { mem().checks.unshift({ ...row, status: "visible", report_count: 0, created_at: new Date().toISOString() }); return; }
  const { error } = await adminClient()!.from("checks").insert(row);
  if (error) throw new Error(error.message);
}
export async function getCheck(slug: string): Promise<CheckRow | null> {
  const m = storageMode();
  if (m === "none") return null;
  if (m === "memory") return mem().checks.find((c) => c.slug === slug && c.status !== "removed") || null;
  const { data } = await adminClient()!.from("checks").select("*").eq("slug", slug).neq("status", "removed").maybeSingle();
  return (data as CheckRow) || null;
}
export async function listPublic(opts: { verdict?: string; limit?: number } = {}): Promise<CheckRow[]> {
  const lim = Math.min(opts.limit || 60, 200);
  const m = storageMode();
  if (m === "none") return [];
  if (m === "memory") return dedupe(mem().checks.filter((c) => c.listed && c.status === "visible" && (!opts.verdict || c.verdict === opts.verdict)).sort((a, b) => b.total - a.total)).slice(0, lim);
  let q = adminClient()!.from("checks").select("*").eq("listed", true).eq("status", "visible").order("total", { ascending: false }).order("created_at", { ascending: false }).limit(lim);
  if (opts.verdict) q = q.eq("verdict", opts.verdict);
  const { data } = await q;
  return dedupe((data as CheckRow[]) || []);
}
/** 같은 상품을 여러 사람이 검사하면 목록에는 가장 최근 것 하나만 보인다. */
function dedupe(rows: CheckRow[]): CheckRow[] {
  const seen = new Map<string, CheckRow>();
  for (const r of rows) { const k = r.pid || r.url || r.slug; const o = seen.get(k); if (!o || o.created_at < r.created_at) seen.set(k, r); }
  return rows.filter((r) => seen.get(r.pid || r.url || r.slug) === r);
}
export async function listProducts(limit = 60): Promise<ProductRow[]> {
  const m = storageMode();
  if (m === "none") return [];
  if (m === "memory") return mem().products.filter((p) => p.status === "visible").slice(0, limit);
  const { data } = await adminClient()!.from("products").select("*").eq("status", "visible").order("total", { ascending: false }).limit(limit);
  return (data as ProductRow[]) || [];
}
export async function listMine(userId: string): Promise<CheckRow[]> {
  const m = storageMode();
  if (m === "none") return [];
  if (m === "memory") return mem().checks.filter((c) => c.user_id === userId && c.status !== "removed");
  const { data } = await adminClient()!.from("checks").select("*").eq("user_id", userId).neq("status", "removed").order("created_at", { ascending: false }).limit(200);
  return (data as CheckRow[]) || [];
}
export async function countChecks(): Promise<number> {
  const m = storageMode();
  if (m === "none") return 0;
  if (m === "memory") return mem().checks.length;
  const { count } = await adminClient()!.from("checks").select("slug", { count: "exact", head: true });
  return count || 0;
}
export async function setListed(slug: string, userId: string, listed: boolean): Promise<boolean> {
  if (need() === "memory") { const c = mem().checks.find((x) => x.slug === slug && x.user_id === userId); if (!c) return false; c.listed = listed; return true; }
  const { data } = await adminClient()!.from("checks").update({ listed }).eq("slug", slug).eq("user_id", userId).select("slug");
  return !!data?.length;
}
export async function deleteMine(slug: string, userId: string): Promise<boolean> {
  if (need() === "memory") { const c = mem().checks.find((x) => x.slug === slug && x.user_id === userId); if (!c) return false; c.status = "removed"; return true; }
  const { data } = await adminClient()!.from("checks").delete().eq("slug", slug).eq("user_id", userId).select("slug");
  return !!data?.length;
}
/** 신고 등록. 같은 신고자는 한 건에 한 번, 열린 신고 3건이면 자동 숨김. */
export async function addReport(slug: string, reason: string, detail: string, reporter: string): Promise<"ok" | "dup" | "missing"> {
  if (need() === "memory") {
    const c = mem().checks.find((x) => x.slug === slug); if (!c) return "missing";
    if (mem().reports.some((r) => r.slug === slug && r.reporter === reporter)) return "dup";
    mem().reports.push({ id: mem().reports.length + 1, slug, reason, detail, reporter, status: "open", created_at: new Date().toISOString() });
    c.report_count++; if (c.report_count >= 3 && c.status === "visible") c.status = "hidden";
    return "ok";
  }
  const { data, error } = await adminClient()!.rpc("register_report", { p_slug: slug, p_reason: reason, p_detail: detail, p_reporter: reporter });
  if (error) throw new Error(error.message);
  return data as "ok" | "dup" | "missing";
}
export type ReportView = { id: number; slug: string; reason: string; detail: string; status: string; created_at: string; title?: string; check_status?: string };
export async function openReports(): Promise<ReportView[]> {
  const m = storageMode();
  if (m === "none") return [];
  if (m === "memory") return mem().reports.filter((r) => r.status === "open").map((r) => { const c = mem().checks.find((x) => x.slug === r.slug); return { ...r, title: c?.title, check_status: c?.status }; });
  const { data } = await adminClient()!.from("reports").select("id,slug,reason,detail,status,created_at,checks(title,status)").eq("status", "open").order("created_at").limit(200);
  return ((data || []) as unknown as (ReportView & { checks?: { title: string; status: string } })[]).map((r) => ({ ...r, title: r.checks?.title, check_status: r.checks?.status }));
}
export async function moderate(slug: string, action: "hide" | "restore" | "remove" | "dismiss", adminId: string, note: string): Promise<boolean> {
  const status = action === "hide" ? "hidden" : action === "restore" ? "visible" : action === "remove" ? "removed" : null;
  if (need() === "memory") {
    const c = mem().checks.find((x) => x.slug === slug); if (!c) return false;
    if (status) c.status = status;
    mem().reports.filter((r) => r.slug === slug && r.status === "open").forEach((r) => (r.status = action === "dismiss" || action === "restore" ? "dismissed" : "actioned"));
    return true;
  }
  const { data, error } = await adminClient()!.rpc("moderate_check", { p_slug: slug, p_action: action, p_admin: adminId, p_note: note });
  if (error) throw new Error(error.message);
  return data === true;
}
export async function upsertProducts(rows: ProductRow[]): Promise<number> {
  if (need() === "memory") { const m = mem(); for (const r of rows) { m.products = m.products.filter((p) => p.id !== r.id); m.products.push(r); } return rows.length; }
  const { error } = await adminClient()!.from("products").upsert(rows);
  if (error) throw new Error(error.message);
  return rows.length;
}
export async function insertEvent(e: { name: string; anon_id: string; user_id: string | null; path: string; props: Record<string, unknown> }) {
  if (need() === "memory") { mem().events.push({ ...e, created_at: new Date().toISOString() }); return; }
  await adminClient()!.from("events").insert(e);
}
export async function deleteAccountData(userId: string) {
  // 목록에 공유하지 않은 검사는 지우고, 공유한 검사는 계정 연결만 끊어 익명으로 남긴다(개인정보처리방침 4조).
  if (need() === "memory") { mem().checks = mem().checks.filter((c) => c.user_id !== userId || c.listed); mem().checks.forEach((c) => { if (c.user_id === userId) c.user_id = null; }); return; }
  const db = adminClient()!;
  await db.from("checks").delete().eq("user_id", userId).eq("listed", false);
  await db.from("checks").update({ user_id: null }).eq("user_id", userId);
  await db.auth.admin.deleteUser(userId);
}
