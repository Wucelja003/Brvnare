import { useCallback, useEffect, useMemo, useState } from 'react'
import { RotateCcw, Save, Search, X } from 'lucide-react'
import { defaultModels, defaultPackages, rowToModel, rowToPackage } from '../../lib/catalog'
import { builtInTranslations, sourceTexts, type ContentTranslationRow } from '../../lib/content'
import { Button, Card, ErrorBox, PageHeader, Spinner } from '../ui'
import { errorText, inputClass, useToast } from '../utils'
import {
  fetchContentTranslations,
  fetchModels,
  fetchPackages,
  isMissingTranslationsTable,
  saveContentTranslations,
} from '../data'

/** Prevodi sadržaja (paketi, modeli, cena, rok i plaćanje) na nemački, engleski i francuski */

type Col = 'de' | 'en' | 'fr'
/** Redosled je isti kao u ugrađenom rečniku: [nemački, engleski, francuski] */
const COLS: { id: Col; label: string }[] = [
  { id: 'de', label: 'Deutsch' },
  { id: 'en', label: 'English' },
  { id: 'fr', label: 'Français' },
]

type Draft = Record<Col, string>
const EMPTY: Draft = { de: '', en: '', fr: '' }
const UNUSED = 'Ne koristi se'
const GROUPS = ['Paketi', 'Modeli', 'Cena, rok i plaćanje', UNUSED] as const

type Status = 'all' | 'missing' | 'edited'

interface Item {
  text: string
  group: string
  builtIn?: [string, string, string]
}

const PAGE = 25

const toDraft = (row?: ContentTranslationRow): Draft => ({
  de: row?.de ?? '',
  en: row?.en ?? '',
  fr: row?.fr ?? '',
})
const isEmpty = (d: Draft) => COLS.every((c) => !d[c.id].trim())
const same = (a: Draft = EMPTY, b: Draft = EMPTY) => COLS.every((c) => a[c.id].trim() === b[c.id].trim())
/** 1 tekst, 2 teksta, 5 tekstova */
function textsWord(n: number) {
  if (n % 10 === 1 && n % 100 !== 11) return 'tekst'
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'teksta'
  return 'tekstova'
}
/** Visina polja (za pregledače bez field-sizing) */
const rowsFor = (text: string) => Math.min(8, Math.max(1, Math.ceil(text.length / 34)))

export default function TranslationsPage() {
  const toast = useToast()
  const [items, setItems] = useState<Item[] | null>(null)
  const [saved, setSaved] = useState<Record<string, Draft>>({})
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [error, setError] = useState('')
  const [missingTable, setMissingTable] = useState(false)
  const [saving, setSaving] = useState(false)
  const [query, setQuery] = useState('')
  const [group, setGroup] = useState<string>('')
  const [status, setStatus] = useState<Status>('all')
  const [shown, setShown] = useState(PAGE)

  const load = useCallback(async () => {
    try {
      const [pkgs, models, rows, builtIn] = await Promise.all([
        fetchPackages(),
        fetchModels(),
        fetchContentTranslations(),
        builtInTranslations(),
      ])
      // Prazna baza — paketi i modeli sa sajta; neobjavljeni modeli se takođe prevode
      const texts = sourceTexts(
        pkgs.length ? pkgs.map(rowToPackage) : defaultPackages,
        models.length ? models.map(rowToModel) : defaultModels,
      )
      const known = new Set(texts.map((t) => t.text))
      // Prevodi teksta koji je u međuvremenu izmenjen ili obrisan
      const unused = rows.filter((r) => !known.has(r.source)).map((r) => ({ text: r.source, group: UNUSED }))
      setItems([...texts, ...unused].map((t) => ({ ...t, builtIn: builtIn[t.text] })))
      const bySource = Object.fromEntries(rows.map((r) => [r.source, toDraft(r)]))
      setSaved(bySource)
      setDrafts(structuredClone(bySource))
      setError('')
      setMissingTable(false)
    } catch (e) {
      if (isMissingTranslationsTable(e)) setMissingTable(true)
      else setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  const dirty = useMemo(
    () => Object.keys({ ...saved, ...drafts }).filter((s) => !same(saved[s], drafts[s])),
    [saved, drafts],
  )

  /** Jezik bez prevoda (ni vašeg ni ugrađenog) — na sajtu se vidi srpski tekst */
  const missing = useCallback(
    (item: Item) => COLS.some((c, i) => !drafts[item.text]?.[c.id].trim() && !item.builtIn?.[i]),
    [drafts],
  )
  const edited = useCallback((item: Item) => !isEmpty(drafts[item.text] ?? EMPTY), [drafts])

  const counts = useMemo(
    () => ({
      all: items?.length ?? 0,
      missing: items?.filter(missing).length ?? 0,
      edited: items?.filter(edited).length ?? 0,
    }),
    [items, missing, edited],
  )

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    return (items ?? []).filter((item) => {
      if (group && item.group !== group) return false
      if (status === 'missing' && !missing(item)) return false
      if (status === 'edited' && !edited(item)) return false
      if (!q) return true
      const d = drafts[item.text] ?? EMPTY
      return [item.text, ...(item.builtIn ?? []), d.de, d.en, d.fr].some((s) => s.toLowerCase().includes(q))
    })
  }, [items, query, group, status, drafts, missing, edited])

  const update = (text: string, col: Col, value: string) =>
    setDrafts((d) => ({ ...d, [text]: { ...(d[text] ?? EMPTY), [col]: value } }))

  const save = async () => {
    const rows: ContentTranslationRow[] = []
    const removed: string[] = []
    for (const source of dirty) {
      const d = drafts[source] ?? EMPTY
      if (isEmpty(d)) {
        if (saved[source]) removed.push(source)
      } else {
        const value = (c: Col) => d[c].trim() || null
        rows.push({ source, de: value('de'), en: value('en'), fr: value('fr') })
      }
    }
    setSaving(true)
    try {
      await saveContentTranslations(rows, removed)
      const next = structuredClone(drafts)
      for (const s of removed) delete next[s]
      setSaved(next)
      setDrafts(structuredClone(next))
      toast('Prevodi su sačuvani. Sajt ih prikazuje pri sledećem učitavanju strane.')
    } catch (e) {
      toast(`Čuvanje nije uspelo: ${errorText(e)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  const chip = (active: boolean) =>
    `rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
      active ? 'bg-brand-brown text-brand-cream' : 'bg-white text-brand-brown/70 ring-1 ring-brand-brown/12 hover:bg-brand-brown/[0.05]'
    }`

  const groups = GROUPS.filter((g) => items?.some((i) => i.group === g))

  return (
    <div className="pb-28">
      <PageHeader
        title="Prevodi"
        text="Tekstovi paketa i modela su već prevedeni na nemački, engleski i francuski (sivi tekst u poljima). Ovde možete da ih promenite: upišite svoj prevod i sačuvajte. Prazno polje = koristi se ugrađeni prevod. Kada promenite srpski tekst paketa ili modela, njegov prevod upišite ponovo."
      />

      {missingTable && (
        <Card className="p-5 sm:p-6">
          <p className="font-semibold text-brand-brown">Tabela za prevode još ne postoji u bazi</p>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-brand-brown/70">
            U Supabase otvorite <strong>SQL Editor → New query</strong>, nalepite sadržaj fajla{' '}
            <code className="rounded bg-brand-brown/[0.07] px-1.5 py-0.5 text-[13px]">supabase/prevodi.sql</code> i kliknite{' '}
            <strong>Run</strong>. Zatim proverite ponovo. Do tada sajt koristi ugrađene prevode.
          </p>
          <Button variant="secondary" className="mt-4" onClick={load}>
            Proveri ponovo
          </Button>
        </Card>
      )}
      {error && <ErrorBox message={error} onRetry={load} />}

      {!missingTable && !error && !items && <Spinner label="Učitavanje tekstova…" />}

      {items && (
        <>
          {/* Pretraga i filteri */}
          <div className="mb-5 space-y-3">
            <label className="relative block max-w-xl">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-brown/40" />
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value)
                  setShown(PAGE)
                }}
                placeholder="Pretraga (srpski ili prevod)…"
                aria-label="Pretraga tekstova"
                className={`${inputClass} pl-10 pr-10`}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Obriši pretragu"
                  className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-lg text-brand-brown/50 hover:bg-brand-brown/[0.07]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </label>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', `Svi (${counts.all})`],
                  ['missing', `Bez prevoda (${counts.missing})`],
                  ['edited', `Vaši prevodi (${counts.edited})`],
                ] as [Status, string][]
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={status === id}
                  onClick={() => {
                    setStatus(id)
                    setShown(PAGE)
                  }}
                  className={chip(status === id)}
                >
                  {label}
                </button>
              ))}
              <span className="mx-1 hidden w-px self-stretch bg-brand-brown/12 sm:block" />
              {['', ...groups].map((g) => (
                <button
                  key={g || 'sve'}
                  type="button"
                  aria-pressed={group === g}
                  onClick={() => {
                    setGroup(g)
                    setShown(PAGE)
                  }}
                  className={chip(group === g)}
                >
                  {g || 'Sve grupe'}
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 && (
            <Card className="p-8 text-center text-sm text-brand-brown/60">Nema tekstova za izabrane filtere.</Card>
          )}

          <div className="space-y-3">
            {visible.slice(0, shown).map((item) => {
              const d = drafts[item.text] ?? EMPTY
              const changed = dirty.includes(item.text)
              return (
                <Card key={item.text} className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold leading-relaxed text-brand-brown">
                      {changed && (
                        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#e2a35c] align-middle" title="Nesačuvane izmene" />
                      )}
                      {item.text}
                    </p>
                    <span className="shrink-0 rounded-full bg-brand-brown/[0.06] px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-brand-brown/55">
                      {item.group}
                    </span>
                  </div>
                  <div className="mt-3 grid gap-3 lg:grid-cols-3">
                    {COLS.map((c, i) => {
                      const own = d[c.id].trim()
                      const builtIn = item.builtIn?.[i]
                      return (
                        <div key={c.id}>
                          <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
                            <span className="text-brand-brown/55">{c.label}</span>
                            {own ? (
                              <span className="normal-case tracking-normal text-brand-green">vaš prevod</span>
                            ) : builtIn ? (
                              <button
                                type="button"
                                onClick={() => update(item.text, c.id, builtIn)}
                                className="normal-case tracking-normal text-brand-brown/45 underline-offset-2 hover:text-brand-brown hover:underline"
                              >
                                izmeni ugrađeni
                              </button>
                            ) : (
                              <span className="normal-case tracking-normal text-[#b4472f]">nema prevoda</span>
                            )}
                          </div>
                          <textarea
                            rows={rowsFor(own || builtIn || item.text)}
                            value={d[c.id]}
                            onChange={(e) => update(item.text, c.id, e.target.value)}
                            placeholder={builtIn ?? 'Nema prevoda — na sajtu se vidi srpski tekst'}
                            aria-label={`${c.label}: ${item.text}`}
                            className={`${inputClass} max-h-72 resize-y leading-relaxed field-sizing-content`}
                          />
                        </div>
                      )
                    })}
                  </div>
                </Card>
              )
            })}
          </div>

          {visible.length > shown && (
            <div className="mt-5 text-center">
              <Button variant="secondary" onClick={() => setShown((n) => n + PAGE)}>
                Prikaži još ({visible.length - shown})
              </Button>
            </div>
          )}
        </>
      )}

      {/* Traka za čuvanje */}
      {dirty.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-brown/10 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-brand-brown/70">
              Nesačuvane izmene: <strong>{dirty.length}</strong>{' '}
              {textsWord(dirty.length)}
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setDrafts(structuredClone(saved))}>
                Poništi
              </Button>
              <Button loading={saving} icon={<Save className="h-4 w-4" />} onClick={save}>
                Sačuvaj
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
