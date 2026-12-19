-- =============================================================================
-- KENAN STORE — Supabase PostgreSQL Schema, RLS Policies & Storage Policies
-- Run this file in your Supabase SQL Editor when connecting your live project.
-- Security rule: Never place the Supabase `service_role` key in frontend code.
-- =============================================================================

create extension if not exists "pgcrypto";

-- 1. User Profiles & Roles (linked to Supabase Auth)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text unique not null,
  full_name text not null default '',
  phone text not null default '',
  address text not null default '',
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Automatically create a customer profile on signup (never allows client to pass role='admin')
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, phone, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    coalesce(new.raw_user_meta_data->>'phone', ''),
    'customer'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function to verify admin role strictly inside PostgreSQL RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

-- 2. Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null check (slug in ('phones', 'audio', 'smartwatches', 'accessories')),
  name_ar text not null,
  description_ar text not null default '',
  sort_order int not null default 0
);

insert into public.categories (slug, name_ar, description_ar, sort_order) values
  ('phones', 'الهواتف', 'هواتف ذكية بتصميم معدني وأداء رائد', 1),
  ('audio', 'السماعات', 'سماعات رأس وأذن لاسلكية بعزل ضوضاء متقدم', 2),
  ('smartwatches', 'الساعات الذكية', 'ساعات متينة لتتبع الأداء اليومي واللياقة', 3),
  ('accessories', 'الإكسسوارات', 'منصات شحن مغناطيسية وكابلات مضفرة ومجموعات متكاملة', 4)
on conflict (slug) do nothing;

-- 3. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  sku text unique not null,
  category_slug text not null references public.categories(slug),
  name_ar text not null,
  brand text not null default 'KENAN',
  short_description_ar text not null default '',
  description_ar text not null default '',
  price numeric(12, 2) not null check (price > 0),
  currency text not null default 'SAR',
  image_url text not null default '',
  image_alt_ar text not null default '',
  highlights_ar jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  in_stock boolean not null default true,
  is_visible boolean not null default true,
  featured boolean not null default false,
  tag_ar text,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Product Variants
create table if not exists public.product_variants (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  name_ar text not null,
  color_hex text not null default '#2B2E34',
  stock_qty int not null default 0 check (stock_qty >= 0),
  price_delta numeric(12, 2) not null default 0
);

-- 5. Orders & Order Items (off-platform payment upon delivery agreement)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_id uuid references public.profiles(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  shipping_address text not null,
  city text not null default '',
  notes text not null default '',
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'delivered', 'cancelled')),
  payment_method_label text not null default 'الدفع خارج المنصة عند الاتفاق على التوصيل',
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  shipping_fee numeric(12, 2) not null default 0 check (shipping_fee >= 0),
  total numeric(12, 2) not null check (total >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_ar text not null,
  variant_name_ar text not null default '',
  unit_price numeric(12, 2) not null check (unit_price > 0),
  quantity int not null check (quantity > 0),
  line_total numeric(12, 2) not null check (line_total > 0)
);

-- 6. Store Settings (single row id = 1)
create table if not exists public.store_settings (
  id int primary key check (id = 1),
  store_name text not null default 'KENAN STORE',
  logo_url text not null default '',
  tagline_ar text not null default 'أجهزة يومية بتصميم دقيق وأداء يعتمد عليه',
  contact_email text not null default '',
  phone text not null default '',
  address_ar text not null default '',
  free_shipping_threshold numeric(12, 2) not null default 500,
  standard_shipping_fee numeric(12, 2) not null default 25,
  social_links jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

insert into public.store_settings (id) values (1) on conflict (id) do nothing;

-- =============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- =============================================================================

alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.store_settings enable row level security;

-- Profiles: users read/update only their own record (role cannot be escalated by customer)
create policy "Users can view own profile"
  on public.profiles for select
  using (auth.uid() = id or public.is_admin());

create policy "Users can update own profile fields"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
  );

-- Categories: public read, admin write
create policy "Public read categories"
  on public.categories for select
  using (true);

create policy "Admin manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Products: public sees visible products only; admin manages all
create policy "Public read visible products"
  on public.products for select
  using (is_visible = true or public.is_admin());

create policy "Admin manage products"
  on public.products for all
  using (public.is_admin())
  with check (public.is_admin());

create policy "Public read variants of visible products"
  on public.product_variants for select
  using (
    exists (
      select 1 from public.products p
      where p.id = product_id and (p.is_visible = true or public.is_admin())
    )
  );

create policy "Admin manage product variants"
  on public.product_variants for all
  using (public.is_admin())
  with check (public.is_admin());

-- Orders: customers read strictly their own orders; admin reads/updates all
create policy "Customers create own orders"
  on public.orders for insert
  with check (customer_id is null or customer_id = auth.uid());

create policy "Customers read own orders"
  on public.orders for select
  using (customer_id = auth.uid() or public.is_admin());

create policy "Admin update orders"
  on public.orders for update
  using (public.is_admin())
  with check (public.is_admin());

create policy "Admin delete orders"
  on public.orders for delete
  using (public.is_admin());

create policy "Read order items with order ownership"
  on public.order_items for select
  using (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.customer_id = auth.uid() or public.is_admin())
    )
  );

create policy "Insert order items for accessible order"
  on public.order_items for insert
  with check (
    exists (
      select 1 from public.orders o
      where o.id = order_id and (o.customer_id is null or o.customer_id = auth.uid())
    )
  );

-- Store settings: public read, admin update
create policy "Public read store settings"
  on public.store_settings for select
  using (true);

create policy "Admin update store settings"
  on public.store_settings for update
  using (public.is_admin())
  with check (public.is_admin());

-- =============================================================================
-- SUPABASE STORAGE: Product Images Bucket (`product-images`)
-- =============================================================================

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do nothing;

create policy "Public read product images"
  on storage.objects for select
  using (bucket_id = 'product-images');

create policy "Admin upload product images"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admin update product images"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

create policy "Admin delete product images"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());

-- Promote your own account to admin manually from the Supabase SQL Editor:
-- update public.profiles set role = 'admin' where email = 'your-admin-email@domain.com';
