import type { SpecSection } from '../data/packages'

function Check() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" className="h-2.5 w-2.5" aria-hidden="true">
      <path d="M4 12l5 5L20 6" />
    </svg>
  )
}

/** Kompletna specifikacija paketa — sekcije A–K u masonry rasporedu */
export default function PackageSpecList({
  specs,
  className = '',
}: {
  specs: SpecSection[]
  className?: string
}) {
  return (
    <div className={`gap-4 sm:columns-2 ${className}`}>
      {specs.map((sec) => (
        <div
          key={sec.code}
          className="mb-4 break-inside-avoid rounded-[24px] border border-brand-brown/12 bg-[#faf6ec]/75 p-6 backdrop-blur-sm"
        >
          <div className="flex items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-brown font-serif text-sm font-bold text-brand-cream">
              {sec.code}
            </span>
            <h4 className="font-serif text-lg font-bold text-brand-green">{sec.title}</h4>
          </div>
          {sec.intro && <p className="mt-3 text-sm italic text-brand-brown/70">{sec.intro}</p>}
          <ul className="mt-4 space-y-2.5">
            {sec.items.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-brand-brown/85">
                <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full bg-brand-brown/10 text-brand-brown">
                  <Check />
                </span>
                {item}
              </li>
            ))}
            {sec.excluded?.map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-brand-brown/55">
                <span className="mt-0.5 grid h-[18px] w-[18px] shrink-0 place-items-center rounded-full border border-brand-brown/25">
                  <span className="h-px w-2 bg-brand-brown/50" />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}
