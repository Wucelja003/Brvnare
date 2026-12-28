import type Lenis from 'lenis'

/** Safari na računaru (Chrome, Edge i Firefox se ne računaju) */
export const isSafari = /^((?!chrome|chromium|android|crios|fxios|edg).)*safari/i.test(navigator.userAgent)

/** Pauza posle koje se ponovo procenjuje da li skroluje miš ili trackpad (ms) */
const NEW_GESTURE = 180

/**
 * Safari ne kaže koji uređaj skroluje, ali se vidi po pomeraju: točkić miša
 * daje redove (umnožak od 40 px) ili razlomke (4,0002…), a trackpad cele piksele
 * i uvek počinje malim pomerajem.
 */
const looksLikeMouse = (e: WheelEvent) =>
  e.deltaMode !== 0 || !Number.isInteger(e.deltaY) || (e.deltaY !== 0 && e.deltaY % 40 === 0)

/**
 * Glatki skrol u Safariju — samo za miš.
 *
 * Trackpad je u Safariju gladak sam po sebi; kada bi ga vodio Lenis, stranu bi
 * istovremeno pomerali i Safari i skripta, pa bi fiksirano zaglavlje odskakalo.
 *
 * Kod miša sve vodi Lenis, ali Safari i tada zaglavlje crta odvojeno od strane i
 * ume da zakasni kadar. Nevidljivi element sa `background-attachment: fixed` ga
 * tera da ih crta zajedno. (Izmereno na snimcima prozora: bez njega zaglavlje
 * povremeno odskoči i do 31 px, sa njim stoji.) Uz trackpad ga nema, da bi
 * Safarijev skrol ostao najbrži.
 */
export function attachSafariWheel(lenis: Lenis) {
  const together = document.createElement('div')
  together.setAttribute('aria-hidden', 'true')
  together.style.cssText =
    'position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;background:linear-gradient(transparent,transparent) fixed'

  let mouse = false
  let last = -Infinity

  const off = lenis.on('virtual-scroll', ({ event }: { event: Event }) => {
    if (!(event instanceof WheelEvent) || event.ctrlKey || !event.deltaY) return
    const now = performance.now()
    if (now - last > NEW_GESTURE) {
      mouse = looksLikeMouse(event)
      if (mouse) document.body.append(together)
      else together.remove()
    }
    last = now
    lenis.options.smoothWheel = mouse
  })

  return () => {
    off()
    together.remove()
  }
}
