import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/supabase/server";
import { listMine } from "@/lib/repo";
import { hasAuth } from "@/lib/env";
import { MeClient } from "./MeClient";

export const metadata: Metadata = { title: "내 검사", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function Me() {
  if (!hasAuth()) return <section className="band"><div className="wrap prose"><h1 className="h2">내 검사</h1><p>로그인 기능은 Supabase를 연결하면 켜져요. 지금은 검사표 링크로 결과를 다시 볼 수 있어요.</p></div></section>;
  const viewer = await getViewer();
  if (!viewer) redirect("/login?next=/me");
  const mine = await listMine(viewer.id);
  return (
    <section className="band" style={{ paddingTop: 28 }}>
      <div className="wrap">
        <h1 className="h2">내 검사</h1>
        <p className="lead" style={{ marginTop: 8 }}>{viewer.email}로 로그인했어요.</p>
        <MeClient items={mine.map((c) => ({ slug: c.slug, title: c.title, total: c.total, verdict: c.verdict, listed: c.listed, platform: c.platform, created_at: c.created_at, status: c.status }))} />
      </div>
    </section>
  );
}
