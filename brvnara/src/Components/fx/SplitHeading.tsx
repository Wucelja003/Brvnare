import { motion, useReducedMotion, type Variants } from 'motion/react'
import { softEase } from '../../lib/motion'

type Tag = 'h1' | 'h2' | 'h3'

const motionTags = { h1: motion.h1, h2: motion.h2, h3: motion.h3 }

/** Gradijent za istaknute reči (stari stil — i dalje dostupan) */
export const greenHighlight =
  'bg-gradient-to-b from-[#5a7a54] via-[#43603f] to-[#354733] bg-clip-text text-transparent'

/** Istaknute reči: tanji kurziv u braon boji (kao „of Home" u hero sekciji) */
export const brownHighlight = 'font-normal italic text-brand-brown'

interface Props {
  as?: Tag
  pre: string
  highlight?: string
  className?: string
  highlightClassName?: string
  /** Mala fotografija u obliku kapsule između običnih i istaknutih reči */
  image?: string
  /** Kadriranje fotografije u kapsuli (CSS object-position) */
  imagePosition?: string
  /** Kašnjenje pre prve reči (s) */
  delay?: number
  /** Animiraj odmah (npr. hero), a ne tek kada uđe u ekran */
  immediate?: boolean
  /** Uz `immediate`: animacija čeka dok ovo ne postane true */
  play?: boolean
  /** Istaknuti deo počinje u novom redu ('mobile' = samo na telefonu) */
  stack?: boolean | 'mobile'
}

/**
 * Naslov čije reči „izranjaju" ispod maske jedna za drugom; opciono sa
 * fotografijom-kapsulom usred naslova koja se razvuče kada se pojavi.
 * Čitačima ekrana se čita kao običan tekst (aria-label).
 */
export default function SplitHeading({
  as = 'h2',
  pre,
  highlight,
  className = '',
  highlightClassName = brownHighlight,
  image,
  imagePosition = 'center',
  delay = 0,
  immediate = false,
  play = true,
  stack = false,
}: Props) {
  const reduce = useReducedMotion()
  const Heading = motionTags[as]
  const words = [
    ...pre.split(' ').filter(Boolean).map((w) => ({ w, hl: false })),
    ...(highlight ?? '').split(' ').filter(Boolean).map((w) => ({ w, hl: true })),
  ]
  const label = [pre, highlight].filter(Boolean).join(' ')
  const firstHl = words.findIndex((x) => x.hl)
  // Kapsula ide ispred istaknutih reči (ili na kraj, ako ih nema)
  const pillAt = image ? (firstHl === -1 ? words.length : firstHl) : -1

  const word: Variants = {
    hidden: { y: reduce ? 0 : '110%', opacity: reduce ? 0 : 1 },
    show: (i: number) => ({
      y: '0%',
      opacity: 1,
      transition: { duration: 0.95, ease: softEase, delay: delay + i * 0.07 },
    }),
  }
  const pill: Variants = {
    hidden: reduce ? { opacity: 0 } : { clipPath: 'inset(0 50% 0 50% round 999px)', opacity: 0 },
    show: (i: number) => ({
      clipPath: 'inset(0 0% 0 0% round 999px)',
      opacity: 1,
      transition: { duration: 1.1, ease: softEase, delay: delay + i * 0.07 + 0.1 },
    }),
  }
  const pillImg: Variants = {
    hidden: { scale: reduce ? 1 : 1.35 },
    show: (i: number) => ({ scale: 1, transition: { duration: 1.4, ease: softEase, delay: delay + i * 0.07 } }),
  }

  const trigger = immediate
    ? { animate: play ? ('show' as const) : ('hidden' as const) }
    : { whileInView: 'show' as const, viewport: { once: true, margin: '-12% 0px' } }

  const pillEl = (
    <span aria-hidden="true" className="mx-[0.14em] inline-block h-[0.74em] w-[1.75em] align-[-0.04em]">
      <motion.span
        custom={pillAt}
        variants={pill}
        className="block h-full w-full overflow-hidden rounded-full shadow-[0_10px_24px_-12px_rgba(53,40,25,0.7)]"
      >
        <motion.img
          src={image}
          alt=""
          loading="lazy"
          decoding="async"
          custom={pillAt}
          variants={pillImg}
          style={{ objectPosition: imagePosition }}
          className="h-full w-full object-cover"
        />
      </motion.span>
    </span>
  )

  const wordEl = (w: string, hl: boolean, i: number) => (
    <span className="-my-[0.14em] inline-block overflow-hidden py-[0.14em] align-bottom">
      <motion.span custom={i} variants={word} className={`inline-block ${hl ? highlightClassName : ''}`}>
        {w}
      </motion.span>
    </span>
  )
  const preWords = words.filter((x) => !x.hl)
  const hlWords = words.filter((x) => x.hl)
  // Kratka istaknuta fraza (do 3 reči) se ne prelama — „ključ u / ruke" ne izgleda dobro.
  // Duža fraza („pe măsura dumneavoastră") sme da se prelomi, inače izlazi van ekrana na telefonu,
  // a na vrlo uskom telefonu (ispod 360 px) sme da se prelomi i kratka.
  const keepTogether = hlWords.length > 1 && hlWords.length <= 3 && (highlight ?? '').length <= 18

  return (
    <Heading aria-label={label} initial="hidden" {...trigger} className={className}>
      {preWords.map(({ w }, i) => (
        <span key={i} aria-hidden="true">
          {wordEl(w, false, i)}
          {i < preWords.length - 1 && ' '}
        </span>
      ))}
      {image && (
        <span aria-hidden="true">
          {preWords.length > 0 && ' '}
          {pillEl}
        </span>
      )}
      {hlWords.length > 0 && (
        <span aria-hidden="true">
          {(preWords.length > 0 || image) && ' '}
          {stack && preWords.length > 0 && <br className={stack === 'mobile' ? 'sm:hidden' : undefined} />}
          <span className={keepTogether ? 'min-[360px]:whitespace-nowrap' : undefined}>
            {hlWords.map(({ w }, j) => (
              <span key={j}>
                {wordEl(w, true, preWords.length + j)}
                {j < hlWords.length - 1 && ' '}
              </span>
            ))}
          </span>
        </span>
      )}
    </Heading>
  )
}
