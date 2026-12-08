import { AnimatePresence, motion } from 'motion/react'
import { packagePlans } from '../../data/packages'
import { onRequestLabel, showsPrices } from '../../lib/pricing'
import { STEPS, getModel, getPackage, priceFor, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import AnimatedPrice from './AnimatedPrice'
import { IconArrow, IconPencil } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

/** Rezime izbora sa živom cenom (desktop — lepi se uz desnu stranu) */
export default function SummaryCard({
  state,
  step,
  fileCount,
  onGo,
  onNext,
  nextLabel,
  nextDisabled,
  busy,
}: {
  state: ConfigState
  step: number
  fileCount: number
  onGo: (s: number) => void
  onNext: () => void
  nextLabel: string
  nextDisabled: boolean
  busy: boolean
}) {
  const { t } = useI18n()
  const model = getModel(state.modelId)
  const plan = getPackage(state.packageId)
  const shownPlan = plan ?? packagePlans[0]
  const isCustom = state.source === 'custom'

  const rows = [
    { k: t('summary.model'), v: isCustom ? t('summary.custom') : model?.name ?? t('summary.notChosen'), step: 1 },
    { k: t('summary.area'), v: `${state.area} m²`, step: 1 },
    { k: t('summary.package'), v: plan ? plan.name.toUpperCase() : t('summary.notChosen'), step: 2 },
    ...(fileCount
      ? [{ k: t('summary.files'), v: `${fileCount} ${fileCount === 1 ? t('summary.file.one') : t('summary.file.other')}`, step: 4 }]
      : []),
  ]

  return (
    <div className="overflow-hidden rounded-[30px] border border-[#4a2d19] bg-brand-brown text-brand-cream shadow-[0_40px_90px_-44px_rgba(74,45,25,0.9)]">
      {/* Slika izabranog modela */}
      <div className="relative h-40 overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          {!isCustom && model ? (
            <motion.img
              key={model.id}
              src={model.images[0]}
              alt=""
              initial={{ opacity: 0, scale: 1.08 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.6, ease: softEase }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <motion.div
              key={isCustom ? 'custom' : 'empty'}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 grid place-items-center bg-[#5a3720]"
            >
              <span className="flex flex-col items-center gap-2 text-brand-cream/60">
                <IconPencil className="h-7 w-7" />
                <span className="text-xs font-semibold">
                  {isCustom ? t('summary.yourProject') : t('summary.chooseModel')}
                </span>
              </span>
            </motion.div>
          )}
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-t from-brand-brown via-brand-brown/20 to-transparent" />
        <span className="absolute left-5 top-4 rounded-full bg-black/25 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.2em] backdrop-blur-md">
          {t('summary.step', { n: step, total: STEPS.length })}
        </span>
      </div>

      <div className="px-6 pb-6 pt-1">
        <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-brand-cream/55">{t('summary.title')}</p>
        <dl className="mt-3 divide-y divide-brand-cream/10">
          {rows.map((r) => (
            <div key={r.k} className="flex items-center justify-between gap-3 py-2.5">
              <dt className="text-xs text-brand-cream/55">{r.k}</dt>
              <dd>
                <button
                  type="button"
                  onClick={() => onGo(r.step)}
                  className="cursor-pointer text-right text-sm font-semibold text-brand-cream underline-offset-4 hover:underline"
                >
                  {r.v}
                </button>
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 rounded-2xl bg-brand-cream/10 p-4">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream/55">
            {plan ? t('summary.estimate') : t('summary.estimateFrom', { name: shownPlan.name })}
          </div>
          {showsPrices() ? (
            <>
              <div className="mt-1 font-serif text-4xl font-bold leading-none">
                <AnimatedPrice value={priceFor(state.area, shownPlan)} />
              </div>
              <div className="mt-2 text-xs text-brand-cream/60 tabular-nums">
                {state.area} m² × {shownPlan.pricePerM2}
              </div>
            </>
          ) : (
            <>
              <div className="mt-1 font-serif text-3xl font-bold leading-tight">{onRequestLabel(true)}</div>
              <div className="mt-2 text-xs text-brand-cream/60 tabular-nums">{state.area} m²</div>
            </>
          )}
          <div className="mt-2 text-[11px] leading-snug text-brand-cream/45">
            {t('summary.note')}
          </div>
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={nextDisabled || busy}
          className="group mt-5 flex h-[52px] w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-brand-cream text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-12px_rgba(0,0,0,0.5)] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:translate-y-0 disabled:hover:shadow-none"
        >
          {busy ? t('config.sending') : nextLabel}
          {!busy && <IconArrow className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />}
        </button>
      </div>
    </div>
  )
}
