import { z } from "zod";
import { handle, json, fail, readJson } from "@/lib/http";
import { setListed } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
const In = z.object({ slug: z.string().regex(/^[a-z0-9]{6,16}$/), listed: z.boolean() });
export const POST = handle(async (req) => {
  const { viewer, res } = await requireUser(); if (res) return res;
  const p = In.safeParse(await readJson(req, 1000));
  if (!p.success) return fail("요청을 확인해 주세요.", 400);
  return (await setListed(p.data.slug, viewer!.id, p.data.listed)) ? json({ ok: true }) : fail("내 검사가 아니에요.", 404);
});
