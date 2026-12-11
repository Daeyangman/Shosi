export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseService: process.env.SUPABASE_SERVICE_ROLE_KEY || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  anthropicModel: process.env.SHOSHI_MODEL || "claude-haiku-5-5",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  ipSalt: process.env.SHOSHI_IP_SALT || (process.env.SUPABASE_SERVICE_ROLE_KEY ? "k:" + process.env.SUPABASE_SERVICE_ROLE_KEY.slice(-24) : "dev-salt"),
  allowMemory: process.env.SHOSHI_ALLOW_MEMORY === "1" || process.env.NODE_ENV !== "production",
};
export const hasDb = () => !!(env.supabaseUrl && env.supabaseService);
export const hasAuth = () => !!(env.supabaseUrl && env.supabaseAnon);
