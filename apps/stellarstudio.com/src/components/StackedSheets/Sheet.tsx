'use client'

import { ArrowRight } from 'lucide-react'
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react'
import Link from 'next/link'
import { type RefObject, useEffect, useState } from 'react'
import GrainGradient from '@/components/GrainGradient'

export type SheetTone = 'light' | 'dark' | 'accent'

export type SheetItem = {
  id: string
  number: string
  /** Rótulo pequeno acima do título (cliente, nos cases). */
  label?: string
  title: string
  tagline: string
  tags: string[]
  meta: string[]
  href: string
  ctaLabel: string
  tone: SheetTone
  gradient?: [string, string]
}

// Contraste AA: no laranja o texto é grafite (branco sobre laranja fica abaixo de 4.5:1)
const TONES: Record<SheetTone, { sheet: string; muted: string; dot: string; tag: string; cta: string }> = {
  light: {
    sheet: 'bg-background text-[#171718]',
    muted: 'text-zinc-600',
    dot: 'text-primaryds',
    tag: 'border-[#171718]/25',
    cta: 'bg-[#171718] text-white hover:bg-zinc-700',
  },
  dark: {
    sheet: 'bg-[#171718] text-white',
    muted: 'text-zinc-300',
    dot: 'text-primaryds',
    tag: 'border-white/30',
    cta: 'bg-white text-[#171718] hover:bg-zinc-200',
  },
  accent: {
    sheet: 'bg-primaryds text-[#171718]',
    muted: 'text-[#171718]',
    dot: 'text-white',
    tag: 'border-[#171718]/40',
    cta: 'bg-[#171718] text-white hover:bg-zinc-700',
  },
}

/**
 * Uma folha da pilha. O sticky vem só do CSS (`motion-safe:`), então o HTML do servidor
 * já sai certo com ou sem "reduzir movimento" (com ele, a folha fica `static`, sem
 * `relative`, para virar lista comum). O JS liga só a escala e o overlay, que
 * acompanham a entrada da folha seguinte (`next`), usando apenas transform e opacity.
 */
export default function Sheet({
  item,
  self,
  next,
}: {
  item: SheetItem
  self: RefObject<HTMLElement | null>
  next?: RefObject<HTMLElement | null>
}) {
  const reduceMotion = useReducedMotion()
  // Só anima depois de montar: evita divergência de hidratação no atributo style
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])

  // A última folha não tem seguinte; mede a si mesma e não aplica nada
  const { scrollYProgress } = useScroll({
    target: next ?? self,
    offset: ['start end', 'start start'],
  })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92])
  const overlay = useTransform(scrollYProgress, [0, 1], [0, 0.4])
  const animate = mounted && reduceMotion === false && next !== undefined

  const tone = TONES[item.tone]

  return (
    <motion.article
      ref={self}
      aria-labelledby={`${item.id}-title`}
      style={animate ? { scale } : undefined}
      className={`flex h-svh origin-top flex-col overflow-hidden motion-safe:sticky motion-safe:top-0 ${tone.sheet}`}
    >
      <div className="mx-auto flex min-h-0 w-full max-w-6xl flex-1 flex-col gap-6 px-6 pt-28 pb-10 md:gap-8 md:pt-32 md:pb-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm font-medium uppercase tracking-wide">
          <span className="font-movatif">{item.number}</span>
          {item.meta.length > 0 && <p className={tone.muted}>{item.meta.join(' · ')}</p>}
        </div>

        {item.gradient && (
          <GrainGradient
            from={item.gradient[0]}
            to={item.gradient[1]}
            className="min-h-0 flex-1 rounded-3xl"
          />
        )}

        <div className={item.gradient ? '' : 'mt-auto'}>
          {item.label && (
            <p className={`mb-3 text-sm font-medium uppercase tracking-wide ${tone.muted}`}>
              {item.label}
            </p>
          )}
          <h2
            id={`${item.id}-title`}
            className="font-movatif text-4xl uppercase leading-none sm:text-6xl lg:text-8xl"
          >
            {item.title}
            <span className={tone.dot}>.</span>
          </h2>
          <p className={`mt-4 max-w-2xl text-lg md:text-xl ${tone.muted}`}>{item.tagline}</p>
          {item.tags.length > 0 && (
            <ul className="mt-6 flex flex-wrap gap-2">
              {item.tags.map((tag) => (
                <li key={tag} className={`rounded-full border px-3 py-1 text-sm ${tone.tag}`}>
                  {tag}
                </li>
              ))}
            </ul>
          )}
          <Link
            href={item.href}
            className={`mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current ${tone.cta}`}
          >
            {item.ctaLabel}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      {next && (
        <motion.div
          aria-hidden="true"
          style={animate ? { opacity: overlay } : undefined}
          className="pointer-events-none absolute inset-0 bg-black opacity-0 motion-reduce:hidden"
        />
      )}
    </motion.article>
  )
}
