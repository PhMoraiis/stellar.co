'use client'

import { motion, useReducedMotion } from 'motion/react'
import type { ReactNode } from 'react'

type RevealProps = {
  children: ReactNode
  className?: string
  /** `li` para animar itens direto dentro de um `ul` sem quebrar a semântica. */
  as?: 'div' | 'li'
  /** Deslocamento inicial em px (positivo = vem de baixo). */
  y?: number
  delay?: number
}

/**
 * Entrada ao rolar no mesmo padrão das outras seções da home
 * (opacity + translate, uma vez, margem de -100px, 0.6s easeOut).
 * Com "reduzir movimento" ligado, a troca é instantânea e sem deslocamento.
 * O `initial` é o mesmo no servidor e no cliente para não gerar hydration mismatch.
 */
export default function Reveal({ children, className, as = 'div', y = 40, delay = 0 }: RevealProps) {
  const reduce = useReducedMotion()
  const Tag = as === 'li' ? motion.li : motion.div

  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-100px' }}
      transition={reduce ? { duration: 0 } : { duration: 0.6, delay, ease: 'easeOut' }}
    >
      {children}
    </Tag>
  )
}
