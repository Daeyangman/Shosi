import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import Link from "next/link";
import "./globals.css";
import { LogoMark } from "@/components/Logo";
import { TopNav, TabBar } from "@/components/Nav";
import { Boot, ToastProvider } from "@/components/Client";
import { env } from "@/lib/env";
import { getViewer } from "@/lib/supabase/server";
import { canStore } from "@/lib/repo";
import { connection } from "next/server";
import { Suspense } from "react";

/** 저장 키는 실행 중에만 보여서, 빌드 때 굳지 않도록 요청마다 확인해요. */
async function PreviewBar() {
  await connection();
  return canStore() ? null : <div className="preview-bar" role="status"><div className="wrap">지금은 점수 계산과 공공 검사 결과만 열려 있어요. 로그인과 검사표 저장·공유는 곧 열어요.</div></div>;
}

const pre = localFont({
  src: [
    { path: "./fonts/Pretendard-Regular.woff2", weight: "400" },
    { path: "./fonts/Pretendard-SemiBold.woff2", weight: "600" },
    { path: "./fonts/Pretendard-ExtraBold.woff2", weight: "800" },
  ],
  variable: "--font-pre", display: "swap", preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL(env.siteUrl),
  title: { default: "쇼시 · 직구 전에 3분 검사", template: "%s · 쇼시" },
  description: "알리·테무·쉬인 상품을 사기 전에 공공 안전검사 결과와 실제 후기로 점수를 매겨 드려요. 점수 기준은 모두 공개합니다.",
  applicationName: "쇼시",
  openGraph: { type: "website", siteName: "쇼시", locale: "ko_KR", images: ["/og"] },
  twitter: { card: "summary_large_image" },
  appleWebApp: { capable: true, title: "쇼시", statusBarStyle: "default" },
  formatDetection: { telephone: false },
};
export const viewport: Viewport = {
  width: "device-width", initialScale: 1, viewportFit: "cover",
  themeColor: [{ media: "(prefers-color-scheme: light)", color: "#ffffff" }, { media: "(prefers-color-scheme: dark)", color: "#0f0f10" }],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const viewer = await getViewer().catch(() => null);
  return (
    <html lang="ko" className={pre.variable}>
      <body>
        <a className="skip" href="#main">본문으로 건너뛰기</a>
        <ToastProvider>
          <header className="top">
            <div className="wrap">
              <Link href="/" className="brand" aria-label="쇼시 홈"><LogoMark /><span>쇼시</span></Link>
              <TopNav />
              <div className="top-right">
                {viewer?.isAdmin ? <Link href="/admin">관리</Link> : null}
                {viewer ? <Link href="/me">내 검사</Link> : <Link href="/login">로그인</Link>}
                <Link className="btn btn-primary btn-sm desk-only" href="/check">검사하기</Link>
              </div>
            </div>
          </header>
          <Suspense fallback={null}><PreviewBar /></Suspense>
          <main id="main">{children}</main>
          <footer className="foot">
            <div className="wrap">
              <nav aria-label="안내">
                <Link href="/how">점수 기준</Link><Link href="/radar">공공 검사 결과</Link><Link href="/extension">크롬 확장</Link>
                <Link href="/terms">이용약관</Link><Link href="/privacy"><b>개인정보처리방침</b></Link><Link href="/report">신고·삭제 요청</Link><Link href="/credits">사진 출처</Link>
              </nav>
              <p style={{ margin: 0 }}>쇼시는 판매자가 아니에요. 공개된 정보로 계산한 참고 점수이며 상품의 안전을 보증하지 않아요.</p>
            </div>
          </footer>
          <TabBar />
          <Boot />
        </ToastProvider>
      </body>
    </html>
  );
}
