import { useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { packagePlans, type PackagePlan } from '../../data/packages'
import { showsPrices } from '../../lib/pricing'
import { estimateLabel, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import PackageComparison from '../PackageComparison'
import PackageSpecList from '../PackageSpecList'
import Modal from './Modal'
import { ImportantNote } from '../PricingNote'
import { IconCheck, StepHeading } from './ui'
import { useI18n } from '../../i18n/LanguageContext'
import { rich } from '../../i18n/rich'

export default function StepPackage({
  state,
  update,
}: {
  state: ConfigState
  update: (patch: Partial<ConfigState>) => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [spec, setSpec] = useState<PackagePlan | null>(null)
  const [compare, setCompare] = useState(false)

  return (
    <div>
      <StepHeading
        step={2}
        title={t('stepPackage.title')}
        text={rich(t('stepPackage.text', { area: state.area }), (part, key) => (
          <strong key={key} className="text-brand-brown">
            {part}
          </strong>
        ))}
      />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        {packagePlans.map((p, i) => {
          const active = p.id === state.packageId
          return (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: reduce ? 0 : 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: softEase, delay: i * 0.07 }}
              className={`relative flex flex-col rounded-[26px] border p-6 transition-all duration-300 ${
                active
                  ? 'border-[#4a2d19] bg-brand-brown text-brand-cream shadow-[0_30px_70px_-34px_rgba(74,45,25,0.85)]'
                  : 'border-brand-brown/15 bg-[#faf6ec]/80 text-brand-brown hover:-translate-y-1 hover:border-brand-brown/40'
              }`}
            >
              <button
                type="button"
                onClick={() => update({ packageId: p.id })}
                aria-pressed={active}
                className="flex flex-1 cursor-pointer flex-col text-left"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3
                      className={`text-2xl uppercase tracking-[0.06em] ${
                        active ? 'text-brand-cream' : 'text-brand-green'
                      }`}
                    >
                      {p.name}
                    </h3>
                    {p.badge && (
                      <span
                        className={`mt-1 inline-block text-[10px] font-bold uppercase tracking-[0.16em] ${
                          active ? 'text-brand-cream/60' : 'text-brand-brown/50'
                        }`}
                      >
                        {p.badge}
                      </span>
                    )}
                  </div>
                  <span
                    className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition ${
                      active ? 'border-brand-cream bg-brand-cream text-brand-brown' : 'border-brand-brown/25 text-transparent'
                    }`}
                  >
                    <IconCheck className="h-3.5 w-3.5" />
                  </span>
                </div>

                <div className="mt-4 font-serif text-3xl font-bold">
                  {p.pricePerM2}
                  {showsPrices() && (
                    <span className={`ml-1 font-sans text-sm font-semibold ${active ? 'text-brand-cream/60' : 'text-brand-brown/50'}`}>
                      /m²
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <ImportantNote dark={active} brief />
                </div>
                <p className={`mt-3 text-sm leading-relaxed ${active ? 'text-brand-cream/75' : 'text-brand-brown/70'}`}>
                  {p.tagline}
                </p>

                <ul className="mt-5 flex-1 space-y-2">
                  {p.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-[13px] leading-snug">
                      <span
                        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full ${
                          active ? 'bg-brand-cream/20' : 'bg-brand-brown/10'
                        }`}
                      >
                        <IconCheck className="h-2.5 w-2.5" />
                      </span>
                      <span className={active ? 'text-brand-cream/85' : 'text-brand-brown/80'}>{f}</span>
                    </li>
                  ))}
                </ul>

                <div
                  className={`mt-6 rounded-2xl px-4 py-3 ${active ? 'bg-brand-cream/10' : 'bg-brand-brown/[0.06]'}`}
                >
                  <div className={`text-[10px] font-bold uppercase tracking-[0.16em] ${active ? 'text-brand-cream/55' : 'text-brand-brown/50'}`}>
                    {t('stepPackage.forArea', { area: state.area })}
                  </div>
                  <div className="mt-0.5 font-serif text-xl font-bold tabular-nums">
                    {estimateLabel(state.area, p)}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setSpec(p)}
                className={`mt-4 cursor-pointer text-center text-[11px] font-bold uppercase tracking-[0.14em] underline-offset-4 hover:underline ${
                  active ? 'text-brand-cream/85' : 'text-brand-brown/75'
                }`}
              >
                {t('stepPackage.viewSpec')}
              </button>
            </motion.div>
          )
        })}
      </div>

      <div className="mt-6 flex justify-center">
        <button
          type="button"
          onClick={() => setCompare(true)}
          className="flex h-12 cursor-pointer items-center gap-2 rounded-full border border-brand-brown/25 bg-white/40 px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition hover:border-brand-brown hover:bg-brand-brown hover:text-brand-cream"
        >
          {t('stepPackage.compareAll')}
        </button>
      </div>

      {/* Kompletna specifikacija paketa */}
      <Modal
        open={!!spec}
        onClose={() => setSpec(null)}
        eyebrow={spec ? (showsPrices() ? `${spec.pricePerM2}/m² · ${t('stepPackage.fullSpecLower')}` : t('packages.fullSpec')) : ''}
        title={spec ? t('stepPackage.packageName', { name: spec.name.toUpperCase() }) : ''}
        footer={
          spec && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-brand-brown/65">
                {t('stepPackage.forArea', { area: state.area })}:{' '}
                <strong className="text-brand-brown">{estimateLabel(state.area, spec)}</strong>
              </span>
              <button
                type="button"
                onClick={() => {
                  update({ packageId: spec.id })
                  setSpec(null)
                }}
                className="flex h-12 cursor-pointer items-center rounded-full bg-brand-brown px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream transition hover:bg-[#7c4e2f]"
              >
                {t('stepPackage.choose', { name: spec.name.toUpperCase() })}
              </button>
            </div>
          )
        }
      >
        {spec && (
          <>
            <p className="max-w-3xl font-serif text-lg italic text-brand-brown/80">{spec.tagline}</p>
            <p className="mt-2 max-w-3xl leading-relaxed text-brand-brown/70">{spec.description}</p>
            <div className="mt-5 max-w-3xl">
              <ImportantNote />
            </div>
            <PackageSpecList specs={spec.specs} className="mt-6" />
          </>
        )}
      </Modal>

      {/* Poređenje */}
      <Modal open={compare} onClose={() => setCompare(false)} eyebrow={t('packages.compareEyebrow')} title={t('models.comparePackages')}>
        <PackageComparison />
      </Modal>
    </div>
  )
}
