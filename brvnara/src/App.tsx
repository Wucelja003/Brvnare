import { lazy, Suspense, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Header from './Components/Header'
import Footer from './Components/Footer'
import ErrorBoundary from './Components/fx/ErrorBoundary'
import LanguageDock from './Components/LanguageDock'
import SmoothScroll from './Components/fx/SmoothScroll'
import Home from './Pages/Home'
import ProcessPage from './Pages/ProcessPage'
import ModelsPage from './Pages/ModelsPage'
import PackagesPage from './Pages/PackagesPage'
import ConfiguratorPage from './Pages/ConfiguratorPage'
import Contact from './Pages/Contact'
import AboutPage from './Pages/AboutPage'
import { refreshCatalog } from './lib/catalog'
import { useCountry } from './i18n/country'
import SeoLinks from './i18n/SeoLinks'

// three.js je težak — učitava se kao zaseban chunk
const SilkWaves = lazy(() => import('./Components/SilkWaves'))
// Admin panel je poseban deo — posetioci sajta ga ne preuzimaju
const AdminApp = lazy(() => import('./admin/AdminApp'))

// Krem paleta (tamniji tan → svetli krem)
const creamSilk = [
  '#b89a68',
  '#c1a575',
  '#c9b082',
  '#d2bb92',
  '#dbc6a3',
  '#e4d2b6',
  '#eddecb',
  '#f6ecda',
]

/** Javni sajt: pozadina, zaglavlje, stranice i podnožje */
function Site() {
  // Cene i modeli iz baze — kada stignu, sajt se ponovo
  // iscrta sa novim podacima (Site se ponovo postavlja pri promeni zemlje/jezika)
  const [, setCatalogVersion] = useState(0)
  useEffect(() => {
    let alive = true
    const rerender = (changed: boolean) => alive && changed && setCatalogVersion((v) => v + 1)
    refreshCatalog().then(rerender).catch(() => {})
    return () => {
      alive = false
    }
  }, [])

  return (
    <SmoothScroll>
      {/* Globalna animirana pozadina u krem tonovima */}
      <Suspense fallback={null}>
        <div className="pointer-events-none fixed inset-0 -z-10 bg-brand-cream">
          {/* Bez WebGL-a ostaje mirna krem pozadina, a ne prazna strana */}
          <ErrorBoundary fallback={null}>
            <SilkWaves
              colors={creamSilk}
              speed={0.6}
              scale={2}
              distortion={1}
              curve={1}
              contrast={1}
              brightness={1}
              opacity={0.5}
              frequency={1}
              complexity={1}
            />
          </ErrorBoundary>
        </div>
      </Suspense>

      <SeoLinks />
      <Header />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/proces" element={<ProcessPage />} />
          <Route path="/modeli" element={<ModelsPage />} />
          <Route path="/paketi" element={<PackagesPage />} />
          <Route path="/konfigurator" element={<ConfiguratorPage />} />
          <Route path="/kontakt" element={<Contact />} />
          <Route path="/o-nama" element={<AboutPage />} />
        </Routes>
      </main>
      <Footer />
      <LanguageDock />
    </SmoothScroll>
  )
}

export default function App() {
  // Zemlja je prefiks adrese (/de, /at…): sve veze unutar sajta (npr. „/paketi")
  // automatski dobijaju prefiks. Promena zemlje ponovo postavlja ruter.
  const { base } = useCountry()
  return (
    <BrowserRouter key={base || 'rs'} basename={base || '/'}>
      <Routes>
        <Route
          path="/admin/*"
          element={
            <Suspense fallback={<div className="min-h-screen bg-[#f6f1e7]" />}>
              <AdminApp />
            </Suspense>
          }
        />
        <Route path="*" element={<Site />} />
      </Routes>
    </BrowserRouter>
  )
}
