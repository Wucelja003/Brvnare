import { motion, useReducedMotion } from 'motion/react'
import { STEPS } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import { IconCheck } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

/** Napredak kroz 5 koraka — završeni koraci su klikabilni */
export default function Stepper({
  step,
  maxReached,
  onGo,
}: {
  step: number
  maxReached: number
  onGo: (s: number) => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const progress = (step - 1) / (STEPS.length - 1)

  return (
    <nav aria-label={t('config.stepsAria')} className="relative">
      {/* Linija napretka iza krugova */}
      <div className="absolute left-[10%] right-[10%] top-[22px] h-[2px] rounded-full bg-brand-brown/15">
        <motion.div
          className="h-full origin-left rounded-full bg-brand-brown"
          initial={false}
          animate={{ scaleX: progress }}
          transition={{ duration: reduce ? 0 : 0.6, ease: softEase }}
        />
      </div>

      <ol className="relative grid grid-cols-5">
        {STEPS.map((s) => {
          const done = s.id < step
          const current = s.id === step
          const reachable = s.id <= maxReached
          return (
            <li key={s.id} className="flex flex-col items-center">
              <button
                type="button"
                disabled={!reachable}
                onClick={() => onGo(s.id)}
                aria-current={current ? 'step' : undefined}
                aria-label={t('config.stepAria', { n: s.id, title: t(`config.step${s.id}.title`) })}
                className={`relative grid h-11 w-11 place-items-center rounded-full border-2 font-serif text-sm font-bold transition-all duration-300 ${
                  current
                    ? 'scale-110 border-brand-brown bg-brand-brown text-brand-cream shadow-[0_0_0_6px_rgba(107,66,38,0.12)]'
                    : done
                      ? 'cursor-pointer border-brand-brown bg-brand-cream text-brand-brown hover:bg-brand-brown hover:text-brand-cream'
                      : reachable
                        ? 'cursor-pointer border-brand-brown/40 bg-brand-cream text-brand-brown/70'
                        : 'border-brand-brown/15 bg-brand-cream text-brand-brown/35'
                }`}
              >
                {done ? <IconCheck className="h-4 w-4" /> : s.id}
              </button>
              <span
                className={`mt-2.5 text-[10px] font-bold uppercase tracking-[0.16em] sm:text-[11px] ${
                  current ? 'text-brand-brown' : 'text-brand-brown/45'
                }`}
              >
                {t(`config.step${s.id}.label`)}
              </span>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
