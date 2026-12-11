"use client";
import { useState } from "react";
import Link from "next/link";
import { browserClient } from "@/lib/supabase/browser";
import { track } from "@/components/track";

export function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState("");
  const [agree, setAgree] = useState(false);
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [msg, setMsg] = useState("");
  async function send(e: React.FormEvent) {
    e.preventDefault();
    if (!agree) { setMsg("약관과 개인정보 처리에 동의해 주세요."); return; }
    setState("sending"); setMsg(""); track("login_started");
    const sb = browserClient(); if (!sb) { setState("error"); setMsg("로그인 설정 전이에요."); return; }
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` } });
    if (error) { setState("error"); setMsg(error.status === 429 ? "메일을 너무 자주 요청했어요. 1분 뒤에 다시 해 주세요." : "메일을 보내지 못했어요. 주소를 확인해 주세요."); return; }
    setState("sent");
  }
  if (state === "sent") return (
    <div className="sent" role="status">
      <span className="eyebrow">보냈어요</span>
      <p className="sent-to">{email}</p>
      <p className="muted" style={{ margin: "6px 0 14px" }}>받은편지함에서 로그인 메일을 열고 링크를 눌러 주세요. 몇 분 안에 안 오면 스팸함도 봐 주세요. 링크는 한 번만 쓸 수 있어요.</p>
      <button className="linkbtn" onClick={() => setState("idle")}>다른 주소로 다시 받기</button>
    </div>
  );
  return (
    <form onSubmit={send} className="grid" style={{ marginTop: 28 }}>
      <label className="field"><span>이메일</span><input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" /></label>
      <label className="check"><input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} /><span><b>(필수) <Link href="/terms" target="_blank">이용약관</Link>과 <Link href="/privacy" target="_blank">개인정보 수집·이용</Link>에 동의해요</b><small>만 14세 이상만 가입할 수 있어요. 이메일은 로그인과 계정 안내에만 써요.</small></span></label>
      {msg ? <p className="err" role="alert" style={{ margin: 0 }}>{msg}</p> : null}
      <button className="btn btn-primary btn-block" disabled={state === "sending"}>{state === "sending" ? "보내는 중…" : "로그인 링크 받기"}</button>
    </form>
  );
}
