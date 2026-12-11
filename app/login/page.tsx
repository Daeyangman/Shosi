import type { Metadata } from "next";
import { hasAuth } from "@/lib/env";
import { LoginForm } from "./LoginForm";
export const metadata: Metadata = { title: "로그인", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && /^\/[a-z0-9/_-]*$/i.test(sp.next) ? sp.next : "/me";
  return (
    <section className="band"><div className="wrap" style={{ maxWidth: 460 }}>
      <h1 className="h2">이메일로 로그인</h1>
      <p className="lead" style={{ marginTop: 8 }}>비밀번호 없이, 메일로 받은 링크를 누르면 돼요. 로그인하면 검사가 내 검사에 모여요.</p>
      {sp.error ? <p className="err" role="alert">로그인 링크가 만료됐거나 잘못됐어요. 다시 받아 주세요.</p> : null}
      {hasAuth() ? <LoginForm next={next} /> : <p className="callout" style={{ marginTop: 20 }}>로그인은 Supabase를 연결하면 켜져요.</p>}
    </div></section>
  );
}
