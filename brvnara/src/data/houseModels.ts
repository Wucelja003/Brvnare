/**
 * Modeli kuća — PLACEHOLDER sadržaj (nazivi, kvadrature, opisi i slike se menjaju).
 * Svaki model može da se izgradi u bilo kom paketu opreme (STANDARD, PREMIUM, LUX).
 */

export type ModelCategory = 'vikendica' | 'porodicna' | 'luksuzna'

/** label = filter (množina), single = oznaka na kartici modela */
export const modelCategories: { id: ModelCategory; label: string; single: string }[] = [
  { id: 'vikendica', label: 'Vikendice', single: 'Vikendica' },
  { id: 'porodicna', label: 'Porodične kuće', single: 'Porodična kuća' },
  { id: 'luksuzna', label: 'Luksuzne brvnare', single: 'Luksuzna brvnara' },
]

export interface HouseModel {
  id: string
  name: string
  tagline: string
  description: string
  category: ModelCategory
  area: number
  bedrooms: number
  bathrooms: number
  floors: string
  terrace: string
  images: string[]
  /** Tlocrt / osnova objekta (putanja do slike), ukoliko postoji */
  floorPlan?: string
  features: string[]
}

export const houseModels: HouseModel[] = [
  {
    id: 'javor',
    name: 'Javor',
    tagline: 'Vikendica sa galerijom za spavanje',
    description:
      'Kompaktna kućica sa visokim plafonom i galerijom iznad dnevnog boravka. Velika staklena površina na zabatu uvodi prirodu unutra, a natkrivena terasa produžava boravak napolje.',
    category: 'vikendica',
    area: 36,
    bedrooms: 1,
    bathrooms: 1,
    floors: 'Prizemlje + galerija',
    terrace: '12 m²',
    images: [
      '/brvnara_photo/Photo_1.jpg',
      '/brvnara_photo/Photo_2.jpg',
      '/brvnara_photo/Ent_1.jpg',
      '/brvnara_photo/Ent_2.jpg',
    ],
    features: [
      'Galerija za spavanje',
      'Natkrivena terasa',
      'Kuhinjski blok',
      'Kupatilo sa tušem',
      'Peć na drva',
      'Staklo na zabatu',
    ],
  },
  {
    id: 'smreka',
    name: 'Smreka',
    tagline: 'Studio za dvoje ili gostinska kućica',
    description:
      'Najmanji model u ponudi — jedan otvoren prostor sa kuhinjom, ležajem i kupatilom. Idealan za glamping, izdavanje ili kao gostinska kućica u dvorištu.',
    category: 'vikendica',
    area: 24,
    bedrooms: 1,
    bathrooms: 1,
    floors: 'Prizemlje',
    terrace: '8 m²',
    images: [
      '/brvnara_photo/Photo_7.jpg',
      '/brvnara_photo/Ent_9.jpg',
      '/brvnara_photo/Ent_01.jpg',
      '/brvnara_photo/Ent_02.jpg',
    ],
    features: [
      'Otvoren plan',
      'Mini kuhinja',
      'Kupatilo sa tušem',
      'Klima uređaj',
      'Ulazna terasa',
      'Brza montaža',
    ],
  },
  {
    id: 'bor',
    name: 'Bor',
    tagline: 'Porodična brvnara sa potkrovljem',
    description:
      'Klasičan oblik sa dvovodnim krovom: dole dnevni boravak, kuhinja i kupatilo, gore dve spavaće sobe u potkrovlju. Najtraženiji raspored za četvoročlanu porodicu.',
    category: 'porodicna',
    area: 68,
    bedrooms: 2,
    bathrooms: 1,
    floors: 'Prizemlje + potkrovlje',
    terrace: '16 m²',
    images: [
      '/brvnara_photo/Photo_3.jpg',
      '/3dmodels/3dmodel1.jpg',
      '/brvnara_photo/Ent_3.jpg',
      '/brvnara_photo/Ent_4.jpg',
    ],
    features: [
      'Dve spavaće sobe',
      'Opremljena kuhinja',
      'Trpezarija uz staklo',
      'Ostava',
      'Peć na pelet',
      'Terasa sa ogradom',
    ],
  },
  {
    id: 'hrast',
    name: 'Hrast',
    tagline: 'Spratna kuća za celogodišnji život',
    description:
      'Pun sprat umesto potkrovlja daje prave, visoke sobe i dva kupatila. Dnevna zona je otvorena prema terasi, a spavaća zona je odvojena i tiha.',
    category: 'porodicna',
    area: 92,
    bedrooms: 3,
    bathrooms: 2,
    floors: 'Prizemlje + sprat',
    terrace: '20 m²',
    images: [
      '/brvnara_photo/Photo_4.jpg',
      '/3dmodels/3dmodels1.jpg',
      '/brvnara_photo/Ent_5.jpg',
      '/brvnara_photo/Ent_6.jpg',
    ],
    features: [
      'Tri spavaće sobe',
      'Dva kupatila',
      'Kotlarnica',
      'Garderober',
      'Podno grejanje u kupatilima',
      'Balkon na spratu',
    ],
  },
  {
    id: 'jela',
    name: 'Jela',
    tagline: 'Luksuzna kuća sa staklenom fasadom',
    description:
      'Lepljena lamela omogućava staklena platna od poda do krova i dnevni boravak bez ijednog stuba. Idealna za paket LUX — sa pametnim sistemom i nameštajem po meri.',
    category: 'luksuzna',
    area: 128,
    bedrooms: 3,
    bathrooms: 2,
    floors: 'Prizemlje + galerija',
    terrace: '32 m²',
    images: [
      '/brvnara_photo/Photo_5.jpg',
      '/3dmodels/3dmodel3.jpg',
      '/brvnara_photo/Ent_7.jpg',
      '/brvnara_photo/Ent_8.jpg',
    ],
    features: [
      'Staklena fasada',
      'Kamin',
      'Pametna kuća',
      'Podno grejanje',
      'Master soba sa kupatilom',
      'Nameštaj po meri',
    ],
  },
  {
    id: 'planinka',
    name: 'Planinka',
    tagline: 'Velika planinska kuća sa saunom',
    description:
      'Reprezentativna kuća za veliku porodicu ili butik smeštaj. Četiri spavaće sobe, wellness kutak sa saunom i prostrana terasa sa pogledom — sve u toplom drvetu.',
    category: 'luksuzna',
    area: 150,
    bedrooms: 4,
    bathrooms: 3,
    floors: 'Prizemlje + sprat',
    terrace: '40 m²',
    images: [
      '/brvnara_photo/Photo_8.jpg',
      '/3dmodels/3dmodel4.jpg',
      '/brvnara_photo/Ent_10.jpg',
      '/brvnara_photo/Ent_03.jpg',
    ],
    features: [
      'Sauna',
      'Četiri spavaće sobe',
      'Tri kupatila',
      'Toplotna pumpa',
      'Garaža / nadstrešnica',
      'Terasa sa pogledom',
    ],
  },
]
