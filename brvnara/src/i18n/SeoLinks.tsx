import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { countries, type Country } from '../data/countries'
import { useCountry } from './country'
import { useI18n } from './LanguageContext'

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
 * Naslov, opis i veze ka verzijama za druge zemlje (hreflang), da Google
 * zna da je /at nemački za Austriju, /de nemački za Nemačku itd.
 */
export default function SeoLinks() {
  const { pathname } = useLocation()
  const { country } = useCountry()
  const { t, lang } = useI18n()
  const title = t('meta.title')
  const description = t('meta.description')

  useEffect(() => {
    document.title = title
    setMeta('description', description)

    const origin = window.location.origin
    const inner = pathname === '/' ? '' : pathname
    const href = (c: Country) => (c.code === 'rs' ? `${origin}${inner || '/'}` : `${origin}/${c.code}${inner}`)

    document.head.querySelectorAll('link[data-seo]').forEach((el) => el.remove())
    const add = (rel: string, url: string, hreflang?: string) => {
      const link = document.createElement('link')
      link.rel = rel
      link.href = url
      if (hreflang) link.hreflang = hreflang
      link.dataset.seo = ''
      document.head.append(link)
    }
    add('canonical', href(country))
    for (const c of countries) add('alternate', href(c), `${c.siteLang}-${c.code.toUpperCase()}`)
    add('alternate', href(countries[0]), 'x-default')
  }, [pathname, country, lang, title, description])

  return null
}
