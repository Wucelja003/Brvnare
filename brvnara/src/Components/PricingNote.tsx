import { Fragment, useState, type ComponentType } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import {
  BedDouble,
  ClipboardList,
  Hammer,
  KeyRound,
  ListChecks,
  Package,
  Receipt,
  Stamp,
  TriangleAlert,
  Truck,
} from 'lucide-react'
import { priceIncluded } from '../data/packages'
import { softEase } from '../lib/motion'
import { useI18n } from '../i18n/LanguageContext'

// Ikonica za svaku stavku „U cenu je uključeno" (isti redosled kao u podacima)
const ICONS: ComponentType<{ className?: string; strokeWidth?: number }>[] = [
  Package,
  Truck,
  Receipt,
  BedDouble,
  ClipboardList,
  Stamp,
  Hammer,
  ListChecks,
  KeyRound,
]

/** „KLJUČ U RUKE" se ističe u tekstu (na svakom jeziku) */
const TURNKEY = /(KLJUČ U RUKE|SCHLÜSSELFERTIG|TURNKEY|CLÉ EN MAIN|ДО КЛЮЧ|NA KLÍČ|NØGLEFÆRDIGT|NØKKELFERDIG|NYCKELFÄRDIGT|NA KLJUČ|NA KĽÚČ|KULCSRAKÉSZ|LA CHEIE|ΜΕ ΤΟ ΚΛΕΙΔΙ ΣΤΟ ΧΕΡΙ|ANAHTAR TESLİM|CHIAVI IN MANO|POD KLUCZ|SLEUTELKLAAR|LLAVE EN MANO|AVAIMET KÄTEEN|VÕTMED KÄTTE|LĪDZ ATSLĒGAI|IKI RAKTO)/

function emphasize(text: string, className: string) {
  return text.split(TURNKEY).map((part, i) =>
    i % 2 === 1 ? (
      <span key={i} className={className}>
        {part}
      </span>
    ) : (
      <Fragment key={i}>{part}</Fragment>
    ),
  )
}

/**
 * VAŽNA NAPOMENA — ide odmah ispod cene svakog paketa (STANDARD, PREMIUM, LUX).
 * `onShowIncluded` vodi do sekcije „U cenu je uključeno".
 */
export function ImportantNote({
  dark = false,
  brief = false,
  onShowIncluded,
}: {
  dark?: boolean
  /** samo prva rečenica (za uske kartice) */
  brief?: boolean
  onShowIncluded?: () => void
}) {
  const { t } = useI18n()
  const [first, ...rest] = priceIncluded.important
  return (
    <div
      className={`rounded-2xl border p-4 text-left ${
        dark ? 'border-brand-cream/15 bg-brand-cream/[0.07]' : 'border-brand-brown/15 bg-brand-brown/[0.04]'
      }`}
    >
      <p
        className={`flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] ${
          dark ? 'text-brand-cream/70' : 'text-brand-brown/70'
        }`}
      >
        <TriangleAlert className="h-3.5 w-3.5" strokeWidth={2} />
        {priceIncluded.importantTitle}
      </p>
      <p className={`mt-2 text-[13px] font-semibold leading-snug ${dark ? 'text-brand-cream' : 'text-brand-brown'}`}>
        {emphasize(first, 'font-bold tracking-[0.04em]')}
      </p>
      {!brief &&
        rest.map((p) => (
          <p key={p} className={`mt-2 text-xs leading-relaxed ${dark ? 'text-brand-cream/70' : 'text-brand-brown/70'}`}>
            {p}
          </p>
        ))}
      {onShowIncluded && (
        <button
          type="button"
          onClick={onShowIncluded}
          className={`mt-2.5 cursor-pointer text-[11px] font-bold uppercase tracking-[0.14em] underline-offset-4 hover:underline ${
            dark ? 'text-brand-cream' : 'text-brand-brown'
          }`}
        >
          {t('pricing.showIncluded')}
        </button>
      )}
    </div>
  )
}

function IncludedGrid({ dense = false }: { dense?: boolean }) {
  return (
    <ul className={`grid gap-2.5 ${dense ? '' : 'sm:grid-cols-2 sm:max-lg:[&>li:last-child]:col-span-2 lg:grid-cols-3'}`}>
      {priceIncluded.items.map((item, i) => {
        const Icon = ICONS[i] ?? ListChecks
        return (
          <li
            key={item}
            className={`flex gap-3 rounded-2xl text-sm leading-snug text-brand-brown/85 ${
              dense
                ? 'items-start bg-white/45 p-3'
                : 'flex-col border border-brand-brown/12 bg-[#faf6ec]/80 p-5 shadow-[0_20px_50px_-38px_rgba(53,71,51,0.6)] backdrop-blur-sm'
            }`}
          >
            <span
              className={`grid shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream ${
                dense ? 'h-9 w-9' : 'h-11 w-11'
              }`}
            >
              <Icon className={dense ? 'h-[18px] w-[18px]' : 'h-5 w-5'} strokeWidth={1.8} />
            </span>
            <span className={dense ? 'pt-1.5' : 'text-[15px]'}>
              {emphasize(item, 'font-bold tracking-[0.04em] text-brand-brown')}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

/**
 * U cenu je uključeno.
 * - `full`: posebno izdvojena sekcija (stranica Paketi)
 * - `compact`: kratko + lista koja se otvara (konfigurator)
 * - `footnote`: jedan red ispod tabela i cena
 */
export default function PricingNote({ variant = 'full' }: { variant?: 'full' | 'compact' | 'footnote' }) {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  if (variant === 'footnote')
    return (
      <p className="flex items-start gap-2 text-xs leading-relaxed text-brand-brown/65">
        <KeyRound className="mt-px h-4 w-4 shrink-0" strokeWidth={1.8} />
        <span>{priceIncluded.short}</span>
      </p>
    )

  if (variant === 'compact')
    return (
      <div className="rounded-[22px] border border-brand-brown/15 bg-white/40 p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream">
            <KeyRound className="h-[18px] w-[18px]" strokeWidth={1.8} />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-brand-green">{priceIncluded.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-brand-brown/70">{priceIncluded.short}</p>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="mt-2 cursor-pointer text-[11px] font-bold uppercase tracking-[0.14em] text-brand-brown underline-offset-4 hover:underline"
            >
              {open ? t('pricing.hide') : t('pricing.seeAll')}
            </button>
            <AnimatePresence initial={false}>
              {open && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: softEase }}
                  className="overflow-hidden"
                >
                  <div className="space-y-3 pt-4">
                    <IncludedGrid dense />
                    <p className="text-sm font-semibold text-brand-brown">{priceIncluded.foundationNote}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    )

  return (
    <div>
      <div className="mx-auto max-w-3xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-brown px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream">
          <KeyRound className="h-3.5 w-3.5" strokeWidth={2} />
          {t('pricing.turnkey')}
        </span>
        <h2 className="mt-5 text-3xl font-bold tracking-tight text-brand-green sm:text-4xl">
          {priceIncluded.title}
        </h2>
        <p className="mt-4 text-lg leading-relaxed text-brand-brown/80">{priceIncluded.listTitle}</p>
      </div>

      <div className="mt-10">
        <IncludedGrid />
      </div>

      <div className="mt-5 grid items-stretch gap-4 lg:grid-cols-[1.5fr_1fr]">
        <p className="rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/80 p-6 leading-relaxed text-brand-brown/85 backdrop-blur-sm">
          {priceIncluded.outro}
        </p>
        <p className="flex items-start gap-3 rounded-[24px] border border-[#4a2d19] bg-brand-brown p-6 font-semibold leading-relaxed text-brand-cream shadow-[0_26px_60px_-36px_rgba(74,45,25,0.8)]">
          <TriangleAlert className="mt-0.5 h-5 w-5 shrink-0" strokeWidth={1.8} />
          {priceIncluded.foundationNote}
        </p>
      </div>
    </div>
  )
}
