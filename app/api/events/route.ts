import { handle, json, readJson, limited } from "@/lib/http";
import { EventInput } from "@/lib/validate";
import { insertEvent } from "@/lib/repo";

/** 분석 이벤트. 실패해도 사용자 화면에는 영향 없게 항상 204. */
export const POST = handle(async (req) => {
  if (await limited(req, "ev", 60, 120)) return new Response(null, { status: 204 });
  const p = EventInput.safeParse(await readJson(req, 4000).catch(() => null));
  if (p.success) await insertEvent({ name: p.data.name, anon_id: p.data.anon, user_id: null, path: p.data.path, props: p.data.props }).catch(() => {});
  return new Response(null, { status: 204 });
});
export const GET = () => json({ ok: true });
