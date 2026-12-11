import { handle, json, fail, readJson, limited } from "@/lib/http";
import { createCheck } from "@/lib/checkService";
import { getViewer } from "@/lib/supabase/server";

export const POST = handle(async (req) => {
  if (await limited(req, "check", 3600, 30)) return fail("검사를 너무 많이 했어요. 한 시간 뒤에 다시 해 주세요.", 429);
  const body = await readJson(req, 160_000);
  const viewer = await getViewer().catch(() => null);
  const r = await createCheck(body, viewer?.id || null);
  if (!r.ok) return fail(r.error, 400);
  return json({ slug: r.slug, total: r.total, verdict: r.verdict, note: r.note }, 201);
});
