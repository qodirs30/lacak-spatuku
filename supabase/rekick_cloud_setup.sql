-- ============================================================================
-- Re-Kick Cloud Sync Setup (Supabase SQL Editor - Jalankan 1x)
-- Setelah dijalankan, link tracking /t/RK-... bisa dibuka dari HP pelanggan
-- mana saja secara real-time.
-- ============================================================================

create table if not exists public.rekick_outlets (
  id text primary key,
  name text not null,
  phone text not null default '',
  address text not null default '',
  terms_text text not null default 'Batas pengambilan maksimal 30 hari sejak status Siap Diambil. Kondisi cacat bawaan tercatat pada foto sebelum cuci.',
  plan_tier text not null default 'trial' check (plan_tier in ('trial', 'starter', 'pro')),
  created_at timestamptz not null default now()
);

create table if not exists public.rekick_services (
  id text primary key,
  outlet_id text not null references public.rekick_outlets(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  estimated_days integer not null default 3 check (estimated_days >= 1),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.rekick_orders (
  id text primary key,
  outlet_id text not null references public.rekick_outlets(id) on delete cascade,
  order_code text unique not null,
  customer_name text not null,
  customer_phone text not null,
  status text not null default 'received' check (status in ('received', 'cleaning', 'drying', 'qc', 'ready', 'picked_up')),
  items jsonb not null default '[]'::jsonb,
  total_amount integer not null default 0,
  paid_amount integer not null default 0,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid')),
  estimated_done_at timestamptz not null,
  notes text not null default '',
  status_logs jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.rekick_payments (
  id text primary key,
  outlet_id text not null references public.rekick_outlets(id) on delete cascade,
  order_id text not null references public.rekick_orders(id) on delete cascade,
  order_code text not null,
  customer_name text not null,
  amount integer not null check (amount > 0),
  method text not null check (method in ('cash', 'qris', 'transfer')),
  paid_at timestamptz not null default now()
);

create table if not exists public.rekick_expenses (
  id text primary key,
  outlet_id text not null references public.rekick_outlets(id) on delete cascade,
  category text not null,
  description text not null,
  amount integer not null check (amount > 0),
  expense_date text not null,
  created_at timestamptz not null default now()
);

-- Seed default outlet agar foreign key langsung siap dipakai
insert into public.rekick_outlets (id, name, phone, address)
values ('default-outlet', 'Re-Kick Workshop Semarang', '081229001122', 'Jl. Pleburan Barat No. 14, Semarang')
on conflict (id) do nothing;

-- Index pencarian cepat untuk halaman tracking publik & dashboard
create index if not exists idx_rekick_orders_code on public.rekick_orders(order_code);
create index if not exists idx_rekick_orders_outlet on public.rekick_orders(outlet_id, created_at desc);
create index if not exists idx_rekick_payments_outlet on public.rekick_payments(outlet_id, paid_at desc);
create index if not exists idx_rekick_expenses_outlet on public.rekick_expenses(outlet_id, created_at desc);

-- Explicit Data API grants + RLS enabled on all exposed tables
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.rekick_outlets to anon, authenticated;
grant select, insert, update, delete on public.rekick_services to anon, authenticated;
grant select, insert, update, delete on public.rekick_orders to anon, authenticated;
grant select, insert, update, delete on public.rekick_payments to anon, authenticated;
grant select, insert, update, delete on public.rekick_expenses to anon, authenticated;

alter table public.rekick_outlets enable row level security;
alter table public.rekick_services enable row level security;
alter table public.rekick_orders enable row level security;
alter table public.rekick_payments enable row level security;
alter table public.rekick_expenses enable row level security;

-- MVP Single-Outlet Operational Policies (bisa diperketat ke auth.uid() saat login multi-outlet aktif)
drop policy if exists "rekick_outlets_mvp_all" on public.rekick_outlets;
create policy "rekick_outlets_mvp_all" on public.rekick_outlets
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "rekick_services_mvp_all" on public.rekick_services;
create policy "rekick_services_mvp_all" on public.rekick_services
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "rekick_orders_mvp_all" on public.rekick_orders;
create policy "rekick_orders_mvp_all" on public.rekick_orders
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "rekick_payments_mvp_all" on public.rekick_payments;
create policy "rekick_payments_mvp_all" on public.rekick_payments
  for all to anon, authenticated using (true) with check (true);

drop policy if exists "rekick_expenses_mvp_all" on public.rekick_expenses;
create policy "rekick_expenses_mvp_all" on public.rekick_expenses
  for all to anon, authenticated using (true) with check (true);

-- Reload PostgREST schema cache agar API langsung mengenali tabel baru
notify pgrst, 'reload schema';
