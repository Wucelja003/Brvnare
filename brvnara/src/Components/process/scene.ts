import { useCallback, useRef, useState, type CSSProperties } from 'react'
import { useInView, useReducedMotion } from 'motion/react'

export const ease = [0.16, 1, 0.3, 1] as const
export const inOut = [0.65, 0, 0.35, 1] as const

/** Znak (kućica) bojen maskom */
export const logoMask: CSSProperties = {
  maskImage: 'url(/logo-mark.svg)',
  WebkitMaskImage: 'url(/logo-mark.svg)',
  maskSize: 'contain',
  WebkitMaskSize: 'contain',
  maskRepeat: 'no-repeat',
  WebkitMaskRepeat: 'no-repeat',
  maskPosition: 'center',
  WebkitMaskPosition: 'center',
}

/** Godine: garancija na krov, garancija na elektroinstalacije, besplatan servis */
export const WARRANTY_YEARS = [5, 2, 20]

/**
 * Stanje jedne mini-scene:
 * - `seen` — scena kreće kada je panel dovoljno na ekranu (samo prvi put)
 * - `run` — menja se na „Ponovi" (scena kreće iz početka)
 * - `touched` — posetilac je sam probao, pa se uputstvo sklanja
 */
export function useScene(amount = 0.5) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount })
  const reduce = !!useReducedMotion()
  const [run, setRun] = useState(0)
  const [touched, setTouched] = useState(false)
  const replay = useCallback(() => {
    setRun((r) => r + 1)
    setTouched(false)
  }, [])
  const touch = useCallback(() => setTouched(true), [])
  return { ref, seen, reduce, run, replay, touched, touch }
}
