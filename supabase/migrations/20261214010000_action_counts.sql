begin;

-- Four rows per UTC month at most. No individual hits or identifiers.
create table public.action_counts (
  month_start date not null check (extract(day from month_start) = 1),
  action text not null check (action in
    ('hero_replay', 'squad_builder_used', 'checkout_started', 'doordash_clicked')),
  hits bigint not null check (hits > 0),
  primary key (month_start, action)
);
alter table public.action_counts enable row level security;
revoke all on public.action_counts from public, anon, authenticated, service_role;
grant select, insert, update (hits) on public.action_counts to service_role;

create function public.count_action(action_name text)
returns void language sql security invoker set search_path = '' as $$
  insert into public.action_counts as counts (month_start, action, hits)
  values (date_trunc('month', now() at time zone 'UTC')::date, action_name, 1)
  on conflict (month_start, action) do update set hits = counts.hits + 1;
$$;

-- Only aggregate values leave the database, even for form submissions.
create function public.monthly_report(first_day date)
returns jsonb language sql stable security invoker set search_path = '' as $$
  with bounds as (
    select first_day::timestamp at time zone 'UTC' as start_at,
           (first_day + interval '1 month') at time zone 'UTC' as end_at
  )
  select jsonb_build_object(
    'actions', coalesce((select jsonb_object_agg(action, hits)
      from public.action_counts where month_start = first_day), '{}'::jsonb),
    'requests', (select count(*) from public.group_requests
      where created_at >= start_at and created_at < end_at),
    'signups', (select count(*) from public.honey_club
      where created_at >= start_at and created_at < end_at)
  ) from bounds;
$$;

revoke all on function public.count_action(text), public.monthly_report(date)
  from public, anon, authenticated;
grant execute on function public.count_action(text), public.monthly_report(date)
  to service_role;
commit;
