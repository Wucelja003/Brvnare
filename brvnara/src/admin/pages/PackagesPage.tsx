import { useCallback, useEffect, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronDown, Plus, Trash2 } from 'lucide-react'
import type { PackageRow } from '../../lib/catalog'
import type { SpecSection } from '../../data/packages'
import { formatEur } from '../../lib/configurator'
import { Button, Card, ErrorBox, Field, LinesInput, PageHeader, Spinner, Toggle } from '../ui'
import { errorText, inputClass, useToast } from '../utils'
import { fetchPackages, savePackage } from '../data'
import SeedBanner from '../SeedBanner'

const EXAMPLE_AREA = 70

export default function PackagesPage() {
  const toast = useToast()
  const [saved, setSaved] = useState<PackageRow[] | null>(null)
  const [drafts, setDrafts] = useState<Record<string, PackageRow>>({})
  const [active, setActive] = useState<string>('standard')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const rows = await fetchPackages()
      setSaved(rows)
      setDrafts(Object.fromEntries(rows.map((r) => [r.id, structuredClone(r)])))
      setError('')
    } catch (e) {
      setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  const isDirty = (id: string) => {
    const a = saved?.find((r) => r.id === id)
    return !!a && JSON.stringify(a) !== JSON.stringify(drafts[id])
  }

  const draft = drafts[active]
  const update = (patch: Partial<PackageRow>) =>
    setDrafts((d) => ({ ...d, [active]: { ...d[active], ...patch } }))

  const save = async () => {
    if (!draft) return
    if (!draft.name.trim() || !(draft.price_per_m2 > 0)) {
      toast('Naziv i cena po m² su obavezni.', 'error')
      return
    }
    setSaving(true)
    try {
      await savePackage(draft)
      setSaved((all) => all?.map((r) => (r.id === draft.id ? structuredClone(draft) : r)) ?? null)
      toast(`Paket ${draft.name.toUpperCase()} je sačuvan. Sajt prikazuje nove podatke pri sledećem učitavanju.`)
    } catch (e) {
      toast(`Čuvanje nije uspelo: ${errorText(e)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  /* --- Specifikacija --- */
  const setSpecs = (specs: SpecSection[]) => update({ specs })
  const setSection = (i: number, patch: Partial<SpecSection>) =>
    setSpecs(draft.specs.map((s, j) => (j === i ? { ...s, ...patch } : s)))
  const moveSection = (i: number, dir: -1 | 1) => {
    const next = [...draft.specs]
    const j = i + dir
    if (j < 0 || j >= next.length) return
    ;[next[i], next[j]] = [next[j], next[i]]
    setSpecs(next)
  }

  return (
    <div className="pb-24">
      <PageHeader
        title="Paketi i cene"
        text="Cena po m² se odmah koristi svuda na sajtu: kartice paketa, tabela za poređenje, modeli kuća, konfigurator i česta pitanja."
      />

      {error && <ErrorBox message={error} onRetry={load} />}
      {saved && saved.length === 0 && <SeedBanner packages models={false} onDone={load} />}

      {!saved && !error ? (
        <Spinner label="Učitavanje paketa…" />
      ) : draft ? (
        <>
          {/* Izbor paketa */}
          <div className="mb-5 flex gap-1 overflow-x-auto rounded-2xl bg-white p-1 ring-1 ring-brand-brown/10 sm:inline-flex">
            {saved?.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setActive(p.id)}
                className={`relative flex shrink-0 cursor-pointer items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold uppercase tracking-[0.08em] transition-colors ${
                  active === p.id ? 'bg-brand-brown text-brand-cream' : 'text-brand-brown/70 hover:bg-brand-brown/[0.06]'
                }`}
              >
                {drafts[p.id]?.name || p.name}
                <span className={`font-sans text-xs font-semibold normal-case tracking-normal ${active === p.id ? 'text-brand-cream/70' : 'text-brand-brown/50'}`}>
                  {formatEur(drafts[p.id]?.price_per_m2 ?? p.price_per_m2)}
                </span>
                {isDirty(p.id) && <span className="h-2 w-2 rounded-full bg-[#e2a35c]" title="Nesačuvane izmene" />}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-[1fr_1.15fr]">
            {/* Osnovno */}
            <div className="space-y-5">
              <Card className="p-5 sm:p-6">
                <p className="mb-4 font-semibold text-brand-brown">Cena</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Cena po m² (€)">
                    <input
                      type="number"
                      min={1}
                      value={draft.price_per_m2}
                      onChange={(e) => update({ price_per_m2: Number(e.target.value) })}
                      className={`${inputClass} font-serif text-lg font-bold`}
                    />
                  </Field>
                  <Field label="Napomena uz cenu">
                    <input value={draft.price_note} onChange={(e) => update({ price_note: e.target.value })} className={inputClass} />
                  </Field>
                </div>
                <p className="mt-3 rounded-xl bg-brand-brown/[0.05] px-3 py-2 text-sm text-brand-brown/75">
                  Primer: brvnara od {EXAMPLE_AREA} m² ={' '}
                  <strong className="font-serif text-brand-brown">{formatEur(EXAMPLE_AREA * (draft.price_per_m2 || 0))}</strong>
                </p>
              </Card>

              <Card className="space-y-4 p-5 sm:p-6">
                <p className="font-semibold text-brand-brown">Opis paketa</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Naziv">
                    <input value={draft.name} onChange={(e) => update({ name: e.target.value })} className={inputClass} />
                  </Field>
                  <Field label="Oznaka na kartici" hint="npr. „Klima uključena“ — može i prazno.">
                    <input value={draft.badge ?? ''} onChange={(e) => update({ badge: e.target.value || null })} className={inputClass} />
                  </Field>
                </div>
                <Field label="Slogan">
                  <input value={draft.tagline} onChange={(e) => update({ tagline: e.target.value })} className={inputClass} />
                </Field>
                <Field label="Opis">
                  <textarea rows={4} value={draft.description} onChange={(e) => update({ description: e.target.value })} className={`${inputClass} resize-y`} />
                </Field>
                <Toggle checked={draft.highlight} onChange={(v) => update({ highlight: v })} label="Istaknut paket (preporuka)" />
              </Card>

              <Card className="space-y-4 p-5 sm:p-6">
                <div>
                  <p className="font-semibold text-brand-brown">Ključne vrednosti</p>
                  <p className="text-xs text-brand-brown/55">Prikazuju se na kartici paketa (npr. Zidovi — 10 cm).</p>
                </div>
                {draft.stats.map((s, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={s.label}
                      placeholder="Naziv"
                      onChange={(e) => update({ stats: draft.stats.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })}
                      className={inputClass}
                    />
                    <input
                      value={s.value}
                      placeholder="Vrednost"
                      onChange={(e) => update({ stats: draft.stats.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) })}
                      className={inputClass}
                    />
                    <Button
                      variant="ghost"
                      aria-label="Ukloni"
                      className="w-10 shrink-0 px-0"
                      onClick={() => update({ stats: draft.stats.filter((_, j) => j !== i) })}
                      icon={<Trash2 className="h-4 w-4" />}
                    />
                  </div>
                ))}
                <Button
                  variant="secondary"
                  onClick={() => update({ stats: [...draft.stats, { label: '', value: '' }] })}
                  icon={<Plus className="h-4 w-4" />}
                >
                  Dodaj vrednost
                </Button>
              </Card>

              <Card className="p-5 sm:p-6">
                <Field label="Najvažnije stavke (kartica paketa)" hint="Jedna stavka po redu.">
                  <LinesInput value={draft.features} onChange={(v) => update({ features: v })} rows={7} />
                </Field>
              </Card>
            </div>

            {/* Specifikacija */}
            <Card className="p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-brand-brown">Kompletna specifikacija</p>
                  <p className="text-xs text-brand-brown/55">Sekcije A, B, C… sa stranice Paketi.</p>
                </div>
                <Button
                  variant="secondary"
                  icon={<Plus className="h-4 w-4" />}
                  onClick={() =>
                    setSpecs([
                      ...draft.specs,
                      { code: String.fromCharCode(65 + draft.specs.length), title: 'Nova sekcija', items: [] },
                    ])
                  }
                >
                  Sekcija
                </Button>
              </div>
              <div className="mt-4 space-y-2">
                {draft.specs.map((sec, i) => (
                  <details key={`${active}-${i}`} className="group rounded-2xl ring-1 ring-brand-brown/10 open:bg-brand-brown/[0.02]">
                    <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-brown text-xs font-bold text-brand-cream">
                        {sec.code}
                      </span>
                      <span className="flex-1 truncate text-sm font-semibold text-brand-brown">{sec.title}</span>
                      <span className="text-xs text-brand-brown/50">{sec.items.length} st.</span>
                      <ChevronDown className="h-4 w-4 text-brand-brown/50 transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="space-y-3 px-4 pb-4">
                      <div className="grid grid-cols-[80px_1fr] gap-3">
                        <Field label="Oznaka">
                          <input value={sec.code} onChange={(e) => setSection(i, { code: e.target.value })} className={inputClass} />
                        </Field>
                        <Field label="Naslov">
                          <input value={sec.title} onChange={(e) => setSection(i, { title: e.target.value })} className={inputClass} />
                        </Field>
                      </div>
                      <Field label="Uvod (nije obavezno)">
                        <input value={sec.intro ?? ''} onChange={(e) => setSection(i, { intro: e.target.value || undefined })} className={inputClass} />
                      </Field>
                      <Field label="Stavke" hint="Jedna stavka po redu.">
                        <LinesInput value={sec.items} onChange={(v) => setSection(i, { items: v })} rows={5} />
                      </Field>
                      <Field label="Nije uključeno (nije obavezno)">
                        <LinesInput
                          value={sec.excluded ?? []}
                          onChange={(v) => setSection(i, { excluded: v.length ? v : undefined })}
                          rows={2}
                        />
                      </Field>
                      <div className="flex flex-wrap gap-2">
                        <Button variant="ghost" className="h-8 text-xs" disabled={i === 0} onClick={() => moveSection(i, -1)} icon={<ArrowUp className="h-3.5 w-3.5" />}>
                          Gore
                        </Button>
                        <Button variant="ghost" className="h-8 text-xs" disabled={i === draft.specs.length - 1} onClick={() => moveSection(i, 1)} icon={<ArrowDown className="h-3.5 w-3.5" />}>
                          Dole
                        </Button>
                        <Button
                          variant="ghost"
                          className="ml-auto h-8 text-xs text-[#b4472f] hover:bg-[#b4472f]/10 hover:text-[#b4472f]"
                          onClick={() => setSpecs(draft.specs.filter((_, j) => j !== i))}
                          icon={<Trash2 className="h-3.5 w-3.5" />}
                        >
                          Ukloni sekciju
                        </Button>
                      </div>
                    </div>
                  </details>
                ))}
              </div>
            </Card>
          </div>

          {/* Traka za čuvanje */}
          <div className="fixed inset-x-0 bottom-0 z-20 border-t border-brand-brown/10 bg-[#f6f1e7]/95 backdrop-blur lg:left-64">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
              <p className="text-sm text-brand-brown/60">
                {isDirty(active) ? 'Imate nesačuvane izmene.' : 'Sve je sačuvano.'}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  disabled={!isDirty(active)}
                  onClick={() => {
                    const orig = saved?.find((r) => r.id === active)
                    if (orig) setDrafts((d) => ({ ...d, [active]: structuredClone(orig) }))
                  }}
                >
                  Poništi
                </Button>
                <Button onClick={save} loading={saving} disabled={!isDirty(active)}>
                  Sačuvaj {draft.name.toUpperCase()}
                </Button>
              </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  )
}
