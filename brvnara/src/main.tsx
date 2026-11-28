import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { LanguageProvider } from './i18n/LanguageContext.tsx'
import { CountryProvider } from './i18n/CountryProvider.tsx'
import { applyCachedCatalog } from './lib/catalog.ts'

// Poslednje cene i modeli iz baze (sačuvani u pregledaču) — pre prvog iscrtavanja
applyCachedCatalog()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider>
      <CountryProvider>
        <App />
      </CountryProvider>
    </LanguageProvider>
  </StrictMode>,
)
