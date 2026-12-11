import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  Download,
  FileText,
  Inbox,
  Mail,
  MapPin,
  Paperclip,
  Phone,
  RefreshCw,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { BUCKET_INQUIRIES, supabase } from '../../lib/supabase'
import { formatEur } from '../../lib/configurator'
import { getCountry } from '../../data/countries'
import { LANG_NAMES_SR } from '../../i18n/translations'
import Flag from '../../Components/Flag'
import { Button, Card, ConfirmDialog, ErrorBox, PageHeader, Spinner } from '../ui'
import { errorText, formatDate, inputClass, useToast } from '../utils'

type Status = 'new' | 'in_progress' | 'done' | 'archived'

interface Attachment {
  path: string
  name: string
  size: number
  type: string
}

export interface Inquiry {
  id: string
  created_at: string
  status: Status
  name: string
  phone: string
  email: string
  location: string | null
  /** Zemlja sa koje je upit poslat (kod, npr. 'de'); stariji upiti je nemaju */
  country?: string | null
  /** Jezik sajta na kom je upit poslat (sr, de, en, fr) — na tom jeziku odgovorite */
  language?: string | null
  source: 'catalog' | 'custom'
  model_id: string | null
  model_name: string | null
  area: number | null
  package_id: string | null
  package_name: string | null
  price_per_m2: number | null
  estimated_price: number | null
  project_note: string | null
  modify_model: boolean
  modification: string | null
  wishes: string | null
  attachments: Attachment[]
  admin_note: string | null
  updated_at: string
}

const STATUS: Record<Status, { label: string; pill: string; dot: string }> = {
  new: { label: 'Novo', pill: 'bg-[#e2a35c]/20 text-[#7a4a12]', dot: 'bg-[#e2a35c]' },
  in_progress: { label: 'U obradi', pill: 'bg-[#5b7fa6]/15 text-[#2f4f73]', dot: 'bg-[#5b7fa6]' },
  done: { label: 'Završeno', pill: 'bg-[#5d7356]/15 text-[#3c5236]', dot: 'bg-[#5d7356]' },
  archived: { label: 'Arhivirano', pill: 'bg-brand-brown/10 text-brand-brown/60', dot: 'bg-brand-brown/35' },
}
const STATUS_ORDER: Status[] = ['new', 'in_progress', 'done', 'archived']
type Filter = 'active' | Status

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'active', label: 'Svi aktivni' },
  { id: 'new', label: 'Novo' },
  { id: 'in_progress', label: 'U obradi' },
  { id: 'done', label: 'Završeno' },
  { id: 'archived', label: 'Arhivirano' },
]

const notifyCount = () => window.dispatchEvent(new Event('inquiries-changed'))

function StatusPill({ status }: { status: Status }) {
  const s = STATUS[status]
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold ${s.pill}`}>
      <span className={`h-1.5 w-1.5 rounded-full ${s.dot}`} />
      {s.label}
    </span>
  )
}

function choice(i: Inquiry) {
  return [i.model_name, i.area ? `${i.area} m²` : null, i.package_name].filter(Boolean).join(' · ')
}

/** „Nemačka" — za upite pre uvođenja zemalja prazno */
const countryName = (code: string | null | undefined) => (code ? getCountry(code).names.sr : '')

/** „Nemački" — za starije upite prazno */
const languageName = (lang: string | null | undefined) => (lang ? (LANG_NAMES_SR as Record<string, string>)[lang] ?? lang : '')

/* ---------- CSV (otvara se u Excelu) ---------- */

function exportCsv(rows: Inquiry[]) {
  const head = [
    'Datum', 'Status', 'Ime i prezime', 'Telefon', 'E-mail', 'Zemlja', 'Jezik', 'Lokacija', 'Model', 'Kvadratura (m²)',
    'Paket', 'Cena po m² (€)', 'Informativna cena (€)', 'Opis projekta', 'Izmena modela', 'Dodatne želje',
    'Prilozi', 'Napomena admina',
  ]
  const cell = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v)
    return /[;"\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s
  }
  const lines = rows.map((r) =>
    [
      formatDate(r.created_at), STATUS[r.status].label, r.name, r.phone, r.email, countryName(r.country), languageName(r.language), r.location, r.model_name,
      r.area, r.package_name, r.price_per_m2, r.estimated_price, r.project_note,
      r.modify_model ? r.modification || 'Da' : '', r.wishes, r.attachments.length, r.admin_note,
    ]
      .map(cell)
      .join(';'),
  )
  // BOM da bi Excel ispravno prikazao č, ć, š, ž, đ
  const blob = new Blob(['﻿' + [head.join(';'), ...lines].join('\r\n')], { type: 'text/csv;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `upiti-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(a.href)
}

/* ---------- Stranica ---------- */

export default function InquiriesPage() {
  const toast = useToast()
  const [rows, setRows] = useState<Inquiry[] | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<Filter>('active')
  const [query, setQuery] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const load = useCallback(async () => {
    if (!supabase) return
    setLoading(true)
    const { data, error: err } = await supabase
      .from('inquiries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(1000)
    setLoading(false)
    if (err) {
      setError(err.message)
      return
    }
    setError('')
    setRows(data as Inquiry[])
  }, [])

  useEffect(() => {
    if (!supabase) return
    const client = supabase
    const first = window.setTimeout(load, 0)
    const channel = client
      .channel('admin-inquiries-list')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'inquiries' }, () => {
        load()
        toast('Stigao je novi upit.')
      })
      .subscribe()
    return () => {
      clearTimeout(first)
      client.removeChannel(channel)
    }
  }, [load, toast])

  const update = async (id: string, patch: Partial<Inquiry>) => {
    if (!supabase) return false
    const { error: err } = await supabase.from('inquiries').update(patch).eq('id', id)
    if (err) {
      toast(`Izmena nije sačuvana: ${err.message}`, 'error')
      return false
    }
    setRows((all) => all?.map((r) => (r.id === id ? { ...r, ...patch } : r)) ?? null)
    notifyCount()
    return true
  }

  const remove = async (inq: Inquiry) => {
    if (!supabase) return
    try {
      if (inq.attachments.length) {
        await supabase.storage.from(BUCKET_INQUIRIES).remove(inq.attachments.map((a) => a.path))
      }
      const { error: err } = await supabase.from('inquiries').delete().eq('id', inq.id)
      if (err) throw err
      setRows((all) => all?.filter((r) => r.id !== inq.id) ?? null)
      setOpenId(null)
      notifyCount()
      toast('Upit je obrisan.')
    } catch (e) {
      toast(`Brisanje nije uspelo: ${errorText(e)}`, 'error')
    }
  }

  const counts = STATUS_ORDER.reduce(
    (acc, s) => ({ ...acc, [s]: rows?.filter((r) => r.status === s).length ?? 0 }),
    {} as Record<Status, number>,
  )
  const q = query.trim().toLowerCase()
  const visible = (rows ?? []).filter((r) => {
    const inFilter = filter === 'active' ? r.status !== 'archived' : r.status === filter
    const inQuery =
      !q ||
      [r.name, r.email, r.phone, r.location, r.model_name, r.package_name]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(q)
    return inFilter && inQuery
  })
  const open = rows?.find((r) => r.id === openId) ?? null

  return (
    <div>
      <PageHeader
        title="Upiti"
        text="Upiti poslati iz konfiguratora na sajtu. Novi upiti se pojavljuju sami, a status menjate u detaljima upita."
        actions={
          <>
            <Button variant="secondary" onClick={load} loading={loading} icon={<RefreshCw className="h-4 w-4" />}>
              Osveži
            </Button>
            <Button
              variant="secondary"
              onClick={() => exportCsv(visible)}
              disabled={!visible.length}
              icon={<Download className="h-4 w-4" />}
            >
              Izvoz (Excel)
            </Button>
          </>
        }
      />

      {/* Filteri */}
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-brand-brown/10">
          {FILTERS.map((f) => {
            const n =
              f.id === 'active' ? counts.new + counts.in_progress + counts.done : counts[f.id as Status]
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-colors ${
                  filter === f.id ? 'bg-brand-brown text-brand-cream' : 'text-brand-brown/70 hover:bg-brand-brown/[0.06]'
                }`}
              >
                {f.label}
                <span
                  className={`rounded-full px-1.5 text-xs tabular-nums ${
                    filter === f.id ? 'bg-brand-cream/20' : 'bg-brand-brown/[0.08]'
                  }`}
                >
                  {n}
                </span>
              </button>
            )
          })}
        </div>
        <label className="relative md:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-brown/40" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Pretraga: ime, e-mail, telefon…"
            className={`${inputClass} pl-9`}
          />
        </label>
      </div>

      {error && <ErrorBox message={error} onRetry={load} />}

      {!rows && !error ? (
        <Spinner label="Učitavanje upita…" />
      ) : rows && !visible.length ? (
        <Card className="flex flex-col items-center px-6 py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-brown/[0.07] text-brand-brown/60">
            <Inbox className="h-6 w-6" />
          </span>
          <p className="mt-3 font-semibold text-brand-brown">
            {rows.length ? 'Nema upita za izabrani filter.' : 'Još nema upita.'}
          </p>
          <p className="mt-1 text-sm text-brand-brown/55">
            {rows.length ? 'Promenite filter ili pretragu.' : 'Upiti poslati iz konfiguratora pojaviće se ovde.'}
          </p>
        </Card>
      ) : (
        <Card className="overflow-hidden">
          {/* Tabela (veći ekrani) */}
          <table className="hidden w-full text-left text-sm md:table">
            <thead className="bg-brand-brown/[0.04] text-xs font-bold uppercase tracking-[0.1em] text-brand-brown/55">
              <tr>
                <th className="px-4 py-3">Datum</th>
                <th className="px-4 py-3">Kupac</th>
                <th className="px-4 py-3">Izbor</th>
                <th className="px-4 py-3 text-right">Cena</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((r) => (
                <tr
                  key={r.id}
                  onClick={() => setOpenId(r.id)}
                  className={`cursor-pointer border-t border-brand-brown/8 transition-colors hover:bg-brand-brown/[0.03] ${
                    r.status === 'new' ? 'font-semibold' : ''
                  }`}
                >
                  <td className="whitespace-nowrap px-4 py-3.5 text-brand-brown/60">{formatDate(r.created_at)}</td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center gap-2 text-brand-brown">
                      {r.country && <Flag code={getCountry(r.country).code} className="h-[12px] w-4" />}
                      {r.name}
                    </div>
                    <div className="text-xs font-normal text-brand-brown/55">{r.email}</div>
                  </td>
                  <td className="px-4 py-3.5 text-brand-brown/80">
                    {choice(r) || '—'}
                    {r.attachments.length > 0 && (
                      <span className="ml-2 inline-flex items-center gap-1 text-xs text-brand-brown/50">
                        <Paperclip className="h-3 w-3" />
                        {r.attachments.length}
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-serif font-bold text-brand-brown">
                    {r.estimated_price ? formatEur(r.estimated_price) : '—'}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusPill status={r.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Kartice (telefon) */}
          <ul className="divide-y divide-brand-brown/8 md:hidden">
            {visible.map((r) => (
              <li key={r.id}>
                <button type="button" onClick={() => setOpenId(r.id)} className="w-full cursor-pointer p-4 text-left">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-brand-brown">{r.name}</p>
                      <p className="mt-0.5 truncate text-sm text-brand-brown/65">{choice(r) || '—'}</p>
                    </div>
                    <StatusPill status={r.status} />
                  </div>
                  <div className="mt-2 flex items-center justify-between text-xs text-brand-brown/55">
                    <span>{formatDate(r.created_at)}</span>
                    <span className="font-serif text-sm font-bold text-brand-brown">
                      {r.estimated_price ? formatEur(r.estimated_price) : ''}
                    </span>
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <AnimatePresence>
        {open && (
          <InquiryDetail
            key={open.id}
            inquiry={open}
            onClose={() => setOpenId(null)}
            onUpdate={(patch) => update(open.id, patch)}
            onDelete={() => remove(open)}
          />
        )}
      </AnimatePresence>
    </div>
  )
}

/* ---------- Detalji upita (bočni panel) ---------- */

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[120px_1fr] gap-3 border-b border-brand-brown/8 py-2.5 text-sm last:border-0">
      <span className="text-brand-brown/55">{label}</span>
      <span className="min-w-0 break-words font-medium text-brand-brown">{children}</span>
    </div>
  )
}

function InquiryDetail({
  inquiry: r,
  onClose,
  onUpdate,
  onDelete,
}: {
  inquiry: Inquiry
  onClose: () => void
  onUpdate: (patch: Partial<Inquiry>) => Promise<boolean>
  onDelete: () => Promise<void>
}) {
  const toast = useToast()
  const [note, setNote] = useState(r.admin_note ?? '')
  const [savingNote, setSavingNote] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [links, setLinks] = useState<Record<string, string>>({})

  // Privremeni linkovi za priloge (važe 1 sat)
  useEffect(() => {
    if (!supabase || !r.attachments.length) return
    let alive = true
    supabase.storage
      .from(BUCKET_INQUIRIES)
      .createSignedUrls(
        r.attachments.map((a) => a.path),
        3600,
      )
      .then(({ data }) => {
        if (!alive || !data) return
        const map: Record<string, string> = {}
        data.forEach((d) => {
          if (d.path && d.signedUrl) map[d.path] = d.signedUrl
        })
        setLinks(map)
      })
    return () => {
      alive = false
    }
  }, [r.attachments])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const saveNote = async () => {
    setSavingNote(true)
    const ok = await onUpdate({ admin_note: note.trim() || null })
    setSavingNote(false)
    if (ok) toast('Napomena je sačuvana.')
  }

  return (
    <>
      <motion.div
        className="fixed inset-0 z-40 bg-[#2a1a0f]/35 backdrop-blur-[2px]"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      />
      <motion.aside
        role="dialog"
        aria-modal="true"
        aria-label={`Upit — ${r.name}`}
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', stiffness: 320, damping: 36 }}
        className="fixed inset-y-0 right-0 z-50 flex w-full max-w-xl flex-col bg-[#fbf8f2] shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-brand-brown/10 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs text-brand-brown/55">{formatDate(r.created_at)}</p>
            <h2 className="mt-0.5 truncate text-xl font-bold text-brand-brown">{r.name}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Zatvori"
            className="grid h-9 w-9 shrink-0 cursor-pointer place-items-center rounded-xl text-brand-brown/70 hover:bg-brand-brown/[0.07]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
          {/* Status */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/55">Status</p>
            <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4">
              {STATUS_ORDER.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => r.status !== s && onUpdate({ status: s })}
                  className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-xs font-bold transition-colors ${
                    r.status === s ? 'bg-brand-brown text-brand-cream' : 'bg-white text-brand-brown/70 ring-1 ring-brand-brown/10 hover:ring-brand-brown/30'
                  }`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${STATUS[s].dot}`} />
                  {STATUS[s].label}
                </button>
              ))}
            </div>
          </div>

          {/* Kontakt */}
          <Card className="p-4">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/55">Kontakt</p>
            <div className="flex flex-wrap gap-2">
              <a href={`tel:${r.phone.replace(/[^\d+]/g, '')}`} className="inline-flex items-center gap-2 rounded-xl bg-brand-brown px-3 py-2 text-sm font-semibold text-brand-cream">
                <Phone className="h-4 w-4" />
                {r.phone}
              </a>
              <a href={`mailto:${r.email}`} className="inline-flex min-w-0 items-center gap-2 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-brand-brown ring-1 ring-brand-brown/15">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate">{r.email}</span>
              </a>
            </div>
            {r.country && (
              <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-brand-brown">
                <Flag code={getCountry(r.country).code} className="h-[15px] w-5" />
                {countryName(r.country)}
                {r.language && (
                  <span className="rounded-full bg-brand-green/10 px-2 py-0.5 text-[11px] font-bold text-brand-green">
                    Jezik: {languageName(r.language)}
                  </span>
                )}
              </p>
            )}
            {r.location && (
              <p className="mt-3 flex items-center gap-2 text-sm text-brand-brown/75">
                <MapPin className="h-4 w-4 shrink-0" />
                {r.location}
              </p>
            )}
          </Card>

          {/* Izbor */}
          <Card className="p-4">
            <p className="mb-1 text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/55">Izbor u konfiguratoru</p>
            <Row label="Model">{r.model_name ?? '—'}</Row>
            <Row label="Kvadratura">{r.area ? `${r.area} m²` : '—'}</Row>
            <Row label="Paket">{r.package_name ?? '—'}</Row>
            <Row label="Cena po m²">{r.price_per_m2 ? formatEur(r.price_per_m2) : r.package_name ? 'Na upit' : '—'}</Row>
            <Row label="Informativna cena">
              <span className="font-serif text-lg font-bold">{r.estimated_price ? formatEur(r.estimated_price) : '—'}</span>
            </Row>
            {r.source === 'custom' && <Row label="Opis projekta">{r.project_note || '—'}</Row>}
            {r.modify_model && <Row label="Izmena modela">{r.modification || 'Da'}</Row>}
            <Row label="Dodatne želje">{r.wishes || '—'}</Row>
          </Card>

          {/* Prilozi */}
          {r.attachments.length > 0 && (
            <Card className="p-4">
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/55">
                Prilozi ({r.attachments.length})
              </p>
              <ul className="space-y-1.5">
                {r.attachments.map((a) => (
                  <li key={a.path}>
                    <a
                      href={links[a.path] ?? undefined}
                      target="_blank"
                      rel="noreferrer"
                      aria-disabled={!links[a.path]}
                      className="flex items-center gap-3 rounded-xl bg-brand-brown/[0.04] px-3 py-2 text-sm text-brand-brown transition-colors hover:bg-brand-brown/[0.08]"
                    >
                      <FileText className="h-4 w-4 shrink-0 text-brand-brown/60" />
                      <span className="min-w-0 flex-1 truncate font-medium">{a.name}</span>
                      <span className="shrink-0 text-xs text-brand-brown/50">{(a.size / 1024 / 1024).toFixed(1)} MB</span>
                    </a>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Napomena */}
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-brand-brown/55">Interna napomena</p>
            <textarea
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Npr. pozvan 12.12, šalje skicu do petka…"
              className={`${inputClass} resize-y`}
            />
            <div className="mt-2 flex justify-end">
              <Button
                variant="secondary"
                onClick={saveNote}
                loading={savingNote}
                disabled={(r.admin_note ?? '') === note.trim()}
                className="h-9"
              >
                Sačuvaj napomenu
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 border-t border-brand-brown/10 px-5 py-3 sm:px-6">
          <Button variant="ghost" onClick={() => setConfirm(true)} icon={<Trash2 className="h-4 w-4" />} className="text-[#b4472f] hover:bg-[#b4472f]/10 hover:text-[#b4472f]">
            Obriši upit
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Zatvori
          </Button>
        </div>
      </motion.aside>

      <ConfirmDialog
        open={confirm}
        title="Obrisati upit?"
        text={`Upit od ${r.name} i svi njegovi prilozi biće trajno obrisani. Ovo ne može da se poništi — ako želite samo da ga sklonite iz liste, izaberite status „Arhivirano".`}
        loading={deleting}
        onClose={() => setConfirm(false)}
        onConfirm={async () => {
          setDeleting(true)
          await onDelete()
          setDeleting(false)
          setConfirm(false)
        }}
      />
    </>
  )
}
