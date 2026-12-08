import { motion, useReducedMotion } from 'motion/react'
import { houseModels } from '../../data/houseModels'
import { CalendarClock, Check, TriangleAlert, Wallet } from 'lucide-react'
import { configuratorPricing, packagePlans } from '../../data/packages'
import { estimateLabel, formatEur, getModel, getPackage, priceFor, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import { onRequestLabel, priceText, showsPrices } from '../../lib/pricing'
import AnimatedPrice from './AnimatedPrice'
import AreaControl from './AreaControl'
import PricingNote from '../PricingNote'
import { FieldLabel, StepHeading, fieldClass } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

// Ikonice za napomene: šta je uključeno · temeljna ploča · rok · plaćanje
const NOTE_ICONS = [Check, TriangleAlert, CalendarClock, Wallet]

export default function StepPrice({
  state,
  update,
}: {
  state: ConfigState
  update: (patch: Partial<ConfigState>) => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const plan = getPackage(state.packageId) ?? packagePlans[0]
  const model = getModel(state.modelId)
  const total = priceFor(state.area, plan)
  // Zemlja bez upisanih cena: umesto obračuna „cena na upit"
  const priced = showsPrices()
  const max = Math.max(...packagePlans.map((p) => priceFor(state.area, p)))

  return (
    <div>
      <StepHeading
        step={3}
        title={t('stepPrice.title')}
        text={t('stepPrice.text')}
      />

      {/* Glavni obračun */}
      <div className="relative mt-8 overflow-hidden rounded-[30px] border border-[#4a2d19] bg-brand-brown p-6 text-brand-cream shadow-[0_40px_90px_-44px_rgba(74,45,25,0.9)] sm:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(240,230,210,0.18),transparent_65%)]"
        />
        <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-cream/55">
          {state.source === 'custom'
            ? t('summary.custom')
            : model
              ? t('model.number', { n: model.name })
              : t('summary.title')}{' '}
          · {t('stepPrice.package', { name: plan.name.toUpperCase() })}
        </span>
        {priced ? (
          <>
            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 font-serif text-2xl font-bold text-brand-cream/85 sm:text-3xl">
              <span className="rounded-2xl bg-brand-cream/10 px-4 py-2 tabular-nums">{state.area} m²</span>
              <span className="text-brand-cream/45">×</span>
              <span className="rounded-2xl bg-brand-cream/10 px-4 py-2 tabular-nums">{plan.pricePerM2}</span>
              <span className="text-brand-cream/45">=</span>
            </div>
            <div className="mt-4 font-serif text-5xl font-bold leading-none tracking-tight sm:text-7xl">
              <AnimatedPrice value={total} />
            </div>
          </>
        ) : (
          <>
            <div className="mt-5 font-serif text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              {onRequestLabel(true)}
            </div>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-cream/75 sm:text-base">
              {priceText('price.onRequestText')}
            </p>
          </>
        )}
        {/* Napomene ispod obračuna (tekst klijenta) */}
        <ul className="relative mt-7 grid gap-2.5 border-t border-brand-cream/15 pt-6 sm:grid-cols-2">
          {configuratorPricing.notes.map((note, i) => {
            const Icon = NOTE_ICONS[i] ?? Check
            return (
              <li
                key={note}
                className="flex items-start gap-3 rounded-2xl bg-brand-cream/[0.07] p-3.5 text-sm leading-snug text-brand-cream/90"
              >
                <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-brand-cream/15 text-brand-cream">
                  <Icon className="h-4 w-4" strokeWidth={2} />
                </span>
                <span className="pt-1">{note}</span>
              </li>
            )
          })}
        </ul>
      </div>

      {priced && (
      <div className="mt-6 space-y-5">
        {/* Primer obračuna za 70 m² */}
        <div className="rounded-[26px] border border-brand-brown/12 bg-white/45 p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/60">
            {t('stepPrice.example', { area: configuratorPricing.exampleArea })}
          </p>
          <table className="mt-4 w-full text-left">
            <thead>
              <tr className="border-b border-brand-brown/15 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/55">
                <th className="pb-2 font-bold">{t('summary.package')}</th>
                <th className="pb-2 text-right font-bold">{t('stepPrice.price')}</th>
              </tr>
            </thead>
            <tbody>
              {packagePlans.map((p) => (
                <tr key={p.id} className="border-b border-brand-brown/10 last:border-0">
                  <td className="py-3">
                    <span className="font-serif text-base font-bold uppercase tracking-[0.06em] text-brand-green">
                      {p.name}
                    </span>
                    <span className="ml-2 text-xs text-brand-brown/55">
                      {configuratorPricing.exampleArea} × {p.pricePerM2}
                    </span>
                  </td>
                  <td className="whitespace-nowrap py-3 pl-3 text-right font-serif text-lg font-bold tabular-nums text-brand-brown">
                    {estimateLabel(configuratorPricing.exampleArea, p)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {state.area !== configuratorPricing.exampleArea && (
            <button
              type="button"
              onClick={() => update({ area: configuratorPricing.exampleArea })}
              className="mt-3 cursor-pointer text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown underline-offset-4 hover:underline"
            >
              {t('stepPrice.calcFor', { area: configuratorPricing.exampleArea })}
            </button>
          )}
        </div>

        {/* Sva tri paketa za istu kvadraturu */}
        <div className="rounded-[26px] border border-brand-brown/12 bg-[#faf6ec]/80 p-5 sm:p-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/60">
            {t('stepPrice.allThree', { area: state.area })}
          </p>
          <ul className="mt-4 space-y-3">
            {packagePlans.map((p) => {
              const value = priceFor(state.area, p)
              const active = p.id === plan.id
              return (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => update({ packageId: p.id })}
                    aria-pressed={active}
                    className={`w-full cursor-pointer rounded-2xl p-3.5 text-left transition ${
                      active ? 'bg-brand-brown/[0.08]' : 'hover:bg-brand-brown/[0.04]'
                    }`}
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <span className="font-serif text-base font-bold uppercase tracking-[0.06em] text-brand-green">
                        {p.name}
                        <span className="ml-2 font-sans text-xs font-semibold normal-case tracking-normal text-brand-brown/55">
                          {state.area} × {p.pricePerM2}
                        </span>
                      </span>
                      <span className="font-serif text-lg font-bold tabular-nums text-brand-brown">
                        {formatEur(value)}
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 overflow-hidden rounded-full bg-brand-brown/10">
                      <motion.div
                        className={`h-full rounded-full ${active ? 'bg-brand-brown' : 'bg-brand-brown/35'}`}
                        initial={false}
                        animate={{ width: `${(value / max) * 100}%` }}
                        transition={{ duration: reduce ? 0 : 0.6, ease: softEase }}
                      />
                    </div>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
      )}

      <div className="mt-4">
        <PricingNote variant="compact" />
      </div>

      {/* Promena izbora na licu mesta */}
      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <div className="rounded-[26px] border border-brand-brown/12 bg-white/40 p-5 sm:p-6">
          <FieldLabel htmlFor="cfg-model-switch">{t('summary.model')}</FieldLabel>
          <select
            id="cfg-model-switch"
            value={state.source === 'custom' ? 'custom' : (state.modelId ?? '')}
            onChange={(e) => {
              const v = e.target.value
              if (v === 'custom') update({ source: 'custom' })
              else {
                const m = getModel(v)
                if (m) update({ source: 'catalog', modelId: m.id, area: m.area })
              }
            }}
            className={`${fieldClass} cursor-pointer`}
          >
            {!state.modelId && state.source !== 'custom' && <option value="">{t('summary.chooseModel')}</option>}
            {houseModels.map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} — {m.area} m²
              </option>
            ))}
            <option value="custom">{t('summary.custom')}</option>
          </select>

          <div className="mt-5">
            <FieldLabel>{t('summary.package')}</FieldLabel>
          </div>
          <div className="grid grid-cols-3 gap-1 rounded-full border border-brand-brown/15 bg-white/50 p-1">
            {packagePlans.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => update({ packageId: p.id })}
                className={`relative h-10 cursor-pointer rounded-full text-xs font-bold uppercase tracking-[0.08em] transition-colors ${
                  p.id === plan.id ? 'text-brand-cream' : 'text-brand-brown/70 hover:text-brand-brown'
                }`}
              >
                {p.id === plan.id && (
                  <motion.span
                    layoutId="cfg-price-pkg"
                    transition={{ duration: reduce ? 0 : 0.35, ease: softEase }}
                    className="absolute inset-0 rounded-full bg-brand-brown"
                  />
                )}
                <span className="relative">{p.name}</span>
              </button>
            ))}
          </div>
        </div>
        <AreaControl
          area={state.area}
          onChange={(v) => update({ area: v })}
          modelArea={state.source === 'catalog' ? model?.area : undefined}
        />
      </div>
    </div>
  )
}
