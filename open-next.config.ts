import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// 캐시 저장소(R2/KV)는 쓰지 않아요. 홈·목록 등은 매 요청 렌더(force-dynamic)라 증분 캐시가 필요 없어요.
export default defineCloudflareConfig({});
