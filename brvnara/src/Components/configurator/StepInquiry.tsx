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
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const model = getModel(state.modelId)
  const plan = getPackage(state.packageId)

  const errors = {
    name: state.name.trim().length < 2 ? 'Unesite ime i prezime.' : '',
    phone: !isPhone(state.phone) ? 'Unesite ispravan broj telefona.' : '',
    email: !isEmail(state.email) ? 'Unesite ispravnu e-mail adresu.' : '',
    location: state.location.trim().length < 2 ? 'Unesite lokaciju izgradnje.' : '',
    consent: !state.consent ? 'Potrebna je vaša saglasnost.' : '',
  }
  const err = (k: keyof typeof errors) => ((showErrors || touched[k]) && errors[k]) || ''
  const blur = (k: string) => () => setTouched((t) => ({ ...t, [k]: true }))

  const summary = [
    {
      k: 'Model',
      v: state.source === 'custom' ? 'Sopstveni projekat' : model?.name ?? '—',
      step: 1,
    },
    { k: 'Kvadratura', v: `${state.area} m²`, step: 1 },
    { k: 'Paket', v: plan ? `${plan.name.toUpperCase()}${showsPrices() ? ` · ${plan.pricePerM2}/m²` : ''}` : '—', step: 2 },
    { k: 'Informativna cena', v: plan ? estimateLabel(state.area, plan) : '—', step: 3 },
    ...(state.modifyModel ? [{ k: 'Izmena modela', v: state.modification.trim() || 'Da', step: 4 }] : []),
  ]

  return (
    <div>
      <StepHeading
        step={5}
        title="Pošaljite upit"
        text="Proverite svoj izbor i ostavite kontakt. Na osnovu ovih podataka pripremamo konkretnu ponudu."
      />

      {/* Rezime izbora */}
      <dl className="mt-8 divide-y divide-brand-brown/10 rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/80 px-5">
        {summary.map((r) => (
          <div key={r.k} className="flex items-center justify-between gap-4 py-3.5">
            <dt className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-brown/55">{r.k}</dt>
            <dd className="flex min-w-0 items-center gap-3 text-right text-sm font-semibold text-brand-brown">
              <span className="truncate">{r.v}</span>
              <button
                type="button"
                onClick={() => onGo(r.step)}
                className="shrink-0 cursor-pointer text-[11px] font-bold uppercase tracking-[0.12em] text-brand-brown/55 underline-offset-4 hover:text-brand-brown hover:underline"
              >
                Izmeni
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
          <FieldLabel htmlFor="cfg-name">Ime i prezime</FieldLabel>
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
          <FieldLabel htmlFor="cfg-phone">Broj telefona</FieldLabel>
          <input
            id="cfg-phone"
            type="tel"
            autoComplete="tel"
            value={state.phone}
            onChange={(e) => update({ phone: e.target.value })}
            onBlur={blur('phone')}
            placeholder="+381 6x xxx xxxx"
            aria-invalid={!!err('phone')}
            className={`${fieldClass} ${err('phone') ? fieldErrorClass : ''}`}
          />
          {err('phone') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('phone')}</p>}
        </div>
        <div>
          <FieldLabel htmlFor="cfg-email">E-mail adresa</FieldLabel>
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
          <FieldLabel htmlFor="cfg-location">Lokacija na kojoj želite da gradite</FieldLabel>
          <input
            id="cfg-location"
            value={state.location}
            onChange={(e) => update({ location: e.target.value })}
            onBlur={blur('location')}
            placeholder="Mesto, opština ili okvirna lokacija parcele"
            aria-invalid={!!err('location')}
            className={`${fieldClass} ${err('location') ? fieldErrorClass : ''}`}
          />
          {err('location') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('location')}</p>}
        </div>
        <div className="sm:col-span-2">
          <FieldLabel htmlFor="cfg-notes" optional>
            Dodatne želje i napomene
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
          <FieldLabel optional>Fotografije, skice i projekti</FieldLabel>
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
          Saglasan/saglasna sam da se moji podaci koriste isključivo radi pripreme ponude i
          kontakta u vezi sa upitom.
        </span>
      </button>
      {err('consent') && <p className="mt-1.5 text-xs font-semibold text-[#b4472f]">{err('consent')}</p>}
    </div>
  )
}
