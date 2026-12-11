// 서버 전용 키는 대시보드에서 SUPABASE_ROLE_KEY라는 이름으로 넣어도 읽어요.
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ROLE_KEY || "";
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  supabaseAnon: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "",
  supabaseService: serviceKey,
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  anthropicModel: process.env.SHOSHI_MODEL || "claude-haiku-5-5",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, ""),
  ipSalt: process.env.SHOSHI_IP_SALT || (serviceKey ? "k:" + serviceKey.slice(-24) : "dev-salt"),
  allowMemory: process.env.SHOSHI_ALLOW_MEMORY === "1" || process.env.NODE_ENV !== "production",
};
export const hasDb = () => !!(env.supabaseUrl && env.supabaseService);
export const hasAuth = () => !!(env.supabaseUrl && env.supabaseAnon);
