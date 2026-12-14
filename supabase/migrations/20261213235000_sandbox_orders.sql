create table public.orders (
  square_order_id text primary key,
  payment_link_id text not null unique,
  checkout_id uuid not null unique,
  status text not null default 'PENDING'
    check (status in ('PENDING','OPEN','FAILED','PAID','COMPLETED','CANCELED')),
  line_summary jsonb not null check (jsonb_typeof(line_summary) = 'array'),
  pickup_at timestamptz not null,
  created_at timestamptz not null default now()
);

alter table public.orders enable row level security;
revoke all on public.orders from public, anon, authenticated;
grant select, insert, update on public.orders to service_role;
