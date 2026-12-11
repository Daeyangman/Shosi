"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Tag } from "@/components/Tag";
import { ScoreChip } from "@/components/ScoreChip";
import { IAlert, IInfo, IPuzzle } from "@/components/Icons";
import { CATS, CAT_KEYS, KC_RELEVANT, RISK_LABEL, guessCategory, type CatKey, type RiskLevel } from "@/lib/categories";
import { analyzeKeywords, MAX_REVIEWS, splitReviews } from "@/lib/reviews";
import { score } from "@/lib/score";
import { platformOf } from "@/lib/platform";
import { track } from "@/components/track";

type Props = { initialUrl: string; initialTitle: string; risk: Record<CatKey, { level: RiskLevel; n: number; maxX: number }>; findings: Record<string, string[]>; canSave?: boolean };
const num = (s: string) => { const n = Number(String(s).replace(/[^0-9.]/g, "")); return s.trim() === "" || !isFinite(n) ? null : n; };

function decodeHash(): Record<string, unknown> | null {
  const m = location.hash.match(/^#d=([A-Za-z0-9_-]+)$/);
  if (!m) return null;
  try {
    const b64 = m[1].replace(/-/g, "+").replace(/_/g, "/");
    const bin = atob(b64 + "===".slice((b64.length + 3) % 4));
    return JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
  } catch { return null; }
}

export function CheckForm({ initialUrl, initialTitle, risk, findings, canSave = true }: Props) {
  const router = useRouter();
  const [f, setF] = useState({ url: initialUrl, title: initialTitle, price: "", rating: "", positiveRate: "", reviewCount: "", sellerPositive: "", reviewsText: "" });
  const [cat, setCat] = useState<CatKey>(initialTitle ? guessCategory(initialTitle) : "other");
  const [catTouched, setCatTouched] = useState(false);
  const [kc, setKc] = useState(false);
  const [recall, setRecall] = useState(false);
  const [listed, setListed] = useState(true);
  const [useAi, setUseAi] = useState(true);
  const [source, setSource] = useState<"web" | "extension" | "share">(initialUrl ? "share" : "web");
  const [prefilled, setPrefilled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    const d = decodeHash();
    if (!d) return;
    history.replaceState(null, "", location.pathname + location.search);
    const s = (v: unknown, n = 120) => (typeof v === "string" ? v.slice(0, n) : "");
    const n = (v: unknown) => (typeof v === "number" && isFinite(v) ? String(v) : "");
    const reviews = Array.isArray(d.reviews) ? (d.reviews as unknown[]).filter((x) => typeof x === "string").slice(0, MAX_REVIEWS).join("\n") : "";
    setF((o) => ({ ...o, url: s(d.url, 1000) || o.url, title: s(d.title) || o.title, price: n(d.price), rating: n(d.rating), reviewCount: n(d.reviewCount), sellerPositive: n(d.sellerPositive), reviewsText: reviews }));
    if (s(d.title)) setCat(guessCategory(s(d.title)));
    setSource("extension"); setPrefilled(true);
    track("ext_prefill", { reviews: reviews ? reviews.split("\n").length : 0 });
  }, []);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const v = e.target.value;
    setF((o) => ({ ...o, [k]: v }));
    if (k === "title" && !catTouched) setCat(guessCategory(v));
    if (!touched) { setTouched(true); track("check_started"); }
  };

  const plat = platformOf(f.url);
  const level = risk[cat].level;
  const rv = useMemo(() => analyzeKeywords(f.reviewsText), [f.reviewsText]);
  const reviewLines = useMemo(() => splitReviews(f.reviewsText).length, [f.reviewsText]);
  const s = score({ rating: num(f.rating), positive_rate: num(f.positiveRate), review_count: num(f.reviewCount), seller_positive: num(f.sellerPositive), kc_confirmed: kc, recall_match: recall }, rv.analyzed ? rv : null, level);
  const titleErr = touched && f.title.trim().length < 2;
  const ratingErr = num(f.rating) != null && num(f.rating)! > 5;
  const urlErr = f.url.trim() !== "" && !plat.host;
  const canSubmit = f.title.trim().length >= 2 && !ratingErr && !urlErr && !busy;

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    setTouched(true);
    if (!canSave) { setError("검사표 저장·공유는 준비 중이에요. 위 점수는 그대로 참고하세요."); return; }
    if (!canSubmit) { setError(f.title.trim().length < 2 ? "상품 이름을 적어 주세요." : "빨간색으로 표시된 칸을 고쳐 주세요."); return; }
    setBusy(true); setError("");
    try {
      const res = await fetch("/api/check", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...f, cat, kcConfirmed: kc, recallMatch: recall, listed, useAi, source }) });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || "잠시 뒤에 다시 시도해 주세요.");
      track("check_submitted", { verdict: j.verdict, listed, source });
      router.push(`/c/${j.slug}?new=1`);
    } catch (err) { setError(err instanceof Error ? err.message : "잠시 뒤에 다시 시도해 주세요."); setBusy(false); }
  }

  const riskText = { high: "높음: 이 카테고리에서 기준을 크게 넘은 공공 검사 결과가 있어요", mid: "보통: 이 카테고리에서 부적합 사례가 있었어요", low: "낮음: 공공 검사에서 큰 문제가 보고되지 않았어요" }[level];

  return (
    <form className="checkgrid" onSubmit={submit} noValidate>
      <div>
        <h1 className="h2">상품 검사하기</h1>
        <p className="lead" style={{ marginTop: 8 }}>채우는 동안 검사표 점수가 바로 바뀌어요. 모르는 칸은 비워 두셔도 돼요.</p>
        {prefilled ? <div className="callout" style={{ marginTop: 16, background: "var(--tag-soft)" }} role="status"><IPuzzle /><span>보던 페이지에서 가져온 정보예요. 숫자가 화면과 같은지 한 번만 확인해 주세요.</span></div> : null}

        <div style={{ marginTop: 28 }}>
          <div className="sect">
            <div className="sect-h"><b>1</b><h2 className="h3">어떤 상품인가요?</h2></div>
            <label className="field"><span>상품 링크</span>
              <input className="input" inputMode="url" type="url" placeholder="https://ko.aliexpress.com/item/…" value={f.url} onChange={set("url")} aria-invalid={urlErr} aria-describedby="url-h" />
              <span id="url-h" className={urlErr ? "err" : "hint"}>{urlErr ? "https로 시작하는 상품 주소를 넣어 주세요." : plat.name ? `${plat.name} 상품이에요` : "알리·테무·쉬인·쿠팡·네이버 주소를 알아봐요"}</span>
            </label>
            <label className="field"><span>상품 이름 <span aria-hidden="true" style={{ color: "var(--fail)" }}>*</span></span>
              <input className="input" placeholder="예: 어린이 물안경 김서림 방지" value={f.title} onChange={set("title")} aria-invalid={titleErr} aria-describedby="title-h" maxLength={120} required />
              {titleErr ? <span id="title-h" className="err">상품 이름을 두 글자 이상 적어 주세요.</span> : <span id="title-h" className="hint">이름으로 카테고리를 짐작해요</span>}
            </label>
            <label className="field"><span>카테고리</span>
              <select className="select" value={cat} onChange={(e) => { setCat(e.target.value as CatKey); setCatTouched(true); }}>
                {CAT_KEYS.map((k) => <option key={k} value={k}>{CATS[k]}</option>)}
              </select>
            </label>
            <div className={`risknote risk-${level}`}>
              {level === "low" ? <IInfo style={{ flex: "none", width: 20 }} /> : <IAlert style={{ flex: "none", width: 20 }} />}
              <div><p><b>공공 검사 위험 {RISK_LABEL[level]}</b> · {riskText.split(": ")[1]}</p>
                {findings[cat]?.length ? <ul style={{ margin: "6px 0 0", paddingLeft: 18, color: "var(--ink-2)" }}>{findings[cat].map((x) => <li key={x}>{x}</li>)}</ul> : null}
              </div>
            </div>
          </div>

          <div className="sect">
            <div className="sect-h"><b>2</b><h2 className="h3">상품 페이지의 숫자</h2></div>
            <div className="row2">
              <label className="field"><span>평점 (5점 만점)</span><input className="input num" inputMode="decimal" placeholder="4.7" value={f.rating} onChange={set("rating")} aria-invalid={ratingErr} />{ratingErr ? <span className="err">5 이하로 적어 주세요.</span> : null}</label>
              <label className="field"><span>후기 수</span><input className="input num" inputMode="numeric" placeholder="1,240" value={f.reviewCount} onChange={set("reviewCount")} /></label>
              <label className="field"><span>판매자 긍정 평가 %</span><input className="input num" inputMode="decimal" placeholder="97.5" value={f.sellerPositive} onChange={set("sellerPositive")} /></label>
              <label className="field"><span>가격 (원)</span><input className="input num" inputMode="numeric" placeholder="12,900" value={f.price} onChange={set("price")} /></label>
            </div>
            <label className="field"><span>평점 대신 긍정률만 보이면 %</span><input className="input num" inputMode="decimal" placeholder="예: 96 (평점을 적으면 비워 두세요)" value={f.positiveRate} onChange={set("positiveRate")} /></label>
          </div>

          <div className="sect">
            <div className="sect-h"><b>3</b><h2 className="h3">구매 후기 붙여 넣기</h2></div>
            <p className="small" style={{ margin: 0 }}>후기를 한 줄에 하나씩 붙여 넣으면 결함 후기를 세요. 많을수록 점수가 정확해져요. 원문은 계산에만 쓰고 저장하지 않아요.</p>
            <label className="field"><span className="sr">후기</span>
              <textarea className="textarea" placeholder={"냄새가 너무 심해요\n일주일 만에 끈이 끊어졌어요\n아이가 잘 써요"} value={f.reviewsText} onChange={set("reviewsText")} />
            </label>
            <div className="meta">
              <span className="pill num">후기 {reviewLines}개</span>
              {rv.analyzed ? <span className="pill num">결함 후기 {rv.defect_reviews}개 ({Math.round((rv.defect_reviews / rv.analyzed) * 100)}%)</span> : null}
              {reviewLines > 0 && reviewLines < 20 ? <span className="pill" style={{ color: "var(--cond)" }}>20개 이상이면 더 정확해요</span> : null}
            </div>
            <label className="check"><input type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} /><span><b>후기 문장까지 읽기</b><small>"냄새 안 나요" 같은 부정 표현까지 구분해요. 켜면 저장할 때 후기를 Anthropic의 Claude로 보내 한 번 더 세요.</small></span></label>
          </div>

          <div className="sect">
            <div className="sect-h"><b>4</b><h2 className="h3">안전 확인</h2></div>
            <label className="check"><input type="checkbox" checked={kc} onChange={(e) => setKc(e.target.checked)} /><span><b>KC 인증 표시를 확인했어요</b><small>{KC_RELEVANT.has(cat) ? "이 카테고리는 KC 인증 대상이에요. 상품 사진이나 설명에 KC 마크와 인증번호가 있는지 보세요." : "인증번호가 보이면 체크하세요."}</small></span></label>
            <label className="check"><input type="checkbox" checked={recall} onChange={(e) => setRecall(e.target.checked)} /><span><b>리콜·판매 차단 목록에 있어요</b><small><a href="https://www.consumer.go.kr" target="_blank" rel="noopener noreferrer">소비자24</a>에서 상품명으로 찾아볼 수 있어요. 있으면 0점이 돼요.</small></span></label>
          </div>

          <div className="sect">
            <label className="check"><input type="checkbox" checked={listed} onChange={(e) => setListed(e.target.checked)} /><span><b>검사된 상품 목록에 공유하기</b><small>상품 이름·점수·링크만 공개돼요. 언제든 내 검사에서 내릴 수 있어요.</small></span></label>
            <p className="small" style={{ margin: 0 }}>검사하면 <Link href="/terms">이용약관</Link>에 동의하는 것으로 봐요. 로그인하면 내 검사에 저장돼요.</p>
          </div>
        </div>
      </div>

      <aside className="checkside" aria-label="실시간 검사표">
        <Tag title={f.title} total={s.total} verdict={s.verdict} parts={s.parts} platform={plat.name || undefined} cat={`${CATS[cat]} · 위험 ${RISK_LABEL[level]}`} thin={s.thin} live />
        {error ? <p className="err" role="alert" style={{ marginTop: 16 }}>{error}</p> : null}
        {canSave ? <button className="btn btn-primary btn-block" type="submit" style={{ marginTop: 18 }} disabled={busy} aria-busy={busy}>{busy ? "검사표 만드는 중…" : "검사표 저장하고 공유하기"}</button>
          : <p className="callout" style={{ marginTop: 18 }} role="note"><IInfo /><span>점수는 입력하는 대로 바로 계산돼요. 검사표 저장·공유 링크는 준비 중이에요.</span></p>}
        <p className="small" style={{ textAlign: "center" }}>점수는 참고용이에요. <Link href="/how">계산 방법 보기</Link></p>
      </aside>

      <div className="livebar" aria-hidden="false">
        <ScoreChip total={s.total} verdict={s.verdict} />
        <div style={{ flex: 1, lineHeight: 1.3 }}><b style={{ fontSize: 15 }}>지금 {s.total}점 · {s.verdict}</b><div className="small">{s.thin ? "후기를 더 넣으면 정확해져요" : "후기 근거 충분"}</div></div>
        {canSave ? <button className="btn btn-primary btn-sm" type="submit" disabled={busy}>{busy ? "저장 중…" : "저장"}</button> : <span className="pill">저장 준비 중</span>}
      </div>
    </form>
  );
}
