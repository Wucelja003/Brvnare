import { CalendarClock, FileSignature, TriangleAlert, Wallet } from 'lucide-react'
import { buildDeadline } from '../data/packages'
import CountUp from './fx/CountUp'
import { useI18n } from '../i18n/LanguageContext'

const CONDITION_ICONS = [FileSignature, Wallet]

/** Rok za izradu i završetak objekta — 90 kalendarskih dana, van Balkana 120 */
export default function BuildDeadline() {
  const { t } = useI18n()
  return (
    <div className="grid items-stretch gap-5 lg:grid-cols-[0.9fr_1.4fr]">
      {/* Broj dana */}
      <div className="relative flex flex-col justify-between overflow-hidden rounded-[30px] border border-[#4a2d19] bg-brand-brown p-7 text-brand-cream shadow-[0_36px_80px_-40px_rgba(74,45,25,0.8)] sm:p-9">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -right-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(240,230,210,0.16),transparent_65%)]"
        />
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-cream/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-cream/80">
          <CalendarClock className="h-3.5 w-3.5" strokeWidth={2} />
          {t('deadline.label')}
        </span>
        <div className="relative mt-8">
          <div className="font-serif text-[7rem] font-bold leading-[0.85] sm:text-[9rem]">
            <CountUp to={buildDeadline.days} />
          </div>
          <div className="mt-3 text-sm font-bold uppercase tracking-[0.24em] text-brand-cream/70">
            {t('intro.days.unit')}
          </div>
        </div>
        <p className="relative mt-8 font-serif text-xl leading-snug text-brand-cream">{buildDeadline.lead}</p>
      </div>

      {/* Uslovi */}
      <div className="flex flex-col rounded-[30px] border border-brand-brown/12 bg-[#faf6ec]/80 p-6 shadow-[0_26px_60px_-40px_rgba(53,71,51,0.6)] backdrop-blur-sm sm:p-8">
        <h2 className="text-2xl tracking-tight text-brand-green sm:text-3xl">{buildDeadline.title}</h2>
        <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/60">
          {buildDeadline.conditionsTitle}
        </p>
        <ol className="mt-4 grid gap-3 sm:grid-cols-2">
          {buildDeadline.conditions.map((c, i) => {
            const Icon = CONDITION_ICONS[i] ?? FileSignature
            return (
              <li key={c} className="flex gap-3 rounded-2xl border border-brand-brown/12 bg-white/45 p-4">
                <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-brown text-brand-cream">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                  <span className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-brand-cream font-serif text-[10px] font-bold text-brand-brown ring-1 ring-brand-brown/20">
                    {i + 1}
                  </span>
                </span>
                <span className="text-sm font-semibold leading-snug text-brand-brown">{c}</span>
              </li>
            )
          })}
        </ol>

        <p className="mt-4 flex items-start gap-3 rounded-2xl bg-brand-brown/[0.06] p-4 text-sm leading-relaxed text-brand-brown/85">
          <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-brand-brown" strokeWidth={2} />
          {buildDeadline.obligation}
        </p>
        <p className="mt-auto pt-5 text-sm leading-relaxed text-brand-brown/65">{buildDeadline.contract}</p>
      </div>
    </div>
  )
}
