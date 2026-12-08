import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import type { Session } from '@supabase/supabase-js'
import { Earth, ExternalLink, House, Inbox, Languages, Layers, LogOut, ShieldAlert } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { Button, Field, Spinner, ToastProvider } from './ui'
import { inputClass } from './utils'
import { logoMask } from '../Components/process/scene'
import InquiriesPage from './pages/InquiriesPage'
import ModelsPage from './pages/ModelsPage'
import ModelEditor from './pages/ModelEditor'
import PackagesPage from './pages/PackagesPage'
import CountryPricesPage from './pages/CountryPricesPage'
import TranslationsPage from './pages/TranslationsPage'
import AdminErrorBoundary from './AdminErrorBoundary'

/** Admin panel: /admin — upiti, modeli kuća, paketi i cene */
export default function AdminApp() {
  // Pretraživači ne treba da indeksiraju admin panel
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const title = document.title
    document.title = 'Admin — Dream of Home'
    return () => {
      meta.remove()
      document.title = title
    }
  }, [])

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#f6f1e7] font-sans text-brand-brown">
        <AdminErrorBoundary>{isSupabaseConfigured ? <AuthGate /> : <SetupScreen />}</AdminErrorBoundary>
      </div>
    </ToastProvider>
  )
}

/* ---------- Prijava i provera prava ---------- */

function AuthGate() {
  const [session, setSession] = useState<Session | null | undefined>(undefined)
  // Rezultat provere važi samo za korisnika za kog je urađena
  const [check, setCheck] = useState<{ userId: string; ok: boolean } | null>(null)

  useEffect(() => {
    if (!supabase) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  const userId = session?.user.id
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    if (!supabase || !userId) return
    let alive = true
    supabase.rpc('is_admin').then(({ data, error }) => {
      if (alive) setCheck({ userId, ok: !error && data === true })
    })
    return () => {
      alive = false
    }
  }, [userId, attempt])

  const admin = check && check.userId === userId ? check.ok : null

  if (session === undefined) return <Spinner label="Učitavanje…" />
  if (!session) return <LoginScreen />
  if (admin === null) return <Spinner label="Provera pristupa…" />
  if (!admin) return <NoAccess email={session.user.email ?? ''} onRetry={() => setAttempt((n) => n + 1)} />
  return <Layout email={session.user.email ?? ''} />
}

function Brand({ dark = false }: { dark?: boolean }) {
  return (
    <span className="flex items-center gap-2.5">
      <span className={`grid h-9 w-9 place-items-center rounded-xl ${dark ? 'bg-brand-cream/12' : 'bg-brand-brown'}`}>
        <span className="h-5 w-5 bg-brand-cream" style={logoMask} />
      </span>
      <span className="leading-tight">
        <span className={`block font-serif text-[15px] font-bold ${dark ? 'text-brand-cream' : 'text-brand-brown'}`}>
          Dream <em className="font-normal">of Home</em>
        </span>
        <span className={`block text-[10px] font-bold uppercase tracking-[0.2em] ${dark ? 'text-brand-cream/55' : 'text-brand-brown/50'}`}>
          Admin panel
        </span>
      </span>
    </span>
  )
}

function LoginScreen() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (!supabase) return
    setLoading(true)
    setError('')
    const { error: err } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    setLoading(false)
    if (err)
      setError(
        /invalid login/i.test(err.message)
          ? 'Pogrešan e-mail ili lozinka.'
          : /fetch|network/i.test(err.message)
            ? 'Nema veze sa bazom. Proverite internet vezu i podešavanja (VITE_SUPABASE_URL).'
            : `Prijava nije uspela: ${err.message}`,
      )
  }

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <form
        onSubmit={submit}
        className="w-full max-w-sm rounded-[26px] border border-brand-brown/10 bg-white p-7 shadow-[0_30px_70px_-40px_rgba(53,40,25,0.7)]"
      >
        <Brand />
        <h1 className="mt-7 text-2xl font-bold text-brand-green">Prijava</h1>
        <p className="mt-1 text-sm text-brand-brown/60">Samo za administratore sajta.</p>
        <div className="mt-6 space-y-4">
          <Field label="E-mail">
            <input
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputClass}
            />
          </Field>
          <Field label="Lozinka">
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
            />
          </Field>
        </div>
        {error && <p className="mt-4 rounded-xl bg-[#b4472f]/[0.08] px-3 py-2 text-sm font-medium text-[#8a3320]">{error}</p>}
        <Button type="submit" loading={loading} className="mt-6 w-full">
          Prijavi se
        </Button>
        <a href="/" className="mt-4 block text-center text-xs font-semibold text-brand-brown/55 hover:text-brand-brown">
          ← Nazad na sajt
        </a>
      </form>
    </div>
  )
}

function NoAccess({ email, onRetry }: { email: string; onRetry: () => void }) {
  const [copied, setCopied] = useState(false)
  const [checking, setChecking] = useState(false)
  const sql = `insert into public.admins (user_id)\nselect id from auth.users where lower(email) = lower('${email.replace(/'/g, "''")}')\non conflict (user_id) do nothing;`

  return (
    <div className="grid min-h-screen place-items-center px-4 py-10">
      <div className="w-full max-w-lg rounded-[26px] border border-brand-brown/10 bg-white p-7 shadow-xl">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-[#b4472f]/10 text-[#b4472f]">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h1 className="mt-4 text-xl font-bold text-brand-brown">Nalog nema administratorska prava</h1>
        <p className="mt-2 text-sm leading-relaxed text-brand-brown/65">
          Prijavljeni ste kao <strong>{email}</strong>, ali ovaj nalog još nije upisan u tabelu administratora.
          U Supabase-u otvorite <strong>SQL Editor → New query</strong>, nalepite ovo i kliknite <strong>Run</strong>:
        </p>
        <pre className="mt-4 overflow-x-auto rounded-2xl bg-[#2a1a0f] p-4 text-xs leading-relaxed text-brand-cream">{sql}</pre>
        <div className="mt-5 flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(sql)
                setCopied(true)
                window.setTimeout(() => setCopied(false), 2000)
              } catch {
                /* kopiranje nije dozvoljeno — tekst može ručno da se označi */
              }
            }}
          >
            {copied ? 'Kopirano ✓' : 'Kopiraj SQL'}
          </Button>
          <Button
            loading={checking}
            onClick={() => {
              setChecking(true)
              onRetry()
              window.setTimeout(() => setChecking(false), 1200)
            }}
          >
            Proveri ponovo
          </Button>
          <Button variant="ghost" className="ml-auto" onClick={() => supabase?.auth.signOut()} icon={<LogOut className="h-4 w-4" />}>
            Odjavi se
          </Button>
        </div>
      </div>
    </div>
  )
}

/** Kada Supabase još nije povezan */
function SetupScreen() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-14">
      <Brand />
      <h1 className="mt-8 text-3xl font-bold text-brand-green">Povežite bazu podataka</h1>
      <p className="mt-2 text-sm leading-relaxed text-brand-brown/70">
        Admin panel radi sa Supabase bazom. Dok baza nije povezana, sajt koristi ugrađene podatke, a upiti
        iz konfiguratora se ne čuvaju.
      </p>
      <ol className="mt-6 space-y-3 text-sm leading-relaxed text-brand-brown/85">
        {[
          'Na supabase.com otvorite besplatan nalog i novi projekat.',
          'U SQL Editoru pokrenite fajl supabase/schema.sql iz projekta.',
          'U Authentication → Users dodajte nalog administratora, pa ga upišite u tabelu admins (uputstvo je na dnu schema.sql).',
          'Iz Project Settings → API Keys kopirajte Project URL i Publishable key (sb_publishable_…) u fajl .env.local:',
        ].map((s, i) => (
          <li key={s} className="flex gap-3 rounded-2xl bg-white p-4 ring-1 ring-brand-brown/10">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand-brown text-xs font-bold text-brand-cream">
              {i + 1}
            </span>
            {s}
          </li>
        ))}
      </ol>
      <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#2a1a0f] p-4 text-xs leading-relaxed text-brand-cream">
        {'VITE_SUPABASE_URL=https://xxxx.supabase.co\nVITE_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...'}
      </pre>
      <p className="mt-3 text-sm text-brand-brown/65">
        Zatim ponovo pokrenite sajt (i iste dve vrednosti dodajte u podešavanja hostinga).
      </p>
    </div>
  )
}

/* ---------- Raspored: meni + stranice ---------- */

function useNewInquiriesCount() {
  const [count, setCount] = useState(0)
  const load = useCallback(async () => {
    if (!supabase) return
    const { count: c } = await supabase
      .from('inquiries')
      .select('id', { count: 'exact', head: true })
      .eq('status', 'new')
    setCount(c ?? 0)
  }, [])

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    const first = window.setTimeout(load, 0)
    const onFocus = () => load()
    window.addEventListener('focus', onFocus)
    window.addEventListener('inquiries-changed', onFocus)
    // Novi upiti stižu uživo (ako je uključen Realtime za tabelu)
    const channel = client
      .channel('admin-inquiries-count')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'inquiries' }, () => load())
      .subscribe()
    return () => {
      clearTimeout(first)
      window.removeEventListener('focus', onFocus)
      window.removeEventListener('inquiries-changed', onFocus)
      client.removeChannel(channel)
    }
  }, [load])

  return count
}

function Layout({ email }: { email: string }) {
  const newCount = useNewInquiriesCount()
  const { pathname } = useLocation()
  const links = [
    // Pune putanje — relativne bi se nadovezivale na trenutnu adresu (/admin/upiti/modeli…)
    { to: '/admin/upiti', label: 'Upiti', Icon: Inbox, badge: newCount },
    { to: '/admin/modeli', label: 'Modeli kuća', Icon: House },
    { to: '/admin/paketi', label: 'Paketi i cene', Icon: Layers },
    { to: '/admin/cene-po-zemljama', label: 'Cene po zemljama', Icon: Earth },
    { to: '/admin/prevodi', label: 'Prevodi', Icon: Languages },
  ]

  const linkClass = (active: boolean, dark: boolean) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors ${
      dark
        ? active
          ? 'bg-brand-cream text-brand-brown'
          : 'text-brand-cream/75 hover:bg-brand-cream/10 hover:text-brand-cream'
        : active
          ? 'bg-brand-brown text-brand-cream'
          : 'text-brand-brown/70 hover:bg-brand-brown/[0.07]'
    }`

  return (
    <div className="lg:pl-64">
      {/* Bočni meni (desktop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col bg-[#3d2513] p-4 lg:flex">
        <div className="px-2 py-2">
          <Brand dark />
        </div>
        <nav className="mt-8 space-y-1">
          {links.map(({ to, label, Icon, badge }) => (
            <NavLink key={to} to={to} className={({ isActive }) => linkClass(isActive, true)}>
              <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
              <span className="flex-1">{label}</span>
              {!!badge && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#e2a35c] px-1.5 text-[11px] font-bold text-[#2a1a0f]">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
        <div className="mt-auto space-y-1 border-t border-brand-cream/10 pt-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-cream/75 hover:bg-brand-cream/10 hover:text-brand-cream"
          >
            <ExternalLink className="h-[18px] w-[18px]" strokeWidth={1.9} />
            Pogledaj sajt
          </a>
          <button
            type="button"
            onClick={() => supabase?.auth.signOut()}
            className="flex w-full cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-brand-cream/75 hover:bg-brand-cream/10 hover:text-brand-cream"
          >
            <LogOut className="h-[18px] w-[18px]" strokeWidth={1.9} />
            Odjava
          </button>
          <p className="truncate px-3 pt-2 text-xs text-brand-cream/45">{email}</p>
        </div>
      </aside>

      {/* Gornja traka (telefon / tablet) */}
      <header className="sticky top-0 z-30 border-b border-brand-brown/10 bg-[#f6f1e7]/95 backdrop-blur lg:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Brand />
          <button
            type="button"
            onClick={() => supabase?.auth.signOut()}
            aria-label="Odjava"
            className="grid h-10 w-10 cursor-pointer place-items-center rounded-xl text-brand-brown hover:bg-brand-brown/[0.07]"
          >
            <LogOut className="h-5 w-5" />
          </button>
        </div>
        <nav className="flex gap-1 overflow-x-auto px-3 pb-3">
          {links.map(({ to, label, Icon, badge }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `${linkClass(isActive, false)} shrink-0`}>
              <Icon className="h-4 w-4" />
              {label}
              {!!badge && (
                <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#e2a35c] px-1.5 text-[11px] font-bold text-[#2a1a0f]">
                  {badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        {/* Greška na jednoj stranici ne ruši ceo panel; menjanjem stranice se resetuje */}
        <AdminErrorBoundary key={pathname}>
        <Routes>
          <Route index element={<Navigate to="/admin/upiti" replace />} />
          <Route path="upiti" element={<InquiriesPage />} />
          <Route path="modeli" element={<ModelsPage />} />
          <Route path="modeli/:id" element={<ModelEditor />} />
          <Route path="paketi" element={<PackagesPage />} />
          <Route path="cene-po-zemljama" element={<CountryPricesPage />} />
          <Route path="prevodi" element={<TranslationsPage />} />
          <Route path="*" element={<Navigate to="/admin/upiti" replace />} />
        </Routes>
        </AdminErrorBoundary>
      </main>
    </div>
  )
}

