import { motion, useReducedMotion } from 'motion/react'
import { House, Wrench, Zap, type LucideIcon } from 'lucide-react'
import { useI18n } from '../../i18n/LanguageContext'
import CountUp from '../fx/CountUp'
import { ease, WARRANTY_YEARS } from './scene'

const ICONS: LucideIcon[] = [House, Zap, Wrench]

/** Garancija na krov i elektroinstalacije i besplatan servis — tri velika broja */
export default function WarrantyList() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const units = t('process.warranty.units').split('|')
  const labels = t('process.warranty.items').split('|')

  return (
    <ul data-step-list className="mt-3 grid gap-2 sm:max-lg:grid-cols-3 xl:grid-cols-3">
      {WARRANTY_YEARS.map((years, i) => {
        const Icon = ICONS[i]
        // Dvadeset godina besplatnog servisa je najjača stavka, pa je svetla
        const strong = i === 2
        return (
          <motion.li
            key={years}
            initial={reduce ? false : { opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-12% 0px' }}
            transition={{ duration: 0.6, delay: 0.1 + i * 0.12, ease }}
            className={`flex min-w-0 items-center gap-3 rounded-2xl px-3.5 py-2 sm:max-lg:flex-col sm:max-lg:items-start sm:max-lg:gap-1.5 sm:max-lg:p-3.5 xl:flex-col xl:items-start xl:gap-1.5 xl:p-3.5 ${
              strong
                ? 'bg-brand-cream text-brand-brown shadow-[0_18px_36px_-22px_rgba(0,0,0,0.8)]'
                : 'bg-brand-cream/[0.1] text-brand-cream ring-1 ring-brand-cream/15'
            }`}
          >
            <span className="flex w-[104px] shrink-0 items-baseline gap-1.5 max-[359px]:w-[88px] sm:max-lg:w-full xl:w-full">
              <span className="font-serif text-[2.1rem] font-bold leading-none [&_span]:lining-nums tracking-tight max-[359px]:text-[1.8rem] xl:text-[2.5rem]">
                <CountUp to={years} duration={1.1} />
              </span>
              <span className="whitespace-nowrap text-[13px] font-bold max-[359px]:text-[11.5px]">{units[i]}</span>
              <Icon className="ml-auto hidden h-[18px] w-[18px] self-start opacity-70 sm:max-lg:block xl:block" strokeWidth={1.9} aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1 text-[13px] font-semibold leading-snug hyphens-auto [overflow-wrap:anywhere]">{labels[i]}</span>
            <Icon className="h-[18px] w-[18px] shrink-0 opacity-70 max-[359px]:hidden sm:max-lg:hidden xl:hidden" strokeWidth={1.9} aria-hidden="true" />
          </motion.li>
        )
      })}
    </ul>
  )
}
