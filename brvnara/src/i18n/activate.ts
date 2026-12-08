import { applyCachedTranslations, loadContent, localizeContent } from '../lib/content'
import { setPricingCountry } from '../lib/pricing'
import type { Locale } from './locale'
import { loadLang, setActiveLang } from './translations'

/** Preuzima prevode za zemlju i jezik (pre prikaza) */
export async function prepareLocale({ lang }: Locale) {
  applyCachedTranslations(lang)
  await Promise.all([loadLang(lang), loadContent(lang)])
}

/** Prebacuje sajt na zemlju i jezik: tekstovi, sadržaj paketa i modela, cene */
export function activateLocale({ code, lang }: Locale) {
  setActiveLang(lang, code === 'ch')
  setPricingCountry(code)
  localizeContent()
}
