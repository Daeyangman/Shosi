"use client";
import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { IShare, IExternal, IFlag, ICopy } from "@/components/Icons";
import { useToast } from "@/components/Client";
import { track } from "@/components/track";
import { REPORT_REASONS } from "@/lib/validate";

export function ResultActions({ slug, title, total, verdict, url }: { slug: string; title: string; total: number; verdict: string; url: string }) {
  const toast = useToast();
  const sp = useSearchParams();
  const dlg = useRef<HTMLDialogElement>(null);
  const [reason, setReason] = useState<keyof typeof REPORT_REASONS>("wrong");
  const [detail, setDetail] = useState("");
  const [sending, setSending] = useState(false);
  useEffect(() => { if (sp.get("new")) { toast("검사표를 저장했어요"); history.replaceState(null, "", location.pathname); } }, [sp, toast]);

  async function share() {
    const link = `${location.origin}/c/${slug}`;
    const text = `${title} · 쇼시 ${total}점 ${verdict}`;
    track("check_shared", { method: "share" in navigator ? "native" : "copy" });
    if (navigator.share) { try { await navigator.share({ title: text, url: link }); return; } catch { /* 취소하면 복사로 */ } }
    try { await navigator.clipboard.writeText(link); toast("링크를 복사했어요"); } catch { prompt("이 링크를 복사하세요", link); }
  }
  async function report(e: React.FormEvent) {
    e.preventDefault(); setSending(true);
    const res = await fetch("/api/report", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ slug, reason, detail }) }).catch(() => null);
    setSending(false); dlg.current?.close();
    if (res?.ok) { track("report_submitted", { reason }); toast("신고를 받았어요. 운영자가 확인할게요"); } else toast("신고를 보내지 못했어요. 잠시 뒤에 다시 해 주세요");
  }
  return (
    <>
      <div className="actions" style={{ marginTop: 18 }}>
        <button className="btn btn-primary" onClick={share}><IShare width={18} />공유하기</button>
        <Link className="btn btn-ghost" href="/check"><ICopy width={18} />다른 상품</Link>
        {url ? <a className="btn btn-tag wide" href={url} target="_blank" rel="noopener noreferrer nofollow">판매 페이지로 가기<IExternal width={18} /></a> : null}
      </div>
      <p className="small" style={{ textAlign: "center", margin: "12px 0 0" }}>
        <button className="linkbtn" onClick={() => dlg.current?.showModal()}><IFlag width={14} style={{ display: "inline", verticalAlign: "-2px" }} /> 잘못된 정보 신고</button>
      </p>
      <dialog ref={dlg} className="panel" style={{ maxWidth: 440, width: "calc(100% - 32px)", border: 0, padding: 24, color: "var(--ink)", background: "var(--bg)" }} aria-labelledby="rep-h">
        <form onSubmit={report} className="grid">
          <h2 id="rep-h" className="h3">이 검사표 신고하기</h2>
          <div className="grid" style={{ gap: 8 }} role="radiogroup" aria-label="신고 이유">
            {(Object.keys(REPORT_REASONS) as (keyof typeof REPORT_REASONS)[]).map((k) => (
              <label key={k} className="check" style={{ padding: 12 }}><input type="radio" name="reason" checked={reason === k} onChange={() => setReason(k)} /><span><b>{REPORT_REASONS[k]}</b></span></label>
            ))}
          </div>
          <label className="field"><span>자세한 내용 (선택)</span><textarea className="textarea" style={{ minHeight: 90 }} maxLength={500} value={detail} onChange={(e) => setDetail(e.target.value)} /></label>
          <p className="small" style={{ margin: 0 }}>신고가 세 건 모이면 운영자가 볼 때까지 자동으로 가려져요.</p>
          <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => dlg.current?.close()}>취소</button>
            <button className="btn btn-primary btn-sm" disabled={sending}>{sending ? "보내는 중…" : "신고 보내기"}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
