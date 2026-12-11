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
