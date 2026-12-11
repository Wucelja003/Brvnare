import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { fill, translate, translatePlural, type Lang } from './translations'

type I18nContextValue = {
  lang: Lang
  /** Tekst po ključu; {ime} u tekstu se zamenjuje vrednostima iz drugog argumenta */
  t: (key: string, values?: Record<string, string | number>) => string
  /** Broj i reč uz njega u pravom obliku: „1 soba", „3 sobe", „5 soba" */
  count: (n: number, key: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

/** Jezik sajta — određuju ga zemlja i izbor jezika (vidi CountryProvider) */
export function LanguageProvider({ lang, region, children }: { lang: Lang; region: string; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang === 'sr' ? 'sr' : `${lang}-${region.toUpperCase()}`
  }, [lang, region])

  const t = (key: string, values?: Record<string, string | number>) => {
    const text = translate(key, lang)
    return values ? fill(text, values) : text
  }

  const count = (n: number, key: string) => `${n} ${translatePlural(key, n, lang)}`

  return <I18nContext.Provider value={{ lang, t, count }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n mora biti unutar <LanguageProvider>')
  return ctx
}
