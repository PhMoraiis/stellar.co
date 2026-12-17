import { ArrowRight } from 'lucide-react'
import Image from 'next/image'
import Link from 'next/link'
import { getDictionary } from '@/app/dictionaries'
import Breadcrumbs from '@/components/Breadcrumbs'
import ContactBlock from '@/components/ContactBlock'
import GrainGradient from '@/components/GrainGradient'
import { CASES } from '@/content/cases'
import { getService } from '@/content/services'
import type { Case } from '@/content/types'
import type { Lang } from '@/lib/i18n'
import { casePath, homePath, sectionPath, servicePath } from '@/lib/routes'
import CaseSections from './CaseSections'
import { otherCases } from './otherCases'

export default async function CaseDetail({
  lang,
  item,
}: {
  lang: Lang
  item: Case
}) {
  const dict = await getDictionary(lang)
  const t = dict.casePage
  const title = item.title[lang]
  const others = otherCases(CASES, item.id)

  return (
    <>
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-12">
        <Breadcrumbs
          lang={lang}
          items={[
            { name: dict.listing.home, href: homePath(lang) },
            { name: dict.headerAndFooter.cases, href: sectionPath(lang, 'cases') },
            { name: title },
          ]}
        />

        <header className="mt-10 max-w-3xl">
          <p className="text-sm font-medium uppercase tracking-wide text-zinc-600">
            {item.client[lang]}
          </p>
          <h1 className="mt-2 font-movatif text-4xl uppercase leading-tight md:text-6xl">
            {title}
            <span className="text-primaryds">.</span>
          </h1>
          {item.services.length > 0 && (
            <div className="mt-6">
              <p className="sr-only">{t.servicesInvolved}</p>
              <ul className="flex flex-wrap gap-2">
                {item.services.map(id => (
                  <li key={id}>
                    <Link
                      href={servicePath(lang, id)}
                      className="inline-block rounded-full border border-current px-4 py-1.5 text-sm transition-colors hover:text-primaryds focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
                    >
                      {getService(id).name[lang]}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </header>

        <div className="relative mt-10 aspect-[16/9] overflow-hidden rounded-3xl">
          {item.cover ? (
            <Image
              src={item.cover}
              alt=""
              fill
              priority
              sizes="(min-width: 1152px) 1152px, 100vw"
              className="object-cover"
            />
          ) : (
            <GrainGradient
              from={item.gradient[0]}
              to={item.gradient[1]}
              className="absolute inset-0"
            />
          )}
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-24 px-6 py-12 pb-24">
        {item.placeholder ? (
          <section>
            <p className="font-movatif text-3xl uppercase md:text-5xl">
              {t.comingSoon}
              <span className="text-primaryds">.</span>
            </p>
            <p className="mt-6 max-w-2xl text-lg text-zinc-700">
              {t.comingSoonText}
            </p>
          </section>
        ) : (
          <>
            <CaseSections lang={lang} item={item} />
            {others.length > 0 && (
              <section>
                <h2 className="font-movatif text-3xl uppercase leading-tight md:text-5xl">
                  {t.otherCases}
                  <span className="text-primaryds">.</span>
                </h2>
                <ul className="mt-8 grid gap-4 md:grid-cols-3">
                  {others.map(o => (
                    <li key={o.id}>
                      <Link
                        href={casePath(lang, o.id)}
                        className="group relative flex h-full min-h-48 flex-col justify-end overflow-hidden rounded-2xl p-6 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
                      >
                        {o.cover ? (
                          <>
                            <Image
                              src={o.cover}
                              alt=""
                              fill
                              sizes="(min-width: 768px) 33vw, 100vw"
                              className="object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                            {/* Véu escuro para o texto branco manter contraste sobre a imagem */}
                            <span
                              aria-hidden="true"
                              className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/50 to-black/10"
                            />
                          </>
                        ) : (
                          <GrainGradient
                            from={o.gradient[0]}
                            to={o.gradient[1]}
                            className="absolute inset-0"
                          />
                        )}
                        <span className="relative text-sm uppercase">
                          {o.client[lang]}
                        </span>
                        <span className="relative inline-flex items-center gap-2 text-xl font-medium">
                          {o.title[lang]}
                          <ArrowRight
                            className="size-4 transition-transform group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>

      {/* O bloco de contato é sempre o último da página */}
      <ContactBlock
        lang={lang}
        defaultService="unsure"
        page={casePath(lang, item.id)}
      />
    </>
  )
}
