import { NextResponse } from "next/server";
import { serverClient } from "@/lib/supabase/server";
import { sameOrigin } from "@/lib/http";
export async function POST(req: Request) {
  if (!sameOrigin(req)) return new NextResponse(null, { status: 403 });
  await (await serverClient())?.auth.signOut().catch(() => {});
  return NextResponse.redirect(new URL("/", req.url), 303);
}
