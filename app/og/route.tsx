import { ImageResponse } from "next/og";
import { ogFont } from "@/lib/og";
import { TOTAL_FAILED, TOTAL_TESTED } from "@/lib/categories";

export async function GET(req: Request) {
  const font = await ogFont(req);
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FFD400", padding: "64px 72px", color: "#111", fontFamily: "Pre" }}>
        <div style={{ display: "flex", fontSize: 40 }}>쇼시</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 96, lineHeight: 1.1, letterSpacing: -3 }}>직구하기 전에,</div>
          <div style={{ display: "flex", fontSize: 96, lineHeight: 1.1, letterSpacing: -3 }}>3분만 검사하세요</div>
        </div>
        <div style={{ display: "flex", fontSize: 32 }}>{`직구 상품 ${TOTAL_TESTED}개 중 ${TOTAL_FAILED}개 부적합 · 공공 검사와 후기로 점수 매기기`}</div>
      </div>
    ),
    { width: 1200, height: 630, fonts: font ? [{ name: "Pre", data: font, weight: 800 }] : [], headers: { "cache-control": "public, max-age=86400" } },
  );
}
