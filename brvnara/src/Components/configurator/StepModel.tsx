import { useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { houseModels, type HouseModel } from '../../data/houseModels'
import { packagePlans } from '../../data/packages'
import {
  estimateLabel,
  getPackage,
  type ConfigState,
  type Source,
} from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import AreaControl from './AreaControl'
import FileDrop from './FileDrop'
import Modal from './Modal'
import ModelDetails from './ModelDetails'
import { FieldLabel, IconCheck, IconHouse, IconPencil, StepHeading, fieldClass } from './ui'
import { useI18n } from '../../i18n/LanguageContext'

const AREA_FILTERS = [
  { id: 'sve', label: 'models.all', test: () => true },
  { id: 'malo', label: 'stepModel.upTo40', test: (m: HouseModel) => m.area <= 40 },
  { id: 'srednje', label: 'stepModel.40to90', test: (m: HouseModel) => m.area > 40 && m.area <= 90 },
  { id: 'veliko', label: 'stepModel.over90', test: (m: HouseModel) => m.area > 90 },
]

export default function StepModel({
  state,
  update,
  files,
  setFiles,
}: {
  state: ConfigState
  update: (patch: Partial<ConfigState>) => void
  files: File[]
  setFiles: (f: File[]) => void
}) {
  const { t } = useI18n()
  const reduce = useReducedMotion()
  const [filter, setFilter] = useState('sve')
  const [details, setDetails] = useState<HouseModel | null>(null)
  const plan = getPackage(state.packageId)
  const priceRef = plan ?? packagePlans[0]
  const visible = houseModels.filter(AREA_FILTERS.find((f) => f.id === filter)!.test)
  const selected = houseModels.find((m) => m.id === state.modelId)

  const choose = (m: HouseModel) => update({ source: 'catalog', modelId: m.id, area: m.area })
  const setSource = (s: Source) => update({ source: s })

  return (
    <div>
      <StepHeading
        step={1}
        title={t('stepModel.title')}
        text={t('stepModel.text')}
      />

      {/* Izvor: katalog ili sopstveni projekat */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
        {[
          { id: 'catalog' as Source, title: t('stepModel.catalog'), text: t('stepModel.catalogText'), Icon: IconHouse },
          { id: 'custom' as Source, title: t('summary.custom'), text: t('stepModel.customText'), Icon: IconPencil },
        ].map(({ id, title, text, Icon }) => {
          const active = state.source === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setSource(id)}
              aria-pressed={active}
              className={`relative flex cursor-pointer items-center gap-4 rounded-[22px] border p-4 text-left transition-all duration-300 ${
                active
                  ? 'border-brand-brown bg-brand-brown text-brand-cream shadow-[0_20px_44px_-24px_rgba(74,45,25,0.8)]'
                  : 'border-brand-brown/15 bg-white/40 text-brand-brown hover:border-brand-brown/40'
              }`}
            >
              <span
                className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl ${
                  active ? 'bg-brand-cream/15' : 'bg-brand-brown/10'
                }`}
              >
                <Icon className="h-6 w-6" />
              </span>
              <span>
                <span className="block font-serif text-lg font-bold">{title}</span>
                <span className={`block text-sm ${active ? 'text-brand-cream/70' : 'text-brand-brown/60'}`}>
                  {text}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {state.source === 'catalog' ? (
          <motion.div
            key="catalog"
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.35, ease: softEase }}
          >
            {/* Izbor prema kvadraturi */}
            <div className="mt-8 flex flex-wrap items-center gap-2">
              <span className="mr-1 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/60">
                {t('stepModel.byArea')}
              </span>
              {AREA_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`relative cursor-pointer rounded-full px-4 py-2 text-xs font-bold transition-colors ${
                    filter === f.id ? 'text-brand-cream' : 'text-brand-brown/70 hover:text-brand-brown'
                  }`}
                >
                  {filter === f.id && (
                    <motion.span
                      layoutId="cfg-area-filter"
                      transition={{ duration: reduce ? 0 : 0.35, ease: softEase }}
                      className="absolute inset-0 rounded-full bg-brand-brown"
                    />
                  )}
                  <span className="relative">{t(f.label)}</span>
                </button>
              ))}
            </div>

            {/* Modeli */}
            <motion.ul layout className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              <AnimatePresence mode="popLayout" initial={false}>
                {visible.map((m) => {
                  const active = m.id === state.modelId
                  return (
                    <motion.li
                      key={m.id}
                      layout
                      initial={{ opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.35, ease: softEase }}
                    >
                      <div
                        className={`group relative h-full overflow-hidden rounded-[26px] border bg-[#faf6ec]/80 p-2.5 transition-all duration-300 ${
                          active
                            ? 'border-brand-brown shadow-[0_0_0_3px_rgba(107,66,38,0.25),0_26px_60px_-34px_rgba(74,45,25,0.8)]'
                            : 'border-brand-brown/12 hover:-translate-y-1 hover:shadow-[0_26px_60px_-38px_rgba(53,71,51,0.7)]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => choose(m)}
                          aria-pressed={active}
                          className="block w-full cursor-pointer text-left"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden rounded-[20px]">
                            <img
                              src={m.images[0]}
                              alt={m.name}
                              loading="lazy"
                              className="h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                            <span className="absolute bottom-3 left-3 rounded-full bg-brand-cream/90 px-3 py-1 text-xs font-bold text-brand-brown backdrop-blur-md">
                              {m.area} m²
                            </span>
                            <span
                              className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border-2 transition-all duration-300 ${
                                active
                                  ? 'scale-100 border-brand-cream bg-brand-brown text-brand-cream'
                                  : 'scale-90 border-white/70 bg-black/15 text-transparent'
                              }`}
                            >
                              <IconCheck className="h-4 w-4" />
                            </span>
                          </div>
                          <div className="px-2.5 pb-1 pt-4">
                            <div className="flex items-baseline justify-between gap-3">
                              <h3 className="text-2xl text-brand-green">{m.name}</h3>
                              <span className="text-[11px] font-semibold text-brand-brown/60">
                                {m.bedrooms} {t(m.bedrooms === 1 ? 'stepModel.room.one' : 'stepModel.room.other')} ·{' '}
                                {m.bathrooms} {t(m.bathrooms === 1 ? 'stepModel.bath.one' : 'stepModel.bath.other')}
                              </span>
                            </div>
                            <p className="mt-1 text-sm text-brand-brown/65">{m.tagline}</p>
                            <div className="mt-3 flex items-end justify-between gap-3 border-t border-brand-brown/10 pt-3">
                              <div>
                                <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-brand-brown/50">
                                  {t('stepModel.estimate', { name: priceRef.name })}
                                </div>
                                <div className="mt-0.5 font-serif text-xl font-bold text-brand-brown">
                                  {estimateLabel(m.area, priceRef)}
                                </div>
                              </div>
                            </div>
                          </div>
                        </button>
                        <button
                          type="button"
                          onClick={() => setDetails(m)}
                          className="absolute bottom-4 right-4 cursor-pointer rounded-full border border-brand-brown/25 bg-[#faf6ec] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown transition hover:bg-brand-brown hover:text-brand-cream"
                        >
                          {t('stepModel.details')}
                        </button>
                      </div>
                    </motion.li>
                  )
                })}
              </AnimatePresence>
            </motion.ul>

            <div className="mt-8">
              <AreaControl
                area={state.area}
                onChange={(v) => update({ area: v })}
                modelArea={selected?.area}
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="custom"
            initial={{ opacity: 0, y: reduce ? 0 : 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduce ? 0 : -8 }}
            transition={{ duration: 0.35, ease: softEase }}
            className="mt-8 space-y-6"
          >
            <div>
              <FieldLabel optional>{t('stepModel.projectFiles')}</FieldLabel>
              <FileDrop files={files} onChange={setFiles} />
            </div>
            <div>
              <FieldLabel htmlFor="cfg-project" optional>
                {t('stepModel.projectNote')}
              </FieldLabel>
              <textarea
                id="cfg-project"
                rows={4}
                value={state.projectNote}
                onChange={(e) => update({ projectNote: e.target.value })}
                placeholder={t('stepModel.projectPlaceholder')}
                className={`${fieldClass} resize-y`}
              />
            </div>
            <AreaControl area={state.area} onChange={(v) => update({ area: v })} />
          </motion.div>
        )}
      </AnimatePresence>

      <Modal
        open={!!details}
        onClose={() => setDetails(null)}
        eyebrow={t('stepModel.catalog')}
        title={details?.name ?? ''}
        footer={
          details && (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-brand-brown/65">{t('stepModel.areaLater')}</span>
              <button
                type="button"
                onClick={() => {
                  choose(details)
                  setDetails(null)
                }}
                className="flex h-12 cursor-pointer items-center gap-2 rounded-full bg-brand-brown px-6 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-cream transition hover:bg-[#7c4e2f]"
              >
                {t('stepModel.choose', { name: details.name })}
              </button>
            </div>
          )
        }
      >
        {details && <ModelDetails model={details} packageId={state.packageId} />}
      </Modal>
    </div>
  )
}
