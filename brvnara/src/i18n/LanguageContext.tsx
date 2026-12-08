import { createContext, useContext, useEffect, type ReactNode } from 'react'
import { translations, type Lang } from './translations'

type I18nContextValue = {
  lang: Lang
  t: (key: string) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

/** Jezik sajta — određuje ga izabrana zemlja (vidi CountryProvider) */
export function LanguageProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  const t = (key: string) => translations[lang][key] ?? translations.sr[key] ?? key

  return <I18nContext.Provider value={{ lang, t }}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n mora biti unutar <LanguageProvider>')
  return ctx
}
