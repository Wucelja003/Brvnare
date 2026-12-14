import { useState } from 'react'
import {
  estimateLabel,
  getModel,
  getPackage,
  isEmail,
  isPhone,
  type ConfigState,
} from '../../lib/configurator'
import FileDrop from './FileDrop'
import PricingNote from '../PricingNote'
import { showsPrices } from '../../lib/pricing'
import { FieldLabel, IconCheck, StepHeading, fieldClass, fieldErrorClass } from './ui'
import { useI18n } from '../../i18n/LanguageContext'
import { useCountry } from '../../i18n/country'

/** Pozivni broj zemlje — za primer u polju za telefon */
const DIAL: Record<string, string> = {
  rs: '+381', ba: '+387', hr: '+385', si: '+386', at: '+43', ch: '+41', de: '+49', lu: '+352',
  gr: '+30', bg: '+359', ro: '+40', tr: '+90', hu: '+36', sk: '+421', cz: '+420', it: '+39',
  pl: '+48', ee: '+372', lv: '+371', lt: '+370', dk: '+45', nl: '+31', be: '+32', fr: '+33',
  es: '+34', no: '+47', fi: '+358', se: '+46',
}

export default function StepInquiry({
  state,
  update,
  files,
  setFiles,
  onGo,
  showErrors,
}: {
  state: ConfigState
  update: (patch: Partial<ConfigState>) => void
  files: File[]
  setFiles: (f: File[]) => void
  onGo: (step: number) => void
  showErrors: boolean
}) {
  const { t } = useI18n()
  const { country } = useCountry()
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const model = getModel(state.modelId)
  const plan = getPackage(state.packageId)

  const errors = {
    name: state.name.trim().length < 2 ? t('inquiry.err.name') : '',
    phone: !isPhone(state.phone) ? t('inquiry.err.phone') : '',
    email: !isEmail(state.email) ? t('inquiry.err.email') : '',
    location: state.location.trim().length < 2 ? t('inquiry.err.location') : '',
    consent: !state.consent ? t('inquiry.err.consent') : '',
  }
  const err = (k: keyof typeof errors) => ((showErrors || touched[k]) && errors[k]) || ''
  const blur = (k: string) => () => setTouched((prev) => ({ ...prev, [k]: true }))

  const summary = [
    {
      k: t('summary.model'),
      v: state.source === 'custom' ? t('summary.custom') : model?.name ?? '—',
      step: 1,
    },
    { k: t('summary.area'), v: `${state.area} m²`, step: 1 },
    { k: t('summary.package'), v: plan ? `${plan.name.toUpperCase()}${showsPrices() ? ` · ${plan.pricePerM2}/m²` : ''}` : '—', step: 2 },
    { k: t('summary.estimate'), v: plan ? estimateLabel(state.area, plan) : '—', step: 3 },
    ...(state.modifyModel
      ? [{ k: t('inquiry.modification'), v: state.modification.trim() || t('inquiry.yes'), step: 4 }]
      : []),
  ]

  return (
    <div>
      <StepHeading
        step={5}
        title={t('nav.inquiry')}
        text={t('inquiry.text')}
      />

      {/* Rezime izbora */}
      <dl className="mt-8 divide-y divide-brand-brown/10 rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/80 px-5">
        {summary.map((r) => (
          // Kad naziv i vrednost ne staju u jedan red, vrednost prelazi ispod — cena se nikad ne skraćuje
          <div key={r.k} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 py-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/55">{r.k}</dt>
            <dd className="ml-auto flex min-w-0 max-w-full items-center gap-3 text-right text-sm font-semibold text-brand-brown">
              <span className="line-clamp-2 [overflow-wrap:anywhere]">{r.v}</span>
              <button
                type="button"
                onClick={() => onGo(r.step)}
                className="shrink-0 cursor-pointer text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown/55 underline-offset-4 hover:text-brand-brown hover:underline"
              >
                {t('inquiry.edit')}
              </button>
            </dd>
          </div>
        ))}
      </dl>
      <div className="mt-3 px-1">
        <PricingNote variant="footnote" />
      </div>

      {/* Kontakt */}
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="cfg-name">{t('inquiry.name')}</FieldLabel>
          <input
            id="cfg-name"
            autoComplete="name"
            value={state.name}
            onChange={(e) => update({ name: e.target.value })}
            onBlur={blur('name')}
            aria-invalid={!!err('name')}
            className={`${fieldClass} ${err('name') ? fieldErrorClass : ''}`}
          />
          {err('name') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('name')}</p>}
        </div>
        <div>
          <FieldLabel htmlFor="cfg-phone">{t('inquiry.phone')}</FieldLabel>
          <input
            id="cfg-phone"
            type="tel"
            autoComplete="tel"
            value={state.phone}
            onChange={(e) => update({ phone: e.target.value })}
            onBlur={blur('phone')}
            placeholder={country.code === 'rs' ? '+381 6x xxx xxxx' : `${DIAL[country.code] ?? '+'} …`}
            aria-invalid={!!err('phone')}
            className={`${fieldClass} ${err('phone') ? fieldErrorClass : ''}`}
          />
          {err('phone') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('phone')}</p>}
        </div>
        <div>
          <FieldLabel htmlFor="cfg-email">{t('inquiry.email')}</FieldLabel>
          <input
            id="cfg-email"
            type="email"
            autoComplete="email"
            value={state.email}
            onChange={(e) => update({ email: e.target.value })}
            onBlur={blur('email')}
            aria-invalid={!!err('email')}
            className={`${fieldClass} ${err('email') ? fieldErrorClass : ''}`}
          />
          {err('email') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('email')}</p>}
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="cfg-location">{t('inquiry.location')}</FieldLabel>
          <input
            id="cfg-location"
            value={state.location}
            onChange={(e) => update({ location: e.target.value })}
            onBlur={blur('location')}
            placeholder={t('wishes.locationPlaceholder')}
            aria-invalid={!!err('location')}
            className={`${fieldClass} ${err('location') ? fieldErrorClass : ''}`}
          />
          {err('location') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('location')}</p>}
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="cfg-notes" optional>
            {t('inquiry.notes')}
          </FieldLabel>
          <textarea
            id="cfg-notes"
            rows={4}
            value={state.wishes}
            onChange={(e) => update({ wishes: e.target.value })}
            className={`${fieldClass} resize-y`}
          />
        </div>
        <div className="sm:col-span-2">
          <FieldLabel optional>{t('inquiry.files')}</FieldLabel>
          <FileDrop files={files} onChange={setFiles} compact />
        </div>
      </div>

      {/* Saglasnost */}
      <button
        type="button"
        onClick={() => update({ consent: !state.consent })}
        aria-pressed={state.consent}
        className="mt-6 flex cursor-pointer items-start gap-3 text-left"
      >
        <span
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border-2 transition ${
            state.consent
              ? 'border-brand-brown bg-brand-brown text-brand-cream'
              : err('consent')
                ? 'border-[#b4472f] text-transparent'
                : 'border-brand-brown/30 text-transparent'
          }`}
        >
          <IconCheck className="h-3 w-3" />
        </span>
        <span className="text-sm leading-relaxed text-brand-brown/75">
          {t('inquiry.consent')}
        </span>
      </button>
      {err('consent') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('consent')}</p>}
    </div>
  )
}
