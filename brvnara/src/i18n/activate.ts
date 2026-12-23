import { buildDays } from '../data/countries'
import { loadContent, localizeContent } from '../lib/content'
import { setPricingCountry } from '../lib/pricing'
import type { Locale } from './locale'
import { loadLang, setActiveLang, setDeadlineDays } from './translations'

/** Preuzima prevode za zemlju i jezik (pre prikaza) */
export async function prepareLocale({ lang }: Locale) {
  await Promise.all([loadLang(lang), loadContent(lang)])
}

/** Prebacuje sajt na zemlju i jezik: tekstovi, sadržaj paketa i modela, cene, rok izrade */
export function activateLocale({ code, lang }: Locale) {
  setActiveLang(lang, code === 'ch')
  setDeadlineDays(buildDays(code))
  setPricingCountry(code)
  localizeContent()
}
