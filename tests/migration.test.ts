import { describe, it, expect, beforeAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import fs from "node:fs";

// Supabase가 제공하는 auth 스키마와 역할을 흉내 낸 뒤 실제 마이그레이션을 실행한다.
const STUB = `
create schema if not exists auth;
create table auth.users (id uuid primary key, email text);
create or replace function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
do $$ begin create role anon; exception when duplicate_object then null; end $$;
do $$ begin create role authenticated; exception when duplicate_object then null; end $$;
grant usage on schema public, auth to anon, authenticated;
`;
const U1 = "11111111-1111-1111-1111-111111111111", U2 = "22222222-2222-2222-2222-222222222222";
let db: PGlite;
const ins = (slug: string, user: string | null, status = "visible", listed = true) =>
  db.query(`insert into public.checks (slug,user_id,title,cat,total,verdict,level,status,listed) values ($1,$2,'테스트 상품','home',80,'통과','low',$3,$4)`, [slug, user, status, listed]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(STUB);
  for (const f of fs.readdirSync("supabase/migrations").filter((x) => x.endsWith(".sql")).sort()) await db.exec(fs.readFileSync(`supabase/migrations/${f}`, "utf8"));
  await db.exec(`grant select on all tables in schema public to anon, authenticated;`);
  await db.query(`insert into auth.users (id,email) values ($1,'a@x.kr'),($2,'b@x.kr')`, [U1, U2]);
});

describe("supabase migration", () => {
  it("creates profile on signup", async () => {
    const r = await db.query<{ n: number }>(`select count(*)::int n from public.profiles`);
    expect(r.rows[0].n).toBe(2);
  });
  it("rejects bad slug and non-https url", async () => {
    await expect(ins("BAD SLUG", null)).rejects.toThrow();
    await expect(db.query(`insert into public.checks (slug,title,cat,total,verdict,level,url) values ('abcdef12','t1','home',1,'제외','low','http://x')`)).rejects.toThrow();
  });
  it("rate limit function counts per window", async () => {
    const out: boolean[] = [];
    for (let i = 0; i < 4; i++) out.push((await db.query<{ ok: boolean }>(`select public.hit_rate_limit('k1', 60, 3) ok`)).rows[0].ok);
    expect(out).toEqual([true, true, true, false]);
  });
  it("reports dedupe and auto-hide at 3", async () => {
    await ins("rep00001", null);
    const call = (who: string) => db.query<{ r: string }>(`select public.register_report('rep00001','spam','',$1) r`, [who]).then((x) => x.rows[0].r);
    expect(await call("a")).toBe("ok");
    expect(await call("a")).toBe("dup");
    await call("b"); await call("c");
    const s = await db.query<{ status: string; report_count: number }>(`select status, report_count from public.checks where slug='rep00001'`);
    expect(s.rows[0]).toEqual({ status: "hidden", report_count: 3 });
    expect((await db.query<{ r: string }>(`select public.register_report('nope0001','spam','','a') r`)).rows[0].r).toBe("missing");
    expect((await db.query<{ ok: boolean }>(`select public.moderate_check('rep00001','restore',null,'ok') ok`)).rows[0].ok).toBe(true);
    const r2 = await db.query<{ n: number }>(`select count(*)::int n from public.reports where slug='rep00001' and status='open'`);
    expect(r2.rows[0].n).toBe(0);
  });
  it("RLS: anon sees only visible checks, owner sees own hidden", async () => {
    await ins("vis00001", U1); await ins("hid00001", U1, "hidden");
    await db.exec(`set role anon; select set_config('request.jwt.claim.sub','',false);`);
    const a = await db.query<{ slug: string }>(`select slug from public.checks where slug in ('vis00001','hid00001')`);
    expect(a.rows.map((r) => r.slug)).toEqual(["vis00001"]);
    const ev = await db.query<{ n: number }>(`select count(*)::int n from public.events`);
    expect(ev.rows[0].n).toBe(0);
    await db.exec(`reset role; set role authenticated; select set_config('request.jwt.claim.sub','${U1}',false);`);
    const b = await db.query<{ slug: string }>(`select slug from public.checks where slug in ('vis00001','hid00001') order by slug`);
    expect(b.rows.map((r) => r.slug)).toEqual(["hid00001", "vis00001"]);
    await db.exec(`select set_config('request.jwt.claim.sub','${U2}',false);`);
    const c = await db.query<{ slug: string }>(`select slug from public.checks where slug in ('vis00001','hid00001')`);
    expect(c.rows.map((r) => r.slug)).toEqual(["vis00001"]);
    await expect(db.query(`insert into public.checks (slug,title,cat,total,verdict,level) values ('w0000001','t1','home',1,'제외','low')`)).rejects.toThrow();
    await db.exec(`reset role;`);
  });
  it("purges expired rate-limit and analytics rows", async () => {
    await db.exec(`insert into public.rate_limits (key, window_start, count) values ('old', now() - interval '2 days', 1), ('new', now(), 1);
      insert into public.events (name, anon_id, created_at) values ('page_view','a', now() - interval '400 days'), ('page_view','b', now());`);
    await db.exec(`select public.purge_expired();`);
    expect((await db.query<{ key: string }>(`select key from public.rate_limits where key in ('old','new') order by key`)).rows.map((r) => r.key)).toEqual(["new"]);
    expect((await db.query<{ anon_id: string }>(`select anon_id from public.events where anon_id in ('a','b')`)).rows.map((r) => r.anon_id)).toEqual(["b"]);
  });
});
