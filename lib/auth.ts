import { getViewer } from "./supabase/server";
import { fail } from "./http";
export async function requireUser() {
  const v = await getViewer().catch(() => null);
  return v ? { viewer: v, res: null } : { viewer: null, res: fail("로그인이 필요해요.", 401) };
}
export async function requireAdmin() {
  const v = await getViewer().catch(() => null);
  if (!v) return { viewer: null, res: fail("로그인이 필요해요.", 401) };
  if (!v.isAdmin) return { viewer: null, res: fail("관리자만 할 수 있어요.", 403) };
  return { viewer: v, res: null };
}
