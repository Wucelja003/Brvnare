import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { CountryProvider } from './i18n/CountryProvider.tsx'
import { resolveInitialCountry } from './i18n/locale.ts'
import { applyCachedCatalog } from './lib/catalog.ts'
import { setPricingCountry } from './lib/pricing.ts'

// Zemlja iz adrese (/de/…) određuje jezik i cene — pre prvog iscrtavanja,
// zajedno sa poslednjim cenama i modelima iz baze (sačuvanim u pregledaču)
const initialCountry = resolveInitialCountry()
setPricingCountry(initialCountry)
applyCachedCatalog()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <CountryProvider initial={initialCountry}>
      <App />
    </CountryProvider>
  </StrictMode>,
)
