# Baza podataka i admin panel (Supabase)

Admin panel je na adresi **`/admin`** (npr. `https://vas-sajt.rs/admin`).
U njemu se uređuju **upiti iz konfiguratora**, **modeli kuća** i **paketi i cene**.

## Podešavanje (jednom)

1. Na [supabase.com](https://supabase.com) otvorite besplatan nalog i napravite novi projekat
   (region: npr. *Central EU (Frankfurt)*).
2. **SQL Editor → New query** → nalepite ceo fajl [`schema.sql`](./schema.sql) → **Run**.
3. **Authentication → Users → Add user** → e-mail i lozinka administratora.
4. U SQL Editoru pokrenite (sa e-mailom iz koraka 3):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@primer.rs';
   ```
5. **Authentication → Sign In / Providers → Email** → isključite *Allow new users to sign up*
   (nalozi se dodaju samo ručno, kao u koraku 3).
6. **Project Settings → API Keys** → kopirajte *Project URL* i **Publishable key**
   (`sb_publishable_...`) u fajl `.env.local` u korenu projekta (primer je u `.env.example`):
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
   ⚠️ Nikada ne koristite **Secret key** (`sb_secret_...`) ni stari `service_role` ključ na sajtu.
   Iste dve vrednosti dodajte i u podešavanja hostinga (npr. Vercel → Settings → Environment Variables).
7. Pokrenite sajt, otvorite `/admin`, prijavite se i kliknite **„Prenesi podatke sa sajta"**
   (na stranici *Paketi i cene* i *Modeli kuća*) — trenutni paketi i modeli prelaze u bazu.

## Kako radi

- **Upiti**: konfigurator čuva upit u tabelu `inquiries`, a priložene fajlove u privatno
  skladište `inquiry-files`. Posetilac može samo da pošalje upit — čita ih samo administrator.
- **Paketi i modeli**: sajt ih učitava iz baze. Ako baza nije dostupna, sajt prikazuje
  poslednje učitane (ili ugrađene) podatke — ništa ne puca.
- **Slike modela** idu u javno skladište `model-images`.
- **Bezbednost**: javni (publishable) ključ sme da bude na sajtu; podatke štite pravila pristupa (RLS)
  iz `schema.sql`. Admin može da bude samo nalog upisan u tabelu `admins`.

## Šta nije uključeno (za sledeći korak)

- **E-mail obaveštenje** firmi kada stigne novi upit — dodaje se preko Supabase
  *Database Webhook* / *Edge Function* i servisa za slanje pošte (npr. Resend).
  Do tada se novi upiti vide u admin panelu (pojavljuju se uživo, sa brojem novih u meniju).
