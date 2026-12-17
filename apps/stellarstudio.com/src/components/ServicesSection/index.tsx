'use client'

import { ArrowRight, Globe, LayoutDashboard, PanelsTopLeft, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { ComponentType } from 'react'
import { getFeaturedServices } from '@/content/services'
import { useDictionary } from '@/hooks/useDictionary'
import { useLang } from '@/hooks/useLang'
import { sectionPath, servicePath } from '@/lib/routes'

// Mapa explícito dos ícones usados (evita `import *` e mantém o bundle pequeno).
const ICONS: Record<string, ComponentType<{ className?: string }>> = {
  PanelsTopLeft,
  Globe,
  LayoutDashboard,
  Sparkles,
}

const CIRCLES = [
  'bg-primaryds text-white',
  'bg-[#171718] text-white',
  'bg-secondaryds text-[#171718]',
]

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171718]'

export default function ServicesSection() {
  const lang = useLang()
  const dict = useDictionary()
  const t = dict.servicesSection
  const services = getFeaturedServices()

  return (
    <section id="services" className="px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl border-y border-[#171718]/15">
        <div className="grid gap-6 py-8 md:grid-cols-[1fr_2fr_1fr] md:items-center md:py-10">
          <p className="text-sm font-medium uppercase tracking-wide">{t.label}</p>
          <h2 className="font-movatif text-4xl uppercase leading-none md:text-center md:text-6xl">
            {t.title}
            <span className="text-primaryds">.</span>
          </h2>
          <p className="text-[#333] md:text-right">{t.lead}</p>
        </div>

        <ul className="grid border-t border-[#171718]/15 md:grid-cols-3 md:divide-x md:divide-[#171718]/15 max-md:divide-y max-md:divide-[#171718]/15">
          {services.map((service, i) => {
            const Icon = ICONS[service.icon] ?? Sparkles
            return (
              <li key={service.id}>
                <Link
                  href={servicePath(lang, service.id)}
                  className={`group flex h-full flex-col gap-10 p-6 transition-colors hover:bg-[#171718]/5 md:min-h-96 md:p-8 ${FOCUS}`}
                >
                  <span className="flex items-center justify-between">
                    <span className="font-movatif text-sm">{String(i + 1).padStart(2, '0')}</span>
                    <span
                      className={`flex size-12 items-center justify-center rounded-full ${CIRCLES[i % CIRCLES.length]}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="mt-auto flex flex-col gap-4">
                    <h3 className="font-movatif text-3xl uppercase leading-none md:text-4xl">
                      {service.name[lang]}
                    </h3>
                    <span className="text-[#333]">{service.tagline[lang]}</span>
                    <span className="flex flex-wrap gap-2">
                      {service.tags[lang].map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full border border-[#171718]/30 px-3 py-1 text-sm"
                        >
                          {tag}
                        </span>
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            )
          })}
        </ul>

        <div className="flex flex-col gap-6 border-t border-[#171718]/15 py-8 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md text-lg">{t.otherIdea}</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link
              href={sectionPath(lang, 'services')}
              className={`inline-flex items-center gap-2 rounded-full px-2 py-2 font-medium underline-offset-4 hover:underline ${FOCUS}`}
            >
              {t.seeAll}
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              className={`inline-flex cursor-pointer items-center gap-2 rounded-full bg-[#171718] px-6 py-3 font-medium text-white transition-colors hover:bg-black ${FOCUS}`}
              data-cal-namespace="30min"
              data-cal-link="stellar-studio/30min"
              data-cal-config='{"layout":"month_view"}'
            >
              {t.talk}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
