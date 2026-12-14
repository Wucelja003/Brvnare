import { countries, type CountryCode } from './countries'
import type { Lang } from '../i18n/translations'

/**
 * Države u koje dostavljamo i montiramo kuće (mapa „Dostava") — iste one sa
 * spiska zemalja na sajtu. Polazište je u Srbiji; tačnu lokaciju radionice
 * upisati u ORIGIN kada je klijent pošalje (za sada je okvirno centar Srbije).
 */
export const ORIGIN = { lat: 44.01, lon: 20.91 }

/** ISO 3166 numerički kodovi (tako su označene države u mapi world-atlas) */
export const ISO_NUMERIC: Record<CountryCode, string> = {
  rs: '688', ba: '070', hr: '191', si: '705', at: '040', ch: '756', de: '276', lu: '442',
  gr: '300', bg: '100', ro: '642', tr: '792', hu: '348', sk: '703', cz: '203', it: '380',
  pl: '616', ee: '233', lv: '428', lt: '440', dk: '208', nl: '528', be: '056', fr: '250',
  es: '724', no: '578', fi: '246', se: '752',
}

type Abroad = Exclude<CountryCode, 'rs'>

/**
 * Tačka u koju vodi ruta (unutrašnjost države, gde se lepo vidi natpis)
 * i strana natpisa tamo gde bi se preklopio sa susedom.
 */
const POINTS: Record<Abroad, [lat: number, lon: number, side?: 'left' | 'below']> = {
  ba: [44.2, 17.75, 'left'],
  hr: [45.55, 16.1, 'left'],
  si: [46.12, 14.8, 'left'],
  at: [47.55, 14.3],
  ch: [46.8, 8.2, 'left'],
  de: [51.0, 10.3],
  lu: [49.75, 6.1, 'left'],
  cz: [49.8, 15.4],
  sk: [48.7, 19.5],
  hu: [47.15, 19.4],
  pl: [52.0, 19.3],
  fr: [47.6, 2.0, 'left'],
  be: [50.6, 4.6, 'left'],
  nl: [52.2, 5.6, 'left'],
  dk: [56.0, 9.3, 'left'],
  no: [61.0, 9.0, 'left'],
  se: [61.0, 15.0],
  fi: [62.5, 25.8],
  ee: [58.7, 25.6],
  lv: [56.9, 24.8],
  lt: [55.3, 23.9],
  it: [42.8, 12.6, 'left'],
  es: [40.2, -3.6],
  gr: [39.4, 22.0],
  ro: [45.9, 24.9],
  bg: [42.7, 25.3],
  tr: [39.6, 32.0],
}

/** Kraći natpis na mapi gde je puno ime predugačko */
const SHORT: Partial<Record<CountryCode, Record<Lang, string>>> = {
  ba: { sr: 'BiH', en: 'Bosnia', de: 'Bosnien', fr: 'Bosnie', bg: 'БиХ', cs: 'Bosna', da: 'Bosnien', no: 'Bosnia', sv: 'Bosnien', sl: 'BiH', sk: 'Bosna', hu: 'Bosznia', ro: 'Bosnia', el: 'Βοσνία', tr: 'Bosna', it: 'Bosnia', pl: 'Bośnia', nl: 'Bosnië', es: 'Bosnia', fi: 'Bosnia', et: 'Bosnia', lv: 'Bosnija', lt: 'Bosnija' },
}

/**
 * Okvir početnog prikaza (pored samih tačaka): obala Galicije, Gibraltar
 * i sever Skandinavije, da se države vide cele a ne samo njihove sredine.
 */
export const FRAME: [lon: number, lat: number][] = [
  [-9.2, 43.2],
  [-5.6, 36.1],
  [17, 64.6],
  [30, 64.6],
]

export interface Destination {
  /** Isto što i kod države */
  id: CountryCode
  country: CountryCode
  names: Record<Lang, string>
  /** Natpis na mapi */
  label: Record<Lang, string>
  labelSide: 'left' | 'right' | 'below'
  lat: number
  lon: number
}

export const destinations: Destination[] = countries
  .filter((c) => c.code !== 'rs')
  .map((c) => {
    const [lat, lon, side] = POINTS[c.code as Abroad]
    return {
      id: c.code,
      country: c.code,
      names: c.names,
      label: SHORT[c.code] ?? c.names,
      labelSide: side ?? 'right',
      lat,
      lon,
    }
  })
