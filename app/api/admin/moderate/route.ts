import { handle, json, fail, readJson } from "@/lib/http";
import { ModerateInput } from "@/lib/validate";
import { moderate } from "@/lib/repo";
import { requireAdmin } from "@/lib/auth";

export const POST = handle(async (req) => {
  const { viewer, res } = await requireAdmin(); if (res) return res;
  const p = ModerateInput.safeParse(await readJson(req, 2000));
  if (!p.success) return fail("요청을 확인해 주세요.", 400);
  const ok = await moderate(p.data.slug, p.data.action, viewer!.id, p.data.note);
  return ok ? json({ ok }) : fail("검사표를 찾지 못했어요.", 404);
});
