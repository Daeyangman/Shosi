export function safeHttpsUrl(u: unknown): string {
  const s = String(u ?? "").trim();
  if (!/^https:\/\/[^\s"'<>]+$/i.test(s) || s.length > 1000) return "";
  try { const x = new URL(s); return x.protocol === "https:" ? x.toString() : ""; } catch { return ""; }
}
export type Platform = { name: string; pid: string; host: string };
export function platformOf(raw: unknown): Platform {
  const u = safeHttpsUrl(raw);
  if (!u) return { name: "", pid: "", host: "" };
  const host = new URL(u).hostname.replace(/^www\./, "");
  let m: RegExpMatchArray | null;
  if (/(^|\.)aliexpress\./i.test(host)) { m = u.match(/\/item\/(\d+)/); return { name: "알리익스프레스", pid: m ? "ali-" + m[1] : "", host }; }
  if (/(^|\.)temu\.com$/i.test(host)) { m = u.match(/-g-(\d+)\.html/) || u.match(/goods_id=(\d+)/); return { name: "테무", pid: m ? "temu-" + m[1] : "", host }; }
  if (/(^|\.)shein\./i.test(host)) { m = u.match(/-p-(\d+)/); return { name: "쉬인", pid: m ? "shein-" + m[1] : "", host }; }
  if (/(^|\.)coupang\.com$/i.test(host)) { m = u.match(/\/products\/(\d+)/); return { name: "쿠팡", pid: m ? "cp-" + m[1] : "", host }; }
  if (/(smartstore|brand)\.naver\.com$/i.test(host)) { m = u.match(/\/products\/(\d+)/); return { name: "네이버", pid: m ? "nv-" + m[1] : "", host }; }
  return { name: host, pid: "", host };
}
/** 공유용으로 추적 파라미터를 뺀 상품 주소 */
export function canonicalProductUrl(raw: unknown): string {
  const u = safeHttpsUrl(raw);
  if (!u) return "";
  const x = new URL(u);
  x.hash = "";
  const keep = new URLSearchParams();
  for (const k of ["goods_id", "id"]) { const v = x.searchParams.get(k); if (v) keep.set(k, v); }
  x.search = keep.toString() ? "?" + keep.toString() : "";
  return x.toString();
}
