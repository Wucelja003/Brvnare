-- =====================================================================
--  Jezik upita (Supabase → SQL Editor → Run).
--  Bezbedno je pokrenuti ponovo — postojeći upiti ostaju.
--  Isti deo je i na kraju schema.sql.
--
--  Dok se ne pokrene, upiti sa novih jezika (italijanski, poljski…) stižu
--  normalno, ali bez podatka na kom jeziku je posetilac gledao sajt.
-- =====================================================================

-- Na kom jeziku je posetilac poslao upit (da znate na kom jeziku da odgovorite)
alter table public.inquiries add column if not exists language text;
alter table public.inquiries drop constraint if exists inquiries_language_check;
alter table public.inquiries add constraint inquiries_language_check
  check (language is null or language ~ '^[a-z]{2}$');
