import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

/** 로그인 세션 쿠키를 새로 고친다. Supabase 환경변수가 없으면 아무것도 하지 않는다. */
export async function proxy(request: NextRequest) {
  // www.shosi.app으로 들어오면 shosi.app 한 곳으로 모은다.
  const host = request.headers.get("host") || "";
  if (host.startsWith("www.")) {
    const to = request.nextUrl.clone();
    to.host = host.slice(4); to.port = ""; to.protocol = "https:";
    return NextResponse.redirect(to, 301);
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  let res = NextResponse.next({ request });
  if (!url || !key) return res;
  const sb = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll: (list) => { list.forEach(({ name, value }) => request.cookies.set(name, value)); res = NextResponse.next({ request }); list.forEach(({ name, value, options }) => res.cookies.set(name, value, options)); },
    },
  });
  await sb.auth.getUser();
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|icons|fonts|sw.js|offline.html|og|api/events|.*\\.(?:png|svg|ico|otf|woff2)$).*)"] };
