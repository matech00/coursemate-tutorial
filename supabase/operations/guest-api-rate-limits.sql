-- Applied to the CourseMate Supabase project as migration:
-- add_durable_guest_api_rate_limits
-- This file is an operations record of the live migration, not a generated
-- local migration file.

create table if not exists public.api_rate_limits (
  route text not null,
  identity_hash text not null,
  window_start timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  primary key (route, identity_hash, window_start)
);

alter table public.api_rate_limits enable row level security;
revoke all on table public.api_rate_limits from public, anon, authenticated;
grant all on table public.api_rate_limits to service_role;

create or replace function public.consume_api_rate_limit(
  p_route text,
  p_identity_hash text,
  p_window_seconds integer,
  p_limit integer
)
returns table (allowed boolean, retry_after integer, remaining integer)
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_window_start timestamptz;
  v_count integer;
  v_retry integer;
begin
  if p_route is null or length(p_route) > 80
     or p_identity_hash is null or length(p_identity_hash) <> 64
     or p_window_seconds < 1 or p_window_seconds > 86400
     or p_limit < 1 or p_limit > 1000 then
    raise exception 'Invalid rate limit parameters';
  end if;

  v_window_start := to_timestamp(
    floor(extract(epoch from clock_timestamp()) / p_window_seconds) * p_window_seconds
  );

  perform pg_advisory_xact_lock(hashtextextended(p_route || ':' || p_identity_hash, 0));

  insert into public.api_rate_limits as limits
    (route, identity_hash, window_start, request_count)
  values
    (p_route, p_identity_hash, v_window_start, 1)
  on conflict (route, identity_hash, window_start)
  do update set request_count = limits.request_count + 1
  returning request_count into v_count;

  delete from public.api_rate_limits
  where ctid in (
    select ctid from public.api_rate_limits
    where window_start < clock_timestamp() - interval '2 days'
    limit 100
  );

  v_retry := greatest(1, ceil(extract(epoch from (v_window_start + make_interval(secs => p_window_seconds) - clock_timestamp())))::integer);
  return query select v_count <= p_limit, v_retry, greatest(0, p_limit - v_count);
end;
$$;

revoke all on function public.consume_api_rate_limit(text, text, integer, integer) from public, anon, authenticated;
grant execute on function public.consume_api_rate_limit(text, text, integer, integer) to service_role;
