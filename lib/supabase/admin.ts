import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env, hasDb } from "../env";

let cached: SupabaseClient | null = null;
/** 서버 전용(서비스 역할 키). 모든 쓰기는 여기로만 한다. */
export function adminClient(): SupabaseClient | null {
  if (!hasDb()) return null;
  if (!cached) cached = createClient(env.supabaseUrl, env.supabaseService, { auth: { persistSession: false, autoRefreshToken: false } });
  return cached;
}
