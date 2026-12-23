/**
 * Paketi izgradnje: STANDARD, PREMIUM i LUX — podaci od klijenta.
 *
 * Paket je NIVO OPREME i kombinuje se sa bilo kojim modelom i kvadraturom,
 * ili sa projektom koji kupac sam dostavi. Cena je po m².
 * Sve je na jednom mestu da ista cifra ne bi stajala na dva mesta na sajtu.
 */

/** Jedna sekcija specifikacije (A. Konstrukcija i zidovi, B. Krov…) */
export interface SpecSection {
  code: string
  title: string
  /** Uvodna rečenica iznad stavki, npr. „Birate jednu od dve opcije:" */
  intro?: string
  items: string[]
  /** Stavke koje NISU uključene u paket */
  excluded?: string[]
}

export interface PackagePlan {
  id: 'standard' | 'premium' | 'lux'
  name: string
  /** Kratak slogan paketa */
  tagline: string
  /** Opis paketa — kome je namenjen */
  description: string
  /** Prikaz cene u izabranoj zemlji, npr. „500 €" */
  pricePerM2: string
  /** Ista cena kao broj — za računanje okvirne cene modela */
  priceValue: number
  /** Osnovna cena po m² (Srbija); cene drugih zemalja se računaju iz nje */
  basePrice: number
  priceNote: string
  /** Tri ključne debljine izolacije za karticu */
  stats: { label: string; value: string }[]
  badge?: string
  highlight?: boolean
  /** Najvažnije stavke za karticu paketa */
  features: string[]
  /** Kompletna specifikacija */
  specs: SpecSection[]
}

// Sekcije koje su iste u STANDARD i PREMIUM paketu
const roofBase = [
  'Falcovani plastificirani lim u antracit boji, debljine 0,6 mm.',
  'Ventilacioni sloj od približno 4–5 cm.',
  'Kontra-letve i letve.',
  'Vodonepropusna, paropropusna krovna membrana.',
  'Daska za pokrivanje, ukoliko je predviđena sistemom.',
  'Drvena krovna konstrukcija.',
]

const wallsBase = [
  'Izrada brvnare od poluoblice ili ravnog brvna, prema izboru kupca.',
  'Noseća drvena konstrukcija.',
  'Kamena vuna debljine 10 cm.',
  'Parna brana ili parna kočnica, prema tehničkom rešenju.',
  'Unutrašnja obloga od prvoklasne austrijske lamperije.',
]

const plumbing: SpecSection = {
  code: 'G',
  title: 'Vodovod i kanalizacija',
  items: ['Kompletna instalacija vodovodnih i kanalizacionih cevi.'],
}

export const packagePlans: PackagePlan[] = [
  {
    id: 'standard',
    name: 'Standard',
    tagline: 'Praktično i funkcionalno rešenje za udoban boravak u prirodi.',
    description:
      'STANDARD paket namenjen je kupcima koji žele kvalitetnu i funkcionalnu brvnaru sa kompletnom osnovnom opremom i pažljivo odabranim materijalima.',
    pricePerM2: '500 €',
    priceValue: 500,
    basePrice: 500,
    priceNote: 'po m²',
    stats: [
      { label: 'Zidovi', value: '10 cm' },
      { label: 'Krov', value: '10 cm' },
      { label: 'Pod (XPS)', value: '3 cm' },
    ],
    features: [
      'Poluoblica ili ravno brvno, po vašem izboru',
      'Kamena vuna 10 cm u zidovima i krovu',
      'Drvena prozorska i vrataška stolarija',
      'Sigurnosna ulazna vrata do 350 €',
      'Keramika prve klase do 20 €/m²',
      'Kompletno opremljeno kupatilo sa bojlerom',
    ],
    specs: [
      { code: 'A', title: 'Konstrukcija i zidovi', items: wallsBase },
      {
        code: 'B',
        title: 'Krov',
        items: [
          ...roofBase,
          'Kamena vuna ukupne debljine 10 cm.',
          'Parna brana ili parna kočnica, prema tehničkom rešenju.',
          'Instalacioni prostor.',
          'Unutrašnja obloga od prvoklasne austrijske lamperije ili gips-kartonskih ploča, prema izboru kupca.',
        ],
      },
      {
        code: 'C',
        title: 'Spoljna stolarija',
        items: ['Drvena prozorska i vrataška stolarija.', 'Drveni pervajzi oko svih prozora.'],
      },
      {
        code: 'D',
        title: 'Unutrašnja stolarija',
        items: ['Unutrašnja vrata za sve prostorije, sa pripadajućim štokovima.'],
      },
      {
        code: 'E',
        title: 'Ulazna vrata',
        items: ['Sigurnosna ulazna vrata, prema izboru kupca, u vrednosti do 350 €.'],
      },
      {
        code: 'F',
        title: 'Elektroinstalacije',
        items: [
          'Kompletna elektroinstalacija.',
          'Kablovi odgovarajuće klase reakcije na požar, prema projektu.',
          'Aling-Conel prekidači i utičnice osnovne serije.',
          'Bele maske i standardni mehanizmi.',
          'Automatski osigurači renomiranog proizvođača.',
          'FID/RCD zaštitna sklopka.',
          'Razvodna tabla sa jasno označenim strujnim krugovima.',
          'Zaštitne instalacione cevi.',
          'Uzemljenje i izjednačenje potencijala.',
        ],
      },
      plumbing,
      {
        code: 'H',
        title: 'Podovi i keramika',
        items: ['XPS – Stirodur debljine 3 cm.', 'Keramičke pločice prve klase, u vrednosti do 20 €/m².'],
      },
      {
        code: 'I',
        title: 'Kupatilo',
        items: [
          'Standardna WC šolja.',
          'Linearni slivnik.',
          'Tuš kabina ili kada, prema izboru kupca.',
          'Tuš baterija.',
          'Baterija za lavabo.',
          'Lavabo sa ormarićem.',
          'Bojler renomiranog proizvođača.',
        ],
      },
      {
        code: 'J',
        title: 'Grejanje i hlađenje',
        items: [],
        excluded: [
          'Klima uređaj nije uključen u STANDARD paket.',
          'Podno grejanje nije uključeno u STANDARD paket.',
        ],
      },
    ],
  },
  {
    id: 'premium',
    name: 'Premium',
    tagline: 'Viši nivo opreme, kvalitetnija stolarija i dodatni komfor.',
    description:
      'PREMIUM paket namenjen je kupcima koji žele unapređenu opremljenost, kvalitetniju spoljnu stolariju, modernije kupatilo, bolju završnu obradu i klima uređaj uključen u cenu.',
    pricePerM2: '700 €',
    priceValue: 700,
    basePrice: 700,
    priceNote: 'po m²',
    badge: 'Klima uključena',
    highlight: true,
    stats: [
      { label: 'Zidovi', value: '10 cm' },
      { label: 'Krov', value: '20 cm' },
      { label: 'Pod (XPS)', value: '3–5 cm' },
    ],
    features: [
      'Kamena vuna 20 cm u krovu',
      'Sedmokomorna PVC stolarija, antracit ili crna',
      'Sigurnosna ulazna vrata do 500 €',
      'Schneider Electric ili Aling-Conel Experience',
      'Geberit ugradni vodokotlić i premium sanitarije',
      'Klima uređaj 18.000 BTU uključen u cenu',
    ],
    specs: [
      { code: 'A', title: 'Konstrukcija i zidovi', items: wallsBase },
      {
        code: 'B',
        title: 'Krov',
        items: [
          ...roofBase,
          'Kamena vuna ukupne debljine 20 cm.',
          'Parna brana ili parna kočnica, prema tehničkom rešenju.',
          'Instalacioni prostor.',
          'Unutrašnja obloga od kvalitetne lamperije ili gips-kartonskih ploča, prema izboru kupca.',
        ],
      },
      {
        code: 'C',
        title: 'Spoljna stolarija',
        items: ['PVC stolarija u antracit ili crnoj boji.', 'Sedmokomorni PVC profil.'],
      },
      {
        code: 'D',
        title: 'Unutrašnja stolarija',
        items: ['Unutrašnja vrata standardnog kvaliteta, sa pripadajućim štokovima.'],
      },
      {
        code: 'E',
        title: 'Ulazna vrata',
        items: ['Sigurnosna ulazna vrata, prema izboru kupca, u vrednosti do 500 €.'],
      },
      {
        code: 'F',
        title: 'Elektroinstalacije',
        items: [
          'Kompletna elektroinstalacija.',
          'Prekidači i utičnice Schneider Electric ili Aling-Conel Experience.',
          'Dekorativne maske u antracit, crnoj ili drugoj odabranoj boji.',
          'Kvalitetniji dizajnerski mehanizmi.',
          'Modularne USB utičnice na predviđenim pozicijama.',
          'Prenaponska zaštita u razvodnoj tabli.',
          'Unapređena zaštita strujnih krugova.',
          'Dodatne mrežne i TV instalacije.',
          'Priprema za pametno upravljanje rasvetom i grejanjem.',
        ],
      },
      plumbing,
      {
        code: 'H',
        title: 'Podovi i keramika',
        items: ['XPS – Stirodur debljine od 3 do 5 cm.', 'Keramičke pločice prve klase, u vrednosti do 30 €/m².'],
      },
      {
        code: 'I',
        title: 'Kupatilo — PREMIUM oprema',
        items: [
          'Geberit ugradni vodokotlić sa konzolnom WC šoljom.',
          'Sanitarije premium kvaliteta.',
          'Kvalitetan lavabo i kupatilski ormarić.',
          'Kvalitetne baterije za lavabo i tuš.',
          'Tuš kabina ili kada, prema izboru kupca.',
          'Linearni slivnik.',
          'Bojler renomiranog proizvođača.',
        ],
      },
      {
        code: 'J',
        title: 'Grejanje i hlađenje',
        items: ['Klima uređaj kapaciteta 18.000 BTU, uključen u cenu paketa.'],
        excluded: ['Podno grejanje nije uključeno u PREMIUM paket.'],
      },
    ],
  },
  {
    id: 'lux',
    name: 'Lux',
    tagline: 'Najviši nivo opremljenosti, unapređena termoizolacija i maksimalan komfor.',
    description:
      'LUX paket predstavlja našu najvišu kategoriju izgradnje. Namenjen je kupcima koji žele brvnaru sa dodatno unapređenom termoizolacijom, kvalitetnijom stolarijom, luksuznijim kupatilskim programom, kvalitetnijim završnim materijalima i sistemom podnog grejanja.',
    pricePerM2: '900 €',
    priceValue: 900,
    basePrice: 900,
    priceNote: 'po m²',
    badge: 'Podno grejanje',
    stats: [
      { label: 'Zidovi', value: '15+ cm' },
      { label: 'Krov', value: '20 cm' },
      { label: 'Pod (XPS)', value: '5–8 cm' },
    ],
    features: [
      'Kamena vuna min. 15 cm u zidovima, 20 cm u krovu',
      'Osmokomorna PVC ili aluminijum-PVC stolarija',
      'Ulazna vrata do 1.000 €, unutrašnja do 300 €/kom',
      'Granitna keramika (Italija / Španija) do 40 €/m²',
      'Podno grejanje na aluminijumskim trakama',
      'Klima uređaj 18.000 BTU uključen u cenu',
    ],
    specs: [
      {
        code: 'A',
        title: 'Konstrukcija i zidovi',
        items: [
          'Izrada brvnare od poluoblice ili ravnog brvna, prema izboru kupca.',
          'Unapređena termoizolacija zidova – najmanje 5 cm deblja u odnosu na ostale pakete.',
          'Kamena vuna u zidovima debljine najmanje 15 cm.',
          'Kvalitetna parna brana ili parna kočnica, prema tehničkom proračunu.',
          'Unutrašnja završna obrada od kvalitetne lamperije ili druge odabrane obloge.',
        ],
      },
      {
        code: 'B',
        title: 'Krov',
        items: [
          'Falcovani plastificirani lim u antracit boji, debljine 0,6 mm.',
          'Kvalitetna krovna membrana.',
          'Ventilacioni sloj.',
          'Kvalitetna drvena krovna konstrukcija.',
          'Kamena vuna ukupne debljine 20 cm.',
          'Parna brana ili parna kočnica, prema tehničkom rešenju.',
          'Instalacioni prostor.',
          'Unutrašnja završna obrada od kvalitetne lamperije ili druge odabrane obloge.',
        ],
      },
      {
        code: 'C',
        title: 'Spoljna stolarija',
        intro: 'Kupac može da izabere jednu od dve opcije:',
        items: ['PVC stolarija u antracit boji, osmokomorni profil.', 'Aluminijum-PVC stolarija.'],
      },
      {
        code: 'D',
        title: 'Unutrašnja stolarija',
        items: [
          'Unutrašnja vrata višeg kvaliteta.',
          'Izbor modela i završne obrade prema želji kupca.',
          'Vrednost do 300 € po komadu.',
        ],
      },
      {
        code: 'E',
        title: 'Ulazna vrata',
        items: ['Sigurnosna ulazna vrata višeg kvaliteta, prema izboru kupca, u vrednosti do 1.000 €.'],
      },
      {
        code: 'F',
        title: 'Elektroinstalacije',
        items: [
          'Kompletna elektroinstalacija.',
          'Prekidači i utičnice Schneider Electric ili Aling-Conel Experience.',
          'Dizajnerske maske i mehanizmi.',
          'Prenaponska zaštita.',
          'Unapređena zaštita električnih instalacija.',
          'Dodatne mrežne i TV instalacije.',
          'Priprema za pametno upravljanje rasvetom i grejanjem.',
        ],
      },
      plumbing,
      {
        code: 'H',
        title: 'Podovi i keramika',
        items: [
          'XPS – Stirodur debljine od 5 do 8 cm.',
          'Granitna keramika italijanskog ili španskog porekla.',
          'Izbor keramike u vrednosti do 40 €/m².',
        ],
      },
      {
        code: 'I',
        title: 'Kupatilo — LUX oprema',
        items: [
          'Geberit WC šolja sa konzolom i ugradnim vodokotlićem.',
          'Sanitarije premium kvaliteta.',
          'Kvalitetan lavabo i kupatilski ormarić.',
          'Premium baterije za lavabo i tuš.',
          'Kvalitetna tuš kabina ili kada, prema izboru kupca.',
          'Linearni slivnik.',
          'Bojler renomiranog proizvođača.',
        ],
      },
      {
        code: 'J',
        title: 'Sistem podnog grejanja',
        items: [
          'Podno grejanje na aluminijumskim trakama.',
          'Kompletna instalacija podnog grejanja.',
          'Sav potreban instalacioni materijal.',
          'Razvodni elementi i pripadajuća oprema prema projektu.',
        ],
      },
      {
        code: 'K',
        title: 'Grejanje i hlađenje',
        items: ['Klima uređaj kapaciteta 18.000 BTU, uključen u cenu paketa.'],
      },
    ],
  },
]

/**
 * Tabela za poređenje paketa — tačno kako ju je klijent dostavio.
 * Treba da bude posebno vidljiva, da kupac na prvi pogled uporedi razlike.
 */
export const comparisonRows: { label: string; values: [string, string, string] }[] = [
  // Cena se uzima iz paketa iznad, da ista cifra ne stoji na dva mesta
  {
    label: 'Cena po m²',
    values: packagePlans.map((p) => p.pricePerM2) as [string, string, string],
  },
  { label: 'Zidna izolacija', values: ['10 cm', '10 cm', 'Min. 15 cm'] },
  { label: 'Krovna izolacija', values: ['10 cm', '20 cm', '20 cm'] },
  { label: 'Spoljna stolarija', values: ['Drvena', 'PVC 7-komorna', 'PVC 8-komorna ili ALU-PVC'] },
  { label: 'Boja stolarije', values: ['Drvo', 'Antracit/crna', 'Antracit'] },
  { label: 'Ulazna vrata', values: ['Do 350 €', 'Do 500 €', 'Do 1.000 €'] },
  { label: 'Unutrašnja vrata', values: ['Standardna', 'Standardna', 'Do 300 €/kom'] },
  { label: 'Stirodur', values: ['3 cm', '3–5 cm', '5–8 cm'] },
  {
    label: 'Keramika',
    values: ['Do 20 €/m²', 'Do 30 €/m²', 'Granitna, italijanska ili španska, do 40 €/m²'],
  },
  { label: 'WC šolja', values: ['Standardna', 'Geberit ugradna', 'Geberit sa konzolom'] },
  { label: 'Sanitarije', values: ['Standardne', 'Premium', 'Premium'] },
  {
    label: 'Elektrooprema',
    values: ['Aling-Conel osnovna', 'Schneider / Aling-Conel Experience', 'Schneider / Aling-Conel Experience'],
  },
  { label: 'Klima uređaj', values: ['Nije uključena', '18.000 BTU', '18.000 BTU'] },
  {
    label: 'Podno grejanje',
    values: ['Nije uključeno', 'Nije uključeno', 'Uključeno, aluminijumske trake'],
  },
  { label: 'Temeljna ploča', values: ['Nije uključena', 'Nije uključena', 'Nije uključena'] },
  { label: 'Način izgradnje', values: ['Ključ u ruke', 'Ključ u ruke', 'Ključ u ruke'] },
  { label: 'Rok izrade', values: ['{days} dana', '{days} dana', '{days} dana'] },
  { label: 'Avans', values: ['50%', '50%', '50%'] },
  { label: 'Plaćanje po stavljanju pod krov', values: ['20%', '20%', '20%'] },
  { label: 'Završna uplata', values: ['30%', '30%', '30%'] },
]

/**
 * Šta je uključeno u cenu (tekst klijenta).
 * Cene po m² su po sistemu KLJUČ U RUKE, bez temeljne ploče.
 */
export const priceIncluded = {
  /** VAŽNA NAPOMENA — stoji odmah ispod cene svakog paketa */
  importantTitle: 'Važna napomena',
  important: [
    'Istaknute cene po m² za STANDARD, PREMIUM i LUX paket odnose se na izradu brvnare po sistemu KLJUČ U RUKE, bez izrade temeljne ploče.',
    'Izrada temeljne ploče nije uključena u cenu nijednog paketa i predstavlja obavezu naručioca objekta. Naručilac je dužan da obezbedi i pripremi temeljnu ploču pre početka montaže i izgradnje brvnare, u skladu sa tehničkim zahtevima projekta.',
    'Cena po m² obuhvata kompletnu izradu brvnare prema specifikaciji izabranog paketa, kao i sve troškove navedene u nastavku ponude.',
  ],

  /** ŠTA JE UKLJUČENO U CENU — posebno izdvojena sekcija */
  title: 'U cenu je uključeno',
  listTitle: 'U cenu izgradnje brvnare uračunati su:',
  items: [
    'Kompletan materijal potreban za izradu kuće prema izabranom paketu.',
    'Prevoz kompletnog materijala za kuću do lokacije izgradnje.',
    'Svi troškovi carine i PDV-a.',
    'Smeštaj radnika tokom izvođenja radova.',
    'Troškovi organizacije i logistike gradnje.',
    'Kompletna papirologija za uknjižbu kuće u katastar, zajedno sa projektantom.',
    'Kompletna izrada i montaža brvnare.',
    'Svi radovi i materijali predviđeni specifikacijom izabranog paketa.',
    'Završetak objekta po sistemu KLJUČ U RUKE.',
  ],
  outro:
    'Kupac dobija kompletnu brvnaru prema odabranom paketu, bez potrebe da posebno organizuje nabavku materijala, transport i izvođenje radova koji su obuhvaćeni ponudom.',
  foundationNote: 'Napomena: Temeljna ploča nije uključena u cenu i njenu izradu obezbeđuje naručilac.',

  /** Jedna rečenica za ispod tabela i cena */
  short:
    'Cene po m² su po sistemu ključ u ruke i uključuju materijal, prevoz do lokacije, carinu i PDV, smeštaj radnika i montažu. Temeljna ploča nije uključena — obezbeđuje je naručilac.',
}

/** Rok za izradu i završetak objekta (tekst klijenta) */
export const buildDeadline = {
  title: 'Rok za izradu i završetak objekta',
  /** Zavisi od zemlje (vidi `buildDays` u data/countries.ts); isti broj ulazi u {days} u tekstovima */
  days: 90,
  lead: 'Rok za izradu i završetak brvnare iznosi {days} kalendarskih dana.',
  conditionsTitle: 'Rok počinje da teče od dana kada su ispunjena oba sledeća uslova:',
  conditions: [
    'Potpisan ugovor između naručioca i izvođača.',
    'Izvršena uplata avansa u iznosu od 50% ukupne ugovorene cene.',
  ],
  obligation:
    'Naručilac je u obavezi da pre početka radova obezbedi odgovarajuću temeljnu ploču i uslove za nesmetan početak i realizaciju izgradnje.',
  contract:
    'Detalji o početku radova, dinamici izvođenja i eventualnim okolnostima koje mogu uticati na rok definišu se ugovorom.',
}

/** Uslovi i dinamika plaćanja (tekst klijenta) — tri faze, ukupno 100% */
export const paymentSchedule = {
  title: 'Uslovi i dinamika plaćanja',
  lead: 'Plaćanje ukupne ugovorene cene vrši se u tri faze:',
  steps: [
    {
      percent: 50,
      title: 'Prva uplata – avans',
      when: 'Prilikom potpisivanja ugovora. Uplata avansa predstavlja početak ugovorenog roka izrade.',
      detail:
        '50% od ukupne ugovorene vrednosti – prilikom potpisivanja ugovora, kao avansna uplata za početak realizacije projekta.',
    },
    {
      percent: 20,
      title: 'Druga uplata – objekat pod krovom',
      when: 'Kada je kuća montirana i stavljena pod krov.',
      detail:
        '20% od ukupne ugovorene vrednosti – nakon završetka montaže konstrukcije i stavljanja kuće pod krov.',
    },
    {
      percent: 30,
      title: 'Treća uplata – završetak radova',
      when: 'Po završetku objekta i primopredaji kuće po sistemu KLJUČ U RUKE.',
      detail:
        '30% od ukupne ugovorene vrednosti – po završetku svih ugovorenih radova i primopredaji kuće po sistemu KLJUČ U RUKE.',
    },
  ],
  totalLabel: 'Ukupno',
  note: 'Sve uplate vrše se u skladu sa ugovorom i dogovorenom dinamikom izvođenja radova.',
}

/** Konfigurator, korak 3 — primer obračuna i napomene ispod obračuna (tekst klijenta) */
export const configuratorPricing = {
  exampleArea: 70,
  notes: [
    'Cena uključuje prevoz, carinu, PDV, smeštaj radnika, organizaciju gradnje i izradu kuće ključ u ruke.',
    'Temeljna ploča nije uračunata u cenu i obaveza je naručioca.',
    'Rok izrade: {days} dana od potpisivanja ugovora i uplate avansa od 50%.',
    'Plaćanje: 50% + 20% + 30%.',
  ],
}

/** Od čega zavisi konačna cena */
export const priceFactors: { title: string; text: string }[] = [
  {
    title: 'Model i kvadratura',
    text: 'Cena paketa je po m², pa ukupan iznos zavisi od izabranog modela i njegove površine.',
  },
  {
    title: 'Paket opreme',
    text: 'STANDARD, PREMIUM ili LUX određuju kvalitet materijala, termoizolacije, stolarije, kupatilskog programa i nivo komfora.',
  },
  {
    title: 'Izbori u okviru paketa',
    text: 'Vrsta brvna, obloga krova, tuš kabina ili kada, stolarija u LUX paketu — birate vi, u okviru paketa.',
  },
  {
    title: 'Dodaci',
    text: 'Dodaci van specifikacije paketa — poput saune, nadstrešnice ili veće terase — računaju se posebno, uz jasnu cenu u ponudi.',
  },
]
