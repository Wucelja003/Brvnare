import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CountryProvider } from './i18n/CountryProvider.tsx'
import { resolveInitialLocale } from './i18n/locale.ts'
import { activateLocale, prepareLocale } from './i18n/activate.ts'
import { applyCachedCatalog } from './lib/catalog.ts'

// Zemlja i jezik iz adrese (/de/…, /ch-fr/…) određuju tekstove i cene — pre
// prvog iscrtavanja, zajedno sa poslednjim cenama i modelima iz baze
// (sačuvanim u pregledaču). Prevod stranog jezika preuzima se pre prikaza.
const initialLocale = resolveInitialLocale()
applyCachedCatalog()

function render() {
  activateLocale(initialLocale)
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <CountryProvider initial={initialLocale}>
        <App />
      </CountryProvider>
    </StrictMode>,
  )
}

prepareLocale(initialLocale).then(render, render)
