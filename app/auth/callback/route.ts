import { NextResponse } from "next/server";
import { serverClient } from "@/lib/supabase/server";
export async function GET(req: Request) {
  const u = new URL(req.url);
  const code = u.searchParams.get("code");
  const raw = u.searchParams.get("next") || "/me";
  const next = /^\/[a-z0-9/_-]*$/i.test(raw) ? raw : "/me";
  const sb = await serverClient();
  if (code && sb) { const { error } = await sb.auth.exchangeCodeForSession(code); if (!error) return NextResponse.redirect(new URL(next, u.origin)); }
  return NextResponse.redirect(new URL("/login?error=1", u.origin));
}
