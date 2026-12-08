import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Search, X } from 'lucide-react'
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from 'motion/react'
import { useI18n } from '../i18n/LanguageContext'
import { packagePlans } from '../data/packages'
import { showsPrices } from '../lib/pricing'
import SplitHeading from './fx/SplitHeading'
import Eyebrow from './fx/Eyebrow'

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1]

// "Sve" = svi tagovi. Placeholder sadržaj (tekst menjamo kasnije).
const tags = ['Sve', 'Cena', 'Gradnja', 'Materijali', 'Rokovi']

// Funkcija (a ne konstanta) — cene se uzimaju iz paketa u trenutku prikaza (mogu doći iz baze)
const buildFaqs = () => [
  {
    tag: 'Cena',
    question: 'Koliko košta izgradnja brvnare?',
    answer: showsPrices()
      ? `Cena zavisi od izabranog modela, kvadrature i paketa opreme: ${packagePlans
          .map((p) => `${p.name.toUpperCase()} ${p.pricePerM2}/m²`)
          .join(', ')
          .replace(/, ([^,]*)$/, ' i $1')}. Nakon konsultacija dobijate tačnu ponudu.`
      : 'Cena zavisi od izabranog modela, kvadrature i paketa opreme. Za vašu zemlju cenu šaljemo na upit — nakon konsultacija dobijate tačnu ponudu.',
  },
  {
    tag: 'Cena',
    question: 'Šta je uključeno u cenu po m²?',
    answer:
      'Cene po m² su po sistemu ključ u ruke: kompletan materijal prema paketu, prevoz do lokacije, svi troškovi carine i PDV-a, smeštaj radnika, organizacija i logistika gradnje, kompletna izrada i montaža. Temeljna ploča nije uključena — njenu izradu obezbeđuje naručilac pre početka montaže.',
  },
  {
    tag: 'Cena',
    question: 'Koja je razlika između paketa STANDARD, PREMIUM i LUX?',
    answer:
      'Svaki paket donosi različit nivo kvaliteta materijala, termoizolacije, stolarije, kupatilskog programa i komfora. Paket možete kombinovati sa bilo kojim modelom i kvadraturom — detaljno poređenje je na stranici Paketi.',
  },
  {
    tag: 'Gradnja',
    question: 'Mogu li da pošaljem svoj projekat?',
    answer:
      'Da. Možete izabrati model iz našeg kataloga ili nam dostaviti sopstveni projekat, skicu, fotografiju ili idejno rešenje brvnare koju želite da izgradimo.',
  },
  {
    tag: 'Cena',
    question: 'Kako se plaća izgradnja?',
    answer:
      'Plaćanje ukupne ugovorene cene vrši se u tri faze: 50% prilikom potpisivanja ugovora (avans — od tada teče rok izrade od 90 kalendarskih dana), 20% nakon završetka montaže konstrukcije i stavljanja kuće pod krov i 30% po završetku svih ugovorenih radova i primopredaji kuće po sistemu ključ u ruke. Sve uplate vrše se u skladu sa ugovorom.',
  },
  {
    tag: 'Gradnja',
    question: 'Koliko traje izgradnja kućice?',
    answer:
      'Rok za izradu i završetak brvnare iznosi 90 kalendarskih dana. Rok počinje da teče kada je potpisan ugovor i uplaćen avans od 50% ukupne ugovorene cene. Pre početka radova naručilac obezbeđuje temeljnu ploču i uslove za nesmetan početak izgradnje.',
  },
  {
    tag: 'Gradnja',
    question: 'Da li gradite na mojoj parceli?',
    answer:
      'Da. Materijal dovozimo do vaše lokacije i brvnaru gradimo na licu mesta — prevoz, smeštaj radnika i montaža su uključeni u cenu. Pre početka montaže potrebno je da naručilac obezbedi temeljnu ploču, u skladu sa tehničkim zahtevima projekta.',
  },
  {
    tag: 'Materijali',
    question: 'Od kog drveta gradite?',
    answer:
      'Brvnaru izrađujemo od poluoblice ili ravnog brvna — prema vašem izboru, u svim paketima. Unutrašnja obloga je od prvoklasne austrijske lamperije (STANDARD i PREMIUM) ili kvalitetne lamperije i drugih obloga po izboru (LUX).',
  },
  {
    tag: 'Materijali',
    question: 'Da li su klima i podno grejanje uključeni?',
    answer:
      'Klima uređaj od 18.000 BTU uključen je u PREMIUM i LUX paket. Podno grejanje na aluminijumskim trakama dobija se u LUX paketu. U STANDARD paketu nisu uključeni ni klima ni podno grejanje.',
  },
  {
    tag: 'Materijali',
    question: 'Kakva je izolacija?',
    answer:
      'Koristimo kamenu vunu sa parnom branom ili parnom kočnicom. U zidovima je 10 cm (STANDARD i PREMIUM), odnosno najmanje 15 cm u LUX paketu; u krovu 10 cm (STANDARD) ili 20 cm (PREMIUM i LUX).',
  },
  {
    tag: 'Rokovi',
    question: 'Da li dobijam garanciju?',
    answer:
      'Da, na izvedene radove dajemo garanciju — tačni uslovi navode se u ugovoru. (Placeholder tekst.)',
  },
]

export default function FaqSection() {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [query, setQuery] = useState('')
  const [activeTag, setActiveTag] = useState('Sve')
  const faqs = buildFaqs()
  const [openQuestion, setOpenQuestion] = useState(faqs[0].question)

  const q = query.trim().toLowerCase()
  const filtered = faqs.filter((faq) => {
    const matchesTag = activeTag === 'Sve' || faq.tag === activeTag
    const matchesQuery = !q || `${faq.question} ${faq.answer}`.toLowerCase().includes(q)
    return matchesTag && matchesQuery
  })

  const clearFilters = () => {
    setQuery('')
    setActiveTag('Sve')
  }

  const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
  }
  const item: Variants = {
    hidden: { opacity: 0, y: reduce ? 0 : 16 },
    show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE } },
  }

  return (
    <section className="relative px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
      <div className="mx-auto w-full max-w-6xl">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: '-80px' }}
          className="mx-auto w-full max-w-3xl"
        >
          <motion.div variants={item} className="text-center">
            <Eyebrow text={t('faq.eyebrow')} />
            <SplitHeading
              pre={t('faq.titlePre')}
              highlight={t('faq.titleHighlight')}
              image="/brvnara_photo/Photo_1.jpg"
              imagePosition="50% 45%"
              className="mt-6 text-[2.6rem] leading-[1] tracking-[-0.02em] text-brand-green sm:text-6xl lg:text-[4.4rem]"
            />
          </motion.div>

          {/* Pretraga */}
          <motion.div variants={item} className="mt-8">
            <div className="flex items-center gap-3 rounded-2xl border border-brand-green/15 bg-[#faf6ec] px-5 py-4 transition-colors duration-200 focus-within:border-brand-brown/50">
              <Search className="h-5 w-5 shrink-0 text-brand-brown/50" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('faq.search')}
                aria-label={t('faq.search')}
                className="w-full bg-transparent text-base text-brand-green placeholder:text-brand-brown/40 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="X"
                  className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-brand-brown/50 transition-colors duration-200 hover:text-brand-brown"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          </motion.div>

          {/* Tagovi */}
          <motion.div
            variants={item}
            className="mt-5 flex flex-wrap items-center justify-center gap-2"
          >
            {tags.map((tag) => {
              const isActive = activeTag === tag
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveTag(tag)}
                  className={`cursor-pointer rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown ${
                    isActive
                      ? 'bg-brand-brown text-brand-cream'
                      : 'border border-brand-brown/25 text-brand-brown/70 hover:border-brand-brown/50 hover:text-brand-brown'
                  }`}
                >
                  {tag}
                </button>
              )
            })}
          </motion.div>

          {/* Lista pitanja */}
          <motion.div variants={item} className="mt-10">
            {filtered.length > 0 ? (
              <div className="flex flex-col gap-3">
                {filtered.map((faq) => {
                  const isOpen = openQuestion === faq.question
                  const panelId = `faq-${faq.question.replace(/\W+/g, '-').toLowerCase()}`
                  return (
                    <div
                      key={faq.question}
                      className={`rounded-2xl border transition-colors duration-200 ${
                        isOpen
                          ? 'border-brand-brown/30 bg-[#faf6ec]'
                          : 'border-brand-green/12 bg-white/40 hover:border-brand-brown/30'
                      }`}
                    >
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={panelId}
                        onClick={() =>
                          setOpenQuestion(isOpen ? '' : faq.question)
                        }
                        className="group flex w-full cursor-pointer items-center gap-4 rounded-2xl px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-brown sm:px-6 sm:py-5"
                      >
                        <span className="flex-1 text-base font-semibold leading-snug text-brand-green">
                          {faq.question}
                        </span>
                        <span className="hidden shrink-0 text-xs font-medium uppercase tracking-wider text-brand-brown/50 sm:block">
                          {faq.tag}
                        </span>
                        <motion.span
                          animate={{ rotate: isOpen ? 180 : 0 }}
                          transition={{ duration: 0.35, ease: EASE }}
                          className="shrink-0 text-brand-brown/60 transition-colors duration-200 group-hover:text-brand-brown"
                        >
                          <ChevronDown className="h-5 w-5" />
                        </motion.span>
                      </button>
                      <AnimatePresence initial={false}>
                        {isOpen && (
                          <motion.div
                            id={panelId}
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{
                              height: { duration: 0.4, ease: EASE },
                              opacity: { duration: 0.3, ease: EASE },
                            }}
                            className="overflow-hidden"
                          >
                            <p className="px-5 pb-5 text-sm leading-relaxed text-brand-brown/80 sm:px-6 sm:pb-6 sm:text-base">
                              {faq.answer}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  )
                })}
              </div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, ease: EASE }}
                className="rounded-2xl border border-dashed border-brand-brown/30 px-6 py-14 text-center"
              >
                <p className="text-base font-semibold text-brand-green">
                  {t('faq.empty')} „{query.trim()}"
                </p>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="mt-6 cursor-pointer rounded-full border border-brand-brown/30 px-5 py-2 text-sm font-medium text-brand-brown transition-colors duration-200 hover:bg-brand-brown/5"
                >
                  {t('faq.clear')}
                </button>
              </motion.div>
            )}
          </motion.div>

          <motion.p
            variants={item}
            className="mt-10 text-center text-sm text-brand-brown/70"
          >
            {t('faq.help')}{' '}
            <Link
              to="/kontakt"
              className="font-semibold text-brand-green underline-offset-4 hover:underline"
            >
              {t('faq.helpCta')}
            </Link>
          </motion.p>
        </motion.div>
      </div>
    </section>
  )
}
