-- Re-Kick Multi-Tenant PostgreSQL Schema (Supabase Ready)
-- Jalankan file ini di Supabase SQL Editor saat siap migrasi dari local-first ke cloud sync.

create extension if not exists "pgcrypto";

create table if not exists public.outlets (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null,
  phone text not null,
  address text not null default '',
  logo_url text,
  terms_text text not null default 'Batas pengambilan maksimal 30 hari sejak status Siap Diambil. Kerusakan bawaan tercatat pada foto kondisi awal.',
  plan_tier text not null default 'trial' check (plan_tier in ('trial', 'starter', 'pro')),
  subscription_expires_at timestamptz not null default (now() + interval '14 days'),
  created_at timestamptz not null default now()
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  name text not null,
  email text not null,
  role text not null default 'owner' check (role in ('owner', 'staff')),
  created_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  name text not null,
  price integer not null check (price >= 0),
  estimated_days integer not null default 3 check (estimated_days >= 1),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  name text not null,
  phone text not null,
  total_orders integer not null default 0,
  created_at timestamptz not null default now(),
  unique (outlet_id, phone)
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  customer_id uuid not null references public.customers(id) on delete restrict,
  order_code text unique not null,
  status text not null default 'received' check (status in ('received', 'cleaning', 'drying', 'qc', 'ready', 'picked_up', 'cancelled')),
  total_amount integer not null check (total_amount >= 0),
  paid_amount integer not null default 0 check (paid_amount >= 0),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'partial', 'paid')),
  estimated_done_at timestamptz not null,
  notes text default '',
  created_by uuid references public.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  service_name_snapshot text not null,
  shoe_brand text not null,
  shoe_color text not null default '',
  condition_notes text not null default '',
  price integer not null check (price >= 0),
  before_photo_urls jsonb not null default '[]'::jsonb,
  after_photo_urls jsonb not null default '[]'::jsonb
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  order_id uuid not null references public.orders(id) on delete cascade,
  amount integer not null check (amount > 0),
  method text not null check (method in ('cash', 'qris', 'transfer')),
  paid_at timestamptz not null default now(),
  recorded_by uuid references public.users(id)
);

create table if not exists public.expenses (
  id uuid primary key default gen_random_uuid(),
  outlet_id uuid not null references public.outlets(id) on delete cascade,
  category text not null,
  description text not null,
  amount integer not null check (amount > 0),
  expense_date date not null default current_date,
  recorded_by uuid references public.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.order_status_logs (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid references public.users(id),
  changed_at timestamptz not null default now(),
  note text default ''
);

-- Indexes untuk pencarian cepat di counter & halaman tracking publik
create index if not exists idx_orders_outlet_status on public.orders(outlet_id, status);
create index if not exists idx_orders_code on public.orders(order_code);
create index if not exists idx_payments_outlet_date on public.payments(outlet_id, paid_at desc);
create index if not exists idx_expenses_outlet_date on public.expenses(outlet_id, expense_date desc);

-- Row Level Security (isolasi antar outlet)
alter table public.outlets enable row level security;
alter table public.users enable row level security;
alter table public.services enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.expenses enable row level security;
alter table public.order_status_logs enable row level security;
