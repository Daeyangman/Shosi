"use client";
/** 간단한 분석 이벤트. 쿠키 없이 기기별 익명 아이디(localStorage)만 쓰고, 개인 식별 정보는 보내지 않는다. */
export function anonId(): string {
  try {
    let a = localStorage.getItem("shoshi_anon");
    if (!a || !/^[a-z0-9]{8,32}$/.test(a)) { a = Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join(""); localStorage.setItem("shoshi_anon", a); }
    return a;
  } catch { return "anonymous0"; }
}
export function track(name: string, props: Record<string, string | number | boolean> = {}) {
  try {
    if (navigator.doNotTrack === "1") return;
    const body = JSON.stringify({ name, anon: anonId(), path: location.pathname.slice(0, 200), props });
    if (!navigator.sendBeacon?.("/api/events", new Blob([body], { type: "application/json" }))) fetch("/api/events", { method: "POST", body, keepalive: true, headers: { "content-type": "application/json" } });
  } catch { /* 분석 실패는 무시 */ }
}
