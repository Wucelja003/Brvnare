import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useLenis } from 'lenis/react'
import { useI18n } from '../i18n/LanguageContext'
import Hero from '../Components/Hero'
import Introduce from '../Components/Introduce'
import Marquee from '../Components/fx/Marquee'
import ProcessSection from '../Components/ProcessSection'
import DeliveryMap from '../Components/delivery/DeliveryMap'
import InteriorShowcase from '../Components/InteriorShowcase'
import HomesShowcase from '../Components/HomesShowcase'
import Packages from './Packages'
import FaqSection from '../Components/FaqSection'
import ClosingCta from '../Components/ClosingCta'

export default function Home() {
  const { t } = useI18n()
  const { hash } = useLocation()
  const lenis = useLenis()

  // Skrol do #paketi kada se dođe sa druge strane.
  // Nekoliko pokušaja jer slike iznad mogu da pomere layout dok se učitavaju.
  useEffect(() => {
    if (hash !== '#paketi') return
    let tries = 0
    let timer: number
    const run = () => {
      const el = document.getElementById('paketi')
      if (el) {
        if (lenis) lenis.scrollTo(el, { offset: -80 })
        else el.scrollIntoView({ behavior: 'smooth' })
      }
      if (++tries < 4) timer = window.setTimeout(run, 250)
    }
    timer = window.setTimeout(run, 100)
    return () => window.clearTimeout(timer)
  }, [hash, lenis])

  return (
    <>
      <Hero />

      {/* Saradnja — spolja → iznutra */}
      <Introduce />

      <Marquee items={t('marquee.items').split('|')} />

      {/* Proces (teaser) → /proces */}
      <ProcessSection viewAllHref="/proces" />

      {/* Dostava — mapa ruta iz Srbije po Evropi */}
      <DeliveryMap />

      {/* Paketi — odmah posle procesa */}
      <Packages />

      {/* Enterijer — šta sređujemo unutra */}
      <InteriorShowcase />

      {/* Naše kuće — realizovani projekti i enterijeri → /modeli */}
      <HomesShowcase viewAllHref="/modeli" />

      {/* Česta pitanja */}
      <FaqSection />

      {/* Završna poruka — „Vi birate. Mi gradimo." */}
      <ClosingCta />
    </>
  )
}
