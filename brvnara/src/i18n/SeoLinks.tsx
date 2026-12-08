import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { countries } from '../data/countries'
import { useCountry } from './country'
import { useI18n } from './LanguageContext'
import { basenameFor, SERBIA, type Locale } from './locale'

function setMeta(name: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[name="${name}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.name = name
    document.head.append(el)
  }
  el.content = content
}

/**
 * Naslov, opis i veze ka verzijama za druge zemlje i jezike (hreflang), da
 * Google zna da je /at nemački za Austriju, /ch-fr francuski za Švajcarsku itd.
 */
export default function SeoLinks() {
  const { pathname } = useLocation()
  const { locale } = useCountry()
  const { t, lang } = useI18n()
  const title = t('meta.title')
  const description = t('meta.description')

  useEffect(() => {
    document.title = title
    setMeta('description', description)

    const origin = window.location.origin
    const inner = pathname === '/' ? '' : pathname
    const href = (l: Locale) => {
      const base = basenameFor(l)
      return base ? `${origin}${base}${inner}` : `${origin}${inner || '/'}`
    }

    document.head.querySelectorAll('link[data-seo]').forEach((el) => el.remove())
    const add = (rel: string, url: string, hreflang?: string) => {
      const link = document.createElement('link')
      link.rel = rel
      link.href = url
      if (hreflang) link.hreflang = hreflang
      link.dataset.seo = ''
      document.head.append(link)
    }
    add('canonical', href(locale))
    for (const c of countries) {
      for (const l of c.langs) add('alternate', href({ code: c.code, lang: l }), `${l}-${c.code.toUpperCase()}`)
    }
    add('alternate', href(SERBIA), 'x-default')
  }, [pathname, locale, lang, title, description])

  return null
}
