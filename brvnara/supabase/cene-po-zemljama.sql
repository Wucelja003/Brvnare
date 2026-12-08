-- =====================================================================
--  Cene po zemljama — pokreće se JEDNOM (Supabase → SQL Editor → Run).
--  Bezbedno je pokrenuti ponovo. Isti deo je i na kraju schema.sql.
--
--  Osnovna cena paketa (packages.price_per_m2) važi za Srbiju. Za drugu zemlju:
--    markup_percent — procenat na osnovnu cenu (25 = +25 %, 0 = iste cene)
--    overrides      — tačna cena po m² za pojedinačni paket, npr. {"premium": 820}
--  Zemlja bez procenta (i bez sve tri tačne cene) prikazuje „Cena na upit".
-- =====================================================================

create table if not exists public.country_prices (
  country_code text primary key
    check (country_code ~ '^[a-z]{2}$' and country_code <> 'rs'),
  markup_percent numeric(6, 2)
    check (markup_percent > -100 and markup_percent < 1000),
  overrides jsonb not null default '{}'::jsonb
    check (jsonb_typeof(overrides) = 'object'),
  updated_at timestamptz not null default now()
);
alter table public.country_prices enable row level security;

drop policy if exists "country_prices: svi vide" on public.country_prices;
create policy "country_prices: svi vide" on public.country_prices
  for select to anon, authenticated using (true);

drop policy if exists "country_prices: admin upisuje" on public.country_prices;
create policy "country_prices: admin upisuje" on public.country_prices
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists country_prices_touch on public.country_prices;
create trigger country_prices_touch before update on public.country_prices
  for each row execute function public.touch_updated_at();

-- Iz koje zemlje je stigao upit (kod zemlje, npr. 'de')
alter table public.inquiries add column if not exists country text
  check (country is null or country ~ '^[a-z]{2}$');
