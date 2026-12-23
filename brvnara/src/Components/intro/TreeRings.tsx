import { useEffect, useRef, type RefObject } from 'react'

/** Razmak tačkica duž goda i boja (brand-brown) */
const DOT_GAP = 11
const COLOR = '#6b4226'
const ALPHA = 0.42
/** Koliko daleko miš razmiče tačkice */
const REACH = 150

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))
const smooth = (v: number) => v * v * (3 - 2 * v)

/**
 * Godovi drveta od tačkica: šire se iz sredine kao presek brvna, blago
 * talasaju i razmiču se oko miša.
 */
export default function TreeRings({
  stage,
  above,
  below,
  still,
}: {
  stage: RefObject<HTMLElement | null>
  /** tekst iznad i ispod — tačkice se oko njega povuku */
  above: RefObject<HTMLElement | null>
  below: RefObject<HTMLElement | null>
  still: boolean
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const center = stage.current
    const host = canvas?.parentElement
    const ctx = canvas?.getContext('2d')
    const texts = [above.current, below.current].filter((el) => el !== null)
    if (!canvas || !center || !host || !ctx) return

    let width = 0
    let height = 0
    let reach = 1
    // x, y, udaljenost od sredine, providnost
    let dots = new Float32Array(0)

    const build = () => {
      const r = host.getBoundingClientRect()
      const c = center.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = r.width
      height = r.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const cx = width / 2
      const cy = c.top - r.top + c.height / 2
      reach = Math.hypot(width / 2, height / 2) * 0.95

      const boxes = texts.map((el) => {
        const b = el.getBoundingClientRect()
        return { l: b.left - r.left, t: b.top - r.top, r: b.right - r.left, b: b.bottom - r.top }
      })
      /** 0 na tekstu, 1 dalje od njega */
      const quiet = (x: number, y: number) =>
        boxes.reduce((k, b) => {
          const dx = Math.max(b.l - x, 0, x - b.r)
          const dy = Math.max(b.t - y, 0, y - b.b)
          return Math.min(k, smooth(clamp01(Math.hypot(dx, dy) / 70)))
        }, 1)

      const out: number[] = []
      let ring = 0
      // Razmak između godova nije isti — kao kod pravog drveta
      for (let radius = 46; radius < reach; radius += 19 + 9 * (0.5 + 0.5 * Math.sin(ring * 2.4)), ring++) {
        const n = Math.ceil((2 * Math.PI * radius) / DOT_GAP)
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 2 * Math.PI + ring * 0.7
          const wobble = 1 + 0.04 * Math.sin(2 * a + ring * 0.11) + 0.018 * Math.sin(5 * a - ring * 0.23)
          const x = cx + Math.cos(a) * radius * wobble * 1.16
          const y = cy + Math.sin(a) * radius * wobble * 0.88
          if (x < -4 || x > width + 4 || y < 0 || y > height) continue
          const q = radius / reach
          const alpha =
            ALPHA *
            Math.exp(-2.7 * q * q) *
            smooth(clamp01(y / 150)) *
            smooth(clamp01((height - y) / 150)) *
            (0.12 + 0.88 * quiet(x, y))
          if (alpha > 0.015) out.push(x, y, radius, alpha)
        }
      }
      dots = new Float32Array(out)
    }

    // Miš: ciljna i trenutna tačka, prisustvo 0–1
    let tx = 0
    let ty = 0
    let mx = 0
    let my = 0
    let wanted = 0
    let here = 0

    const draw = (time: number, grown: number) => {
      ctx.clearRect(0, 0, width, height)
      ctx.fillStyle = COLOR
      const front = grown * (reach + 160)
      for (let i = 0; i < dots.length; i += 4) {
        const radius = dots[i + 2]
        const seen = clamp01((front - radius) / 150)
        if (seen <= 0) continue
        let x = dots[i]
        let y = dots[i + 1]
        const wave = 0.5 + 0.5 * Math.sin(radius / 90 - time * 1.15)
        let alpha = dots[i + 3] * (0.5 + 0.5 * wave) * seen
        let size = 1 + 0.35 * wave
        if (here > 0.01) {
          const dx = x - mx
          const dy = y - my
          const d = Math.hypot(dx, dy)
          if (d < REACH) {
            const k = (1 - d / REACH) ** 2 * here
            x += (dx / (d || 1)) * 16 * k
            y += (dy / (d || 1)) * 16 * k
            size += 1.1 * k
            alpha += 0.4 * k
          }
        }
        ctx.globalAlpha = Math.min(1, alpha)
        ctx.beginPath()
        ctx.arc(x, y, size, 0, 2 * Math.PI)
        ctx.fill()
      }
    }

    let raf = 0
    let last = 0
    let time = 0
    let grown = still ? 1 : 0
    let near = false
    let started = still
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame)
      const dt = Math.min(now - last, 80) / 1000
      last = now
      time += dt
      if (started) grown += (1 - grown) * (1 - Math.exp(-dt * 1.7))
      const follow = 1 - Math.exp(-dt * 9)
      mx += (tx - mx) * follow
      my += (ty - my) * follow
      here += (wanted - here) * (1 - Math.exp(-dt * 5))
      draw(time, grown)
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

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const r = host.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      const inside = tx >= 0 && ty >= 0 && tx <= r.width && ty <= r.height
      if (inside && !wanted) {
        mx = tx
        my = ty
      }
      wanted = inside ? 1 : 0
    }
    if (!still) window.addEventListener('pointermove', onMove, { passive: true })

    const resize = new ResizeObserver(() => {
      build()
      if (!raf) draw(time, grown)
    })
    resize.observe(host)
    resize.observe(center)
    texts.forEach((el) => resize.observe(el))
    const visibility = new IntersectionObserver(
      ([e]) => {
        near = e.isIntersecting
        if (near) play()
        else stop()
      },
      { rootMargin: '80px' },
    )
    visibility.observe(host)
    const opener = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          started = true
          opener.disconnect()
        }
      },
      { rootMargin: '0px 0px -18% 0px' },
    )
    opener.observe(center)
    const onHidden = () => (document.hidden ? stop() : play())
    document.addEventListener('visibilitychange', onHidden)

    return () => {
      stop()
      resize.disconnect()
      visibility.disconnect()
      opener.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('visibilitychange', onHidden)
    }
  }, [stage, above, below, still])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <canvas ref={ref} className="block h-full w-full" />
    </div>
  )
}
