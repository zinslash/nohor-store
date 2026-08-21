-- ═══════════════════════════════════════════════════════
--  NOHOR STORE — database setup
--  Paste this whole file into Supabase → SQL Editor → Run
-- ═══════════════════════════════════════════════════════

-- ── 1. PRODUCTS ────────────────────────────────────────
create table if not exists products (
  id             uuid primary key default gen_random_uuid(),
  name           text not null,
  price          integer not null,
  original_price integer,
  category       text not null default 'Other',
  color          text,
  condition      text default 'Good',
  images         text[] default '{}',
  description    text,
  available      boolean not null default true,
  created_at     timestamptz not null default now()
);

create index if not exists products_created_idx on products (created_at desc);

-- ── 2. ORDERS ──────────────────────────────────────────
create table if not exists orders (
  id            uuid primary key default gen_random_uuid(),
  order_number  serial,
  customer_name text not null,
  customer_email text,
  phone         text not null,
  address       text not null,
  note          text,
  items         jsonb not null,
  delivery_zone text,
  delivery_fee  integer,
  total         integer not null,
  status        text not null default 'new',
  created_at    timestamptz not null default now()
);

create index if not exists orders_created_idx on orders (created_at desc);

-- ── 3. SECURITY (Row Level Security) ───────────────────
alter table products enable row level security;
alter table orders   enable row level security;

-- Anyone can VIEW products (customers browsing the shop)
drop policy if exists "public can read products" on products;
create policy "public can read products"
  on products for select
  to anon, authenticated
  using (true);

-- Only YOU (logged in) can add / edit / delete products
drop policy if exists "owner can write products" on products;
create policy "owner can write products"
  on products for all
  to authenticated
  using (true)
  with check (true);

-- Anyone can PLACE an order
drop policy if exists "public can place orders" on orders;
create policy "public can place orders"
  on orders for insert
  to anon, authenticated
  with check (true);

-- Only YOU can read / update orders
drop policy if exists "owner can read orders" on orders;
create policy "owner can read orders"
  on orders for select
  to authenticated
  using (true);

drop policy if exists "owner can update orders" on orders;
create policy "owner can update orders"
  on orders for update
  to authenticated
  using (true)
  with check (true);

-- ── 4. PHOTO STORAGE ───────────────────────────────────
insert into storage.buckets (id, name, public)
values ('saree-photos', 'saree-photos', true)
on conflict (id) do nothing;

-- Anyone can view photos
drop policy if exists "public can view photos" on storage.objects;
create policy "public can view photos"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'saree-photos');

-- Only YOU can upload photos
drop policy if exists "owner can upload photos" on storage.objects;
create policy "owner can upload photos"
  on storage.objects for insert
  to authenticated
  with check (bucket_id = 'saree-photos');

-- Only YOU can delete photos
drop policy if exists "owner can delete photos" on storage.objects;
create policy "owner can delete photos"
  on storage.objects for delete
  to authenticated
  using (bucket_id = 'saree-photos');

-- ═══════════════════════════════════════════════════════
--  Done. You should see "Success. No rows returned".
-- ═══════════════════════════════════════════════════════
