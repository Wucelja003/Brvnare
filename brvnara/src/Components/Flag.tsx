import { Globe2 } from 'lucide-react'
import type { CountryCode } from '../data/countries'

/** Zastavice kao SVG (emoji zastave se ne prikazuju na Windows-u) */
export default function Flag({ code, className = '' }: { code: CountryCode; className?: string }) {
  const base = `block shrink-0 overflow-hidden rounded-[5px] shadow-[0_0_0_1px_rgba(0,0,0,0.12)] ${className}`

  if (code === 'yu')
    return (
      <span className={`grid place-items-center bg-[#8d5f3b] text-brand-cream ${base}`} aria-hidden="true">
        <Globe2 className="h-[70%] w-[70%]" strokeWidth={2} />
      </span>
    )

  return (
    <svg viewBox="0 0 30 20" className={base} aria-hidden="true" preserveAspectRatio="none">
      {code === 'rs' && (
        <>
          <rect width="30" height="6.67" fill="#C6363C" />
          <rect y="6.67" width="30" height="6.67" fill="#0C4076" />
          <rect y="13.33" width="30" height="6.67" fill="#FFFFFF" />
        </>
      )}
      {code === 'de' && (
        <>
          <rect width="30" height="6.67" fill="#000000" />
          <rect y="6.67" width="30" height="6.67" fill="#DD0000" />
          <rect y="13.33" width="30" height="6.67" fill="#FFCE00" />
        </>
      )}
      {code === 'cz' && (
        <>
          <rect width="30" height="10" fill="#FFFFFF" />
          <rect y="10" width="30" height="10" fill="#D7141A" />
          <path d="M0 0 L15 10 L0 20 Z" fill="#11457E" />
        </>
      )}
      {code === 'es' && (
        <>
          <rect width="30" height="20" fill="#AA151B" />
          <rect y="5" width="30" height="10" fill="#F1BF00" />
        </>
      )}
    </svg>
  )
}
