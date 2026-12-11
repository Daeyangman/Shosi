import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "쇼시: 직구 전 검사", short_name: "쇼시", description: "직구 상품을 사기 전에 공공 검사와 후기로 점수를 매겨요.",
    start_url: "/?source=pwa", scope: "/", display: "standalone", background_color: "#ffffff", theme_color: "#ffd400", lang: "ko",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    // 안드로이드 공유 메뉴에서 '쇼시'를 고르면 /share로 링크가 들어온다
    share_target: { action: "/share", method: "GET", params: { title: "title", text: "text", url: "url" } },
  } as MetadataRoute.Manifest;
}
