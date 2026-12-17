'use client'

import { ArrowRight } from 'lucide-react'
import { motion, useScroll, useTransform } from 'motion/react'
import Image from 'next/image'
import Link from 'next/link'
import type { RefObject } from 'react'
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
  /** Capa do case: substitui o degradê quando existe. */
  cover?: string
}

type ToneClasses = {
  sheet: string
  muted: string
  dot: string
  tag: string
  cta: string
  /** Anel de foco: contrasta com o fundo da folha, não com o botão (WCAG 2.4.7). */
  ring: string
}

// Contraste AA: no laranja o texto é grafite (branco sobre laranja fica abaixo de 4.5:1)
const TONES: Record<SheetTone, ToneClasses> = {
  light: {
    sheet: 'bg-background text-[#171718]',
    muted: 'text-zinc-600',
    dot: 'text-primaryds',
    tag: 'border-[#171718]/25',
    cta: 'bg-[#171718] text-white hover:bg-zinc-700',
    ring: 'focus-visible:outline-[#171718]',
  },
  dark: {
    sheet: 'bg-[#171718] text-white',
    muted: 'text-zinc-300',
    dot: 'text-primaryds',
    tag: 'border-white/30',
    cta: 'bg-white text-[#171718] hover:bg-zinc-200',
    ring: 'focus-visible:outline-white',
  },
  accent: {
    sheet: 'bg-primaryds text-[#171718]',
    muted: 'text-[#171718]',
    dot: 'text-white',
    tag: 'border-[#171718]/40',
    cta: 'bg-[#171718] text-white hover:bg-zinc-700',
    ring: 'focus-visible:outline-[#171718]',
  },
}

/**
 * Uma folha da pilha. Sticky, altura fixa e recorte vêm só do CSS, pela variante `stack`
 * (movimento liberado e altura de tela suficiente, ver `globals.css`). Fora dela a folha
 * é `static`, com `min-h-svh` e sem recorte: vira lista comum. O JS (`animate`) liga só a
 * escala e o overlay, que acompanham a entrada da folha seguinte (`next`), usando apenas
 * transform e opacity.
 */
export default function Sheet({
  item,
  self,
  next,
  animate,
}: {
  item: SheetItem
  self: RefObject<HTMLElement | null>
  next?: RefObject<HTMLElement | null>
  animate: boolean
}) {
  // A última folha não tem seguinte; mede a si mesma e não aplica nada
  const { scrollYProgress } = useScroll({
    target: next ?? self,
    offset: ['start end', 'start start'],
  })
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.92])
  const overlay = useTransform(scrollYProgress, [0, 1], [0, 0.4])
  const active = animate && next !== undefined

  const tone = TONES[item.tone]

  return (
    <motion.article
      ref={self}
      aria-labelledby={`${item.id}-title`}
      style={active ? { scale } : undefined}
      className={`flex min-h-svh origin-top flex-col stack:sticky stack:top-0 stack:h-svh stack:overflow-hidden ${tone.sheet}`}
    >
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-6 pt-24 pb-10 stack:min-h-0 md:gap-6 md:pb-16">
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-sm font-medium uppercase tracking-wide">
          <span className="font-movatif">{item.number}</span>
          {item.meta.length > 0 && <p className={tone.muted}>{item.meta.join(' · ')}</p>}
        </div>

        {/* Conteúdo no topo: a primeira folha precisa aparecer sem rolar */}
        <div>
          {item.label && (
            <p className={`mb-3 text-sm font-medium uppercase tracking-wide ${tone.muted}`}>
              {item.label}
            </p>
          )}
          <h2
            id={`${item.id}-title`}
            className={`font-movatif uppercase leading-none ${
              // Títulos de case são frases: tamanho menor para caber na primeira tela
              item.title.length > 24
                ? 'text-3xl sm:text-4xl lg:text-5xl'
                : 'text-4xl sm:text-6xl lg:text-7xl'
            }`}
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
            className={`mt-8 inline-flex items-center gap-2 rounded-full px-6 py-3 font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 ${tone.cta} ${tone.ring}`}
          >
            {item.ctaLabel}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {item.cover ? (
          <div className="relative min-h-48 flex-1 overflow-hidden rounded-3xl stack:min-h-0">
            <Image
              src={item.cover}
              alt=""
              fill
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover"
            />
          </div>
        ) : item.gradient && (
          <GrainGradient
            from={item.gradient[0]}
            to={item.gradient[1]}
            className="min-h-48 flex-1 rounded-3xl stack:min-h-0"
          />
        )}
      </div>

      {next && (
        <motion.div
          aria-hidden="true"
          data-sheet-overlay=""
          style={active ? { opacity: overlay } : undefined}
          className="pointer-events-none absolute inset-0 hidden bg-black opacity-0 stack:block"
        />
      )}
    </motion.article>
  )
}
