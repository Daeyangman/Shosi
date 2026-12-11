"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { IHome, IScan, IList, IUser } from "./Icons";

const TOP = [["/check", "검사하기"], ["/list", "검사된 상품"], ["/radar", "공공 검사"], ["/how", "점수 기준"]] as const;
const cur = (path: string, href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(href + "/"));

export function TopNav() {
  const path = usePathname();
  return <nav className="nav" aria-label="주요 메뉴">{TOP.map(([h, t]) => <Link key={h} href={h} aria-current={cur(path, h) ? "page" : undefined}>{t}</Link>)}</nav>;
}
export function TabBar() {
  const path = usePathname();
  const items = [["/", "홈", IHome], ["/check", "검사", IScan], ["/list", "목록", IList], ["/me", "내 검사", IUser]] as const;
  return (
    <nav className="tabbar" aria-label="하단 메뉴">
      {items.map(([h, t, I]) => (
        <Link key={h} href={h} className={h === "/check" ? "cta" : undefined} aria-current={cur(path, h) ? "page" : undefined}>
          {h === "/check" ? <span className="dot"><I /></span> : <I />}<span>{t}</span>
        </Link>
      ))}
    </nav>
  );
}
