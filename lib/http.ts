import { NextResponse } from "next/server";
import { StorageUnavailable } from "./repo";
import { clientIp, hashIp, hit } from "./ratelimit";
import { env } from "./env";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status, headers: { "cache-control": "no-store" } });
export const fail = (error: string, status: number) => json({ error }, status);

/** 같은 출처에서 온 요청인지 확인(CSRF 방지). 브라우저가 Origin을 안 보내면 Sec-Fetch-Site로 본다. */
export function sameOrigin(req: Request): boolean {
  const origin = req.headers.get("origin");
  if (origin) {
    try {
      const o = new URL(origin).host;
      const allowed = new Set([new URL(req.url).host, req.headers.get("host") || "", new URL(env.siteUrl).host].filter(Boolean));
      return allowed.has(o);
    } catch { return false; }
  }
  const sfs = req.headers.get("sec-fetch-site");
  return !sfs || sfs === "same-origin" || sfs === "none";
}

export async function readJson(req: Request, maxBytes = 200_000): Promise<unknown> {
  const text = await req.text();
  if (text.length > maxBytes) throw new TooLarge();
  return JSON.parse(text || "{}");
}
export class TooLarge extends Error {}

export async function limited(req: Request, bucket: string, windowSec: number, max: number): Promise<boolean> {
  const key = `${bucket}:${await hashIp(clientIp(req), env.ipSalt)}`;
  return !(await hit(key, windowSec, max));
}

/** 라우트 공통 오류 처리: 사용자에게는 짧은 한국어 문장만, 자세한 내용은 서버 로그에만. */
export function handle(fn: (req: Request) => Promise<Response>) {
  return async (req: Request) => {
    try {
      if (req.method !== "GET" && !sameOrigin(req)) return fail("다른 사이트에서 온 요청은 받지 않아요.", 403);
      return await fn(req);
    } catch (e) {
      if (e instanceof TooLarge) return fail("보낸 내용이 너무 길어요. 후기를 줄여 주세요.", 413);
      if (e instanceof SyntaxError) return fail("요청 형식이 올바르지 않아요.", 400);
      if (e instanceof StorageUnavailable) return fail("저장소 연결 전이라 지금은 저장할 수 없어요.", 503);
      console.error("[shoshi]", e);
      return fail("잠시 문제가 생겼어요. 조금 뒤에 다시 시도해 주세요.", 500);
    }
  };
}
