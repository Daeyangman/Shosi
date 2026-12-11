/** OG 이미지용 한글 글꼴. Workers에는 파일 시스템이 없어서 같은 사이트의 정적 파일을 가져온다. */
let cached: ArrayBuffer | null = null;
export async function ogFont(req: Request): Promise<ArrayBuffer | null> {
  if (cached) return cached;
  try {
    const r = await fetch(new URL("/fonts/Pretendard-ExtraBold.otf", req.url));
    if (!r.ok) return null;
    cached = await r.arrayBuffer();
    return cached;
  } catch { return null; }
}
