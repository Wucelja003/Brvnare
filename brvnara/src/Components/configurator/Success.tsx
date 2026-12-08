import { Link } from 'react-router-dom'
import { motion, useReducedMotion } from 'motion/react'
import { estimateLabel, getModel, getPackage, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import { IconCheck } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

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
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const model = getModel(state.modelId)
  const plan = getPackage(state.packageId)
  const firstName = state.name.trim().split(/\s+/)[0]

  const next = [
    { title: t('success.review'), d: t('success.reviewText') },
    {
      title: t('success.contact'),
      d: t('success.contactText', { phone: state.phone || t('success.yourPhone') }),
    },
    { title: t('success.offer'), d: t('success.offerText') },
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
        {firstName ? t('success.thanksName', { name: firstName }) : t('success.thanks')}
      </h2>
      <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-brand-brown/80">
        {t('success.sent')}
      </p>
      {demo && (
        <p className="mx-auto mt-4 max-w-xl rounded-2xl border border-dashed border-brand-brown/30 px-4 py-3 text-xs text-brand-brown/70">
          {t('success.demo')}
        </p>
      )}

      <div className="mt-10 grid gap-2 rounded-[26px] border border-brand-brown/12 bg-[#faf6ec]/80 p-5 text-left sm:grid-cols-4">
        {[
          { k: t('summary.model'), v: state.source === 'custom' ? t('summary.custom') : model?.name ?? '—' },
          { k: t('summary.area'), v: `${state.area} m²` },
          { k: t('summary.package'), v: plan?.name.toUpperCase() ?? '—' },
          { k: t('success.estimate'), v: plan ? estimateLabel(state.area, plan) : '—' },
        ].map((r) => (
          <div key={r.k} className="rounded-2xl bg-brand-brown/[0.05] px-4 py-3">
            <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50">{r.k}</div>
            <div className="mt-1 text-sm font-bold text-brand-brown">{r.v}</div>
          </div>
        ))}
      </div>
      {fileCount > 0 && (
        <p className="mt-3 text-sm text-brand-brown/60">{t('success.files', { n: fileCount })}</p>
      )}

      <ol className="mt-10 grid gap-4 text-left sm:grid-cols-3">
        {next.map((n, i) => (
          <li key={n.title} className="rounded-[24px] border border-brand-brown/12 bg-white/40 p-5">
            <span className="grid h-8 w-8 place-items-center rounded-full bg-brand-brown font-serif text-sm font-bold text-brand-cream">
              {i + 1}
            </span>
            <p className="mt-3 font-serif text-lg font-bold text-brand-green">{n.title}</p>
            <p className="mt-1 text-sm leading-relaxed text-brand-brown/70">{n.d}</p>
          </li>
        ))}
      </ol>

      <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link
          to="/"
          className="flex h-[52px] items-center rounded-full bg-brand-brown px-7 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream transition hover:bg-[#7c4e2f]"
        >
          {t('success.home')}
        </Link>
        <button
          type="button"
          onClick={onRestart}
          className="flex h-[52px] cursor-pointer items-center rounded-full border border-brand-brown/30 px-7 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown transition hover:bg-brand-brown/5"
        >
          {t('success.restart')}
        </button>
      </div>
    </motion.div>
  )
}
