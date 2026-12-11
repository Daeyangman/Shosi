import type { Metadata } from "next";
import Link from "next/link";
import { hasAuth } from "@/lib/env";
import { LoginForm } from "./LoginForm";
export const metadata: Metadata = { title: "로그인", robots: { index: false } };
export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  const next = sp.next && /^\/[a-z0-9/_-]*$/i.test(sp.next) ? sp.next : "/me";
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap"><div style={{ maxWidth: 480 }}>
        <span className="eyebrow">로그인</span>
        <h1 className="h2">메일로 로그인 링크를 보내 드려요</h1>
        <p className="lead">비밀번호는 만들지 않아요. 로그인하면 내가 한 검사가 한곳에 모이고, 목록에 공유할 수 있어요.</p>
        {sp.error ? <p className="callout callout-bad" role="alert" style={{ marginTop: 20 }}>로그인 링크가 만료됐거나 이미 쓰였어요. 아래에서 새로 받아 주세요.</p> : null}
        {hasAuth() ? <LoginForm next={next} /> : <p className="callout" style={{ marginTop: 24 }}>로그인은 준비 중이에요. 검사는 로그인 없이 지금도 할 수 있어요.</p>}
        <ol className="steps" aria-label="로그인 순서">
          <li><b className="num">1</b><span>이메일 주소를 적어요</span></li>
          <li><b className="num">2</b><span>받은 메일의 링크를 눌러요</span></li>
          <li><b className="num">3</b><span>내 검사로 돌아와요</span></li>
        </ol>
        <p className="small" style={{ marginTop: 20 }}>로그인 없이도 <Link href="/check">검사</Link>하고 링크로 공유할 수 있어요. 로그인하면 내 검사를 한곳에서 볼 수 있어요.</p>
      </div></div>
    </section>
  );
}
