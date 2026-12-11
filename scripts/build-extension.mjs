// 크롬 확장(extension/dist)과 북마클릿 코드를 lib/extract.js 한 곳에서 만든다.
// 사용: SITE_URL=https://내도메인 npm run build:ext
import { readFileSync, writeFileSync, mkdirSync, copyFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const site = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
if (!/^https?:\/\/[a-z0-9.:-]+$/i.test(site)) throw new Error("SITE_URL은 https://도메인 형식이어야 해요");
const fn = readFileSync(join(root, "lib/extract.js"), "utf8")
  .replace(/^\/\*[\s\S]*?\*\/\s*/, "")
  .replace(/\nif \(typeof module[^\n]*\n?$/, "\n")
  .trim();

// 1) 북마클릿용 함수 본문 (웹앱의 /extension 페이지가 사이트 주소를 붙여 링크로 만든다)
const compact = fn.split("\n").map((l) => l.replace(/^\s+/, "").replace(/\s*\/\/ .*$/, "")).filter(Boolean).join("\n");
writeFileSync(join(root, "lib/bookmarklet.generated.ts"), `// 자동 생성 파일: scripts/build-extension.mjs\nexport const EXTRACT_SRC = ${JSON.stringify(compact)};\n`);

// 2) 크롬 확장 (Manifest V3). 권한: activeTab + scripting 뿐. 사용자가 아이콘을 누른 탭만 읽는다.
const dist = join(root, "extension/dist");
mkdirSync(dist, { recursive: true });
const host = new URL(site).origin;
writeFileSync(join(dist, "manifest.json"), JSON.stringify({
  manifest_version: 3, name: "쇼시: 직구 전 검사", version: "1.0.0",
  description: "보고 있는 직구 상품 페이지의 평점·후기를 쇼시 검사 화면으로 옮겨요. 누를 때만 읽어요.",
  action: { default_title: "이 상품 쇼시로 검사하기", default_icon: { 16: "icon16.png", 48: "icon48.png", 128: "icon128.png" } },
  icons: { 16: "icon16.png", 48: "icon48.png", 128: "icon128.png" },
  permissions: ["activeTab", "scripting"],
  background: { service_worker: "background.js" },
}, null, 2));
writeFileSync(join(dist, "background.js"), `// 쇼시 확장: 아이콘을 누르면 지금 탭에서 상품 정보를 읽어 쇼시 검사 화면을 새 탭으로 연다.
// 읽은 내용은 주소의 # 뒤에만 담겨 서버로 가지 않고, 사용자가 검사 화면에서 저장을 눌러야 보내진다.
const SITE = ${JSON.stringify(host)};
${fn}
function enc(o) {
  const bytes = new TextEncoder().encode(JSON.stringify(o));
  let s = ""; for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
}
chrome.action.onClicked.addListener(async (tab) => {
  if (!tab.id || !/^https:/.test(tab.url || "")) { chrome.tabs.create({ url: SITE + "/check" }); return; }
  try {
    const [res] = await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: shoshiExtract, args: [null, tab.url] });
    let d = res && res.result;
    if (d && d.reviews) d.reviews = d.reviews.slice(0, 80);
    let h = enc(d || { v: 1, url: tab.url });
    if (h.length > 60000) { d.reviews = d.reviews.slice(0, 20); h = enc(d); }
    chrome.tabs.create({ url: SITE + "/check#d=" + h, index: tab.index + 1 });
  } catch (e) {
    chrome.tabs.create({ url: SITE + "/check?url=" + encodeURIComponent(tab.url) });
  }
});
`);
// executeScript는 함수를 페이지 안에서 실행하므로 doc 인자가 없으면 document를 쓰게 한다.
const bg = readFileSync(join(dist, "background.js"), "utf8").replace("function shoshiExtract(doc, href) {", "function shoshiExtract(doc, href) {\n  doc = doc || document;");
writeFileSync(join(dist, "background.js"), bg);
for (const s of [16, 48, 128]) copyFileSync(join(root, `public/icons/icon-${s}.png`), join(dist, `icon${s}.png`));
console.log("확장:", dist, "· 사이트:", host);
