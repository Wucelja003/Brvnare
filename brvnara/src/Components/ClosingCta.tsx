import { Fragment, useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import { useI18n } from '../i18n/LanguageContext'
import { softEase } from '../lib/motion'
import SplitHeading from './fx/SplitHeading'

/** Nazivi paketa u tekstu se ističu */
function withPackages(text: string) {
  return text.split(/(STANDARD|PREMIUM|LUX)/).map((part, i) =>
    /^(STANDARD|PREMIUM|LUX)$/.test(part) ? (
      <span key={i} className="font-semibold tracking-[0.06em] text-brand-cream">
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/** Završna poruka sajta — „Vi birate. Mi gradimo." */
export default function ClosingCta() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const imgScale = useTransform(scrollYProgress, [0, 0.5, 1], [1.15, 1.05, 1.12])

  const fade = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 22 },
    whileInView: { opacity: 1, y: 0 },
    viewport: { once: true, margin: '-12% 0px' },
    transition: { duration: 0.8, ease: softEase, delay },
  })

  const steps = [t('closing.step1'), t('closing.step2'), t('closing.step3')]

  return (
    <section className="relative px-3 py-16 sm:px-4 sm:py-24 lg:px-5">
      <div
        ref={ref}
        className="relative isolate flex min-h-[92svh] items-center overflow-hidden rounded-[36px] bg-[#1c120a] shadow-[0_50px_110px_-50px_rgba(28,18,10,0.9)]"
      >
        {/* Pozadina */}
        <motion.img
          src="/brvnara_photo/Photo_8.jpg"
          alt=""
          aria-hidden="true"
          loading="lazy"
          decoding="async"
          style={reduce ? undefined : { y: imgY, scale: imgScale }}
          className="absolute inset-0 -z-10 h-full w-full object-cover opacity-70"
        />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,rgba(28,18,10,0.55)_0%,rgba(28,18,10,0.92)_75%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-[#1c120a] to-transparent" />

        <div className="mx-auto w-full max-w-4xl px-6 py-20 text-center sm:px-10 sm:py-24">
          <motion.div {...fade(0)} className="flex items-center justify-center gap-4">
            <span className="h-px w-10 bg-brand-cream/35" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.28em] text-brand-cream/70">
              {t('closing.eyebrow')}
            </span>
            <span className="h-px w-10 bg-brand-cream/35" />
          </motion.div>

          <SplitHeading
            pre={t('closing.titlePre')}
            highlight={t('closing.titleHighlight')}
            className="mt-6 text-4xl leading-[1.05] tracking-tight text-brand-cream sm:text-6xl"
            highlightClassName="font-normal italic text-[#ecd9b4]"
          />

          <motion.p {...fade(0.15)} className="mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-brand-cream/80">
            {t('closing.p1')}
          </motion.p>
          <motion.p {...fade(0.25)} className="mx-auto mt-4 max-w-2xl leading-relaxed text-brand-cream/65">
            {withPackages(t('closing.p2'))}
          </motion.p>

          {/* Tri koraka */}
          <motion.ol {...fade(0.35)} className="mx-auto mt-10 flex max-w-3xl flex-col items-stretch gap-2 sm:flex-row sm:items-center">
            {steps.map((s, i) => (
              <Fragment key={s}>
                {i > 0 && (
                  <span aria-hidden="true" className="hidden h-px flex-1 bg-brand-cream/20 sm:block" />
                )}
                <li className="flex items-center justify-center gap-3 rounded-full border border-brand-cream/15 bg-brand-cream/[0.07] px-4 py-2.5 backdrop-blur-md">
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-brand-cream font-serif text-xs font-bold text-brand-brown">
                    {i + 1}
                  </span>
                  <span className="whitespace-nowrap text-sm font-semibold text-brand-cream">{s}</span>
                </li>
              </Fragment>
            ))}
          </motion.ol>

          {/* Vi birate. Mi gradimo. */}
          <div className="mt-14 sm:mt-16">
            <SplitHeading
              as="h3"
              pre={t('closing.tag1')}
              highlight={t('closing.tag2')}
              delay={0.1}
              stack
              // Duga reč („construisons.") na telefonu mora da stane u širinu ekrana; na vrlo uskom
              // telefonu (ispod 360 px) i kraći red („Noi construim.") dobija malo manja slova
              className={`font-serif leading-[1] tracking-tight text-brand-cream sm:text-7xl lg:text-[6.5rem] ${
                /\S{12,}/.test(`${t('closing.tag1')} ${t('closing.tag2')}`)
                  ? 'text-[10.6vw]'
                  : 'text-5xl max-[359px]:text-[12.5vw]'
              }`}
              highlightClassName="font-normal italic text-[#ecd9b4]"
            />
          </div>

          <motion.p {...fade(0.2)} className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-brand-cream/80">
            {t('closing.p3')}
          </motion.p>

          <motion.div {...fade(0.3)} className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              to="/konfigurator"
              className="group flex h-[56px] items-center gap-4 rounded-full bg-brand-cream pl-8 pr-2 text-[12px] font-bold uppercase tracking-[0.16em] text-brand-brown shadow-[0_20px_44px_-18px_rgba(0,0,0,0.7)] transition-transform duration-300 hover:-translate-y-0.5"
            >
              {t('closing.cta')}
              <span className="grid h-10 w-10 place-items-center rounded-full bg-brand-brown text-brand-cream transition-transform duration-300 group-hover:translate-x-0.5">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                  <path d="M5 12h13M13 6l6 6-6 6" />
                </svg>
              </span>
            </Link>
            <Link
              to="/paketi#poredjenje"
              className="flex h-[56px] items-center rounded-full border border-brand-cream/30 px-7 text-[12px] font-bold uppercase tracking-[0.16em] text-brand-cream transition-colors duration-300 hover:bg-brand-cream/10"
            >
              {t('closing.cta2')}
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  )
}
