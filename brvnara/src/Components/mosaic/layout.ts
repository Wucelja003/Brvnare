/**
 * Raspored table sa kućama: jedna velika fotografija u sredini i šest oko nje.
 * Sve mere su u pikselima, od gornjeg levog ugla scene.
 */
export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

export interface Geometry {
  width: number
  height: number
  /** bez animacije: tabla je odmah složena i ne zavisi od visine ekrana */
  still: boolean
  /** glavna fotografija na početku i na kraju */
  from: Rect
  hero: Rect
  tiles: Rect[]
  /** poziv na modele ispod glavne fotografije; `null` — ne staje, ide ispod table */
  panel: Rect | null
  /** veličina glavne fotografije kada pokriva ceo ekran */
  image: { w: number; h: number }
}

/** Odnos strana svih fotografija kuća */
const PHOTO = 4 / 3
/** Deo glavne fotografije koji ostaje u kadru kada ne staje cela (osvetljena kuća) */
const FOCUS = { x: 0.53, y: 0.56 }
/** Mesto za zaglavlje sajta */
const TOP = 88

export function layoutMosaic(width: number, height: number, panelHeight: number, reduce: boolean): Geometry {
  const wide = width >= 1024 && width / height > 1.1
  // Na vrlo niskom ekranu (telefon položen) nema mesta za scenu
  const still = reduce || height < 540
  const top = still ? 0 : TOP
  const gap = width >= 640 ? 14 : 10
  let hero: Rect
  let tiles: Rect[]
  let panel: Rect | null = null
  let stage = height

  if (wide) {
    const bottom = still ? 0 : 24
    const w = Math.min(width - 48, 1640)
    const x = (width - w) / 2
    if (still) stage = Math.round(w * 0.56)
    const h = stage - top - bottom
    const tileH = (h - 2 * gap) / 3
    const tileW = Math.min(tileH * 1.36, w * 0.27)
    const mid = w - 2 * tileW - 2 * gap
    let heroH = h
    const rest = h - gap - panelHeight
    if (rest >= mid * 0.56) {
      heroH = rest
      panel = { x: x + tileW + gap, y: top + rest + gap, w: mid, h: panelHeight }
    }
    hero = { x: x + tileW + gap, y: top, w: mid, h: heroH }
    tiles = [0, 1, 2, 3, 4, 5].map((i) => ({
      x: i < 3 ? x : x + w - tileW,
      y: top + (i % 3) * (tileH + gap),
      w: tileW,
      h: tileH,
    }))
  } else {
    // Telefon: dve — glavna — dve — dve; tablet: tri — glavna — tri
    const side = width >= 640 ? 20 : 16
    const w = width - 2 * side
    const cols = width >= 640 ? 3 : 2
    const rows = 6 / cols
    const tileW = (w - (cols - 1) * gap) / cols
    const free = still ? Infinity : height - top - 16
    let tileH = tileW / PHOTO
    let heroH = w / PHOTO
    const over = rows * tileH + heroH + rows * gap - free
    if (over > 0) {
      // Prvo se malo snize male, pa velika
      const cut = Math.min(over, rows * tileH * 0.24)
      tileH -= cut / rows
      heroH -= over - cut
    }
    const total = rows * tileH + heroH + rows * gap
    if (still) stage = Math.ceil(total)
    const y = top + (still ? 0 : (free - total) / 2)
    const heroY = y + tileH + gap
    hero = { x: side, y: heroY, w, h: heroH }
    tiles = [0, 1, 2, 3, 4, 5].map((i) => {
      const row = Math.floor(i / cols)
      return {
        x: side + (i % cols) * (tileW + gap),
        y: row === 0 ? y : heroY + heroH + gap + (row - 1) * (tileH + gap),
        w: tileW,
        h: tileH,
      }
    })
  }

  const from = { x: 0, y: 0, w: width, h: stage }
  const cover = Math.max(width / PHOTO, stage)
  return { width, height: stage, still, from, hero, tiles, panel, image: { w: cover * PHOTO, h: cover } }
}

const mix = (a: number, b: number, k: number) => a + (b - a) * k

export const lerpRect = (a: Rect, b: Rect, k: number): Rect => ({
  x: mix(a.x, b.x, k),
  y: mix(a.y, b.y, k),
  w: mix(a.w, b.w, k),
  h: mix(a.h, b.h, k),
})

/** Položaj i veličina glavne fotografije: uvek pokriva svoj okvir, bez izobličenja */
export function heroImage({ from, hero, image }: Geometry, k: number) {
  const r = lerpRect(from, hero, k)
  const s = Math.max(r.w / image.w, r.h / image.h) * (1 + 0.06 * (1 - k))
  return { x: r.x + (r.w - image.w * s) * FOCUS.x, y: r.y + (r.h - image.h * s) * FOCUS.y, s }
}

/** Koliko fotografija `i` kasni za povlačenjem kamere — ne stižu sve u istom trenutku */
const LATE = [0.12, 0.3, 0.05, 0.22, 0, 0.36]

/** Pomeraj male fotografije: prati rub glavne, kao da se kamera povlači unazad */
export function tileShift({ from, hero, tiles }: Geometry, i: number, k: number) {
  const r = lerpRect(from, hero, k)
  const sx = r.w / hero.w
  const sy = r.h / hero.h
  const t = tiles[i]
  const cx = t.x + t.w / 2
  const cy = t.y + t.h / 2
  const late = 1 + LATE[i] * (1 - k)
  return {
    x: (r.x + (cx - hero.x) * sx - cx) * late,
    y: (r.y + (cy - hero.y) * sy - cy) * late,
    s: 1 + (Math.min(sx, sy) - 1) * 0.4,
  }
}
