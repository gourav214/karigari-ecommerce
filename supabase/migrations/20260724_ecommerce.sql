-- ============================================================
-- Karigari by Radha Rani — E-commerce extension migration
-- Run this in Supabase → SQL Editor AFTER schema.sql + seed.sql
-- Adds: carts, cart_items, orders, wishlists, blog_posts
--
-- NOTE: `reviews` already exists from supabase/schema.sql
-- (columns: id, product_id, name, rating, text, is_verified, created_at).
-- It is deliberately NOT redefined here so existing product pages
-- that already read from it keep working unchanged.
-- ============================================================

-- ---------- CARTS (anonymous, keyed by client-generated session id) ----------
create table if not exists carts (
  id uuid primary key default uuid_generate_v4(),
  session_id text not null unique,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists cart_items (
  id uuid primary key default uuid_generate_v4(),
  cart_id uuid references carts(id) on delete cascade,
  product_id uuid references products(id) on delete cascade,
  quantity int not null default 1 check (quantity > 0),
  -- NOT NULL + default '{}' is deliberate: Postgres treats every NULL as a
  -- distinct value in a UNIQUE constraint, so if this were nullable, the
  -- (cart_id, product_id, variant) constraint below would never actually
  -- catch duplicates for the common case of a product with no variant —
  -- every "add to cart" click would insert a new row instead of
  -- incrementing quantity. See migrations/20260726_fix_cart_variant_null.sql
  -- if you already ran this file before this comment was added.
  variant jsonb not null default '{}'::jsonb, -- { color, size } when applicable
  created_at timestamptz default now(),
  unique (cart_id, product_id, variant)
);
create index if not exists idx_cart_items_cart on cart_items(cart_id);

-- ---------- ORDERS ----------
create table if not exists orders (
  id uuid primary key default uuid_generate_v4(),
  cart_id uuid references carts(id),
  items jsonb not null, -- snapshot: [{ product_id, name, quantity, price, variant }]
  subtotal numeric not null default 0,
  total numeric not null default 0,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  address jsonb, -- { line1, line2, city, state, pincode }
  delivery_date date,
  gift_wrap boolean default false,
  special_instructions text,
  whatsapp_message text,
  status text default 'pending' check (status in ('pending','confirmed','processing','shipped','delivered','cancelled')),
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_orders_status on orders(status);

-- ---------- WISHLISTS ----------
create table if not exists wishlists (
  id uuid primary key default uuid_generate_v4(),
  session_id text not null,
  product_id uuid references products(id) on delete cascade,
  created_at timestamptz default now(),
  unique (session_id, product_id)
);
create index if not exists idx_wishlists_session on wishlists(session_id);

-- ---------- BLOG POSTS ----------
create table if not exists blog_posts (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content text not null, -- MDX
  cover_image text,
  author_name text,
  author_avatar text,
  category text,
  tags text[] default '{}',
  reading_time int,
  published_at timestamptz,
  seo_title text,
  seo_description text,
  views int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_blog_posts_published on blog_posts(published_at) where published_at is not null;

-- ============================================================
-- Row Level Security
--
-- carts / cart_items / orders / wishlists: RLS enabled with NO public
-- policies. All access to these goes through API routes using the
-- service_role client, which enforces session_id ownership itself
-- (see /lib/api/*.ts) — this mirrors how /api/custom-orders and
-- /api/contact already work, rather than introducing a second,
-- cookie/JWT-based RLS pattern for just these four tables.
--
-- blog_posts: public can read published posts only.
-- ============================================================
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table wishlists enable row level security;
alter table blog_posts enable row level security;

create policy "Public read published blog posts" on blog_posts
  for select using (published_at is not null and published_at <= now());
