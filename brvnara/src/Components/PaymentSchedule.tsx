import { motion, useReducedMotion } from 'motion/react'
import { FileSignature, House, KeyRound, Wallet } from 'lucide-react'
import { paymentSchedule } from '../data/packages'
import { softEase } from '../lib/motion'
import CountUp from './fx/CountUp'
import { useI18n } from '../i18n/LanguageContext'
import { percent, percentSign } from '../i18n/translations'

const ICONS = [FileSignature, House, KeyRound]
// Tri nijanse braon — od najtamnije (avans) ka najsvetlijoj
const SHADES = ['bg-brand-brown', 'bg-[#8d5f3b]', 'bg-[#b78d62]']

/** Dinamika plaćanja: 50% + 20% + 30% — grafički, kroz tri jasno odvojena koraka */
export default function PaymentSchedule() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const { steps } = paymentSchedule

  return (
    <div className="rounded-[30px] border border-brand-brown/12 bg-[#faf6ec]/80 p-6 shadow-[0_26px_60px_-40px_rgba(53,71,51,0.6)] backdrop-blur-sm sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-brand-brown px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream">
            <Wallet className="h-3.5 w-3.5" strokeWidth={2} />
            {steps.map((s) => percent(s.percent)).join(' + ')}
          </span>
          <h3 className="mt-4 text-2xl tracking-tight text-brand-green sm:text-3xl">{t('payment.title')}</h3>
        </div>
        <div className="flex items-baseline gap-2 rounded-2xl border border-brand-brown/15 bg-white/50 px-4 py-2.5">
          <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-brand-brown/60">
            {paymentSchedule.totalLabel}
          </span>
          <span className="font-serif text-2xl font-bold text-brand-brown">{percent(100)}</span>
        </div>
      </div>

      {/* Traka 50 / 20 / 30 */}
      <div className="mt-7 flex h-4 gap-1 overflow-hidden rounded-full" aria-hidden="true">
        {steps.map((s, i) => (
          <motion.span
            key={s.percent}
            style={{ flexBasis: `${s.percent}%` }}
            className={`h-full origin-left rounded-full ${SHADES[i]}`}
            initial={reduce ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.7, delay: 0.15 + i * 0.35, ease: softEase }}
          />
        ))}
      </div>

      {/* Tri koraka */}
      <ol className="mt-6 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => {
          const Icon = ICONS[i]
          return (
            <motion.li
              key={s.title}
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: 0.2 + i * 0.12, ease: softEase }}
              className="relative flex flex-col rounded-[24px] border border-brand-brown/12 bg-white/55 p-5 sm:p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="font-serif text-5xl font-bold leading-none text-brand-brown sm:text-6xl">
                  {percentSign().before}
                  <CountUp to={s.percent} />
                  {percentSign().after}
                </span>
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-cream font-serif text-[10px] font-bold text-brand-brown ring-1 ring-brand-brown/20">
                    {i + 1}
                  </span>
                </span>
              </div>
              <span className={`mt-4 h-1 w-10 rounded-full ${SHADES[i]}`} />
              <p className="mt-4 text-base font-bold leading-snug text-brand-brown">{s.title}</p>
              <p className="mt-2 text-sm leading-relaxed text-brand-brown/75">{s.when}</p>
            </motion.li>
          )
        })}
      </ol>

      {/* Uslovi i dinamika plaćanja — tekst */}
      <div className="mt-6 grid gap-5 rounded-[24px] bg-brand-brown/[0.05] p-5 sm:p-6 lg:grid-cols-[0.8fr_1.6fr]">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/60">
            {paymentSchedule.title}
          </p>
          <p className="mt-2 text-sm leading-relaxed text-brand-brown/80">{paymentSchedule.lead}</p>
        </div>
        <div>
          <ul className="space-y-2.5">
            {steps.map((s, i) => (
              <li key={s.detail} className="flex gap-3 text-sm leading-relaxed text-brand-brown/85">
                <span className={`mt-[7px] h-2 w-2 shrink-0 rounded-full ${SHADES[i]}`} />
                {s.detail}
              </li>
            ))}
          </ul>
          <p className="mt-4 text-sm font-semibold leading-relaxed text-brand-brown">{paymentSchedule.note}</p>
        </div>
      </div>
    </div>
  )
}
