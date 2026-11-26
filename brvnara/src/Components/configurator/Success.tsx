import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { formatEur, getModel, getPackage, priceFor, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import { IconCheck } from './ui'

/** Ekran posle uspešno poslatog upita */
export default function Success({
  state,
  fileCount,
  demo,
  onRestart,
}: {
  state: ConfigState
  fileCount: number
  demo: boolean
  onRestart: () => void
}) {
  const reduce = useReducedMotion()
  const model = getModel(state.modelId)
  const plan = getPackage(state.packageId)
  const firstName = state.name.trim().split(/\s+/)[0]

  const next = [
    { t: 'Pregledamo vaš upit', d: 'Proveravamo izabrani model, paket i sve priložene fajlove.' },
    { t: 'Javljamo vam se', d: `Kontaktiraćemo vas na ${state.phone || 'vaš telefon'} ili e-mail.` },
    { t: 'Konkretna ponuda', d: 'Pripremamo ponudu prilagođenu vašoj lokaciji i željama.' },
  ]

  return (
    <motion.div
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: softEase }}
      className="mx-auto max-w-3xl text-center"
    >
      <motion.span
        initial={reduce ? false : { scale: 0, rotate: -30 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18, delay: 0.15 }}
        className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-brand-brown text-brand-cream shadow-[0_0_0_12px_rgba(107,66,38,0.12),0_30px_60px_-20px_rgba(74,45,25,0.8)]"
      >
        <IconCheck className="h-10 w-10" />
      </motion.span>

      <h2 className="mt-8 text-4xl tracking-tight text-brand-green sm:text-5xl">
        Hvala{firstName ? `, ${firstName}` : ''}!
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-brand-brown/80">
        Vaš upit je poslat. Na osnovu vašeg izbora pripremamo konkretnu ponudu.
      </p>
      {demo && (
        <p className="mx-auto mt-4 max-w-xl rounded-2xl border border-dashed border-brand-brown/30 px-4 py-3 text-xs text-brand-brown/70">
          Demo režim: slanje još nije povezano sa servisom za e-poštu, pa upit nije stvarno poslat.
        </p>
      )}

      <div className="mt-10 grid gap-2 rounded-[26px] border border-brand-brown/12 bg-[#faf6ec]/80 p-5 text-left sm:grid-cols-4">
        {[
          { k: 'Model', v: state.source === 'custom' ? 'Sopstveni projekat' : model?.name ?? '—' },
          { k: 'Kvadratura', v: `${state.area} m²` },
          { k: 'Paket', v: plan?.name.toUpperCase() ?? '—' },
          { k: 'Informativno', v: plan ? formatEur(priceFor(state.area, plan)) : '—' },
        ].map((r) => (
          <div key={r.k} className="rounded-2xl bg-brand-brown/[0.05] px-4 py-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50">{r.k}</div>
            <div className="mt-1 text-sm font-bold text-brand-brown">{r.v}</div>
          </div>
        ))}
      </div>
      {fileCount > 0 && (
        <p className="mt-3 text-sm text-brand-brown/60">Priloženo fajlova: {fileCount}</p>
      )}

      <ol className="mt-10 grid gap-4 text-left sm:grid-cols-3">
        {next.map((n, i) => (
          <li key={n.t} className="rounded-[24px] border border-brand-brown/12 bg-white/40 p-5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-brown font-serif text-sm font-bold text-brand-cream">
              {i + 1}
            </span>
            <p className="mt-3 font-serif text-lg font-bold text-brand-green">{n.t}</p>
            <p className="mt-1 text-sm leading-relaxed text-brand-brown/70">{n.d}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="flex h-[52px] items-center rounded-full bg-brand-brown px-7 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream transition hover:bg-[#7c4e2f]"
        >
          Nazad na početnu
        </Link>
        <button
          type="button"
          onClick={onRestart}
          className="flex h-[52px] cursor-pointer items-center rounded-full border border-brand-brown/30 px-7 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition hover:bg-brand-brown/5"
        >
          Nova konfiguracija
        </button>
      </div>
    </motion.div>
  )
}
