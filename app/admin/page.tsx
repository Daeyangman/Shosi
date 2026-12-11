import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getViewer } from "@/lib/supabase/server";
import { openReports, countChecks, storageMode } from "@/lib/repo";
import { AdminClient } from "./AdminClient";
export const metadata: Metadata = { title: "관리", robots: { index: false } };
export const dynamic = "force-dynamic";
export default async function Admin() {
  const v = await getViewer().catch(() => null);
  if (!v?.isAdmin) notFound();
  const [reports, n] = await Promise.all([openReports(), countChecks()]);
  return (
    <section className="band" style={{ paddingTop: 28 }}><div className="wrap">
      <h1 className="h2">관리</h1>
      <div className="stats" style={{ marginTop: 20 }}><div><b className="num">{n}</b><span>전체 검사</span></div><div><b className="num">{reports.length}</b><span>열린 신고</span></div><div><b>{storageMode() === "db" ? "Supabase" : "메모리"}</b><span>저장소</span></div></div>
      <AdminClient reports={reports} />
    </div></section>
  );
}
