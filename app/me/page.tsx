import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/supabase/server";
import { listMine } from "@/lib/repo";
import { hasAuth } from "@/lib/env";
import { MeClient } from "./MeClient";

export const metadata: Metadata = { title: "내 검사", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Me() {
  if (!hasAuth()) return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap">
      <span className="eyebrow">내 검사</span>
      <h1 className="h2">내가 한 검사가 여기에 모여요</h1>
      <p className="lead">로그인은 준비 중이에요. 열리면 검사표를 저장하고, 목록에 올리거나 내릴 수 있어요.</p>
      <div className="empty" style={{ marginTop: 24 }}><p className="muted" style={{ margin: "0 0 16px" }}>지금은 검사 결과를 링크로 남길 수 없어요. 검사는 로그인 없이 할 수 있어요.</p><Link className="btn btn-primary" href="/check">상품 검사하기</Link></div>
    </div></section>
  );
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/me");
  const mine = await listMine(viewer.id);
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <span className="eyebrow">{viewer.email}</span>
        <h1 className="h2">내 검사</h1>
        <MeClient email={viewer.email || ""} items={mine.map((c) => ({ slug: c.slug, title: c.title, total: c.total, verdict: c.verdict, listed: c.listed, platform: c.platform, created_at: c.created_at, status: c.status }))} />
      </div>
    </section>
  );
}
