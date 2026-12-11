-- 쇼시 초기 스키마. Supabase SQL Editor에 그대로 붙여 넣어 실행하세요.
-- 원칙: 모든 쓰기는 서버(서비스 역할 키)만 한다. 브라우저(anon, authenticated)는 공개된 것만 읽는다.


create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'user' check (role in ('user','admin')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create table if not exists public.checks (
  slug text primary key check (slug ~ '^[a-z0-9]{6,16}$'),
  user_id uuid references auth.users(id) on delete set null,
  title text not null check (char_length(title) between 2 and 120),
  url text not null default '' check (url = '' or url like 'https://%'),
  platform text not null default '',
  pid text not null default '',
  cat text not null,
  price integer,
  signals jsonb not null default '{}',
  reviews jsonb not null default '{}',   -- 집계만. 후기 원문은 저장하지 않는다.
  parts jsonb not null default '{}',
  total smallint not null check (total between 0 and 100),
  verdict text not null check (verdict in ('통과','조건부','제외')),
  level text not null check (level in ('low','mid','high')),
  thin boolean not null default true,
  source text not null default 'web',
  listed boolean not null default false,
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  report_count integer not null default 0,
  created_at timestamptz not null default now()
);
create index if not exists checks_list_idx on public.checks (listed, status, total desc, created_at desc);
create index if not exists checks_user_idx on public.checks (user_id, created_at desc);
create index if not exists checks_pid_idx on public.checks (pid) where pid <> '';

create table if not exists public.products (
  id text primary key,
  title text not null,
  url text not null default '',
  affiliate_url text,
  platform text not null default '',
  pid text not null default '',
  cat text not null,
  price integer,
  signals jsonb not null default '{}',
  reviews jsonb not null default '{}',
  parts jsonb not null default '{}',
  total smallint not null,
  verdict text not null,
  level text not null,
  thin boolean not null default true,
  status text not null default 'visible' check (status in ('visible','hidden','removed')),
  generated_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists public.reports (
  id bigserial primary key,
  slug text not null references public.checks(slug) on delete cascade,
  reason text not null check (reason in ('wrong','spam','rights','privacy','other')),
  detail text not null default '' check (char_length(detail) <= 500),
  reporter text not null,            -- 로그인 사용자 id 또는 IP 해시(원문 IP는 저장하지 않음)
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  resolved_by uuid,
  resolved_at timestamptz,
  note text not null default '',
  created_at timestamptz not null default now(),
  unique (slug, reporter)
);

create table if not exists public.moderation_log (
  id bigserial primary key,
  slug text not null,
  action text not null,
  admin_id uuid,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.events (
  id bigserial primary key,
  name text not null,
  anon_id text not null,
  user_id uuid,
  path text not null default '',
  props jsonb not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists events_name_time on public.events (name, created_at desc);

create table if not exists public.rate_limits (
  key text not null,
  window_start timestamptz not null,
  count integer not null default 0,
  primary key (key, window_start)
);

create or replace function public.hit_rate_limit(p_key text, p_window_seconds int, p_max int) returns boolean
language plpgsql security definer set search_path = public as $$
declare w timestamptz := to_timestamp(floor(extract(epoch from now()) / p_window_seconds) * p_window_seconds);
        c integer;
begin
  insert into public.rate_limits (key, window_start, count) values (p_key, w, 1)
  on conflict (key, window_start) do update set count = public.rate_limits.count + 1
  returning count into c;
  if random() < 0.01 then delete from public.rate_limits where window_start < now() - interval '1 day'; end if;
  return c <= p_max;
end $$;

create or replace function public.register_report(p_slug text, p_reason text, p_detail text, p_reporter text) returns text
language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not exists (select 1 from public.checks where slug = p_slug and status <> 'removed') then return 'missing'; end if;
  insert into public.reports (slug, reason, detail, reporter) values (p_slug, p_reason, left(p_detail, 500), p_reporter)
  on conflict (slug, reporter) do nothing;
  if not found then return 'dup'; end if;
  update public.checks set report_count = report_count + 1 where slug = p_slug returning report_count into n;
  if n >= 3 then update public.checks set status = 'hidden' where slug = p_slug and status = 'visible'; end if;
  return 'ok';
end $$;

create or replace function public.moderate_check(p_slug text, p_action text, p_admin uuid, p_note text) returns boolean
language plpgsql security definer set search_path = public as $$
begin
  if p_action = 'hide' then update public.checks set status = 'hidden' where slug = p_slug;
  elsif p_action = 'restore' then update public.checks set status = 'visible', report_count = 0 where slug = p_slug;
  elsif p_action = 'remove' then update public.checks set status = 'removed', listed = false where slug = p_slug;
  elsif p_action <> 'dismiss' then raise exception 'bad action';
  end if;
  if not found and p_action <> 'dismiss' then return false; end if;
  update public.reports set status = case when p_action in ('dismiss','restore') then 'dismissed' else 'actioned' end,
         resolved_by = p_admin, resolved_at = now(), note = left(p_note, 300)
   where slug = p_slug and status = 'open';
  insert into public.moderation_log (slug, action, admin_id, note) values (p_slug, p_action, p_admin, left(p_note, 300));
  return true;
end $$;

-- 행 수준 보안
alter table public.profiles enable row level security;
alter table public.checks enable row level security;
alter table public.products enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_log enable row level security;
alter table public.events enable row level security;
alter table public.rate_limits enable row level security;

drop policy if exists profiles_self on public.profiles;
create policy profiles_self on public.profiles for select using (id = auth.uid() or public.is_admin());
drop policy if exists checks_read on public.checks;
create policy checks_read on public.checks for select using (status = 'visible' or user_id = auth.uid() or public.is_admin());
drop policy if exists products_read on public.products;
create policy products_read on public.products for select using (status = 'visible' or public.is_admin());
drop policy if exists reports_admin on public.reports;
create policy reports_admin on public.reports for select using (public.is_admin());
drop policy if exists modlog_admin on public.moderation_log;
create policy modlog_admin on public.moderation_log for select using (public.is_admin());
-- events, rate_limits: 정책 없음 = 브라우저에서 접근 불가

revoke execute on function public.hit_rate_limit(text,int,int) from public, anon, authenticated;
revoke execute on function public.register_report(text,text,text,text) from public, anon, authenticated;
revoke execute on function public.moderate_check(text,text,uuid,text) from public, anon, authenticated;
