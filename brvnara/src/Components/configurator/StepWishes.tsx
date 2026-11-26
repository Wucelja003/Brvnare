import { AnimatePresence, motion } from 'motion/react'
import { getModel, type ConfigState } from '../../lib/configurator'
import { softEase } from '../../lib/motion'
import FileDrop from './FileDrop'
import { FieldLabel, IconCheck, IconPin, StepHeading, fieldClass } from './ui'

export default function StepWishes({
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
  const model = getModel(state.modelId)
  const canModify = state.source === 'catalog' && !!model

  return (
    <div>
      <StepHeading
        step={4}
        title="Dodatne opcije i želje"
        text="Recite nam sve što je važno za vašu brvnaru — gde gradite, šta biste promenili i šta želite da dodamo. Sve je opciono."
      />

      <div className="mt-8 space-y-6">
        {/* Lokacija */}
        <div>
          <FieldLabel htmlFor="cfg-location-4">Željena lokacija izgradnje</FieldLabel>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-brand-brown/50">
              <IconPin />
            </span>
            <input
              id="cfg-location-4"
              value={state.location}
              onChange={(e) => update({ location: e.target.value })}
              placeholder="Mesto, opština ili okvirna lokacija parcele"
              className={`${fieldClass} pl-12`}
            />
          </div>
        </div>

        {/* Izmena modela */}
        {canModify && (
          <div className="rounded-[24px] border border-brand-brown/12 bg-white/40 p-5">
            <button
              type="button"
              onClick={() => update({ modifyModel: !state.modifyModel })}
              aria-pressed={state.modifyModel}
              className="flex w-full cursor-pointer items-center gap-4 text-left"
            >
              <span
                className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border-2 transition ${
                  state.modifyModel
                    ? 'border-brand-brown bg-brand-brown text-brand-cream'
                    : 'border-brand-brown/30 text-transparent'
                }`}
              >
                <IconCheck className="h-3.5 w-3.5" />
              </span>
              <span>
                <span className="block font-serif text-lg font-bold text-brand-green">
                  Želim izmenu modela {model!.name}
                </span>
                <span className="block text-sm text-brand-brown/60">
                  Raspored, broj soba, veličina terase, položaj prozora…
                </span>
              </span>
            </button>
            <AnimatePresence initial={false}>
              {state.modifyModel && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.35, ease: softEase }}
                  className="overflow-hidden"
                >
                  <textarea
                    rows={3}
                    value={state.modification}
                    onChange={(e) => update({ modification: e.target.value })}
                    placeholder="Opišite šta biste promenili na modelu…"
                    aria-label="Opis izmene modela"
                    className={`${fieldClass} mt-4 resize-y`}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* Želje */}
        <div>
          <FieldLabel htmlFor="cfg-wishes" optional>
            Dodatne želje i zahtevi
          </FieldLabel>
          <textarea
            id="cfg-wishes"
            rows={5}
            value={state.wishes}
            onChange={(e) => update({ wishes: e.target.value })}
            placeholder="Npr. sauna, nadstrešnica za auto, kamin, veća terasa, rok useljenja…"
            className={`${fieldClass} resize-y`}
          />
        </div>

        {/* Prilozi */}
        <div>
          <FieldLabel optional>Fotografije, skice ili projektna dokumentacija</FieldLabel>
          <FileDrop files={files} onChange={setFiles} />
        </div>
      </div>
    </div>
  )
}
