import { motion, useReducedMotion } from 'motion/react'
import { softEase } from '../../lib/motion'

/**
 * Oznaka iznad naslova sekcije: kapsula sa brojem u krugu.
 * Tekst iz prevoda tipa „(02) — Kako radimo" se deli na broj i naziv.
 */
export default function Eyebrow({
  text,
  className = '',
  dark = false,
}: {
  text: string
  className?: string
  /** na tamnoj podlozi */
  dark?: boolean
}) {
  const reduce = useReducedMotion()
  const match = text.match(/^\((\d+)\)\s*[—–-]\s*(.+)$/)
  const num = match?.[1]
  const label = match?.[2] ?? text

  return (
    <motion.span
      initial={reduce ? false : { opacity: 0, y: 12, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-10% 0px' }}
      transition={{ duration: 0.7, ease: softEase }}
      className={`inline-flex items-center gap-2.5 rounded-full border py-1 pr-4 backdrop-blur-sm ${num ? 'pl-1' : 'pl-4'} ${
        dark ? 'border-brand-cream/20 bg-brand-cream/10' : 'border-brand-brown/15 bg-[#faf6ec]/75'
      } ${className}`}
    >
      {num && (
        <span
          className={`grid h-7 min-w-7 place-items-center rounded-full px-1.5 font-serif text-[11px] font-bold tabular-nums ${
            dark ? 'bg-brand-cream text-brand-brown' : 'bg-brand-brown text-brand-cream'
          }`}
        >
          {num}
        </span>
      )}
      <span className={`text-[10px] font-bold uppercase tracking-[0.24em] ${dark ? 'text-brand-cream' : 'text-brand-brown'}`}>
        {label}
      </span>
    </motion.span>
  )
}
