import { handle, json, fail, readJson, limited } from "@/lib/http";
import { ReportInput } from "@/lib/validate";
import { addReport } from "@/lib/repo";
import { clientIp, hashIp } from "@/lib/ratelimit";
import { env } from "@/lib/env";
import { getViewer } from "@/lib/supabase/server";

export const POST = handle(async (req) => {
  if (await limited(req, "report", 3600, 20)) return fail("신고가 너무 많아요. 잠시 뒤에 다시 해 주세요.", 429);
  const p = ReportInput.safeParse(await readJson(req, 4000));
  if (!p.success) return fail("신고 내용을 확인해 주세요.", 400);
  const viewer = await getViewer().catch(() => null);
  const reporter = viewer ? `u:${viewer.id}` : `ip:${await hashIp(clientIp(req), env.ipSalt)}`;
  const r = await addReport(p.data.slug, p.data.reason, p.data.detail, reporter);
  if (r === "missing") return fail("검사표를 찾지 못했어요.", 404);
  return json({ ok: true, duplicate: r === "dup" });
});
