-- Tables for the shop. The server creates them on first use, so nothing needs to be run by hand.
-- They live in their own "shop" schema, which Supabase does not expose through its public API.
create schema if not exists shop;

create table if not exists shop.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  st text not null default 'new',
  test boolean not null default false,
  lines jsonb not null,
  customer jsonb not null,
  phone text not null,
  express boolean not null default false,
  shipping integer not null,
  total integer not null,
  pay text not null default 'later',          -- later, due, paid
  pay_order text unique,                      -- Razorpay order
  pay_id text,                                -- Razorpay payment
  track jsonb,
  log jsonb not null default '[]',
  rep boolean not null default false,         -- free replacement for a damaged piece
  done_at timestamptz
);
create index if not exists orders_created on shop.orders (created_at desc);

create table if not exists shop.photos (
  id uuid primary key,
  created_at timestamptz not null default now(),
  order_id text references shop.orders (id) on delete cascade,
  data bytea not null
);
create index if not exists photos_order on shop.photos (order_id);

create table if not exists shop.quotes (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  cat text not null, name text not null, phone text not null,
  qty text not null default '', needed text not null default '', details text not null,
  done boolean not null default false
);

create table if not exists shop.claims (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  order_id text not null references shop.orders (id) on delete cascade,
  what text not null, paid_by text not null default 'courier',
  st text not null default 'open', job text
);

create table if not exists shop.settings (key text primary key, value jsonb not null);

create table if not exists shop.hits (key text primary key, n integer not null, until timestamptz not null);
