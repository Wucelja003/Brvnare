import { useEffect, useMemo, useRef, useState } from 'react'
import { geoAzimuthalEqualArea, geoInterpolate, geoPath, type GeoContext, type GeoProjection } from 'd3-geo'
import { select } from 'd3-selection'
import 'd3-transition'
import { zoom, zoomIdentity, type ZoomBehavior, type ZoomTransform } from 'd3-zoom'
import { feature, mesh } from 'topojson-client'
import type { GeometryCollection, Topology } from 'topojson-specification'
import type { Feature, FeatureCollection, Geometry, MultiLineString } from 'geojson'
import { Maximize2, Minus, Plus } from 'lucide-react'
import { useReducedMotion } from 'motion/react'
import countriesUrl from 'world-atlas/countries-50m.json?url'
import { FRAME, ISO_NUMERIC, ORIGIN, destinations, type Destination } from '../../data/deliveries'
import type { Lang } from '../../i18n/translations'

const MIN_ZOOM = 0.9
const MAX_ZOOM = 12
/** Na uskoj mapi (telefon) nazivi država se ispisuju tek od ovog uvećanja */
const NARROW_LABEL_ZOOM = 1.8
const ARC_BOW = 0.16
const ARC_SAMPLES = 32
/** Države u kojima gradimo (svetlije kopno) */
const DELIVERY_IDS = new Set(Object.values(ISO_NUMERIC))
const CODE_OF_ISO = new Map(Object.entries(ISO_NUMERIC).map(([code, iso]) => [iso, code]))

/** Za proveru da li je klik/miš iznad neke države */
let hitCtx: CanvasRenderingContext2D | null = null

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v))

/* ---------- Kopno i granice (učitava se jednom) ---------- */

interface Land {
  countries: Feature[]
  borders: MultiLineString
}
let landCache: Promise<Land> | null = null

function loadLand(): Promise<Land> {
  landCache ??= fetch(countriesUrl)
    .then((r) => {
      if (!r.ok) throw new Error(`Mapa nije učitana (${r.status})`)
      return r.json()
    })
    .then((topo: Topology<{ countries: GeometryCollection }>) => {
      const fc = feature(topo, topo.objects.countries) as FeatureCollection<Geometry>
      return {
        countries: fc.features,
        borders: mesh(topo, topo.objects.countries, (a, b) => a !== b) as MultiLineString,
      }
    })
    .catch((e: unknown) => {
      landCache = null
      throw e
    })
  return landCache
}

function toPath(geo: Parameters<ReturnType<typeof geoPath>>[0], projection: GeoProjection) {
  const path = new Path2D()
  const ctx: GeoContext = {
    beginPath: () => {},
    moveTo: (x, y) => path.moveTo(x, y),
    lineTo: (x, y) => path.lineTo(x, y),
    arc: (x, y, r, a, b) => path.arc(x, y, r, a, b),
    closePath: () => path.closePath(),
  }
  geoPath(projection, ctx)(geo)
  return path
}

interface Painted {
  home: Path2D
  other: Path2D
  borders: Path2D
  /** Svaka država u kojoj gradimo posebno (po kodu: 'at', 'de'…) */
  byCode: Map<string, Path2D>
}

/** Koje države su istaknute: izabrana/ciljna i ona iznad koje je miš */
interface Highlight {
  active: string | null
  hover: string | null
}

function paint(
  canvas: HTMLCanvasElement | null,
  land: Painted | null,
  { k, x, y }: { k: number; x: number; y: number },
  hi: Highlight,
) {
  const ctx = canvas?.getContext('2d')
  if (!canvas || !ctx) return
  const dpr = canvas.width / Math.max(canvas.clientWidth, 1)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  if (!land) return
  ctx.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y)
  ctx.fillStyle = '#2f3328'
  ctx.fill(land.other, 'evenodd')
  ctx.fillStyle = '#5c3d26'
  ctx.fill(land.home, 'evenodd')
  // Srbija (polazište) toplijom bojom
  const home = land.byCode.get('rs')
  if (home) {
    ctx.fillStyle = '#7a4f2c'
    ctx.fill(home, 'evenodd')
  }
  const hover = hi.hover && hi.hover !== hi.active ? land.byCode.get(hi.hover) : null
  if (hover) {
    ctx.fillStyle = '#6d4a2e'
    ctx.fill(hover, 'evenodd')
  }
  const active = hi.active ? land.byCode.get(hi.active) : null
  if (active) {
    ctx.fillStyle = '#8f5f35'
    ctx.fill(active, 'evenodd')
  }
  ctx.strokeStyle = 'rgba(240, 230, 210, 0.16)'
  ctx.lineWidth = 0.7 / k
  ctx.stroke(land.borders)
}

/* ---------- Rute ---------- */

function arcPath(d: Destination, projection: GeoProjection): string {
  const along = geoInterpolate([ORIGIN.lon, ORIGIN.lat], [d.lon, d.lat])
  const a = projection([ORIGIN.lon, ORIGIN.lat]) ?? [0, 0]
  const b = projection([d.lon, d.lat]) ?? [0, 0]
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length = Math.hypot(dx, dy) || 1
  // Luk se uvek izvija ka vrhu mape
  const flip = dx >= 0 ? 1 : -1
  const nx = (dy / length) * flip
  const ny = (-dx / length) * flip
  const points: string[] = []
  for (let i = 0; i <= ARC_SAMPLES; i++) {
    const t = i / ARC_SAMPLES
    const p = projection(along(t)) ?? a
    const lift = Math.sin(Math.PI * t) * length * ARC_BOW
    points.push(`${(p[0] + nx * lift).toFixed(2)} ${(p[1] + ny * lift).toFixed(2)}`)
  }
  return `M${points.join('L')}`
}

/**
 * Kamion vozi po ruti, a linija se iscrtava iza njega. Na kraju odredište
 * „zatalasa" i kreće sledeća tura. Vraća funkciju za zaustavljanje.
 */
function drive(
  path: SVGPathElement,
  trail: SVGPathElement,
  truck: SVGGElement,
  onArrive: () => void,
  still: boolean,
): () => void {
  const length = path.getTotalLength()
  const seconds = clamp(2 + length / 120, 2.6, 7)
  trail.setAttribute('d', path.getAttribute('d') ?? '')
  trail.style.strokeDasharray = `${length}`
  let raf = 0
  let start = 0
  let pause = 0

  const place = (t: number) => {
    const at = path.getPointAtLength(t * length)
    const next = path.getPointAtLength(Math.min(t * length + 1, length))
    const prev = path.getPointAtLength(Math.max(t * length - 1, 0))
    const angle = (Math.atan2(next.y - prev.y, next.x - prev.x) * 180) / Math.PI
    truck.style.transform = `translate(${at.x}px, ${at.y}px) rotate(${angle}deg) scale(calc(1 / var(--k, 1)))`
    truck.style.opacity = String(clamp(Math.min(t, 1 - t) * 12, 0, 1))
    trail.style.strokeDashoffset = `${length * (1 - t)}`
    trail.style.opacity = '1'
  }

  if (still) {
    place(0.55)
    return () => {}
  }

  const frame = (now: number) => {
    if (pause) {
      // Kratka pauza na odredištu pre sledeće ture
      if (now - pause > 900) {
        pause = 0
        start = 0
        onArrive()
      }
      trail.style.opacity = String(clamp(1 - (now - pause) / 900, 0, 1))
    } else {
      if (!start) start = now
      const t = (now - start) / (seconds * 1000)
      if (t >= 1) {
        place(1)
        truck.style.opacity = '0'
        pause = now
      } else place(t)
    }
    raf = requestAnimationFrame(frame)
  }
  raf = requestAnimationFrame(frame)
  return () => cancelAnimationFrame(raf)
}

/* ---------- Mapa ---------- */

export default function EuropeStage({
  list,
  lang,
  originLabel,
  truckId,
  selectedId,
  ariaLabel,
  controlLabels,
  onPick,
  onArrive,
}: {
  list: Destination[]
  lang: Lang
  originLabel: string
  /** Država ka kojoj kamion upravo vozi */
  truckId: string | null
  /** Država koju je posetilac izabrao */
  selectedId: string | null
  ariaLabel: string
  controlLabels: { in: string; out: string; reset: string }
  onPick: (id: string | null) => void
  onArrive: () => void
}) {
  const reduce = useReducedMotion()
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const viewRef = useRef<SVGGElement>(null)
  const truckRef = useRef<SVGGElement>(null)
  const trailRef = useRef<SVGPathElement>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const transformRef = useRef<ZoomTransform>(zoomIdentity)
  const paintedRef = useRef<Painted | null>(null)
  const paintQueued = useRef(0)
  const highlightRef = useRef<Highlight>({ active: null, hover: null })
  const arriveRef = useRef(onArrive)

  const [size, setSize] = useState({ width: 0, height: 0 })
  const [land, setLand] = useState<Land | null>(null)
  const [onScreen, setOnScreen] = useState(false)

  useEffect(() => {
    arriveRef.current = onArrive
  }, [onArrive])

  useEffect(() => {
    let alive = true
    loadLand()
      .then((l) => alive && setLand(l))
      .catch(() => {
        /* rute i tačke imaju smisla i bez obrisa država */
      })
    return () => {
      alive = false
    }
  }, [])

  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const ro = new ResizeObserver(() => setSize({ width: stage.clientWidth, height: stage.clientHeight }))
    ro.observe(stage)
    const io = new IntersectionObserver(([e]) => setOnScreen(e.isIntersecting))
    io.observe(stage)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [])

  // Projekcija centrirana na Evropu; uokvirava sva odredišta
  const projection = useMemo(() => {
    if (size.width < 2 || size.height < 2) return null
    const pad = Math.min(size.width, size.height) < 420 ? 18 : 34
    return geoAzimuthalEqualArea()
      .rotate([-13, -50])
      .fitExtent(
        [
          [pad, pad],
          [size.width - pad, size.height - pad],
        ],
        {
          type: 'MultiPoint',
          coordinates: [[ORIGIN.lon, ORIGIN.lat], ...FRAME, ...destinations.map((d) => [d.lon, d.lat])],
        },
      )
  }, [size])

  const arcs = useMemo(
    () => (projection ? list.map((d) => ({ d, path: arcPath(d, projection) })) : []),
    [list, projection],
  )
  const markers = useMemo(
    () =>
      projection
        ? list
            .map((d) => ({ d, p: projection([d.lon, d.lat]) }))
            .filter((m): m is { d: Destination; p: [number, number] } => !!m.p)
        : [],
    [list, projection],
  )
  const origin = useMemo(() => projection?.([ORIGIN.lon, ORIGIN.lat]) ?? null, [projection])

  const queuePaint = () => {
    cancelAnimationFrame(paintQueued.current)
    paintQueued.current = requestAnimationFrame(() =>
      paint(canvasRef.current, paintedRef.current, transformRef.current, highlightRef.current),
    )
  }

  /** Država (kod) ispod tačke na ekranu, ako je među onima u kojima gradimo */
  const countryAt = (clientX: number, clientY: number): string | null => {
    const svg = svgRef.current
    const painted = paintedRef.current
    if (!svg || !painted) return null
    hitCtx ??= document.createElement('canvas').getContext('2d')
    if (!hitCtx) return null
    const box = svg.getBoundingClientRect()
    const [px, py] = transformRef.current.invert([clientX - box.left, clientY - box.top])
    for (const [code, path] of painted.byCode) {
      if (code !== 'rs' && hitCtx.isPointInPath(path, px, py, 'evenodd')) return code
    }
    return null
  }

  const setHoverArea = (code: string | null) => {
    if (highlightRef.current.hover === code) return
    highlightRef.current = { ...highlightRef.current, hover: code }
    if (svgRef.current) svgRef.current.style.cursor = code ? 'pointer' : ''
    queuePaint()
  }

  // Ciljna/izabrana država se boji svetlije
  useEffect(() => {
    highlightRef.current = { ...highlightRef.current, active: selectedId ?? truckId }
    queuePaint()
    // queuePaint radi samo sa ref-ovima
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [truckId, selectedId])

  useEffect(() => {
    if (!land || !projection) return
    const home = land.countries.filter((f) => DELIVERY_IDS.has(String(f.id)))
    const other = land.countries.filter((f) => !DELIVERY_IDS.has(String(f.id)))
    paintedRef.current = {
      home: toPath({ type: 'FeatureCollection', features: home }, projection),
      other: toPath({ type: 'FeatureCollection', features: other }, projection),
      borders: toPath(land.borders, projection),
      byCode: new Map(home.map((f) => [CODE_OF_ISO.get(String(f.id)) ?? '', toPath(f, projection)])),
    }
    paint(canvasRef.current, paintedRef.current, transformRef.current, highlightRef.current)
  }, [land, projection])

  // Pomeranje i uvećanje. Točkić skroluje stranu osim uz Ctrl/Cmd (i štipanje na trackpadu);
  // na telefonu jedan prst skroluje stranu, dva uvećavaju mapu.
  useEffect(() => {
    const svg = svgRef.current
    if (!svg) return
    const behaviour = zoom<SVGSVGElement, unknown>()
      .scaleExtent([MIN_ZOOM, MAX_ZOOM])
      .filter((event: Event) => {
        if (event.type === 'wheel') return (event as WheelEvent).ctrlKey || (event as WheelEvent).metaKey
        if (event.type === 'touchstart') return (event as TouchEvent).touches.length >= 2
        return !(event as MouseEvent).button
      })
      .on('zoom', (event: { transform: ZoomTransform }) => {
        const t = event.transform
        transformRef.current = t
        viewRef.current?.setAttribute('transform', t.toString())
        svg.style.setProperty('--k', String(t.k))
        svg.classList.toggle('show-labels', svg.clientWidth >= 640 || t.k >= NARROW_LABEL_ZOOM)
        queuePaint()
      })
    select(svg).call(behaviour)
    zoomRef.current = behaviour
    return () => {
      select(svg).on('.zoom', null)
      cancelAnimationFrame(paintQueued.current)
    }
    // queuePaint radi samo sa ref-ovima
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const moveTo = (target: ZoomTransform | null, animate = true) => {
    const svg = svgRef.current
    const behaviour = zoomRef.current
    if (!svg || !behaviour || !target) return
    if (animate && !reduce && !document.hidden) select(svg).transition().duration(1000).call(behaviour.transform, target)
    else select(svg).call(behaviour.transform, target)
  }

  // Nova veličina: platno u punoj rezoluciji i početni prikaz (cela Evropa)
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || size.width < 2) return
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(size.width * dpr)
    canvas.height = Math.round(size.height * dpr)
    moveTo(zoomIdentity, false)
    paint(canvas, paintedRef.current, transformRef.current, highlightRef.current)
    // samo pri novoj veličini
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [size])

  // Kamion vozi samo dok je mapa na ekranu
  useEffect(() => {
    const truck = truckRef.current
    const trail = trailRef.current
    const path = truckId ? svgRef.current?.querySelector<SVGPathElement>(`[data-route="${truckId}"]`) : null
    if (!truck || !trail) return
    truck.style.opacity = '0'
    trail.style.opacity = '0'
    if (!path || !onScreen) return
    return drive(
      path,
      trail,
      truck,
      () => {
        const marker = svgRef.current?.querySelector(`[data-code="${truckId}"]`)
        marker?.classList.remove('is-arrived')
        // ponovno pokretanje CSS animacije talasa
        void (marker as SVGElement | undefined)?.getBoundingClientRect()
        marker?.classList.add('is-arrived')
        arriveRef.current()
      },
      !!reduce,
    )
  }, [truckId, arcs, onScreen, reduce])

  const zoomBy = (factor: number) => {
    const svg = svgRef.current
    const behaviour = zoomRef.current
    if (svg && behaviour) select(svg).transition().duration(reduce ? 0 : 350).call(behaviour.scaleBy, factor)
  }

  return (
    <div ref={stageRef} className="absolute inset-0">
      <canvas ref={canvasRef} className={`dm-land${land ? ' is-ready' : ''}`} aria-hidden="true" />
      <svg
        ref={svgRef}
        className="dm-svg"
        role="img"
        aria-label={ariaLabel}
        onClick={(e) => {
          // Klik na državu (ne samo na tačku) je bira; klik na more poništava izbor
          if (e.target === svgRef.current) onPick(countryAt(e.clientX, e.clientY))
        }}
        onMouseMove={(e) => setHoverArea(e.target === svgRef.current ? countryAt(e.clientX, e.clientY) : null)}
        onMouseLeave={() => setHoverArea(null)}
      >
        <g ref={viewRef}>
          <g className="dm-arcs">
            {arcs.map(({ d, path }) => (
              <path
                key={d.id}
                data-route={d.id}
                d={path}
                className={`dm-arc${d.id === truckId ? ' is-active' : ''}`}
              />
            ))}
          </g>
          <path ref={trailRef} className="dm-trail" style={{ opacity: 0 }} />

          {markers.map(({ d, p }) => {
            const active = d.id === truckId || d.id === selectedId
            return (
              <g
                key={d.id}
                data-code={d.id}
                className={`dm-marker${active ? ' is-active' : ''}`}
                style={{ transform: `translate(${p[0]}px, ${p[1]}px) scale(calc(1 / var(--k, 1)))` }}
                onClick={() => onPick(d.id)}
              >
                <circle className="dm-hit" r={10} />
                <circle className="dm-ring" r={6} />
                <circle className="dm-dot" r={active ? 5.6 : 3.4} />
                <text
                  className="dm-label"
                  x={d.labelSide === 'left' ? -8 : d.labelSide === 'below' ? 0 : 8}
                  y={d.labelSide === 'below' ? 18 : 4}
                  textAnchor={d.labelSide === 'left' ? 'end' : d.labelSide === 'below' ? 'middle' : 'start'}
                >
                  {d.label[lang]}
                </text>
              </g>
            )
          })}

          {origin && (
            <g className="dm-origin" style={{ transform: `translate(${origin[0]}px, ${origin[1]}px) scale(calc(1 / var(--k, 1)))` }}>
              <circle className="dm-origin-pulse" r={7} />
              <circle className="dm-origin-dot" r={5.5} />
              <text className="dm-origin-label" x={11} y={-9}>
                {originLabel}
              </text>
            </g>
          )}

          {/* Kamion (pogled odozgo): prikolica sa brvnima i kabina */}
          <g ref={truckRef} className="dm-truck" style={{ opacity: 0 }}>
            <g transform={`scale(${size.width < 640 ? 0.95 : 1.3})`}>
            <rect x={-15} y={-5.5} width={20} height={11} rx={1.6} fill="#f6ecda" />
            <path d="M-13 -2.6H3 M-13 0H3 M-13 2.6H3" stroke="#8d5f3b" strokeWidth={0.9} strokeLinecap="round" />
            <rect x={6.2} y={-4.8} width={7.6} height={9.6} rx={2.2} fill="#e2a35c" />
            <rect x={11.4} y={-3.8} width={1.6} height={7.6} rx={0.6} fill="#2a1a0f" opacity={0.75} />
            </g>
          </g>
        </g>
      </svg>

      <div className="absolute right-3.5 top-3.5 flex flex-col gap-0.5 rounded-[13px] bg-[#172116]/85 p-[3px] shadow-[inset_0_0_0_1px_rgba(240,230,210,0.12)]">
        {[
          { label: controlLabels.in, run: () => zoomBy(1.6), Icon: Plus },
          { label: controlLabels.out, run: () => zoomBy(1 / 1.6), Icon: Minus },
          { label: controlLabels.reset, run: () => moveTo(zoomIdentity), Icon: Maximize2 },
        ].map(({ label, run, Icon }) => (
          <button
            key={label}
            type="button"
            aria-label={label}
            title={label}
            onClick={run}
            className="grid h-[34px] w-[34px] cursor-pointer place-items-center rounded-[10px] text-brand-cream transition-colors hover:bg-brand-cream/12"
          >
            <Icon className={Icon === Maximize2 ? 'h-[15px] w-[15px]' : 'h-[17px] w-[17px]'} />
          </button>
        ))}
      </div>
    </div>
  )
}
