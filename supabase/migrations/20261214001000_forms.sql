begin;

create table public.group_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  organization text,
  email text not null,
  phone text not null,
  pickup_date date not null,
  pickup_time time not null,
  headcount integer not null check (headcount between 1 and 9999),
  notes text,
  -- Retrying the same request is safe. A changed request can still be saved.
  request_hash text not null unique
);
create index group_requests_recent on public.group_requests (created_at desc);

create table public.honey_club (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  email text not null unique check (email = lower(trim(email))),
  phone text,
  sms_consent boolean not null default false,
  consent_text text,
  consent_version text,
  consent_at timestamptz,
  unsubscribed_at timestamptz,
  constraint explicit_consent check (
    (sms_consent and phone is not null and length(trim(phone)) > 0
      and consent_text is not null and consent_version is not null and consent_at is not null)
    or (not sms_consent and phone is null and consent_text is null
      and consent_version is null and consent_at is null)
  )
);

-- Atomic across serverless instances. Never store a raw address.
create table public.form_limits (
  bucket text primary key,
  expires_at timestamptz not null,
  attempts integer not null
);
create index form_limits_expiry on public.form_limits (expires_at);

alter table public.group_requests enable row level security;
alter table public.honey_club enable row level security;
alter table public.form_limits enable row level security;

revoke all on public.group_requests, public.honey_club, public.form_limits
  from public, anon, authenticated, service_role;
grant insert, select on public.group_requests to service_role;
grant insert, select, update (unsubscribed_at) on public.honey_club to service_role;
grant select, insert, update, delete on public.form_limits to service_role;

create function public.allow_form_attempt(bucket_key text)
returns boolean language plpgsql security invoker set search_path = '' as $$
declare
  hits integer;
begin
  delete from public.form_limits where expires_at <= now();
  insert into public.form_limits as limits (bucket, expires_at, attempts)
    values (bucket_key, now() + interval '10 minutes', 1)
    on conflict (bucket) do update set attempts = limits.attempts + 1
    returning attempts into hits;
  return hits <= 5;
end;
$$;
revoke all on function public.allow_form_attempt(text) from public, anon, authenticated;
grant execute on function public.allow_form_attempt(text) to service_role;

commit;
