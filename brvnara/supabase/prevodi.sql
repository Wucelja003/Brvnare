-- =====================================================================
--  Prevodi sadržaja — pokreće se JEDNOM (Supabase → SQL Editor → Run).
--  Bezbedno je pokrenuti ponovo. Isti deo je i na kraju schema.sql.
--
--  content_translations — prevod srpskog teksta paketa i modela
--    source — tačan srpski tekst (kao u adminu za pakete/modele)
--    de / en / fr — prevod; prazno = koristi se ugrađeni prevod sajta
-- =====================================================================

create table if not exists public.content_translations (
  source text primary key check (char_length(source) between 1 and 2000),
  de text check (de is null or char_length(de) <= 4000),
  en text check (en is null or char_length(en) <= 4000),
  fr text check (fr is null or char_length(fr) <= 4000),
  updated_at timestamptz not null default now()
);
alter table public.content_translations enable row level security;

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
alter table public.inquiries add column if not exists language text
  check (language is null or language in ('sr', 'en', 'de', 'fr'));
