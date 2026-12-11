import Link from "next/link";
import type { Verdict } from "@/lib/score";
export function ScoreChip({ total, verdict }: { total: number; verdict: Verdict }) {
  return <div className={`pscore ps-${verdict}`} aria-hidden="true"><span className="num">{total}</span><small>{verdict}</small></div>;
}
export function ProductCard({ href, title, total, verdict, meta }: { href: string; title: string; total: number; verdict: Verdict; meta: React.ReactNode }) {
  return (
    <Link className="pcard" href={href} aria-label={`${title}, ${total}점 ${verdict}`}>
      <ScoreChip total={total} verdict={verdict} />
      <div><h3>{title}</h3><div className="meta">{meta}</div></div>
    </Link>
  );
}
