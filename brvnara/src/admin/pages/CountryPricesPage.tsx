import { useCallback, useEffect, useMemo, useState } from 'react'
import { RotateCcw, Save } from 'lucide-react'
import { sortedCountries, type CountryCode } from '../../data/countries'
import { defaultPackages, packageToRow, type PackageRow } from '../../lib/catalog'
import { countryPrice, formatPricePerM2, type CountryPriceRow } from '../../lib/pricing'
import Flag from '../../Components/Flag'
import { Button, Card, ErrorBox, PageHeader, Spinner } from '../ui'
import { errorText, inputClass, useToast } from '../utils'
import { fetchCountryPrices, fetchPackages, isMissingPricesTable, saveCountryPrices } from '../data'

/** Polja jedne zemlje dok se uređuju (tekst iz polja za unos) */
interface Draft {
  markup: string
  overrides: Record<string, string>
}

const COUNTRIES = sortedCountries('sr').filter((c) => c.code !== 'rs')

const toDraft = (row?: CountryPriceRow): Draft => ({
  markup: row?.markup_percent != null ? String(Number(row.markup_percent)) : '',
  overrides: Object.fromEntries(Object.entries(row?.overrides ?? {}).map(([k, v]) => [k, String(v)])),
})

const num = (s: string) => Number(s.trim().replace(',', '.'))

/** Red za bazu; null = zemlja nema nijednu cenu (biće obrisana → „Cena na upit") */
function toRow(code: string, d: Draft): CountryPriceRow | null {
  const markup = d.markup.trim() === '' ? null : num(d.markup)
  const overrides = Object.fromEntries(
    Object.entries(d.overrides)
      .filter(([, v]) => v.trim() !== '' && num(v) > 0)
      .map(([k, v]) => [k, Math.round(num(v))]),
  )
  if (markup == null && !Object.keys(overrides).length) return null
  return { country_code: code, markup_percent: markup, overrides }
}

const invalidMarkup = (d: Draft) => d.markup.trim() !== '' && !(num(d.markup) > -100 && num(d.markup) < 1000)
const same = (a: Draft, b: Draft) => JSON.stringify(toRow('x', a)) === JSON.stringify(toRow('x', b))

export default function CountryPricesPage() {
  const toast = useToast()
  const [packages, setPackages] = useState<PackageRow[] | null>(null)
  const [saved, setSaved] = useState<Record<string, Draft> | null>(null)
  const [drafts, setDrafts] = useState<Record<string, Draft>>({})
  const [error, setError] = useState('')
  const [missingTable, setMissingTable] = useState(false)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    try {
      const [pkgs, rows] = await Promise.all([fetchPackages(), fetchCountryPrices()])
      // Prazna baza paketa — osnovne cene sa sajta
      setPackages(pkgs.length ? pkgs : defaultPackages.map(packageToRow))
      const byCode = Object.fromEntries(COUNTRIES.map((c) => [c.code, toDraft(rows.find((r) => r.country_code === c.code))]))
      setSaved(byCode)
      setDrafts(structuredClone(byCode))
      setError('')
      setMissingTable(false)
    } catch (e) {
      if (isMissingPricesTable(e)) setMissingTable(true)
      else setError(errorText(e))
    }
  }, [])

  useEffect(() => {
    const t = window.setTimeout(load, 0)
    return () => clearTimeout(t)
  }, [load])

  const dirty = useMemo(
    () => (saved ? COUNTRIES.filter((c) => !same(saved[c.code], drafts[c.code])).map((c) => c.code) : []),
    [saved, drafts],
  )

  const update = (code: CountryCode, patch: Partial<Draft>) =>
    setDrafts((d) => ({ ...d, [code]: { ...d[code], ...patch } }))

  const save = async () => {
    const bad = dirty.find((code) => invalidMarkup(drafts[code]))
    if (bad) {
      toast(`Procenat za ${COUNTRIES.find((c) => c.code === bad)?.names.sr} nije ispravan (npr. 25 ili -10).`, 'error')
      return
    }
    const rows = dirty.map((code) => toRow(code, drafts[code])).filter((r): r is CountryPriceRow => !!r)
    const removed = dirty.filter((code) => !toRow(code, drafts[code]))
    setSaving(true)
    try {
      await saveCountryPrices(rows, removed)
      setSaved(structuredClone(drafts))
      toast('Cene su sačuvane. Sajt ih prikazuje pri sledećem učitavanju strane.')
    } catch (e) {
      toast(`Čuvanje nije uspelo: ${errorText(e)}`, 'error')
    } finally {
      setSaving(false)
    }
  }

  const plans = (packages ?? []).map((p) => ({ id: p.id, name: p.name, basePrice: p.price_per_m2 }))

  return (
    <div className="pb-28">
      <PageHeader
        title="Cene po zemljama"
        text="Osnovne cene važe za Srbiju. Za drugu zemlju upišite procenat u odnosu na osnovnu cenu (npr. 25 = 25% skuplje, 0 = iste cene), a po želji i tačnu cenu za pojedinačni paket. Zemlja bez upisanih cena prikazuje „Cena na upit”. Sve cene su u evrima, po m²."
      />

      {missingTable && (
        <Card className="p-5 sm:p-6">
          <p className="font-semibold text-brand-brown">Tabela za cene po zemljama još ne postoji u bazi</p>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-brand-brown/70">
            U Supabase otvorite <strong>SQL Editor → New query</strong>, nalepite sadržaj fajla{' '}
            <code className="rounded bg-brand-brown/[0.07] px-1.5 py-0.5 text-[13px]">supabase/cene-po-zemljama.sql</code> i
            kliknite <strong>Run</strong>. Zatim proverite ponovo.
          </p>
          <Button variant="secondary" className="mt-4" onClick={load}>
            Proveri ponovo
          </Button>
        </Card>
      )}
      {error && <ErrorBox message={error} onRetry={load} />}

      {!missingTable && !error && (!saved || !packages) && <Spinner label="Učitavanje cena…" />}

      {saved && packages && (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-brand-brown/10 bg-brand-brown/[0.035] text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown/55">
                  <th className="px-4 py-3">Zemlja</th>
                  <th className="w-[120px] px-2 py-3">Procenat</th>
                  {plans.map((p) => (
                    <th key={p.id} className="w-[128px] px-2 py-3">
                      {p.name}
                    </th>
                  ))}
                  <th className="w-[120px] px-4 py-3">Prikaz</th>
                </tr>
              </thead>
              <tbody>
                {/* Osnovne cene (Srbija) — menjaju se na strani „Paketi i cene" */}
                <tr className="border-b border-brand-brown/10 bg-[#faf6ec]">
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2.5 font-semibold text-brand-brown">
                      <Flag code="rs" className="h-[15px] w-5" />
                      Srbija · osnovne cene
                    </span>
                  </td>
                  <td className="px-2 py-3 text-brand-brown/50">—</td>
                  {plans.map((p) => (
                    <td key={p.id} className="px-2 py-3 font-serif text-base font-bold text-brand-brown">
                      {formatPricePerM2(p.basePrice)}
                    </td>
                  ))}
                  <td className="px-4 py-3 text-xs text-brand-brown/55">Paketi i cene</td>
                </tr>

                {COUNTRIES.map((c) => {
                  const d = drafts[c.code]
                  const row = toRow(c.code, d)
                  const table = new Map(row ? [[c.code, row]] : [])
                  const prices = plans.map((p) => countryPrice(p, c.code, table))
                  const on = prices.every((v) => v != null)
                  const changed = dirty.includes(c.code)
                  return (
                    <tr key={c.code} className="border-b border-brand-brown/[0.07] last:border-0">
                      <td className="px-4 py-2">
                        <span className="flex items-center gap-2.5 font-semibold text-brand-brown">
                          <Flag code={c.code} className="h-[15px] w-5" />
                          {c.names.sr}
                          {changed && <span className="h-2 w-2 rounded-full bg-[#e2a35c]" title="Nesačuvane izmene" />}
                        </span>
                      </td>
                      <td className="px-2 py-2">
                        <label className="relative block">
                          <input
                            inputMode="decimal"
                            value={d.markup}
                            onChange={(e) => update(c.code, { markup: e.target.value })}
                            placeholder="—"
                            aria-label={`Procenat za ${c.names.sr}`}
                            className={`${inputClass} pr-8 ${invalidMarkup(d) ? 'border-[#b4472f] ring-4 ring-[#b4472f]/10' : ''}`}
                          />
                          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-brown/45">%</span>
                        </label>
                      </td>
                      {plans.map((p, i) => (
                        <td key={p.id} className="px-2 py-2">
                          <label className="relative block">
                            <input
                              inputMode="numeric"
                              value={d.overrides[p.id] ?? ''}
                              onChange={(e) => update(c.code, { overrides: { ...d.overrides, [p.id]: e.target.value } })}
                              placeholder={prices[i] != null ? String(prices[i]) : 'na upit'}
                              aria-label={`${p.name} za ${c.names.sr}, € po m²`}
                              title="Prazno = računa se iz procenta. Upišite broj za tačnu cenu."
                              className={`${inputClass} pr-7 ${d.overrides[p.id]?.trim() ? 'font-bold' : ''}`}
                            />
                            <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-brand-brown/45">€</span>
                          </label>
                        </td>
                      ))}
                      <td className="px-4 py-2">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-bold ${
                            on ? 'bg-brand-green/10 text-brand-green' : 'bg-brand-brown/[0.07] text-brand-brown/60'
                          }`}
                        >
                          {on ? 'Cene' : 'Na upit'}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Traka za čuvanje */}
      {dirty.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-brand-brown/10 bg-white/95 px-4 py-3 backdrop-blur lg:left-64">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-brand-brown/70">
              Nesačuvane izmene: <strong>{dirty.length}</strong>{' '}
              {dirty.length === 1 ? 'zemlja' : dirty.length < 5 ? 'zemlje' : 'zemalja'}
            </p>
            <div className="flex gap-2">
              <Button variant="ghost" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setDrafts(structuredClone(saved ?? {}))}>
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
