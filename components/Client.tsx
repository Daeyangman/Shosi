"use client";
import { useEffect, useState, createContext, useContext, useCallback } from "react";
import { usePathname } from "next/navigation";
import { track } from "./track";

/** 페이지 보기 이벤트와 서비스 워커 등록. */
export function Boot() {
  const path = usePathname();
  useEffect(() => { track("page_view"); }, [path]);
  useEffect(() => {
    if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("/sw.js").catch(() => {});
  }, []);
  return null;
}

const ToastCtx = createContext<(msg: string) => void>(() => {});
export const useToast = () => useContext(ToastCtx);
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [msg, setMsg] = useState("");
  const show = useCallback((m: string) => { setMsg(m); window.setTimeout(() => setMsg(""), 2400); }, []);
  return <ToastCtx.Provider value={show}>{children}{msg ? <div className="toast" role="status">{msg}</div> : null}</ToastCtx.Provider>;
}
