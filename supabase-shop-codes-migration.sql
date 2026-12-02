-- ============================================================
-- Shop discount codes
-- Run in: Supabase Dashboard → SQL Editor → New query
--
-- Managed in the Table Editor → shop_codes. Separate from the event codes in
-- Stripe: these work only in the shop, and event codes don't work here.
-- To stop a code, set is_active to false. Safe to run more than once.
-- ============================================================

create table if not exists shop_codes (
  id           uuid primary key default gen_random_uuid(),
  code         text not null check (code ~ '^[A-Za-z0-9-]{3,40}$'),
  percent_off  integer not null check (percent_off between 1 and 99),
  is_active    boolean not null default true,
  note         text,                -- who it's for; never shown to buyers
  created_at   timestamptz not null default now()
);
create unique index if not exists shop_codes_code on shop_codes (upper(code));
alter table shop_codes enable row level security;

-- subtotal_cents stays the full price; discount_cents is what came off it.
alter table orders add column if not exists discount_code  text;
alter table orders add column if not exists discount_cents integer not null default 0;

insert into shop_codes (code, percent_off, note) values
  ('EECSTUDENTAMBASSADOR', 35, 'Student ambassadors'),
  ('GEECHFRIENDS',         15, 'Friends'),
  ('GEECHFAMILY',          35, 'Family')
on conflict do nothing;
