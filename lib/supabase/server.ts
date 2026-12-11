import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { env, hasAuth } from "../env";

export async function serverClient() {
  if (!hasAuth()) return null;
  const store = await cookies();
  return createServerClient(env.supabaseUrl, env.supabaseAnon, {
    cookies: {
      getAll: () => store.getAll(),
      setAll: (list) => { try { list.forEach(({ name, value, options }) => store.set(name, value, options)); } catch { /* 서버 컴포넌트에서는 못 씀, proxy가 갱신 */ } },
    },
  });
}

export type Viewer = { id: string; email: string; isAdmin: boolean } | null;
export async function getViewer(): Promise<Viewer> {
  const sb = await serverClient();
  if (!sb) return null;
  const { data } = await sb.auth.getUser();
  if (!data.user) return null;
  const { data: prof } = await sb.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
  return { id: data.user.id, email: data.user.email || "", isAdmin: prof?.role === "admin" };
}
