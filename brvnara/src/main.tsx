import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CountryProvider } from './i18n/CountryProvider.tsx'
import { resolveInitialLocale, SERBIA, type Locale } from './i18n/locale.ts'
import { activateLocale, prepareLocale } from './i18n/activate.ts'
import { applyCachedCatalog } from './lib/catalog.ts'

// Zemlja i jezik (iz adrese, ranijeg izbora ili po zemlji posetioca) određuju
// tekstove i cene — pre prvog iscrtavanja, zajedno sa poslednjim cenama i
// modelima iz baze (sačuvanim u pregledaču). Prevod stranog jezika preuzima se pre prikaza.
applyCachedCatalog()

function render(locale: Locale) {
  activateLocale(locale)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <CountryProvider initial={locale}>
        <App />
      </CountryProvider>
    </StrictMode>,
  )
}

resolveInitialLocale()
  .catch(() => SERBIA)
  .then((locale) => prepareLocale(locale).then(() => render(locale), () => render(locale)))
