"use client";
import { useState } from "react";
import Link from "next/link";
import { useToast } from "@/components/Client";
import { REPORT_REASONS } from "@/lib/validate";
import type { ReportView } from "@/lib/repo";

export function AdminClient({ reports: init }: { reports: ReportView[] }) {
  const [reports, setReports] = useState(init);
  const [file, setFile] = useState<File | null>(null);
  const toast = useToast();
  async function act(slug: string, action: "hide" | "restore" | "remove" | "dismiss") {
    if (action === "remove" && !confirm("이 검사표를 삭제할까요? 되돌릴 수 없어요.")) return;
    const r = await fetch("/api/admin/moderate", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, action }) });
    if (!r.ok) return toast("처리하지 못했어요");
    setReports((xs) => (action === "hide" ? xs.map((x) => (x.slug === slug ? { ...x, check_status: "hidden" } : x)) : xs.filter((x) => x.slug !== slug)));
    toast("처리했어요");
  }
  async function upload() {
    if (!file) return;
    const r = await fetch("/api/admin/import", { method: "POST", headers: { "content-type": "application/json" }, body: await file.text() });
    const j = await r.json().catch(() => ({}));
    toast(r.ok ? `${j.imported}개를 올렸어요` : j.error || "올리지 못했어요");
  }
  return (
    <>
      <h2 className="h3" style={{ marginTop: 32 }}>신고</h2>
      {reports.length ? (
        <div className="scroll"><table className="tbl stack" style={{ marginTop: 10 }}>
          <thead><tr><th>검사표</th><th>이유</th><th>내용</th><th>상태</th><th>처리</th></tr></thead>
          <tbody>{reports.map((r) => (
            <tr key={r.id}><td data-l="검사표"><Link href={`/c/${r.slug}`}>{r.title || r.slug}</Link></td><td data-l="이유">{REPORT_REASONS[r.reason as keyof typeof REPORT_REASONS] || r.reason}</td><td data-l="내용">{r.detail || "-"}</td><td data-l="상태">{r.check_status}</td>
              <td data-l="처리"><div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}><button className="btn btn-ghost btn-sm" onClick={() => act(r.slug, "hide")}>가리기</button><button className="btn btn-ghost btn-sm" onClick={() => act(r.slug, "restore")}>문제없음</button><button className="btn btn-danger btn-sm" onClick={() => act(r.slug, "remove")}>삭제</button></div></td></tr>
          ))}</tbody>
        </table></div>
      ) : <p className="muted">열린 신고가 없어요.</p>}
      <h2 className="h3" style={{ marginTop: 32 }}>파이프라인 결과 올리기</h2>
      <p className="muted">pipeline/run.py가 만든 out/shoshi_products.json을 올리면 검사된 상품 목록에 나와요. 연습용(fixtures) 결과는 받지 않아요.</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}><input type="file" accept="application/json" onChange={(e) => setFile(e.target.files?.[0] || null)} /><button className="btn btn-primary btn-sm" disabled={!file} onClick={upload}>올리기</button></div>
    </>
  );
}
