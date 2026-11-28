import { createClient, type SupabaseClient } from '@supabase/supabase-js'

/**
 * Supabase klijent. Adresa projekta i javni (publishable) ključ zadaju se u
 * `.env.local` (lokalno) i u podešavanjima hostinga:
 *   VITE_SUPABASE_URL=https://xxxx.supabase.co
 *   VITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
 * (Radi i stari „anon" ključ pod imenom VITE_SUPABASE_ANON_KEY.)
 * Javni ključ sme da bude u pregledaču — podatke štite pravila pristupa (RLS)
 * iz `supabase/schema.sql`. Tajni ključ (sb_secret_… / service_role) NIKADA
 * ne sme da bude ovde.
 *
 * Bez ovih promenljivih sajt radi sa ugrađenim podacima, a admin panel
 * prikazuje uputstvo za podešavanje.
 */
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const anonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as
  | string
  | undefined

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, storageKey: 'dreamofhome-admin' },
      })
    : null

export const isSupabaseConfigured = supabase !== null

export const BUCKET_INQUIRIES = 'inquiry-files'
export const BUCKET_MODELS = 'model-images'
