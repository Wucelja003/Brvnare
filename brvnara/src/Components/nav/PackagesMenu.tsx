import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { useI18n } from '../../i18n/LanguageContext'
import { packagePlans } from '../../data/packages'
import { showsPrices } from '../../lib/pricing'
import { softEase } from '../../lib/motion'

/** Padajući meni ispod „Paketi" (desktop): tri paketa + prečice */
export default function PackagesMenu({
  open,
  id,
  onNavigate,
}: {
  open: boolean
  id: string
  onNavigate: () => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          id={id}
          initial={reduce ? { opacity: 0 } : { opacity: 0, y: -8, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: softEase } }}
          exit={{ opacity: 0, y: -6, scale: 0.98, transition: { duration: 0.18 } }}
          className="absolute left-1/2 top-full z-20 w-[min(92vw,540px)] -translate-x-1/2 pt-3"
        >
          <div className="relative overflow-hidden rounded-3xl border border-brand-brown/12 bg-[#faf6ec]/95 p-2 shadow-[0_34px_80px_-28px_rgba(53,71,51,0.55)] backdrop-blur-2xl">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-16 -top-20 h-48 w-48 rounded-full bg-[radial-gradient(circle,rgba(107,66,38,0.16),transparent_70%)]"
            />
            <ul className="relative">
              {packagePlans.map((p, i) => (
                <motion.li
                  key={p.id}
                  initial={reduce ? false : { opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0, transition: { duration: 0.4, ease: softEase, delay: 0.05 + i * 0.05 } }}
                >
                  <Link
                    to={`/paketi#paket-${p.id}`}
                    onClick={onNavigate}
                    className="group flex items-center gap-4 rounded-2xl px-3 py-3 transition-colors hover:bg-brand-brown/[0.06]"
                  >
                    <span
                      className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl font-serif text-sm font-bold ${
                        p.highlight ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/10 text-brand-brown'
                      }`}
                    >
                      {p.name.charAt(0)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="font-serif text-base font-bold uppercase tracking-[0.06em] text-brand-green">
                          {p.name}
                        </span>
                        <span className="whitespace-nowrap text-xs font-bold text-brand-brown">
                          {p.pricePerM2}
                          {showsPrices() && <span className="font-semibold text-brand-brown/50"> {t('nav.perM2')}</span>}
                        </span>
                      </span>
                      <span className="mt-0.5 block truncate text-[12.5px] text-brand-brown/60">{p.tagline}</span>
                    </span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="h-4 w-4 shrink-0 text-brand-brown/30 transition-[transform,color] duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-brown"
                    />
                  </Link>
                </motion.li>
              ))}
            </ul>
            <div className="relative mt-1 grid grid-cols-2 gap-2 border-t border-brand-brown/10 p-2 pt-3">
              <Link
                to="/paketi#poredjenje"
                onClick={onNavigate}
                className="flex h-11 items-center justify-center rounded-2xl bg-brand-brown/[0.07] text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown transition-colors hover:bg-brand-brown/[0.12]"
              >
                {t('nav.compare')}
              </Link>
              <Link
                to="/konfigurator"
                onClick={onNavigate}
                className="flex h-11 items-center justify-center rounded-2xl bg-brand-brown text-[11px] font-bold uppercase tracking-[0.14em] text-brand-cream transition-colors hover:bg-[#7c4e2f]"
              >
                {t('nav.configurator')}
              </Link>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
