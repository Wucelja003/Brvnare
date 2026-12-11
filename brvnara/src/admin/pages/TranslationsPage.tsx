import { useCallback, useEffect, useMemo, useState } from 'react'
import { RotateCcw, Save, Search, X } from 'lucide-react'
import { defaultModels, defaultPackages, rowToModel, rowToPackage } from '../../lib/catalog'
import { builtInTranslations, sourceTexts, type ContentTranslationRow } from '../../lib/content'
import { LANG_NAMES, LANG_NAMES_SR, TRANSLATED, type Translated } from '../../i18n/translations'
import { Button, Card, ErrorBox, PageHeader, Spinner } from '../ui'
import { errorText, inputClass, useToast } from '../utils'
import {
  fetchContentTranslations,
  fetchModels,
  fetchPackages,
  isMissingTranslationsTable,
  saveContentTranslations,
} from '../data'

/** Prevodi sadržaja (paketi, modeli, cena, rok i plaćanje) — jezik po jezik */

type Draft = Partial<Record<Translated, string>>
const value = (d: Draft | undefined, l: Translated) => (d?.[l] ?? '').trim()
const UNUSED = 'Ne koristi se'
const GROUPS = ['Paketi', 'Modeli', 'Cena, rok i plaćanje', UNUSED] as const

type Status = 'all' | 'missing' | 'edited'

interface Item {
  text: string
  group: string
  builtIn: Draft
}

const PAGE = 25

const toDraft = (row: ContentTranslationRow): Draft =>
  Object.fromEntries(TRANSLATED.map((l) => [l, row[l] ?? '']))
const isEmpty = (d: Draft | undefined) => TRANSLATED.every((l) => !value(d, l))
const same = (a: Draft | undefined, b: Draft | undefined) => TRANSLATED.every((l) => value(a, l) === value(b, l))
/** 1 tekst, 2 teksta, 5 tekstova */
function textsWord(n: number) {
  if (n % 10 === 1 && n % 100 !== 11) return 'tekst'
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14)) return 'teksta'
  return 'tekstova'
}
/** Visina polja (za pregledače bez field-sizing) */
const rowsFor = (text: string) => Math.min(8, Math.max(1, Math.ceil(text.length / 52)))

export default function TranslationsPage() {
  const toast = useToast()
  const [items, setItems] = useState<Item[] | null>(null)
  const [saved, setSaved] = useState<Record<string, Draft>>({})
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [error, setError] = useState('')
  const [missingTable, setMissingTable] = useState(false)
  const [saving, setSaving] = useState(false)
  const [lang, setLang] = useState<Translated>(TRANSLATED[0])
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
      setItems(
        [...texts, ...unused].map((t) => ({
          ...t,
          builtIn: Object.fromEntries(TRANSLATED.map((l) => [l, builtIn[l]?.[t.text] ?? ''])),
        })),
      )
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

  /** Jezici sa nesačuvanim izmenama (tačka na dugmetu jezika) */
  const dirtyLangs = useMemo(
    () => new Set(TRANSLATED.filter((l) => dirty.some((s) => value(saved[s], l) !== value(drafts[s], l)))),
    [dirty, saved, drafts],
  )

  /** Bez prevoda na izabrani jezik (ni vašeg ni ugrađenog) — na sajtu se vidi srpski tekst */
  const missing = useCallback(
    (item: Item) => !value(drafts[item.text], lang) && !item.builtIn[lang],
    [drafts, lang],
  )
  const edited = useCallback((item: Item) => !!value(drafts[item.text], lang), [drafts, lang])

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
      return [item.text, item.builtIn[lang] ?? '', value(drafts[item.text], lang)].some((s) =>
        s.toLowerCase().includes(q),
      )
    })
  }, [items, query, group, status, drafts, lang, missing, edited])

  const update = (text: string, next: string) =>
    setDrafts((d) => ({ ...d, [text]: { ...d[text], [lang]: next } }))

  const save = async () => {
    const rows: ContentTranslationRow[] = []
    const removed: string[] = []
    for (const source of dirty) {
      const d = drafts[source]
      if (isEmpty(d)) {
        if (saved[source]) removed.push(source)
      } else {
        rows.push({ source, ...Object.fromEntries(TRANSLATED.map((l) => [l, value(d, l) || null])) })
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
        text="Tekstovi paketa i modela su već prevedeni (sivi tekst u poljima). Izaberite jezik, upišite svoj prevod i sačuvajte. Prazno polje = koristi se ugrađeni prevod. Kada promenite srpski tekst paketa ili modela, njegov prevod upišite ponovo."
      />

      {missingTable && (
        <Card className="p-5 sm:p-6">
          <p className="font-semibold text-brand-brown">Baza još nije spremna za prevode na sve jezike</p>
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
          {/* Jezik */}
          <div role="group" aria-label="Jezik prevoda" className="mb-4 flex flex-wrap gap-2">
            {TRANSLATED.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => {
                  setLang(l)
                  setShown(PAGE)
                }}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                  lang === l
                    ? 'bg-brand-green text-brand-cream'
                    : 'bg-white text-brand-brown/75 ring-1 ring-brand-brown/12 hover:bg-brand-brown/[0.05]'
                }`}
              >
                {LANG_NAMES_SR[l]}
                {dirtyLangs.has(l) && <span className="h-2 w-2 rounded-full bg-[#e2a35c]" title="Nesačuvane izmene" />}
              </button>
            ))}
          </div>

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
              const own = value(drafts[item.text], lang)
              const builtIn = item.builtIn[lang]
              const changed = value(saved[item.text], lang) !== own
              return (
                <Card key={item.text} className="grid gap-x-6 gap-y-3 p-4 sm:p-5 lg:grid-cols-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown/45">{item.group}</span>
                    <p className="mt-1 text-sm font-semibold leading-relaxed text-brand-brown">
                      {changed && (
                        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-[#e2a35c] align-middle" title="Nesačuvane izmene" />
                      )}
                      {item.text}
                    </p>
                  </div>
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold">
                      <span className="uppercase tracking-[0.12em] text-brand-brown/55">{LANG_NAMES[lang]}</span>
                      {own ? (
                        <span className="text-brand-green">vaš prevod</span>
                      ) : builtIn ? (
                        <button
                          type="button"
                          onClick={() => update(item.text, builtIn)}
                          className="text-brand-brown/45 underline-offset-2 hover:text-brand-brown hover:underline"
                        >
                          izmeni ugrađeni
                        </button>
                      ) : (
                        <span className="text-[#b4472f]">nema prevoda</span>
                      )}
                    </div>
                    <textarea
                      lang={lang}
                      rows={rowsFor(own || builtIn || item.text)}
                      value={drafts[item.text]?.[lang] ?? ''}
                      onChange={(e) => update(item.text, e.target.value)}
                      placeholder={builtIn || 'Nema prevoda — na sajtu se vidi srpski tekst'}
                      aria-label={`${LANG_NAMES_SR[lang]}: ${item.text}`}
                      className={`${inputClass} max-h-72 resize-y leading-relaxed field-sizing-content`}
                    />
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
