import { z } from "zod";
import { handle, json, fail, readJson } from "@/lib/http";
import { deleteAccountData } from "@/lib/repo";
import { requireUser } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
const In = z.object({ confirm: z.literal("탈퇴") });
export const POST = handle(async (req) => {
  const { viewer, res } = await requireUser(); if (res) return res;
  if (!In.safeParse(await readJson(req, 500)).success) return fail("'탈퇴'라고 적어 주세요.", 400);
  await deleteAccountData(viewer!.id);
  await (await serverClient())?.auth.signOut().catch(() => {});
  return json({ ok: true });
});
