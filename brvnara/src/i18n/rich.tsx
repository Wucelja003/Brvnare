import { Fragment, type ReactNode } from 'react'

/**
 * Prevod sa istaknutim delom: „Brvnare po meri, *ključ u ruke*" — deo između
 * zvezdica dobija oblik koji odredi `wrap` (podebljano, kurziv…).
 */
export function rich(text: string, wrap: (part: string, key: number) => ReactNode): ReactNode[] {
  return text.split(/\*([^*]+)\*/).map((part, i) => (i % 2 ? wrap(part, i) : <Fragment key={i}>{part}</Fragment>))
}
