import { useState } from 'react'
import { clampArea } from '../../lib/configurator'
import { useI18n } from '../../i18n/LanguageContext'

const SLIDER_MIN = 15
const SLIDER_MAX = 250
const QUICK = [30, 50, 70, 100, 150]

/** Unos kvadrature: veliki broj + klizač + brzi izbor */
export default function AreaControl({
  area,
  onChange,
  modelArea,
}: {
  area: number
  onChange: (v: number) => void
  modelArea?: number
}) {
  const { t } = useI18n()
  // Tekst dok se kuca (null = prikazuje se trenutna kvadratura)
  const [draft, setDraft] = useState<string | null>(null)
  const text = draft ?? String(area)

  const pct = ((Math.min(Math.max(area, SLIDER_MIN), SLIDER_MAX) - SLIDER_MIN) / (SLIDER_MAX - SLIDER_MIN)) * 100

  return (
    <div className="rounded-[26px] border border-brand-brown/12 bg-white/40 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <label
            htmlFor="cfg-area"
            className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/70"
          >
            {t('area.label')}
          </label>
          <div className="mt-1.5 flex items-baseline gap-2">
            <input
              id="cfg-area"
              inputMode="numeric"
              value={text}
              onChange={(e) => {
                const v = e.target.value.replace(/[^\d]/g, '').slice(0, 3)
                setDraft(v)
                if (Number(v) >= 10) onChange(clampArea(Number(v)))
              }}
              onBlur={() => {
                onChange(clampArea(Number(text) || 0))
                setDraft(null)
              }}
              style={{ width: `${Math.max(2, text.length) + 0.3}ch` }}
              className="bg-transparent font-serif text-5xl font-bold text-brand-brown outline-none sm:text-6xl"
              aria-describedby="cfg-area-hint"
            />
            <span className="font-serif text-2xl font-bold text-brand-brown/60">m²</span>
          </div>
        </div>
        {modelArea && area !== modelArea && (
          <button
            type="button"
            onClick={() => onChange(modelArea)}
            className="cursor-pointer rounded-full border border-brand-brown/25 px-3.5 py-1.5 text-xs font-semibold text-brand-brown transition hover:bg-brand-brown hover:text-brand-cream"
          >
            {t('area.reset', { area: modelArea })}
          </button>
        )}
      </div>

      <input
        type="range"
        min={SLIDER_MIN}
        max={SLIDER_MAX}
        value={Math.min(Math.max(area, SLIDER_MIN), SLIDER_MAX)}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={t('area.aria')}
        className="dh-range mt-5 w-full"
        style={{
          background: `linear-gradient(to right, #6b4226 ${pct}%, rgba(107,66,38,0.15) ${pct}%)`,
        }}
      />
      <div className="mt-2 flex justify-between text-[11px] font-semibold text-brand-brown/45">
        <span>{SLIDER_MIN} m²</span>
        <span>{SLIDER_MAX}+ m²</span>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {QUICK.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => onChange(q)}
            className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              area === q
                ? 'bg-brand-brown text-brand-cream'
                : 'border border-brand-brown/20 text-brand-brown/75 hover:border-brand-brown/50'
            }`}
          >
            {q} m²
          </button>
        ))}
      </div>
      <p id="cfg-area-hint" className="mt-4 text-xs leading-relaxed text-brand-brown/55">
        {t('area.hint')}
      </p>
    </div>
  )
}
