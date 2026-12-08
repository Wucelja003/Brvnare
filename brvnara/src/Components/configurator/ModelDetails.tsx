import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { HouseModel } from '../../data/houseModels'
import { packagePlans } from '../../data/packages'
import { estimateLabel, type PackageId } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import { IconCheck, IconPlan } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

/** Sadržaj modala sa detaljima modela: galerija, podaci, tlocrt, cene */
export default function ModelDetails({
  model,
  packageId,
}: {
  model: HouseModel
  packageId: PackageId | null
}) {
  const { t } = useI18n()
  const [img, setImg] = useState(0)
  const facts = [
    { k: t('summary.area'), v: `${model.area} m²` },
    { k: t('details.bedrooms'), v: String(model.bedrooms) },
    { k: t('model.bathrooms'), v: String(model.bathrooms) },
    { k: t('details.layout'), v: model.floors },
    { k: t('details.terrace'), v: model.terrace },
  ]

  return (
    <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr]">
      {/* Galerija */}
      <div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-[24px] bg-brand-brown/10">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.img
              key={model.images[img]}
              src={model.images[img]}
              alt={t('model.imageAlt', { name: model.name, n: img + 1 })}
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5, ease: softEase }}
              className="absolute inset-0 h-full w-full object-cover"
            />
          </AnimatePresence>
          <span className="absolute left-3 top-3 rounded-full bg-brand-cream/85 px-3 py-1 text-[11px] font-bold text-brand-brown backdrop-blur-md">
            {model.images[img].includes('3dmodel') ? '3D prikaz' : 'Fotografija'} · {img + 1}/{model.images.length}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-2">
          {model.images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setImg(i)}
              aria-label={t('model.image', { n: i + 1 })}
              className={`aspect-[4/3] cursor-pointer overflow-hidden rounded-xl ring-2 ring-offset-2 ring-offset-[#f5eddc] transition ${
                i === img ? 'ring-brand-brown' : 'opacity-60 ring-transparent hover:opacity-100'
              }`}
            >
              <img src={src} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>

        {/* Tlocrt / osnova */}
        <div className="mt-6">
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown/60">
            {t('details.floorPlan')}
          </p>
          {model.floorPlan ? (
            <img
              src={model.floorPlan}
              alt={t('details.floorPlanAlt', { name: model.name })}
              className="mt-3 w-full rounded-[20px] border border-brand-brown/12 bg-white/60 p-3"
            />
          ) : (
            <div className="mt-3 flex items-center gap-4 rounded-[20px] border-2 border-dashed border-brand-brown/20 bg-white/30 p-5">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-brand-brown/10 text-brand-brown">
                <IconPlan />
              </span>
              <p className="text-sm leading-relaxed text-brand-brown/70">
                {t('details.floorPlanLater')}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Podaci */}
      <div>
        <p className="font-serif text-lg italic text-brand-brown/80">{model.tagline}</p>
        <p className="mt-3 leading-relaxed text-brand-brown/75">{model.description}</p>

        <dl className="mt-6 grid grid-cols-2 gap-2">
          {facts.map((f) => (
            <div key={f.k} className="rounded-2xl bg-brand-brown/[0.06] px-4 py-3">
              <dt className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50">{f.k}</dt>
              <dd className="mt-1 text-sm font-bold text-brand-brown">{f.v}</dd>
            </div>
          ))}
        </dl>

        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown/60">{t('model.features')}</p>
        <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
          {model.features.map((f) => (
            <li key={f} className="flex items-center gap-2 text-sm text-brand-brown/85">
              <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-brand-brown text-brand-cream">
                <IconCheck className="h-2.5 w-2.5" />
              </span>
              {f}
            </li>
          ))}
        </ul>

        <p className="mt-6 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-brown/60">
          {t('details.estimate', { area: model.area })}
        </p>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {packagePlans.map((p) => {
            const active = p.id === packageId
            return (
              <div
                key={p.id}
                className={`rounded-2xl px-3 py-3 ${
                  active ? 'bg-brand-brown text-brand-cream' : 'bg-brand-brown/[0.06] text-brand-brown'
                }`}
              >
                <div className="text-[10px] font-bold uppercase tracking-[0.16em] opacity-70">{p.name}</div>
                <div className="mt-1 text-sm font-bold tabular-nums sm:text-base">
                  {estimateLabel(model.area, p)}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
