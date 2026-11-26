import { useEffect } from 'react'
import { motion, useReducedMotion, useSpring, useTransform } from 'motion/react'
import { formatEur } from '../../lib/configurator'

/** Cena koja „proteče" do nove vrednosti kada se promeni izbor */
export default function AnimatedPrice({ value, className = '' }: { value: number; className?: string }) {
  const reduce = useReducedMotion()
  const spring = useSpring(value, { stiffness: 120, damping: 22, mass: 0.7 })

  useEffect(() => {
    if (reduce) spring.jump(value)
    else spring.set(value)
  }, [value, reduce, spring])

  const text = useTransform(spring, (v) => formatEur(Math.round(v / 100) * 100))
  return <motion.span className={`tabular-nums ${className}`}>{text}</motion.span>
}
