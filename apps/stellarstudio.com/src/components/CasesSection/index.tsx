import { ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getDictionary } from '@/app/dictionaries'
import GrainGradient from '@/components/GrainGradient'
import Reveal from '@/components/Reveal'
import { getFeaturedCases } from '@/content/cases'
import type { Lang } from '@/lib/i18n'
import { casePath, sectionPath } from '@/lib/routes'

const FOCUS =
  'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#171718]'

export default async function CasesSection({ lang }: { lang: Lang }) {
  const dict = await getDictionary(lang)
  const t = dict.casesSection
  const cases = getFeaturedCases()

  return (
    <section id="cases" className="px-4 py-16 md:py-24">
      <div className="mx-auto max-w-7xl">
        <Reveal y={50} className="grid gap-6 md:grid-cols-2 md:items-end">
          <h2 className="font-movatif text-4xl uppercase leading-none md:text-6xl">
            {t.title}
            <span className="text-primaryds">.</span>
          </h2>
          <p className="text-[#333] md:max-w-md md:justify-self-end md:text-right">{t.lead}</p>
        </Reveal>

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {cases.map((item, i) => {
            const number = String(i + 1).padStart(2, '0')
            return (
              <Reveal as="li" key={item.id} y={60} delay={0.1 + i * 0.12}>
                <Link
                  href={casePath(lang, item.id)}
                  aria-label={
                    item.placeholder ? `${dict.listing.seeCasePlaceholder} ${number}` : undefined
                  }
                  className={`group flex h-full flex-col gap-5 ${FOCUS}`}
                >
                  {item.cover ? (
                    // biome-ignore lint/performance/noImgElement: capa estática pequena
                    <img
                      src={item.cover}
                      alt=""
                      width={600}
                      height={800}
                      loading="lazy"
                      className="aspect-[3/4] w-full rounded-3xl object-cover"
                    />
                  ) : (
                    <GrainGradient
                      from={item.gradient[0]}
                      to={item.gradient[1]}
                      className="aspect-[3/4] w-full rounded-3xl"
                    />
                  )}
                  <div className="flex flex-col gap-2">
                    <span className="text-sm font-medium uppercase tracking-wide text-[#333]">
                      {number} · {item.client[lang]}
                    </span>
                    <h3 className="font-movatif text-2xl uppercase leading-tight">
                      {item.title[lang]}
                    </h3>
                    <span className="text-[#333]">{item.excerpt[lang]}</span>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </ul>

        <Reveal y={20} delay={0.2} className="mt-12 flex justify-end">
          <Link
            href={sectionPath(lang, 'cases')}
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
