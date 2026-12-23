/** Fotografije za traku u uvodu: levo izlazi eksterijer, desno enterijer */
const EXTERIOR = ['Photo_7', 'Photo_2', 'Photo_5', 'Photo_4', 'Photo_8', 'Photo_1', 'Photo_3']
const INTERIOR = ['Ent_6', 'Ent_7', 'Ent_2', 'Ent_01', 'Ent_4', 'Ent_5', 'Ent_02', 'Ent_1', 'Ent_8', 'Ent_3']

/** Mali kvadratni isečci (640 px) — brzo se učitaju */
const thumb = (name: string) => `/brvnara_photo/traka/${name}.webp`
const full = (name: string) => `/brvnara_photo/${name}.jpg`

export const RIBBON_ARMS: [string[], string[]] = [EXTERIOR.map(thumb), INTERIOR.map(thumb)]
export const EXTERIOR_FULL = EXTERIOR.map(full)
export const INTERIOR_FULL = INTERIOR.map(full)
