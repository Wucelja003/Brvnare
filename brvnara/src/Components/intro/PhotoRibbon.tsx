import { useEffect, useRef, type RefObject } from 'react'
import { createRibbon } from './ribbonEngine'
import { RIBBON_ARMS } from './photos'

/** Platno sa trakom fotografija (three.js — učitava se tek kada je uvod blizu) */
export default function PhotoRibbon({
  stage,
  above,
  below,
  still,
  onOpen,
}: {
  stage: RefObject<HTMLElement | null>
  above: RefObject<HTMLElement | null>
  below: RefObject<HTMLElement | null>
  still: boolean
  onOpen: (arm: 0 | 1, photo: number) => void
}) {
  const hostRef = useRef<HTMLDivElement>(null)
  const openRef = useRef(onOpen)
  useEffect(() => {
    openRef.current = onOpen
  }, [onOpen])

  useEffect(() => {
    if (!hostRef.current || !stage.current || !above.current || !below.current) return
    return createRibbon({
      host: hostRef.current,
      stage: stage.current,
      above: above.current,
      below: below.current,
      arms: RIBBON_ARMS,
      still,
      onOpen: (arm, photo) => openRef.current(arm, photo),
    })
  }, [stage, above, below, still])

  return <div ref={hostRef} aria-hidden="true" className="absolute inset-0 overflow-hidden" />
}
