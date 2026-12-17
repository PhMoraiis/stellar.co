import { ArrowRight, Globe, LayoutDashboard, PanelsTopLeft, Sparkles } from 'lucide-react'
import Link from 'next/link'
import type { ComponentType } from 'react'
import { getDictionary } from '@/app/dictionaries'
import Reveal from '@/components/Reveal'
import { getFeaturedServices } from '@/content/services'
import type { Lang } from '@/lib/i18n'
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

export default async function ServicesSection({ lang }: { lang: Lang }) {
  const dict = await getDictionary(lang)
  const t = dict.servicesSection
  const services = getFeaturedServices()

  return (
    <section id="services" className="px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <Reveal y={50} className="grid gap-6 pb-8 md:grid-cols-2 md:items-end md:pb-10">
          <h2 className="font-movatif text-4xl uppercase leading-none md:text-6xl">
            {t.title}
            <span className="text-primaryds">.</span>
          </h2>
          <p className="text-[#333] md:max-w-md md:justify-self-end md:text-right">{t.lead}</p>
        </Reveal>

        {/* Subgrid no desktop: ícone, título, resumo e tags ficam na mesma linha nas 3 colunas. */}
        <ul className="grid border-t border-[#171718]/15 md:grid-cols-3 md:divide-x md:divide-[#171718]/15 max-md:divide-y max-md:divide-[#171718]/15">
          {services.map((service, i) => {
            const Icon = ICONS[service.icon] ?? Sparkles
            return (
              <Reveal
                as="li"
                key={service.id}
                delay={0.1 + i * 0.12}
                className="md:row-span-4 md:grid md:grid-rows-subgrid"
              >
                <Link
                  href={servicePath(lang, service.id)}
                  className={`group flex h-full flex-col gap-4 p-6 transition-colors hover:bg-[#171718]/5 md:row-span-4 md:grid md:grid-rows-subgrid md:p-8 ${FOCUS}`}
                >
                  <span className="mb-6 flex items-center justify-between md:mb-16">
                    <span className="font-movatif text-sm">{String(i + 1).padStart(2, '0')}</span>
                    <span
                      className={`flex size-12 items-center justify-center rounded-full ${CIRCLES[i % CIRCLES.length]}`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                  </span>
                  <h3 className="font-movatif text-3xl uppercase leading-none md:text-4xl">
                    {service.name[lang]}
                  </h3>
                  <span className="text-[#333]">{service.tagline[lang]}</span>
                  <span className="flex flex-wrap content-start gap-2">
                    {service.tags[lang].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-[#171718]/30 px-3 py-1 text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </span>
                </Link>
              </Reveal>
            )
          })}
        </ul>

        <Reveal y={20} delay={0.2} className="flex justify-end border-t border-[#171718]/15 pt-8">
          <Link
            href={sectionPath(lang, 'services')}
            className={`inline-flex items-center gap-2 font-medium underline-offset-4 hover:underline ${FOCUS}`}
          >
            {t.seeAll}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Reveal>
      </div>
    </section>
  )
}
