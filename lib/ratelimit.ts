import { adminClient } from "./supabase/admin";

const mem = new Map<string, { start: number; count: number }>();
/** 고정 창 요청 제한. DB가 있으면 Postgres 함수, 없으면 인스턴스 메모리(개발용). */
export async function hit(key: string, windowSec: number, max: number): Promise<boolean> {
  const db = adminClient();
  if (db) {
    const { data, error } = await db.rpc("hit_rate_limit", { p_key: key, p_window_seconds: windowSec, p_max: max });
    if (!error) return data === true;
  }
  const now = Date.now();
  const cur = mem.get(key);
  if (!cur || now - cur.start >= windowSec * 1000) { mem.set(key, { start: now, count: 1 }); return true; }
  cur.count++;
  if (mem.size > 5000) for (const [k, v] of mem) if (now - v.start > 3600_000) mem.delete(k);
  return cur.count <= max;
}
export function _resetMemory() { mem.clear(); }

export async function hashIp(ip: string, salt: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(salt + "|" + ip));
  return Array.from(new Uint8Array(buf).slice(0, 12)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
export function clientIp(req: Request): string {
  return req.headers.get("cf-connecting-ip") || (req.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "local";
}
