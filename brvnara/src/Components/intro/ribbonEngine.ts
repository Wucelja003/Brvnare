import {
  CustomBlending,
  DoubleSide,
  LinearFilter,
  LinearMipmapLinearFilter,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Raycaster,
  Scene,
  ShaderMaterial,
  SrcAlphaFactor,
  Texture,
  TextureLoader,
  Vector2,
  WebGLRenderer,
  ZeroFactor,
} from 'three'

/**
 * Traka fotografija: iz sredine u dva kraka izlaze kartice koje rastu i okreću
 * se ka posetiocu, kao da stoji usred zakrivljene galerije.
 * Sve mere su u pikselima — kamera je postavljena tako da je 1 jedinica = 1 px.
 */

/** Najveći nagib kartice na ivici ekrana */
const MAX_TURN = (60 * Math.PI) / 180
/** Zakrivljenost kartice na ivici ekrana */
const MAX_BEND = 0.5
/** Prostor oko kartice za senku (u širinama kartice) */
const PAD = 0.18
/** Za koliko sekundi fotografija prođe put od sredine do ivice */
const TRAVEL = 24
/** Otvaranje trake na početku (s) */
const OPEN = 2.4
/** Najviše kartica po kraku */
const MAX_CARDS = 30

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const mix = (a: number, b: number, k: number) => a + (b - a) * k

interface Path {
  /** kartica po kraku */
  count: number
  /** gde se put završava (1 = ivica ekrana) */
  end: number
  size: (s: number) => number
  x: (s: number) => number
}

const turnAt = (s: number) => MAX_TURN * (1 - Math.pow(1 - Math.min(s, 1), 1.7))
const bendAt = (s: number) => MAX_BEND * Math.min(s, 1) ** 1.5

/** Prostor koji mora ostati slobodan: do `x` od sredine traka sme najviše `y` uvis/naniže */
export interface Clearance {
  x: number
  y: number
}

/** Tačka kartice na ekranu (od sredine trake): `edge` od -0.5 (ka sredini) do 0.5 (ka ivici ekrana) */
function project(path: Pick<Path, 'size' | 'x'>, s: number, edge: number, distance: number) {
  const size = path.size(s)
  const turn = turnAt(s)
  const z = bendAt(s) * edge * edge * size
  const near = distance / (distance - (edge * size * Math.sin(turn) + z * Math.cos(turn)))
  return { x: (path.x(s) + edge * size * Math.cos(turn) - z * Math.sin(turn)) * near, y: 0.5 * size * near }
}

/** Put jednog kraka: veličina raste eksponencijalno, razmak prati vidljivu širinu kartice */
function buildPath(half: number, big: number, distance: number): Path {
  const small = clamp(big * 0.18, 34, 76)
  const size = (s: number) => small * Math.pow(big / small, s)
  // Koliki deo kartice ostaje otkriven ispod sledeće
  const shown = (s: number) => 0.47 + 0.15 * Math.sin(Math.PI * Math.min(s, 1))
  const step = (s: number) => size(s) * Math.cos(turnAt(s)) * shown(s)

  const N = 320
  const LIMIT = 2.2
  const ds = LIMIT / N
  const sum = new Float32Array(N + 1)
  for (let i = 1; i <= N; i++) sum[i] = sum[i - 1] + step((i - 0.5) * ds) * ds
  const at = (s: number) => {
    const f = clamp(s / ds, 0, N - 1)
    const i = Math.floor(f)
    return mix(sum[i], sum[i + 1], f - i)
  }
  const perUnit = half / at(1)
  const x = (s: number) => at(s) * perUnit

  // Kartica nestaje tek kada je cela van ekrana — i njena dalja ivica, koju perspektiva vuče ka sredini
  let end = 1
  while (end < LIMIT - 0.1 && project({ size, x }, end, -0.5, distance).x < half + 12) end += 0.02
  const count = Math.min(MAX_CARDS, Math.ceil(perUnit * end))
  return { count, end: count / perUnit, size, x }
}

/** Obilazi ivice kartica duž puta: x i pola visine, kako se vide na ekranu */
function someEdge(path: Path, distance: number, test: (x: number, y: number) => boolean): boolean {
  for (let s = 0; s <= path.end; s += 0.02) {
    for (const edge of [-0.5, 0, 0.5]) {
      const { x, y } = project(path, s, edge, distance)
      if (test(x, y)) return true
    }
  }
  return false
}

/** Da li neka kartica zalazi u tekst iznad ili ispod trake */
const touches = (path: Path, distance: number, clear: Clearance[]) =>
  someEdge(path, distance, (x, y) => clear.some((c) => x < c.x && y > c.y))

/** Najveća traka koja ne prelazi preko teksta */
function fitPath(half: number, height: number, distance: number, clear: Clearance[]): Path {
  let high = Math.min(height * 0.5, half * (half < 380 ? 1.02 : 0.68))
  const largest = buildPath(half, high, distance)
  if (!touches(largest, distance, clear)) return largest
  let low = 70
  for (let i = 0; i < 9; i++) {
    const mid = (low + high) / 2
    if (touches(buildPath(half, mid, distance), distance, clear)) high = mid
    else low = mid
  }
  return buildPath(half, low, distance)
}

const VERTEX = /* glsl */ `
uniform float uBend;
varying vec2 vP;
void main() {
  vP = position.xy;
  vec3 p = position;
  p.z += uBend * p.x * p.x;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`

const FRAGMENT = /* glsl */ `
precision highp float;
uniform sampler2D uMap;
uniform float uOpacity;
uniform float uHaze;
uniform float uSide;
uniform float uLift;
varying vec2 vP;

float box(vec2 p, float r) {
  vec2 q = abs(p) - 0.5 + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  float d = box(vP, 0.065);
  float aa = fwidth(d);
  float card = 1.0 - smoothstep(-aa, aa, d);

  vec3 photo = texture2D(uMap, vP + 0.5).rgb * vec3(1.03, 1.0, 0.965);
  // Male kartice u sredini se utapaju u krem pozadinu
  photo = mix(photo, vec3(0.941, 0.902, 0.824), uHaze);
  // Tanka svetla ivica
  photo += 0.22 * smoothstep(0.016, 0.004, abs(d + 0.008));

  // Senka na karticu iza (ka sredini i nadole)
  float s = box(vP - vec2(-0.03 * uSide, -0.035), 0.09);
  float shadow = (0.27 + 0.16 * uLift) * exp(-15.0 * max(s, 0.0)) * smoothstep(0.14, 0.02, s);

  float a = card + shadow * (1.0 - card);
  vec3 rgb = (photo * card + vec3(0.165, 0.102, 0.059) * shadow * (1.0 - card)) / max(a, 0.001);
  gl_FragColor = vec4(rgb, a * uOpacity);
}`

// Uz levu i desnu ivicu ekrana cela traka se postepeno utapa u pozadinu
const EDGE_VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy * 2.0, 0.0, 1.0);
}`

const EDGE_FRAGMENT = /* glsl */ `
precision highp float;
uniform float uFade;
varying vec2 vUv;
void main() {
  // Sama ivica (2,5%) je prazna, da se ni senka poslednje fotografije ne vidi kao linija
  float k = clamp((min(vUv.x, 1.0 - vUv.x) - 0.025) / uFade, 0.0, 1.0);
  float side = k * k * k * (k * (k * 6.0 - 15.0) + 10.0);
  // I senka se smiri pre gornje i donje ivice platna
  float ends = 1.0 - smoothstep(0.84, 1.0, abs(vUv.y * 2.0 - 1.0));
  gl_FragColor = vec4(0.0, 0.0, 0.0, side * ends);
}`

interface Card {
  mesh: Mesh<PlaneGeometry, ShaderMaterial>
  arm: 0 | 1
  index: number
  photo: number
  lift: number
}

export interface RibbonOptions {
  host: HTMLElement
  /** element čija sredina je sredina trake */
  stage: HTMLElement
  /** tekst iznad i ispod trake — fotografije ga ne pokrivaju */
  above: HTMLElement
  below: HTMLElement
  arms: [string[], string[]]
  /** bez animacije (prefers-reduced-motion) */
  still: boolean
  onOpen: (arm: 0 | 1, photo: number) => void
}

export function createRibbon({ host, stage, above, below, arms, still, onOpen }: RibbonOptions): () => void {
  // Ivice kartica zaglađuje sam šejder, pa MSAA nije potreban
  const renderer = new WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  const canvas = renderer.domElement
  canvas.className = 'absolute left-0 block w-full'
  host.appendChild(canvas)

  const scene = new Scene()
  const camera = new PerspectiveCamera(40, 1, 1, 6000)
  const geometry = new PlaneGeometry(1 + 2 * PAD, 1 + 2 * PAD, 24, 1)
  const loader = new TextureLoader()
  const textures: (Texture | null)[][] = arms.map((list) => list.map(() => null))

  const cards: Card[] = []
  for (const arm of [0, 1] as const)
    for (let index = 0; index < MAX_CARDS; index++) {
      const material = new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthTest: false,
        depthWrite: false,
        side: DoubleSide,
        uniforms: {
          uMap: { value: null },
          uOpacity: { value: 0 },
          uHaze: { value: 0 },
          uBend: { value: 0 },
          uLift: { value: 0 },
          uSide: { value: arm === 0 ? -1 : 1 },
        },
      })
      const mesh = new Mesh(geometry, material)
      mesh.visible = false
      mesh.frustumCulled = false
      scene.add(mesh)
      cards.push({ mesh, arm, index, photo: -1, lift: 0 })
    }

  // Poslednji sloj: ono što je već nacrtano množi se providnošću ivice
  const edges = new Mesh(
    new PlaneGeometry(1, 1),
    new ShaderMaterial({
      vertexShader: EDGE_VERTEX,
      fragmentShader: EDGE_FRAGMENT,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      blending: CustomBlending,
      blendSrc: ZeroFactor,
      blendDst: SrcAlphaFactor,
      uniforms: { uFade: { value: 0.16 } },
    }),
  )
  edges.frustumCulled = false
  edges.renderOrder = 1000
  scene.add(edges)

  let path = buildPath(600, 400, 900)
  let width = 1
  let height = 1
  const fit = () => {
    const r = host.getBoundingClientRect()
    const s = stage.getBoundingClientRect()
    width = Math.max(1, r.width)
    const distance = Math.max(520, (width / 2) * 1.35)
    const midX = r.left + width / 2
    const midY = s.top + s.height / 2
    const AIR = 12
    // Naslov red po red (kraći red pušta fotografije bliže), pasus kao jedan blok
    const range = document.createRange()
    range.selectNodeContents(above)
    const clear: Clearance[] = [...range.getClientRects()].map((b) => ({
      x: Math.max(midX - b.left, b.right - midX) + AIR,
      y: midY - b.bottom - 2,
    }))
    const text = below.firstElementChild as HTMLElement | null
    clear.push({ x: (text?.offsetWidth ?? 0) / 2 + AIR, y: below.getBoundingClientRect().top - midY - AIR })
    path = fitPath(width / 2, r.height, distance, clear)

    // Platno je samo pojas u kome se fotografije vide (sa mestom za senku i uvećanje)
    let tallest = 0
    someEdge(path, distance, (x, y) => {
      if (x < width / 2 + 20) tallest = Math.max(tallest, y)
      return false
    })
    height = Math.ceil(2 * tallest * 1.32)
    canvas.style.top = `${Math.round(midY - r.top - height / 2)}px`
    canvas.style.height = `${height}px`
    edges.material.uniforms.uFade.value = clamp(width * 0.17, 58, 320) / width
    camera.position.z = distance
    camera.fov = (2 * Math.atan(height / 2 / distance) * 180) / Math.PI
    camera.aspect = width / height
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
  }

  let gone = false
  let travelled = 0.35
  let opened = still ? 1 : 0
  let hovered: Card | null = null

  const layout = (dt: number) => {
    // Otvaranje: brzo krene, pa se smiri
    const open = opened >= 1 ? 1 : 1 - Math.pow(2, -9 * opened) * (1 - opened)
    for (const card of cards) {
      const { mesh, arm, index } = card
      mesh.visible = index < path.count
      if (!mesh.visible) continue
      const p = index / path.count + travelled
      const lap = Math.floor(p)
      const s = (p - lap) * path.end * open
      const list = textures[arm]
      const n = list.length
      // Redni broj po rođenju — susedne kartice uvek imaju susedne fotografije
      card.photo = (((lap * path.count - index) % n) + n) % n
      const u = mesh.material.uniforms
      const map = list[card.photo]
      card.lift += ((card === hovered ? 1 : 0) - card.lift) * (1 - Math.exp(-dt * 9))
      u.uMap.value = map
      u.uOpacity.value = map ? clamp(s / 0.07, 0, 1) * clamp((path.end * open - s) / 0.06, 0, 1) : 0
      u.uHaze.value = 0.55 * (1 - Math.min(s, 1)) ** 4
      u.uBend.value = bendAt(s)
      u.uLift.value = card.lift
      const side = arm === 0 ? -1 : 1
      const size = path.size(s) * (1 + 0.05 * card.lift)
      mesh.position.set(side * path.x(s), 0.015 * size * card.lift, 0)
      mesh.rotation.y = -side * turnAt(s) * (1 - 0.12 * card.lift)
      mesh.scale.setScalar(size)
      mesh.renderOrder = s
    }
  }
  const render = () => renderer.render(scene, camera)

  /* ---------- Miš i klik ---------- */
  const ray = new Raycaster()
  const point = new Vector2()
  let pointer: { x: number; y: number } | null = null
  const pick = (x: number, y: number): Card | null => {
    point.set((x / width) * 2 - 1, 1 - (y / height) * 2)
    ray.setFromCamera(point, camera)
    let best: Card | null = null
    for (const card of cards) {
      if (!card.mesh.visible || !card.mesh.material.uniforms.uMap.value) continue
      if (best && card.mesh.renderOrder < best.mesh.renderOrder) continue
      const hit = ray.intersectObject(card.mesh, false)[0]
      if (!hit?.uv) continue
      const k = 1 + 2 * PAD
      if (Math.abs(hit.uv.x - 0.5) * k < 0.5 && Math.abs(hit.uv.y - 0.5) * k < 0.5) best = card
    }
    return best
  }
  const local = (e: MouseEvent) => {
    const r = canvas.getBoundingClientRect()
    return { x: e.clientX - r.left, y: e.clientY - r.top }
  }
  const onMove = (e: PointerEvent) => {
    pointer = e.pointerType === 'mouse' ? local(e) : null
  }
  const onLeave = () => {
    pointer = null
  }
  const onClick = (e: MouseEvent) => {
    const { x, y } = local(e)
    const card = pick(x, y)
    if (card) onOpen(card.arm, card.photo)
  }
  host.addEventListener('pointermove', onMove)
  host.addEventListener('pointerleave', onLeave)
  host.addEventListener('click', onClick)

  /* ---------- Skrol blago ubrza traku ---------- */
  let push = 0
  let lastY = window.scrollY
  const onScroll = () => {
    push = Math.min(3, push + Math.abs(window.scrollY - lastY) * 0.006)
    lastY = window.scrollY
  }
  window.addEventListener('scroll', onScroll, { passive: true })

  /* ---------- Petlja ---------- */
  let raf = 0
  let last = 0
  let near = false
  let started = still
  let pace = 1
  const frame = (now: number) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(now - last, 80) / 1000
    last = now
    if (started && opened < 1) opened = Math.min(1, opened + dt / OPEN)
    hovered = pointer && opened > 0.5 ? pick(pointer.x, pointer.y) : null
    host.style.cursor = hovered ? 'zoom-in' : ''
    // Nad fotografijom traka uspori, da može da se pogleda i klikne
    pace += ((hovered ? 0.12 : 1) - pace) * (1 - Math.exp(-dt * 6))
    push *= Math.exp(-dt * 2.6)
    if (started) travelled += (dt / TRAVEL / path.end) * (pace + push)
    layout(dt)
    render()
  }
  const stop = () => {
    cancelAnimationFrame(raf)
    raf = 0
  }
  const play = () => {
    if (raf || still || !near || document.hidden) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  const drawStill = () => {
    if (raf) return
    layout(0)
    render()
  }

  arms.forEach((list, a) =>
    list.forEach((src, i) =>
      loader.load(src, (tex) => {
        // Boje idu pravo iz fotografije, bez pretvaranja
        tex.minFilter = LinearMipmapLinearFilter
        tex.magFilter = LinearFilter
        tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
        if (gone) return tex.dispose()
        textures[a][i] = tex
        if (still) drawStill()
      }),
    ),
  )

  const resize = new ResizeObserver(() => {
    fit()
    drawStill()
  })
  resize.observe(host)
  resize.observe(stage)
  resize.observe(above)
  resize.observe(below)

  const visibility = new IntersectionObserver(
    ([e]) => {
      near = e.isIntersecting
      if (near) play()
      else stop()
    },
    { rootMargin: '80px' },
  )
  visibility.observe(host)
  // Traka se otvara tek kada je njena sredina na ekranu
  const opener = new IntersectionObserver(
    ([e]) => {
      if (e.isIntersecting) {
        started = true
        opener.disconnect()
      }
    },
    { rootMargin: '0px 0px -18% 0px' },
  )
  opener.observe(stage)
  const onHidden = () => (document.hidden ? stop() : play())
  document.addEventListener('visibilitychange', onHidden)

  fit()

  return () => {
    gone = true
    stop()
    resize.disconnect()
    visibility.disconnect()
    opener.disconnect()
    document.removeEventListener('visibilitychange', onHidden)
    window.removeEventListener('scroll', onScroll)
    host.removeEventListener('pointermove', onMove)
    host.removeEventListener('pointerleave', onLeave)
    host.removeEventListener('click', onClick)
    host.style.cursor = ''
    geometry.dispose()
    edges.geometry.dispose()
    edges.material.dispose()
    cards.forEach((c) => c.mesh.material.dispose())
    textures.flat().forEach((tex) => tex?.dispose())
    renderer.dispose()
    renderer.forceContextLoss()
    canvas.remove()
  }
}
