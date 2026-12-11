-- 보안 점검(Supabase advisor) 반영.
-- 1) 가입 트리거 함수는 트리거로만 돌면 되므로 API에서 부를 수 없게 막아요.
-- 2) is_admin()은 RLS 정책에서만 쓰므로 API로 노출되지 않는 private 스키마로 옮겨요.
revoke execute on function public.handle_new_user() from public, anon, authenticated;

create schema if not exists private;
grant usage on schema private to anon, authenticated;

create or replace function private.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;
revoke execute on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated;

drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select using (id = auth.uid() or private.is_admin());
drop policy if exists checks_read on public.checks;
create policy checks_read on public.checks for select using (status = 'visible' or user_id = auth.uid() or private.is_admin());
drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (status = 'visible' or private.is_admin());
drop policy if exists reports_admin on public.reports;
create policy reports_admin on public.reports for select using (private.is_admin());
drop policy if exists modlog_admin on public.moderation_log;
create policy modlog_admin on public.moderation_log for select using (private.is_admin());

drop function if exists public.is_admin();
