import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useRef } from 'react'
import { ArrowRight, ArrowUpRight, CalendarClock, Footprints, KeyRound, Layers, Wallet } from 'lucide-react'
import { useI18n } from '../i18n/LanguageContext'
import { euroSign, percent } from '../i18n/translations'
import { useCountry } from '../i18n/country'
import { softEase } from '../lib/motion'
import { buildDeadline, packagePlans, priceIncluded } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import { sortedCountries } from '../data/countries'
import Flag from '../Components/Flag'
import CountUp from '../Components/fx/CountUp'
import ClosingCta from '../Components/ClosingCta'
import { rich } from '../i18n/rich'

/**
 * O nama — ko smo i kako radimo. Sav tekst je iz materijala klijenta
 * (saradnja sa Jela Komerc, ključ u ruke, paketi, rok, plaćanje).
 */
export default function AboutPage() {
  const { t, lang } = useI18n()
  const { country } = useCountry()
  const reduce = useReducedMotion()
  const heroRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] })
  const photoY = useTransform(scrollYProgress, [0, 1], ['0%', '10%'])
  const insetY = useTransform(scrollYProgress, [0, 1], [0, -80])

  const reveal = (delay = 0) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-10% 0px' },
    transition: { duration: 0.8, delay, ease: softEase },
  })

  const fromPrice = packagePlans[0]

  const facts = [
    { Icon: CalendarClock, value: buildDeadline.days, prefix: '', suffix: '', label: t('intro.days.unit'), text: t('about.fact.days') },
    showsPrices()
      ? { Icon: Layers, value: fromPrice.priceValue, prefix: euroSign().before, suffix: euroSign().after, label: t('about.fact.perM2'), text: t('about.fact.threePackages') }
      : { Icon: Layers, value: 3, prefix: '', suffix: '', label: t('about.fact.packages'), text: 'STANDARD, PREMIUM, LUX' },
    { Icon: Footprints, value: 7, prefix: '', suffix: '', label: t('about.fact.steps'), text: t('about.fact.stepsText') },
    { Icon: Wallet, value: 3, prefix: '', suffix: '', label: t('about.fact.payments'), text: [50, 20, 30].map((n) => percent(n)).join(' + ') },
  ]

  const steps = ['step0', 'step1', 'step2', 'papers', 'step3', 'step4', 'step5'].map((key) => ({
    title: t(`process.${key}.title`),
    desc: t(`process.${key}.desc`),
  }))

  return (
    <div className="pb-10">
      {/* Uvod */}
      <section ref={heroRef} className="px-5 pb-16 pt-10 sm:px-8 sm:pb-24 sm:pt-16">
        <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
          <div>
            <motion.div {...reveal()} className="flex items-center gap-4">
              <span className="h-px w-12 bg-brand-brown/40" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">{t('nav.about')}</span>
            </motion.div>
            <motion.h1
              {...reveal(0.05)}
              className="mt-6 text-[3.4rem] font-bold leading-[0.95] tracking-tight text-brand-green sm:text-7xl xl:text-8xl"
            >
              Dream <span className="font-normal italic text-brand-brown">of Home</span>
            </motion.h1>
            <motion.p {...reveal(0.15)} className="mt-7 max-w-xl text-lg leading-relaxed text-brand-brown sm:text-xl">
              {rich(t('about.lead'), (part, key) => (
                <strong key={key} className="font-semibold">
                  {part}
                </strong>
              ))}
            </motion.p>
            <motion.div {...reveal(0.25)} className="mt-9 flex flex-wrap items-center gap-x-7 gap-y-4">
              <Link
                to="/modeli"
                className="group flex h-[52px] items-center gap-4 rounded-full bg-brand-brown pl-7 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
              >
                {t('models.viewAll')}
                <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-brown transition-transform duration-300 group-hover:translate-x-0.5">
                  <ArrowRight className="h-4 w-4" />
                </span>
              </Link>
              <Link
                to="/konfigurator"
                className="group/link relative inline-flex items-center gap-2 pb-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown"
              >
                {t('nav.inquiry')}
                <span aria-hidden="true" className="transition-transform duration-500 group-hover/link:translate-x-1">→</span>
                <span className="absolute bottom-0 left-0 h-px w-full bg-brand-brown/30" />
              </Link>
            </motion.div>
          </div>

          {/* Kolaž fotografija */}
          <motion.div {...reveal(0.1)} className="relative mx-auto w-full max-w-[560px] pb-10 lg:pb-0">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] bg-[#2a1a0f] shadow-[0_44px_90px_-44px_rgba(53,40,25,0.85)]">
              <motion.img
                src="/brvnara_photo/Photo_2.jpg"
                alt={t('about.photoAlt')}
                style={reduce ? undefined : { y: photoY }}
                className="absolute inset-x-0 -top-[6%] h-[112%] w-full object-cover object-[55%_50%]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1d120a]/55 via-transparent to-transparent" />
              <span className="absolute bottom-5 left-5 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream backdrop-blur-md">
                {t('pricing.turnkey')}
              </span>
            </div>
            <motion.div
              style={reduce ? undefined : { y: insetY }}
              className="absolute -bottom-2 -left-4 w-[44%] overflow-hidden rounded-[24px] border-[6px] border-[#f4ebda] shadow-[0_30px_60px_-26px_rgba(53,40,25,0.75)] sm:-left-10 lg:-bottom-8"
            >
              <img src="/brvnara_photo/Ent_6.jpg" alt={t('about.insetAlt')} className="aspect-[3/4] w-full object-cover" />
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Činjenice */}
      <section className="px-5 sm:px-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {facts.map((f, i) => (
            <motion.div
              key={f.label}
              {...reveal(i * 0.08)}
              className={`flex flex-col justify-between rounded-[26px] p-5 sm:p-6 ${
                i === 0
                  ? 'border border-[#4a2d19] bg-brand-brown text-brand-cream shadow-[0_30px_70px_-40px_rgba(74,45,25,0.85)]'
                  : 'border border-brand-brown/12 bg-[#faf6ec]/85 text-brand-brown backdrop-blur-sm'
              }`}
            >
              <span className={`grid h-10 w-10 place-items-center rounded-xl ${i === 0 ? 'bg-brand-cream/12' : 'bg-brand-brown text-brand-cream'}`}>
                <f.Icon className="h-5 w-5" strokeWidth={1.8} />
              </span>
              <div className="mt-8">
                <p className="font-serif text-4xl font-bold leading-none sm:text-5xl">
                  {i === 1 && showsPrices() && <span className="mr-1 text-base font-semibold opacity-70">{t('about.from')}</span>}
                  {f.prefix}
                  <CountUp to={f.value} />
                  {f.suffix}
                </p>
                {/* Duga složenica („betalingsrater") na uskom telefonu se rastavlja na kraju reda */}
                <p
                  className={`mt-2 text-[11px] font-bold uppercase tracking-[0.16em] hyphens-auto [overflow-wrap:anywhere] max-[359px]:tracking-[0.06em] ${i === 0 ? 'text-brand-cream/70' : 'text-brand-brown/60'}`}
                >
                  {f.label}
                </p>
                <p className={`mt-1.5 text-sm leading-snug max-[359px]:hyphens-auto ${i === 0 ? 'text-brand-cream/65' : 'text-brand-brown/70'}`}>{f.text}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Ko smo i šta radimo */}
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <motion.div {...reveal()}>
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">{t('about.whatEyebrow')}</span>
            <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-brand-green sm:text-5xl">
              {rich(t('about.whatTitle'), (part, key) => (
                <span key={key} className="font-normal italic text-brand-brown">
                  {part}
                </span>
              ))}
            </h2>
          </motion.div>
          <div className="space-y-5 text-lg leading-relaxed text-brand-brown/85">
            <motion.p {...reveal(0.05)}>
              {t('about.whatText')}
            </motion.p>
            <motion.p {...reveal(0.1)}>
              {rich(t('about.whatPackages'), (part, key) => (
                <strong key={key} className="font-semibold text-brand-brown">
                  {part}
                </strong>
              ))}
            </motion.p>
            <motion.div {...reveal(0.15)} className="rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/85 p-5 backdrop-blur-sm sm:p-6">
              <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown/60">
                <KeyRound className="h-4 w-4" strokeWidth={2} />
                {priceIncluded.title}
              </p>
              <ul className="mt-4 grid gap-2 text-[15px] sm:grid-cols-2">
                {priceIncluded.items.slice(0, 6).map((item) => (
                  <li key={item} className="flex gap-2.5 leading-snug">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand-brown" />
                    {item.replace(/\.$/, '')}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-sm font-semibold text-brand-brown">{priceIncluded.foundationNote}</p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Kako radimo */}
      <section className="px-5 sm:px-8">
        <div className="mx-auto max-w-7xl rounded-[34px] bg-brand-brown px-6 py-12 text-brand-cream shadow-[0_44px_90px_-46px_rgba(74,45,25,0.9)] sm:px-10 sm:py-16">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <motion.div {...reveal()}>
              <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-cream/60">{t('about.howEyebrow')}</span>
              <h2 className="mt-4 text-3xl font-bold tracking-tight text-brand-cream sm:text-4xl">
                {rich(t('about.howTitle'), (part, key) => (
                  <span key={key} className="font-normal italic">
                    {part}
                  </span>
                ))}
              </h2>
            </motion.div>
            <Link
              to="/proces"
              className="group inline-flex h-12 w-fit items-center gap-3 rounded-full bg-brand-cream pl-5 pr-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition-transform duration-300 hover:-translate-y-0.5"
            >
              {t('process.viewAll')}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-brown text-brand-cream">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
          <ol className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <motion.li
                key={s.title}
                {...reveal(i * 0.07)}
                // Sedmi korak popuni red do kraja
                className="relative rounded-[22px] bg-brand-cream/[0.07] p-5 ring-1 ring-brand-cream/10 sm:last:col-span-2"
              >
                <span className="font-serif text-3xl font-bold text-brand-cream/35">{String(i + 1).padStart(2, '0')}</span>
                <p className="mt-3 font-semibold leading-snug">{s.title}</p>
                <p className="mt-1.5 text-sm leading-relaxed text-brand-cream/65">{s.desc}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* Kupci iz drugih zemalja */}
      <section className="px-5 py-20 sm:px-8 sm:py-28">
        <div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <motion.div {...reveal()}>
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-brown">{t('about.abroadEyebrow')}</span>
            <h2 className="mt-5 text-4xl font-bold leading-[1.05] tracking-tight text-brand-green sm:text-5xl">
              {rich(t('about.abroadTitle'), (part, key) => (
                <span key={key} className="font-normal italic text-brand-brown">
                  {part}
                </span>
              ))}
            </h2>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-brand-brown/80">
              {t('about.abroadText')}
            </p>
            <Link
              to="/konfigurator"
              className="group mt-8 inline-flex h-[52px] items-center gap-4 rounded-full bg-brand-brown pl-7 pr-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream shadow-[0_18px_40px_-18px_rgba(107,66,38,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#7c4e2f]"
            >
              {t('nav.inquiry')}
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand-cream text-brand-brown">
                <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </motion.div>
          <motion.ul {...reveal(0.1)} className="flex flex-wrap gap-2">
            {sortedCountries(lang).map((c) => {
              const on = c.code === country.code
              return (
                <li
                  key={c.code}
                  className={`flex items-center gap-2.5 rounded-full py-1.5 pl-1.5 pr-3.5 text-sm font-semibold ${
                    on
                      ? 'bg-brand-brown text-brand-cream shadow-[0_14px_30px_-16px_rgba(74,45,25,0.85)]'
                      : 'border border-brand-brown/12 bg-[#faf6ec]/85 text-brand-brown backdrop-blur-sm'
                  }`}
                >
                  <Flag code={c.code} className="h-[18px] w-6" />
                  {c.names[lang]}
                </li>
              )
            })}
          </motion.ul>
        </div>
      </section>

      <ClosingCta />
    </div>
  )
}
