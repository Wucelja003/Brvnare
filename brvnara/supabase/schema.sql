-- =====================================================================
--  Dream of Home — šema baze (Supabase / PostgreSQL)
--
--  Pokreće se JEDNOM: Supabase → SQL Editor → New query → nalepite
--  ceo fajl → Run. Bezbedno je pokrenuti ponovo (koristi IF NOT EXISTS).
--
--  Tabele:
--    admins        — ko sme u admin panel
--    inquiries     — upiti iz konfiguratora
--    house_models  — modeli kuća
--    packages      — paketi STANDARD / PREMIUM / LUX
--    country_prices — cene paketa po zemljama
--  Skladišta (storage):
--    inquiry-files — prilozi uz upite (privatno, vidi samo admin)
--    model-images  — slike modela (javno)
-- =====================================================================

-- ---------- Administratori ----------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

-- true ako je prijavljeni korisnik administrator
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists "admins: admin čita" on public.admins;
create policy "admins: admin čita" on public.admins
  for select to authenticated using (public.is_admin());

-- ---------- Upiti ----------
create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'in_progress', 'done', 'archived')),
  name text not null check (char_length(name) between 2 and 200),
  phone text not null check (char_length(phone) <= 60),
  email text not null check (char_length(email) <= 200),
  location text check (char_length(location) <= 300),
  source text not null default 'catalog' check (source in ('catalog', 'custom')),
  model_id text,
  model_name text,
  area integer check (area between 1 and 2000),
  package_id text,
  package_name text,
  price_per_m2 integer,
  estimated_price integer,
  project_note text check (char_length(project_note) <= 5000),
  modify_model boolean not null default false,
  modification text check (char_length(modification) <= 5000),
  wishes text check (char_length(wishes) <= 5000),
  attachments jsonb not null default '[]'::jsonb,
  admin_note text,
  updated_at timestamptz not null default now()
);
create index if not exists inquiries_created_at_idx on public.inquiries (created_at desc);
create index if not exists inquiries_status_idx on public.inquiries (status);
alter table public.inquiries enable row level security;

-- Posetilac sajta sme samo da POŠALJE upit (ne može da čita tuđe upite)
drop policy if exists "inquiries: svako šalje" on public.inquiries;
create policy "inquiries: svako šalje" on public.inquiries
  for insert to anon, authenticated
  with check (status = 'new' and admin_note is null);

drop policy if exists "inquiries: admin čita" on public.inquiries;
create policy "inquiries: admin čita" on public.inquiries
  for select to authenticated using (public.is_admin());

drop policy if exists "inquiries: admin menja" on public.inquiries;
create policy "inquiries: admin menja" on public.inquiries
  for update to authenticated using (public.is_admin()) with check (public.is_admin());

drop policy if exists "inquiries: admin briše" on public.inquiries;
create policy "inquiries: admin briše" on public.inquiries
  for delete to authenticated using (public.is_admin());

-- ---------- Modeli kuća ----------
create table if not exists public.house_models (
  id text primary key check (id ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  category text not null default 'vikendica'
    check (category in ('vikendica', 'porodicna', 'luksuzna')),
  area integer not null default 0,
  bedrooms integer not null default 0,
  bathrooms integer not null default 0,
  floors text not null default '',
  terrace text not null default '',
  images text[] not null default '{}',
  floor_plan text,
  features text[] not null default '{}',
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.house_models enable row level security;

drop policy if exists "models: svi vide objavljene" on public.house_models;
create policy "models: svi vide objavljene" on public.house_models
  for select to anon, authenticated using (published or public.is_admin());

drop policy if exists "models: admin upisuje" on public.house_models;
create policy "models: admin upisuje" on public.house_models
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- Paketi ----------
create table if not exists public.packages (
  id text primary key check (id in ('standard', 'premium', 'lux')),
  name text not null,
  tagline text not null default '',
  description text not null default '',
  price_per_m2 integer not null check (price_per_m2 > 0),
  price_note text not null default 'po m²',
  badge text,
  highlight boolean not null default false,
  stats jsonb not null default '[]'::jsonb,
  features text[] not null default '{}',
  specs jsonb not null default '[]'::jsonb,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.packages enable row level security;

drop policy if exists "packages: svi vide" on public.packages;
create policy "packages: svi vide" on public.packages
  for select to anon, authenticated using (true);

drop policy if exists "packages: admin upisuje" on public.packages;
create policy "packages: admin upisuje" on public.packages
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

-- ---------- updated_at se ažurira sam ----------
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists inquiries_touch on public.inquiries;
create trigger inquiries_touch before update on public.inquiries
  for each row execute function public.touch_updated_at();
drop trigger if exists house_models_touch on public.house_models;
create trigger house_models_touch before update on public.house_models
  for each row execute function public.touch_updated_at();
drop trigger if exists packages_touch on public.packages;
create trigger packages_touch before update on public.packages
  for each row execute function public.touch_updated_at();

-- ---------- Novi upiti uživo u admin panelu (Realtime) ----------
do $$
begin
  alter publication supabase_realtime add table public.inquiries;
exception
  when duplicate_object then null;
  when undefined_object then null;
end $$;

-- ---------- Skladišta ----------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('inquiry-files', 'inquiry-files', false, 10485760,
   array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf',
         'application/acad', 'image/vnd.dwg', 'application/dwg', 'application/octet-stream']),
  ('model-images', 'model-images', true, 10485760,
   array['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Prilozi uz upit: posetilac sme samo da otpremi, samo admin čita/briše
drop policy if exists "inquiry-files: svako otprema" on storage.objects;
create policy "inquiry-files: svako otprema" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'inquiry-files');

drop policy if exists "inquiry-files: admin čita" on storage.objects;
create policy "inquiry-files: admin čita" on storage.objects
  for select to authenticated
  using (bucket_id = 'inquiry-files' and public.is_admin());

drop policy if exists "inquiry-files: admin briše" on storage.objects;
create policy "inquiry-files: admin briše" on storage.objects
  for delete to authenticated
  using (bucket_id = 'inquiry-files' and public.is_admin());

-- Slike modela: javno se prikazuju, samo admin otprema/briše
drop policy if exists "model-images: admin otprema" on storage.objects;
create policy "model-images: admin otprema" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'model-images' and public.is_admin());

drop policy if exists "model-images: admin menja" on storage.objects;
create policy "model-images: admin menja" on storage.objects
  for update to authenticated
  using (bucket_id = 'model-images' and public.is_admin());

drop policy if exists "model-images: admin briše" on storage.objects;
create policy "model-images: admin briše" on storage.objects
  for delete to authenticated
  using (bucket_id = 'model-images' and public.is_admin());

-- =====================================================================
--  POSLE pokretanja:
--  1) Authentication → Users → Add user → unesite e-mail i lozinku admina
--  2) Pokrenite (sa svojim e-mailom):
--       insert into public.admins (user_id)
--       select id from auth.users where email = 'admin@primer.rs';
--  3) Authentication → Sign In / Providers → Email:
--       isključite „Allow new users to sign up"
-- =====================================================================

-- ---------- Cene po zemljama ----------
-- Osnovna cena paketa važi za Srbiju; za druge zemlje procenat i/ili tačne cene.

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

-- =====================================================================
--  Prevodi sadržaja (Supabase → SQL Editor → Run).
--  Bezbedno je pokrenuti ponovo — postojeći prevodi i upiti ostaju.
--  Isti deo je i na kraju schema.sql.
--
--  content_translations — prevod srpskog teksta paketa i modela
--    source — tačan srpski tekst (kao u adminu za pakete/modele)
--    de, en, fr, bg… — prevod; prazno = koristi se ugrađeni prevod sajta
-- =====================================================================

create table if not exists public.content_translations (
  source text primary key check (char_length(source) between 1 and 2000),
  de text check (de is null or char_length(de) <= 4000),
  en text check (en is null or char_length(en) <= 4000),
  fr text check (fr is null or char_length(fr) <= 4000),
  updated_at timestamptz not null default now()
);
alter table public.content_translations enable row level security;

-- Kolone za ostale jezike zemalja iz ponude — unapred, da se SQL ne pokreće za svaki novi jezik
do $$
declare
  l text;
begin
  foreach l in array array['bg', 'ro', 'tr', 'hu', 'sk', 'cs', 'sl', 'el', 'it', 'pl', 'et', 'lv', 'lt', 'da', 'nl', 'es', 'no', 'fi', 'sv']
  loop
    execute format(
      'alter table public.content_translations add column if not exists %I text check (char_length(%I) <= 4000)', l, l);
  end loop;
end $$;

drop policy if exists "content_translations: svi vide" on public.content_translations;
create policy "content_translations: svi vide" on public.content_translations
  for select to anon, authenticated using (true);

drop policy if exists "content_translations: admin upisuje" on public.content_translations;
create policy "content_translations: admin upisuje" on public.content_translations
  for all to authenticated using (public.is_admin()) with check (public.is_admin());

drop trigger if exists content_translations_touch on public.content_translations;
create trigger content_translations_touch before update on public.content_translations
  for each row execute function public.touch_updated_at();

-- Na kom jeziku je posetilac poslao upit (da znate na kom jeziku da odgovorite)
alter table public.inquiries add column if not exists language text;
alter table public.inquiries drop constraint if exists inquiries_language_check;
alter table public.inquiries add constraint inquiries_language_check
  check (language is null or language ~ '^[a-z]{2}$');
