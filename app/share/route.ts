import { NextResponse } from "next/server";
/** 휴대폰 공유 메뉴(PWA share_target)에서 들어온 링크를 검사 화면으로 넘긴다. 쇼핑몰 페이지를 서버에서 가져오지 않는다. */
export function GET(req: Request) {
  const u = new URL(req.url);
  const blob = [u.searchParams.get("url"), u.searchParams.get("text"), u.searchParams.get("title")].filter(Boolean).join(" ");
  const link = blob.match(/https:\/\/[^\s"'<>]+/)?.[0] || "";
  const title = (u.searchParams.get("title") || "").slice(0, 120);
  const to = new URL("/check", u.origin);
  if (link) to.searchParams.set("url", link.slice(0, 1000));
  if (title && !/^https?:/.test(title)) to.searchParams.set("title", title);
  return NextResponse.redirect(to, 303);
}
