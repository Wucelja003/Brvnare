import { motion, useReducedMotion } from 'motion/react'
import { softEase } from '../lib/motion'
import { comparisonRows, packagePlans } from '../data/packages'
import PricingNote from './PricingNote'
import { useI18n } from '../i18n/LanguageContext'

// Kolone: karakteristika + tri paketa. Na telefonu naziv ide u red iznad vrednosti.
const cols = 'grid grid-cols-3 sm:grid-cols-[1.3fr_1fr_1fr_1fr]'

// „Nije uključeno" / „Uključeno…" na svakom jeziku sajta
const NOT_INCLUDED = /^(nije uklju|nicht inbegriffen|not included|non inclus|не е включ|není v\sceně|ikke inkl|ingår inte|ni\svključ|nie\sje\sv\scene|nem\startoz|nu\seste\sinclus|δεν\sπεριλαμβ|dahil\sdeğil|non\scompres|nie\sw\scenie|niet\sinbegrepen|no\sincluid|ei\ssisälly|ei\ssisaldu|nav\siekļaut|neįskai)/i
const INCLUDED = /^(uklju|inbegriffen|included|inclus|включ|v\sceně|inkluder|ingår|vključ|v\scene|tartoz|inclus|περιλαμβ|dahil|compres|w\scenie|inbegrepen|incluid|sisältyy|sisaldub|iekļaut|įskai)/i

/** „Nije uključeno" se prikazuje prigušeno, „Uključeno…" sa kvačicom */
function Value({ text, strong }: { text: string; strong?: boolean }) {
  const no = NOT_INCLUDED.test(text)
  const yes = INCLUDED.test(text)
  if (no)
    return (
      <span className="inline-flex min-w-0 items-start gap-2 text-brand-brown/45 hyphens-auto [overflow-wrap:anywhere]">
        <span className="mt-[7px] hidden h-px w-3 shrink-0 bg-brand-brown/40 sm:block" />
        {text}
      </span>
    )
  return (
    <span
      className={`inline-flex min-w-0 items-start gap-2 hyphens-auto [overflow-wrap:anywhere] ${
        strong ? 'font-serif text-xl font-bold text-brand-brown sm:text-2xl' : 'text-brand-brown/90'
      }`}
    >
      {yes && (
        <span className="mt-0.5 hidden h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream sm:grid">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5" aria-hidden="true">
            <path d="M4 12l5 5L20 6" />
          </svg>
        </span>
      )}
      {text}
    </span>
  )
}

/**
 * Tabela za poređenje paketa — posebno istaknuta, čita se bez
 * horizontalnog skrola i na telefonu. Zaglavlje se lepi uz vrh dok se čita.
 */
export default function PackageComparison() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const hi = packagePlans.findIndex((p) => p.highlight)

  return (
    <div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-60px' }}
        transition={{ duration: 0.7, ease: softEase }}
        role="table"
        aria-label={t('compare.aria')}
        className="overflow-clip rounded-[30px] border border-brand-brown/15 bg-[#faf6ec]/85 shadow-[0_40px_90px_-46px_rgba(53,71,51,0.7)] backdrop-blur-sm"
      >
        {/* Zaglavlje */}
        <div role="row" className={`${cols} sticky top-24 z-10 bg-brand-brown text-brand-cream`}>
          <div role="columnheader" className="hidden items-end px-6 py-5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream/55 sm:flex">
            {t('compare.feature')}
          </div>
          {packagePlans.map((plan, i) => (
            <div
              key={plan.id}
              role="columnheader"
              className={`px-3 py-4 sm:px-5 sm:py-5 ${i === hi ? 'sm:bg-brand-cream/10' : ''}`}
            >
              <div className="font-serif text-base font-bold uppercase tracking-[0.06em] sm:text-xl">
                {plan.name}
              </div>
              {plan.badge && (
                <div className="mt-1 hidden text-[9px] font-bold uppercase tracking-[0.16em] text-brand-cream/55 sm:block">
                  {plan.badge}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Redovi */}
        {comparisonRows.map((row, r) => {
          const isPrice = r === 0
          return (
            <div
              key={row.label}
              role="row"
              className={`${cols} border-t border-brand-brown/10 transition-colors duration-300 hover:bg-brand-brown/[0.035] ${
                isPrice ? 'bg-brand-brown/[0.05]' : ''
              }`}
            >
              <div
                role="rowheader"
                className="col-span-3 px-4 pt-4 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/55 sm:col-span-1 sm:flex sm:items-center sm:px-6 sm:py-4 sm:text-sm sm:font-semibold sm:normal-case sm:tracking-normal sm:text-brand-green"
              >
                {row.label}
              </div>
              {row.values.map((v, i) => (
                <div
                  key={i}
                  role="cell"
                  className={`px-3 pb-4 pt-1.5 text-[13px] leading-snug sm:flex sm:items-center sm:px-5 sm:py-4 sm:text-sm ${
                    i === hi ? 'sm:bg-brand-brown/[0.05]' : ''
                  }`}
                >
                  <Value text={v} strong={isPrice} />
                </div>
              ))}
            </div>
          )
        })}
      </motion.div>
      <div className="mt-4 px-1">
        <PricingNote variant="footnote" />
      </div>
    </div>
  )
}
