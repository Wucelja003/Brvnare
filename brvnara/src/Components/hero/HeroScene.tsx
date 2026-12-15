import { Suspense, useEffect, useMemo, useRef, type MutableRefObject } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { HERO_MODELS } from './houseModels'

/**
 * Hero 3D scena: tri kuće se grade jedna pored druge.
 * Svaki model je podeljen na imenovane delove (temelj, zidovi, krov…) koji
 * se slažu redom: nacrt → temelj → konstrukcija → krov → stolarija → svetlo.
 */

/** Broj faza u indikatoru: Projekat, Temelj, Konstrukcija, Krov, Stolarija, Useljivo */
const PHASE_COUNT = 6

// Kojoj fazi gradnje pripada deo modela (po imenu čvora u .glb fajlu)
const PHASE_OF: Record<string, 1 | 2 | 3 | 4> = {
  plinth: 1, foundation: 1, stone: 1, stone_detail: 1, patio: 1,
  gable_wall: 2, gable_boards: 2, back_gable: 2, annex: 2, annex_battens: 2,
  garage: 2, walls: 2, boards: 2, band: 2, terrace: 2, deck: 2,
  roof: 3, roof_boards: 3, roof_trim: 3, roof_seams: 3, annex_roof: 3, chimney: 3, solar: 3,
}

/**
 * Brzina gradnje. Vremena ispod su u „sekundama scene"; posetilac ih vidi
 * toliko puta brže. Sa 1.8 glavna kuća je gotova za oko 2,5 s, a sve tri za
 * oko 3 s — da se animacija završi pre nego što posetilac krene da skroluje.
 */
const BUILD_SPEED = 1.8

// Vremenska linija jedne kuće (sekunde scene od početka njene gradnje)
const PHASE_START = { 1: 0.55, 2: 1.2, 3: 2.0, 4: 2.7 } as const
const STAGGER = 0.11
const PART_DUR = 0.7
const GHOST_IN = 0.7
const GHOST_OUT: [number, number] = [3.6, 4.3]
const GLOW: [number, number] = [3.6, 4.6]
/** Faze za indikator (prati srednju kuću): granice u sekundama scene */
const PHASE_BOUNDS = [0.55, 1.2, 2.0, 2.7, 3.6]

/**
 * Raspored kuća. Na uskom (uspravnom) ekranu bočne kuće se primiču i povlače
 * iza glavne — da sve tri stanu u kadar.
 */
const HOUSES = [
  {
    url: HERO_MODELS.main,
    start: 0,
    wide: { x: 0, z: 0, rotY: -0.08 },
    narrow: { x: 0, z: 2, rotY: -0.08 },
  },
  {
    url: HERO_MODELS.left,
    start: 0.5,
    wide: { x: -23, z: -3, rotY: 0.32 },
    narrow: { x: -8.5, z: -17, rotY: 0.5 },
  },
  {
    url: HERO_MODELS.right,
    start: 1,
    wide: { x: 22, z: -2, rotY: -0.36 },
    narrow: { x: 8.5, z: -18, rotY: -0.5 },
  },
]
/** Uspravan ekran (telefon, tablet uspravno) */
const NARROW_ASPECT = 0.85
/** Širina kadra (u jedinicama scene) na uspravnom ekranu */
const NARROW_FIT = 32
HOUSES.forEach((h) => useGLTF.preload(h.url, false))

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3)
const easeOutBack = (t: number) => {
  const c1 = 1.4
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2)
}

interface Part {
  mesh: THREE.Mesh
  base: THREE.Vector3
  start: number
  drop: number
  solid: THREE.MeshStandardMaterial
  glass?: THREE.MeshStandardMaterial
  done: boolean
}

/**
 * Pretvara deo modela u ne-indeksiranu geometriju (oštre ivice, low-poly izgled),
 * prebacuje boje iz sRGB u linearni prostor i odvaja staklo (providne trouglove)
 * u posebnu grupu — da dobije stakleni materijal.
 */
function prepareGeometry(src: THREE.BufferGeometry) {
  const g = src.index ? src.toNonIndexed() : src.clone()
  const pos = g.getAttribute('position')
  const col = g.getAttribute('color')
  const tri = pos.count / 3
  const solid: number[] = []
  const glass: number[] = []
  for (let t = 0; t < tri; t++) {
    const a = col && col.itemSize === 4 ? col.getW(t * 3) : 1
    ;(a < 0.95 ? glass : solid).push(t)
  }
  const order = [...solid, ...glass]
  const P = new Float32Array(pos.count * 3)
  const C = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  order.forEach((t, i) => {
    for (let k = 0; k < 3; k++) {
      const s = t * 3 + k
      const d = i * 3 + k
      P[d * 3] = pos.getX(s)
      P[d * 3 + 1] = pos.getY(s)
      P[d * 3 + 2] = pos.getZ(s)
      if (col) c.setRGB(col.getX(s), col.getY(s), col.getZ(s), THREE.SRGBColorSpace)
      else c.set('#8a6a4a')
      C[d * 3] = c.r
      C[d * 3 + 1] = c.g
      C[d * 3 + 2] = c.b
    }
  })
  g.dispose()
  const out = new THREE.BufferGeometry()
  out.setAttribute('position', new THREE.BufferAttribute(P, 3))
  out.setAttribute('color', new THREE.BufferAttribute(C, 3))
  out.computeVertexNormals()
  out.addGroup(0, solid.length * 3, 0)
  if (glass.length) out.addGroup(solid.length * 3, glass.length * 3, 1)
  return { geometry: out, hasGlass: glass.length > 0 }
}

function House({
  url,
  position,
  rotY,
  startAt,
  timeRef,
}: {
  url: string
  position: [number, number, number]
  rotY: number
  startAt: number
  timeRef: MutableRefObject<number>
}) {
  const { scene } = useGLTF(url, false)

  const built = useMemo(() => {
    const root = new THREE.Group()
    const model = scene.clone(true)
    const parts: Part[] = []
    const ghostMat = new THREE.LineBasicMaterial({
      color: '#6b4226',
      transparent: true,
      opacity: 0,
      depthWrite: false,
    })
    const clip = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0)
    ghostMat.clippingPlanes = [clip]
    const ghosts = new THREE.Group()

    const meshes: THREE.Mesh[] = []
    model.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) meshes.push(o as THREE.Mesh)
    })

    const byPhase: Record<number, THREE.Mesh[]> = { 1: [], 2: [], 3: [], 4: [] }
    for (const mesh of meshes) {
      const { geometry, hasGlass } = prepareGeometry(mesh.geometry)
      mesh.geometry = geometry
      const solid = new THREE.MeshStandardMaterial({
        vertexColors: true,
        roughness: 0.82,
        metalness: 0.02,
        transparent: true,
        opacity: 0,
      })
      const mats: THREE.Material[] = [solid]
      let glass: THREE.MeshStandardMaterial | undefined
      if (hasGlass) {
        glass = new THREE.MeshStandardMaterial({
          vertexColors: true,
          roughness: 0.06,
          metalness: 0.75,
          envMapIntensity: 1.6,
          transparent: true,
          opacity: 0,
          emissive: new THREE.Color('#ffb15e'),
          emissiveIntensity: 0,
        })
        mats.push(glass)
      }
      mesh.material = mats
      mesh.castShadow = true
      mesh.receiveShadow = true
      mesh.userData.solid = solid
      mesh.userData.glass = glass

      // Nacrt: ivice dela, iscrtavaju se odozdo
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geometry, 25), ghostMat)
      edges.position.copy(mesh.position)
      edges.quaternion.copy(mesh.quaternion)
      edges.scale.copy(mesh.scale)
      ghosts.add(edges)

      const phase = PHASE_OF[mesh.name] ?? 4
      byPhase[phase].push(mesh)
    }

    // Redosled u okviru faze: odozdo nagore
    const box = new THREE.Box3()
    for (const ph of [1, 2, 3, 4] as const) {
      const list = byPhase[ph]
        .map((m) => {
          m.updateMatrixWorld(true)
          box.setFromObject(m)
          return { m, minY: box.min.y, h: box.max.y - box.min.y }
        })
        .sort((a, b) => a.minY - b.minY)
      list.forEach(({ m, h }, i) => {
        parts.push({
          mesh: m,
          base: m.position.clone(),
          start: PHASE_START[ph] + i * STAGGER,
          drop: 3.5 + Math.min(h, 6) * 0.6,
          solid: m.userData.solid,
          glass: m.userData.glass,
          done: false,
        })
      })
    }

    // Centriraj model i spusti ga na tlo
    model.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(model)
    const center = bounds.getCenter(new THREE.Vector3())
    const offset = new THREE.Vector3(-center.x, -bounds.min.y, -center.z)
    model.position.add(offset)
    ghosts.position.add(offset)
    root.add(model, ghosts)

    return { root, parts, ghostMat, ghosts, clip, height: bounds.max.y - bounds.min.y }
  }, [scene])

  useEffect(
    () => () => {
      built.parts.forEach((p) => {
        p.mesh.geometry.dispose()
        p.solid.dispose()
        p.glass?.dispose()
      })
      built.ghosts.children.forEach((l) => (l as THREE.LineSegments).geometry.dispose())
      built.ghostMat.dispose()
    },
    [built],
  )

  useFrame(() => {
    const t = timeRef.current - startAt
    const { parts, ghostMat, clip, height } = built

    // Nacrt se iscrtava odozdo nagore, pa nestaje kad je kuća gotova
    const gIn = clamp01(t / GHOST_IN)
    const gOut = clamp01((t - GHOST_OUT[0]) / (GHOST_OUT[1] - GHOST_OUT[0]))
    ghostMat.opacity = 0.75 * easeOutCubic(gIn) * (1 - gOut)
    ghostMat.visible = ghostMat.opacity > 0.001
    clip.constant = (height + 1) * easeOutCubic(gIn)

    const glow = clamp01((t - GLOW[0]) / (GLOW[1] - GLOW[0]))

    for (const p of parts) {
      const k = clamp01((t - p.start) / PART_DUR)
      p.mesh.position.copy(p.base)
      p.mesh.position.y += (1 - easeOutBack(k)) * p.drop
      p.mesh.scale.setScalar(0.94 + 0.06 * easeOutCubic(k))
      const op = clamp01(k * 1.6)
      p.mesh.visible = op > 0.001
      p.solid.opacity = op
      if (p.glass) {
        p.glass.opacity = op * 0.9
        p.glass.emissiveIntensity = 0.9 * easeOutCubic(glow)
      }
      // Kada je deo na mestu: neprovidan materijal (tačne senke i dubina)
      const finished = k >= 1
      if (finished !== p.done) {
        p.done = finished
        p.solid.transparent = !finished
        p.solid.needsUpdate = true
      }
    }
  })

  return (
    <group position={position} rotation={[0, rotY, 0]}>
      <primitive object={built.root} />
    </group>
  )
}

/** Livada sa blagim brdima u daljini i prirodnim variranjem boje */
function Ground() {
  const geometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(460, 460, 140, 140)
    g.rotateX(-Math.PI / 2)
    const pos = g.getAttribute('position')
    const colors = new Float32Array(pos.count * 3)
    const base = new THREE.Color('#8f9661')
    const dry = new THREE.Color('#b7ad7c')
    const dark = new THREE.Color('#6f7a4a')
    const c = new THREE.Color()
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const z = pos.getZ(i)
      const d = Math.hypot(x, z)
      const hills = THREE.MathUtils.smoothstep(d, 45, 120)
      const h =
        (Math.sin(x * 0.045) * 1.6 + Math.cos(z * 0.038 + 1.3) * 2.2 + Math.sin((x + z) * 0.02) * 2.5) * hills
      pos.setY(i, h)
      const n = Math.sin(x * 0.31 + z * 0.17) * 0.5 + Math.sin(x * 0.07 - z * 0.11) * 0.5
      c.copy(base).lerp(n > 0 ? dry : dark, Math.abs(n) * 0.55)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
    g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])

  return (
    <mesh geometry={geometry} receiveShadow position={[0, -0.02, 0]}>
      <meshStandardMaterial vertexColors roughness={1} metalness={0} />
    </mesh>
  )
}

/** Četinari oko kuća (instancirani — brzo i na telefonu) */
function Trees() {
  const data = useMemo(() => {
    let seed = 7
    const rand = () => {
      seed = (seed * 16807) % 2147483647
      return (seed - 1) / 2147483646
    }
    const list: THREE.Matrix4[] = []
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const up = new THREE.Vector3(0, 1, 0)
    let guard = 0
    while (list.length < 70 && guard++ < 4000) {
      const a = rand() * Math.PI * 2
      const r = 30 + rand() * 120
      const x = Math.cos(a) * r
      const z = Math.sin(a) * r
      if (z > -20 && Math.abs(x) < 44) continue // iza i oko kuća ostaje čisto
      if (z > 10 && Math.abs(x) < 90) continue // vidik kamere
      // Dalja stabla su veća (perspektiva), bliža niža — ne prekrivaju tekst
      const s = (0.45 + rand() * 0.45) * (0.8 + Math.min(1, r / 120) * 0.6)
      q.setFromAxisAngle(up, rand() * Math.PI)
      m.compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(s, s * (0.9 + rand() * 0.5), s))
      list.push(m.clone())
    }
    const parts = [
      {
        geo: new THREE.CylinderGeometry(0.18, 0.28, 2.2, 6).translate(0, 1.1, 0),
        mat: new THREE.MeshStandardMaterial({ color: '#5a4030', roughness: 1 }),
      },
      {
        geo: new THREE.ConeGeometry(1.9, 4.2, 7).translate(0, 3.7, 0),
        mat: new THREE.MeshStandardMaterial({ color: '#3f4d33', roughness: 0.95, flatShading: true }),
      },
      {
        geo: new THREE.ConeGeometry(1.35, 3.2, 7).translate(0, 5.7, 0),
        mat: new THREE.MeshStandardMaterial({ color: '#4a5a3a', roughness: 0.95, flatShading: true }),
      },
    ]
    const meshes = parts.map(({ geo, mat }) => {
      const im = new THREE.InstancedMesh(geo, mat, list.length)
      list.forEach((mt, i) => im.setMatrixAt(i, mt))
      im.instanceMatrix.needsUpdate = true
      im.castShadow = true
      im.receiveShadow = true
      return im
    })
    return meshes
  }, [])

  useEffect(
    () => () =>
      data.forEach((im) => {
        im.geometry.dispose()
        ;(im.material as THREE.Material).dispose()
      }),
    [data],
  )

  return (
    <group>
      {data.map((im, i) => (
        <primitive key={i} object={im} />
      ))}
    </group>
  )
}

/** Kamera je fiksna — scena se ne pomera (ni mišem, ni skrolom); kuće su u donjem delu kadra */
function Rig() {
  const { camera, size } = useThree()

  useEffect(() => () => (camera as THREE.PerspectiveCamera).clearViewOffset(), [camera])

  useFrame(() => {
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    const fit = aspect > 1.25 ? 65 : aspect > NARROW_ASPECT ? 46 : NARROW_FIT
    const vfov = THREE.MathUtils.degToRad(cam.fov)
    const hfov = 2 * Math.atan(Math.tan(vfov / 2) * aspect)
    const dist = fit / 2 / Math.tan(hfov / 2)
    const el = THREE.MathUtils.degToRad(13)
    const focusY = 4.5
    cam.position.set(0, focusY + Math.sin(el) * dist, Math.cos(el) * dist)
    cam.lookAt(0, focusY, 0)
    // Pomeri kadar nadole da natpis iznad ostane na čistom nebu
    const shift = size.height * (aspect > NARROW_ASPECT ? 0.24 : 0.2)
    cam.setViewOffset(size.width, size.height, 0, -shift, size.width, size.height)
  })
  return null
}

/** Sat gradnje: kreće kada je `play` true, resetuje se pri novom `runId` */
function BuildClock({
  play,
  runId,
  reduce,
  timeRef,
  onPhase,
}: {
  play: boolean
  runId: number
  reduce: boolean
  timeRef: MutableRefObject<number>
  onPhase?: (i: number) => void
}) {
  const phaseRef = useRef(-1)
  useEffect(() => {
    timeRef.current = reduce ? 999 : 0
  }, [runId, reduce, timeRef])

  useFrame((_, delta) => {
    // Ograničenje je samo za zastoj (npr. povratak na karticu) — na sporom telefonu
    // gradnja i dalje traje isto, samo sa manje sličica
    if (play && !reduce) timeRef.current += Math.min(delta, 0.12) * BUILD_SPEED
    const t = timeRef.current - HOUSES[0].start
    let ph = PHASE_BOUNDS.findIndex((b) => t < b)
    if (ph === -1) ph = PHASE_COUNT - 1
    if (ph !== phaseRef.current) {
      phaseRef.current = ph
      onPhase?.(ph)
    }
  })
  return null
}

/** Tri kuće — raspored zavisi od oblika ekrana */
function Houses({ timeRef }: { timeRef: MutableRefObject<number> }) {
  const { size } = useThree()
  const narrow = size.width / size.height <= NARROW_ASPECT
  return (
    <>
      {HOUSES.map((h) => {
        const p = narrow ? h.narrow : h.wide
        return (
          <House
            key={h.url}
            url={h.url}
            position={[p.x, 0, p.z]}
            rotY={p.rotY}
            startAt={h.start}
            timeRef={timeRef}
          />
        )
      })}
    </>
  )
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => onReady(), [onReady])
  return null
}

export default function HeroScene({
  play,
  runId = 0,
  reduce,
  active,
  onReady,
  onPhase,
}: {
  play: boolean
  runId?: number
  reduce: boolean
  /** false kada hero nije na ekranu — ne crta se */
  active: boolean
  onReady: () => void
  onPhase?: (i: number) => void
}) {
  const timeRef = useRef(reduce ? 999 : 0)

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 16, 70], fov: 30, near: 0.5, far: 600 }}
      gl={{ antialias: true, alpha: true, localClippingEnabled: true, powerPreference: 'high-performance' }}
    >
      <fog attach="fog" args={['#efe4cd', 70, 230]} />

      <hemisphereLight args={['#fff3dd', '#6b5a3a', 0.85]} />
      <directionalLight
        position={[-34, 30, 22]}
        intensity={2.7}
        color="#ffd6a0"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={34}
        shadow-camera-bottom={-34}
        shadow-camera-near={1}
        shadow-camera-far={140}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
      <directionalLight position={[30, 14, -20]} intensity={0.45} color="#c9d6ff" />

      {/* Odsjaji na staklu — lokalno generisano okruženje, bez preuzimanja */}
      <Environment resolution={128}>
        <Lightformer intensity={2.2} color="#ffe2b8" position={[-6, 6, 8]} scale={[12, 6, 1]} />
        <Lightformer intensity={1.2} color="#dfe8ff" position={[8, 10, -6]} scale={[10, 10, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#ffd09a" position={[0, 12, 0]} scale={4} />
      </Environment>

      <Rig />
      <BuildClock play={play} runId={runId} reduce={reduce} timeRef={timeRef} onPhase={onPhase} />

      <Ground />
      <Trees />

      <Suspense fallback={null}>
        <Houses timeRef={timeRef} />
        <Ready onReady={onReady} />
      </Suspense>
    </Canvas>
  )
}
