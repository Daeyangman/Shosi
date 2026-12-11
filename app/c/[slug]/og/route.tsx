import { ImageResponse } from "next/og";
import { getCheck } from "@/lib/repo";
import { CATS } from "@/lib/categories";
import { ogFont } from "@/lib/og";

const COLOR: Record<string, string> = { 통과: "#0a6b3a", 조건부: "#8a4b00", 제외: "#b3141d" };

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const c = /^[a-z0-9-]{6,48}$/.test(slug) ? await getCheck(slug).catch(() => null) : null;
  const font = await ogFont(req);
  const title = c && c.status === "visible" ? c.title : "쇼시 검사표";
  const total = c && c.status === "visible" ? c.total : 0;
  const verdict = c && c.status === "visible" ? c.verdict : "";
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#111", padding: 48, fontFamily: "Pre" }}>
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#FFD400", borderRadius: 36, padding: "48px 56px", color: "#111" }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30 }}><span>쇼시 검사표</span><span>{c ? `${c.platform} · ${CATS[c.cat]}` : "직구 전 3분 검사"}</span></div>
          <div style={{ display: "flex", fontSize: 58, lineHeight: 1.2, marginTop: 30, maxHeight: 150, overflow: "hidden" }}>{title}</div>
          <div style={{ display: "flex", alignItems: "flex-end", marginTop: "auto", gap: 36 }}>
            {c ? <div style={{ display: "flex", alignItems: "flex-end", fontSize: 180, lineHeight: 0.9, letterSpacing: -8 }}>{total}<span style={{ fontSize: 44, marginLeft: 12, marginBottom: 14 }}>/100</span></div> : null}
            {verdict ? <div style={{ display: "flex", fontSize: 64, color: COLOR[verdict], border: `8px solid ${COLOR[verdict]}`, borderRadius: 20, padding: "4px 26px", transform: "rotate(-4deg)", marginBottom: 18, background: "rgba(255,255,255,.55)" }}>{verdict}</div> : null}
          </div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts: font ? [{ name: "Pre", data: font, weight: 800 }] : [], headers: { "cache-control": "public, max-age=600" } },
  );
}
