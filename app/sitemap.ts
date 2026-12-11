import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
import { listPublic } from "@/lib/repo";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = env.siteUrl;
  const fixed = ["", "/check", "/list", "/radar", "/how", "/extension", "/terms", "/privacy"].map((p) => ({ url: base + p, changeFrequency: "weekly" as const }));
  const checks = (await listPublic({ limit: 200 }).catch(() => [])).map((c) => ({ url: `${base}/c/${c.slug}`, lastModified: c.created_at }));
  return [...fixed, ...checks];
}
