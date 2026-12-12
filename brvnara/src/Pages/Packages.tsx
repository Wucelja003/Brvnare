import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { ArrowRight, ArrowUpRight, Check, Sparkles } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { packagePlans, type PackagePlan } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import SplitHeading from '../Components/fx/SplitHeading'
import Eyebrow from '../Components/fx/Eyebrow'
import PricingNote, { ImportantNote } from '../Components/PricingNote'

const ease = [0.22, 1, 0.36, 1] as const

/** Jedna kartica paketa; istaknuti paket (PREMIUM) je taman, sa svetlećom ivicom */
function PlanCard({ plan, index }: { plan: PackagePlan; index: number }) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const featured = !!plan.highlight

  return (
    <motion.article
      initial={reduce ? false : { opacity: 0, y: 48 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.85, delay: index * 0.12, ease }}
      whileHover={reduce ? undefined : { y: -10, transition: { duration: 0.4, ease } }}
      className={`group relative w-[86%] shrink-0 snap-center sm:w-[62%] lg:w-auto ${featured ? 'z-10 lg:-my-7' : ''}`}
    >
      {/* Topli sjaj iza istaknutog paketa */}
      {featured && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-6 -z-10 rounded-[48px] bg-[radial-gradient(closest-side,rgba(214,150,86,0.45),transparent)] blur-2xl transition-opacity duration-500 group-hover:opacity-100 lg:opacity-80"
        />
      )}

      <div
        className={`relative flex h-full flex-col overflow-hidden rounded-[30px] p-6 transition-shadow duration-500 sm:p-7 ${
          featured
            ? 'bg-[linear-gradient(160deg,#7a4b2b_0%,#4f301b_48%,#2e1b0e_100%)] text-brand-cream shadow-[0_60px_110px_-44px_rgba(60,34,16,0.95)] lg:py-10'
            : 'border border-brand-brown/12 bg-[#fbf7ee]/90 text-brand-brown shadow-[0_30px_70px_-42px_rgba(53,40,25,0.55)] backdrop-blur-sm group-hover:shadow-[0_50px_100px_-44px_rgba(53,40,25,0.75)]'
        }`}
      >
        {featured ? (
          <>
            <span aria-hidden="true" className="beam-border absolute inset-0" style={{ padding: '1.5px' }} />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-[radial-gradient(circle,rgba(255,214,160,0.22),transparent_65%)]"
            />
          </>
        ) : (
          <span
            aria-hidden="true"
            className="absolute inset-x-7 top-0 h-[3px] rounded-b-full bg-gradient-to-r from-brand-brown via-[#c8915a] to-brand-brown opacity-70 transition-opacity duration-500 group-hover:opacity-100"
          />
        )}

        {/* Naziv + oznaka — duga oznaka (npr. „Rekommenderas") prelazi iznad naziva */}
        <div className="relative flex flex-wrap-reverse items-end justify-between gap-3">
          <div className="min-w-0 flex-1 basis-[9rem]">
            <h3 className={`font-serif text-[1.7rem] font-bold uppercase tracking-[0.08em] ${featured ? 'text-brand-cream' : 'text-brand-green'}`}>
              {plan.name}
            </h3>
            <p className={`mt-1 text-sm leading-snug ${featured ? 'text-brand-cream/70' : 'text-brand-brown/65'}`}>{plan.tagline}</p>
          </div>
          {featured ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-cream px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown shadow-[0_10px_24px_-10px_rgba(0,0,0,0.5)]">
              <Sparkles className="h-3.5 w-3.5" />
              {t('packages.recommended')}
            </span>
          ) : (
            plan.badge && (
              <span className="shrink-0 rounded-full bg-brand-brown/[0.08] px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-brand-brown">
                {plan.badge}
              </span>
            )
          )}
        </div>

        {/* Cena */}
        <div className="relative mt-7 flex items-end gap-2">
          {showsPrices() ? (
            <>
              <span className="font-serif text-[3.4rem] font-bold leading-[0.9] tracking-tight">{plan.pricePerM2}</span>
              <span className={`pb-1.5 text-sm font-semibold ${featured ? 'text-brand-cream/60' : 'text-brand-brown/55'}`}>/ m²</span>
            </>
          ) : (
            // Na vrlo uskom telefonu (ispod 360 px) „Na povpraševanje" / „κατόπιν αιτήματος" dobija manja slova
            <span className="font-serif text-[2.3rem] font-bold leading-[0.95] tracking-tight max-[359px]:text-[1.9rem]">{plan.pricePerM2}</span>
          )}
        </div>

        {/* Važna napomena — odmah ispod cene (zahtev klijenta) */}
        <div className="relative mt-4">
          <ImportantNote dark={featured} brief />
        </div>

        {/* Izolacija */}
        <p className={`relative mt-6 text-[10px] font-bold uppercase tracking-[0.18em] ${featured ? 'text-brand-cream/55' : 'text-brand-brown/50'}`}>
          {t('packages.insulation')}
        </p>
        <div className="relative mt-2 grid grid-cols-3 gap-1.5">
          {plan.stats.map((s) => (
            <div
              key={s.label}
              className={`rounded-xl px-2 py-2 text-center ${featured ? 'bg-brand-cream/10 ring-1 ring-brand-cream/10' : 'bg-brand-brown/[0.06]'}`}
            >
              <span className="block font-serif text-base font-bold leading-tight">{s.value}</span>
              <span className={`block text-[10px] ${featured ? 'text-brand-cream/60' : 'text-brand-brown/55'}`}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Najvažnije stavke */}
        <ul className="relative mt-6 space-y-2.5">
          {plan.features.map((f) => (
            <li key={f} className={`flex items-start gap-3 text-sm leading-snug ${featured ? 'text-brand-cream/90' : 'text-brand-brown/85'}`}>
              <span
                className={`mt-px grid h-5 w-5 shrink-0 place-items-center rounded-full ${
                  featured ? 'bg-brand-cream text-brand-brown' : 'bg-brand-brown text-brand-cream'
                }`}
              >
                <Check className="h-3 w-3" strokeWidth={3} />
              </span>
              {f}
            </li>
          ))}
        </ul>

        {/* Akcije */}
        <div className="relative mt-auto pt-8">
          <Link
            to={`/konfigurator?paket=${plan.id}`}
            className={`group/cta flex h-[52px] items-center justify-between rounded-full pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] transition-all duration-300 hover:-translate-y-0.5 ${
              featured
                ? 'bg-brand-cream text-brand-brown shadow-[0_18px_40px_-16px_rgba(0,0,0,0.6)]'
                : 'bg-brand-brown text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] hover:bg-[#7c4e2f]'
            }`}
          >
            {t('packages.choose').replace('{name}', plan.name.toUpperCase())}
            <span
              className={`grid h-9 w-9 place-items-center rounded-full transition-transform duration-300 group-hover/cta:translate-x-0.5 ${
                featured ? 'bg-brand-brown text-brand-cream' : 'bg-brand-cream text-brand-brown'
              }`}
            >
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
          <Link
            to={`/paketi#paket-${plan.id}`}
            className={`mt-3 flex items-center justify-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] underline-offset-4 hover:underline ${
              featured ? 'text-brand-cream/75' : 'text-brand-brown/70'
            }`}
          >
            {t('packages.fullSpec')}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </motion.article>
  )
}

/** Paketi na početnoj strani — tri kartice, PREMIUM istaknut u sredini */
export default function Packages() {
  const { t } = useI18n()
  const reduce = useReducedMotion()

  return (
    <section id="paketi" className="relative scroll-mt-24 overflow-x-clip px-5 py-20 sm:px-8 sm:py-28">
      {/* Topla svetlost iza kartica */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[58%] -z-10 h-[560px] w-[min(1100px,130vw)] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(closest-side,rgba(200,145,90,0.22),transparent)] blur-2xl"
      />

      <div className="mx-auto max-w-6xl">
        {/* Zaglavlje */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-3xl">
            <Eyebrow text={t('packages.eyebrow')} />
            <SplitHeading
              pre={t('packages.titlePre')}
              highlight={t('packages.titleHighlight')}
              image="/brvnara_photo/Ent_8.jpg"
              imagePosition="40% 50%"
              className="mt-6 text-[2.6rem] leading-[1] tracking-[-0.02em] text-brand-green sm:text-6xl lg:text-[4.4rem]"
            />
            <motion.p
              initial={reduce ? false : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-10% 0px' }}
              transition={{ duration: 0.8, delay: 0.15, ease }}
              className="mt-5 max-w-xl leading-relaxed text-brand-brown/80"
            >
              {t('packages.subtitle')}
            </motion.p>
          </div>
          <Link
            to="/paketi#poredjenje"
            className="group hidden h-[52px] w-fit shrink-0 items-center gap-4 rounded-full border border-brand-brown/25 bg-[#faf6ec]/70 pl-6 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-brand-brown/50 lg:flex"
          >
            {t('packages.compare')}
            <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:translate-x-0.5">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        </div>

        {/* Kartice — na telefonu se prevlače */}
        <div className="-mx-5 mt-12 flex snap-x snap-mandatory scroll-px-5 items-stretch gap-4 overflow-x-auto px-5 pb-8 pt-8 [scrollbar-width:none] sm:-mx-8 sm:scroll-px-8 sm:px-8 lg:mx-0 lg:mt-14 lg:grid lg:grid-cols-3 lg:items-center lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {packagePlans.map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} index={i} />
          ))}
        </div>

        <div className="mx-auto mt-6 max-w-3xl lg:mt-14">
          <PricingNote variant="footnote" />
        </div>
        <div className="mt-8 text-center lg:hidden">
          <Link
            to="/paketi#poredjenje"
            className="inline-flex items-center gap-2 rounded-full border border-brand-brown/25 bg-[#faf6ec]/70 px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown backdrop-blur-sm"
          >
            {t('packages.compare')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
