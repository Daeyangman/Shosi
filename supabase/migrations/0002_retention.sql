-- 개인정보처리방침의 보유 기간을 지키는 정리 함수.
-- 요청 제한 기록(IP 해시)은 하루, 익명 이용 기록은 1년이 지나면 지워요.
create or replace function public.purge_expired() returns void
language sql security definer set search_path = public as $$
  delete from public.rate_limits where window_start < now() - interval '1 day';
  delete from public.events where created_at < now() - interval '1 year';
$$;
revoke all on function public.purge_expired() from public, anon, authenticated;

-- 매일 자동으로 돌리려면 Supabase 대시보드 Database > Extensions 에서 pg_cron 을 켠 뒤
-- SQL Editor 에서 아래 한 줄을 실행하세요(이 파일에서는 켜지 않아요).
-- select cron.schedule('shoshi-purge', '17 3 * * *', $$select public.purge_expired()$$);
