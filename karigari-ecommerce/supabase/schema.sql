-- ============================================================
-- Karigari by Radha Rani — Supabase schema
-- Run this in Supabase → SQL Editor (once, on a fresh project)
-- ============================================================

create extension if not exists "uuid-ossp";

-- ---------- CATEGORIES ----------
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  description text,
  emoji text,
  is_seasonal boolean default false,
  season text, -- janmashtami | diwali | rakhi | karwa-chauth | christmas | wedding | baby-shower
  sort_order int default 0,
  created_at timestamptz default now()
);

-- ---------- PRODUCTS ----------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  slug text unique not null,
  name text not null,
  category_id uuid references categories(id) on delete set null,
  description text not null,
  pricing_model text not null check (pricing_model in ('fixed','made_to_order','custom_quote')),
  price numeric, -- null when pricing_model = custom_quote
  original_price numeric,
  images text[] default '{}',
  materials text[] default '{}',
  colors text[] default '{}',
  sizes text[] default '{}',
  care_instructions text,
  features text[] default '{}',
  is_handmade boolean default true,
  is_customizable boolean default false,
  delivery_timeline text default '7-10 days',
  in_stock boolean default true,
  is_featured boolean default false,
  is_new boolean default false,
  is_bestseller boolean default false,
  tags text[] default '{}',
  seo_title text,
  seo_description text,
  views int default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);
create index if not exists idx_products_category on products(category_id);
create index if not exists idx_products_slug on products(slug);
create index if not exists idx_products_featured on products(is_featured) where is_featured = true;

-- ---------- CUSTOM ORDER INQUIRIES ----------
create table if not exists inquiries (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  phone text not null,
  product_type text,
  description text not null,
  budget numeric,
  needed_by date,
  status text default 'received' check (status in ('received','reviewing','quoted','confirmed','completed','cancelled')),
  created_at timestamptz default now()
);

-- ---------- CONTACT MESSAGES ----------
create table if not exists contact_messages (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  created_at timestamptz default now()
);

-- ---------- NEWSLETTER ----------
create table if not exists newsletter_subscribers (
  id uuid primary key default uuid_generate_v4(),
  email text unique not null,
  source text default 'website',
  is_active boolean default true,
  created_at timestamptz default now()
);

-- ---------- REVIEWS ----------
create table if not exists reviews (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  name text not null,
  rating int not null check (rating between 1 and 5),
  text text not null,
  is_verified boolean default false,
  created_at timestamptz default now()
);
create index if not exists idx_reviews_product on reviews(product_id);

-- ============================================================
-- Row Level Security
-- Public (anon) users can only READ products/categories/reviews.
-- Writes (inquiries, contact, newsletter) are insert-only for anon.
-- Everything else requires the service_role key from a server route.
-- ============================================================
alter table categories enable row level security;
alter table products enable row level security;
alter table reviews enable row level security;
alter table inquiries enable row level security;
alter table contact_messages enable row level security;
alter table newsletter_subscribers enable row level security;

create policy "Public read categories" on categories for select using (true);
create policy "Public read products" on products for select using (true);
create policy "Public read reviews" on reviews for select using (true);

create policy "Public can submit inquiries" on inquiries for insert with check (true);
create policy "Public can submit contact messages" on contact_messages for insert with check (true);
create policy "Public can subscribe" on newsletter_subscribers for insert with check (true);

-- No public update/delete policies exist for any table — manage those from the
-- Supabase dashboard or a server route using the service_role key.
