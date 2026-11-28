/**
 * Realizovane kuće (fotografije sa terena).
 *
 * Naslovi i kratki opisi su u prevodima (`homes.r1.title`…) i za sada samo
 * opisuju ono što se vidi na fotografiji — zameniti pravim nazivima/lokacijama
 * kada ih klijent pošalje. Photo_1, Photo_2 i Photo_3 su ista kuća.
 */
export interface Realization {
  id: 'r1' | 'r2' | 'r3' | 'r4' | 'r5'
  photos: string[]
  /** Kadriranje fotografije u okviru (CSS object-position) */
  position?: string
}

export const realizations: Realization[] = [
  {
    id: 'r1',
    photos: ['/brvnara_photo/Photo_2.jpg', '/brvnara_photo/Photo_1.jpg', '/brvnara_photo/Photo_3.jpg'],
  },
  { id: 'r2', photos: ['/brvnara_photo/Photo_4.jpg'], position: '50% 38%' },
  { id: 'r3', photos: ['/brvnara_photo/Photo_5.jpg'] },
  { id: 'r4', photos: ['/brvnara_photo/Photo_7.jpg'], position: '50% 60%' },
  { id: 'r5', photos: ['/brvnara_photo/Photo_8.jpg'] },
]
