"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ScoreChip } from "@/components/ScoreChip";
import { IBox } from "@/components/Icons";
import { useToast } from "@/components/Client";
import { track } from "@/components/track";
import type { Verdict } from "@/lib/score";

type Item = { slug: string; title: string; total: number; verdict: Verdict; listed: boolean; platform: string; created_at: string; status: string };
const post = (u: string, b: unknown) => fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });

export function MeClient({ items: init }: { items: Item[] }) {
  const [items, setItems] = useState(init);
  const [confirm, setConfirm] = useState("");
  const toast = useToast();
  const router = useRouter();
  async function toggle(it: Item) {
    const r = await post("/api/me/listed", { slug: it.slug, listed: !it.listed });
    if (!r.ok) return toast("바꾸지 못했어요");
    setItems((xs) => xs.map((x) => (x.slug === it.slug ? { ...x, listed: !x.listed } : x)));
    track("check_listed", { listed: !it.listed });
    toast(!it.listed ? "목록에 올렸어요" : "목록에서 내렸어요");
  }
  async function remove(it: Item) {
    if (!window.confirm(`'${it.title}' 검사표를 지울까요? 공유 링크도 더 이상 열리지 않아요.`)) return;
    const r = await post("/api/me/delete", { slug: it.slug });
    if (!r.ok) return toast("지우지 못했어요");
    setItems((xs) => xs.filter((x) => x.slug !== it.slug)); toast("지웠어요");
  }
  async function leave() {
    const r = await post("/api/account/delete", { confirm });
    if (!r.ok) return toast("탈퇴하지 못했어요. '탈퇴'라고 적었는지 확인해 주세요");
    router.replace("/"); router.refresh();
  }
  return (
    <>
      {items.length ? (
        <ul style={{ listStyle: "none", padding: 0, margin: "24px 0 0", display: "grid", gap: 10 }}>
          {items.map((it) => (
            <li key={it.slug} className="pcard" style={{ gridTemplateColumns: "64px minmax(0,1fr) auto" }}>
              <ScoreChip total={it.total} verdict={it.verdict} />
              <div><h3><Link href={`/c/${it.slug}`}>{it.title}</Link></h3><div className="meta"><span className="pill">{it.platform}</span><span className="small">{new Date(it.created_at).toLocaleDateString("ko-KR")}</span>{it.status === "hidden" ? <span className="v v-제외">신고로 가려짐</span> : null}</div></div>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", justifyContent: "flex-end" }}>
                <button className="btn btn-ghost btn-sm" onClick={() => toggle(it)} aria-pressed={it.listed}>{it.listed ? "목록에서 내리기" : "목록에 올리기"}</button>
                <button className="btn btn-danger btn-sm" onClick={() => remove(it)}>지우기</button>
              </div>
            </li>
          ))}
        </ul>
      ) : <div className="empty" style={{ marginTop: 24 }}><IBox /><p className="h3">아직 검사한 상품이 없어요</p><p className="muted" style={{ margin: "6px 0 18px" }}>로그인한 상태로 검사하면 여기에 모여요.</p><Link className="btn btn-primary" href="/check">검사하기</Link></div>}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 36 }}>
        <form action="/auth/signout" method="post"><button className="btn btn-ghost">로그아웃</button></form>
      </div>
      <details className="panel-soft" style={{ marginTop: 28 }}>
        <summary style={{ cursor: "pointer", fontWeight: 700 }}>회원 탈퇴</summary>
        <p className="muted">목록에 공유하지 않은 검사는 모두 지워지고, 공유한 검사는 계정과 연결을 끊어 익명으로 남아요. 되돌릴 수 없어요.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <label className="sr" htmlFor="leave">확인 문구</label>
          <input id="leave" className="input" style={{ maxWidth: 220 }} placeholder="탈퇴 라고 적기" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button className="btn btn-danger" disabled={confirm !== "탈퇴"} onClick={leave}>탈퇴하기</button>
        </div>
      </details>
    </>
  );
}
