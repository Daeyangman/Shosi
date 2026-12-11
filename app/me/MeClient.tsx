"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ScoreChip } from "@/components/ScoreChip";
import { useToast } from "@/components/Client";
import { track } from "@/components/track";
import type { Verdict } from "@/lib/score";

type Item = { slug: string; title: string; total: number; verdict: Verdict; listed: boolean; platform: string; created_at: string; status: string };
const post = (u: string, b: unknown) => fetch(u, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
const day = (d: string) => new Date(d).toLocaleDateString("ko-KR", { year: "numeric", month: "numeric", day: "numeric" });

export function MeClient({ items: init, email }: { items: Item[]; email: string }) {
  const [items, setItems] = useState(init);
  const [confirm, setConfirm] = useState("");
  const toast = useToast();
  const router = useRouter();
  const listed = items.filter((x) => x.listed).length;
  const pass = items.filter((x) => x.verdict === "통과").length;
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
      <div className="stats stats-3" style={{ marginTop: 20 }}>
        <div><b className="num">{items.length}</b><span>검사한 상품</span></div>
        <div><b className="num">{listed}</b><span>목록에 올림</span></div>
        <div><b className="num">{pass}</b><span>통과 판정</span></div>
      </div>
      {items.length ? (
        <ul className="mlist">
          {items.map((it) => (
            <li key={it.slug}>
              <ScoreChip total={it.total} verdict={it.verdict} />
              <div className="mbody">
                <h3><Link href={`/c/${it.slug}`}>{it.title}</Link></h3>
                <div className="meta"><span className="pill">{it.platform}</span><span className="small">{day(it.created_at)}</span>{it.listed ? <span className="small">· 목록에 있음</span> : null}{it.status === "hidden" ? <span className="v v-제외">신고로 가려짐</span> : null}</div>
                <div className="mact">
                  <button className="linkbtn" onClick={() => toggle(it)} aria-pressed={it.listed}>{it.listed ? "목록에서 내리기" : "목록에 올리기"}</button>
                  <button className="linkbtn linkbtn-bad" onClick={() => remove(it)}>지우기</button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="empty" style={{ marginTop: 24 }}>
          <p className="h3">아직 검사한 상품이 없어요</p>
          <p className="muted" style={{ margin: "6px 0 18px" }}>로그인한 상태로 검사하면 검사표가 여기에 저장돼요.</p>
          <Link className="btn btn-primary" href="/check">상품 검사하기</Link>
        </div>
      )}
      <div className="sec-h" style={{ marginTop: 48 }}><h2 className="h3">계정</h2></div>
      <div className="acct">
        <div><b>로그인한 메일</b><span>{email}</span></div>
        <form action="/auth/signout" method="post"><button className="btn btn-ghost btn-sm">로그아웃</button></form>
      </div>
      <details className="leave">
        <summary>회원 탈퇴</summary>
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
