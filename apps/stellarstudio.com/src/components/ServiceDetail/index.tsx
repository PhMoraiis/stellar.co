import { ArrowDown, ArrowRight } from 'lucide-react'
import Link from 'next/link'
import { getDictionary } from '@/app/dictionaries'
import Breadcrumbs from '@/components/Breadcrumbs'
import ContactBlock from '@/components/ContactBlock'
import JsonLd from '@/components/JsonLd'
import { SERVICES } from '@/content/services'
import type { Service } from '@/content/types'
import type { Lang } from '@/lib/i18n'
import { homePath, sectionPath, servicePath } from '@/lib/routes'
import ServiceFaq from './ServiceFaq'

const BASE = 'https://stellarbr.studio'

function Title({ children }: { children: string }) {
  return (
    <h2 className="font-movatif text-3xl uppercase leading-tight md:text-5xl">
      {children}
      <span className="text-primaryds">.</span>
    </h2>
  )
}

function Steps({ steps }: { steps: { title: string; text: string }[] }) {
  return (
    <ol className="grid gap-4 sm:grid-cols-2">
      {steps.map((step, i) => (
        <li key={step.title} className="rounded-2xl bg-[#171718] p-6 text-white">
          <span className="font-movatif text-primaryds">
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className="mt-2 text-xl font-medium">{step.title}</h3>
          <p className="mt-2 text-zinc-300">{step.text}</p>
        </li>
      ))}
    </ol>
  )
}

export default async function ServiceDetail({
  lang,
  service,
}: {
  lang: Lang
  service: Service
}) {
  const dict = await getDictionary(lang)
  const t = dict.servicePage
  const name = service.name[lang]
  const sorted = [...SERVICES].sort((a, b) => a.order - b.order)
  const index = sorted.findIndex((s) => s.id === service.id)
  const others = [1, 2, 3].map((n) => sorted[(index + n) % sorted.length])
  const deadline = service.deadline?.[lang]

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name,
    description: service.seo[lang].description,
    provider: {
      '@type': 'Organization',
      name: 'Stellar Studio',
      url: BASE,
    },
    areaServed: 'BR',
    url: `${BASE}${servicePath(lang, service.id)}`,
  }

  return (
    <>
      <JsonLd data={schema} />
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-12">
        <Breadcrumbs
          lang={lang}
          items={[
            { name: 'Stellar Studio', href: homePath(lang) },
            {
              name: lang === 'en' ? 'Services' : 'Serviços',
              href: sectionPath(lang, 'services'),
            },
            { name },
          ]}
        />

        <header className="mt-10 max-w-3xl">
          <h1 className="font-movatif text-4xl uppercase leading-tight md:text-6xl">
            {name}
            <span className="text-primaryds">.</span>
          </h1>
          <p className="mt-4 text-lg text-zinc-600">{service.tagline[lang]}</p>
          <p className="mt-4 text-sm font-medium uppercase tracking-wide">
            {t.customQuote}
            {deadline ? ` · ${deadline}` : ''}
          </p>
          <div className="mt-6 space-y-4 text-zinc-700">
            {service.summary[lang].split('\n\n').map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#orcamento"
              className="inline-flex items-center gap-2 rounded-full bg-primaryds px-6 py-3 font-medium text-[#171718] transition-colors hover:bg-secondaryds focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
            >
              {t.requestQuote}
              <ArrowDown className="size-4" aria-hidden="true" />
            </a>
            {/* O getCalApi é inicializado pelo ContactBlock, no fim da mesma página */}
            <button
              type="button"
              data-cal-namespace="30min"
              data-cal-link="stellar-studio/30min"
              data-cal-config='{"layout":"month_view"}'
              className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-current px-6 py-3 font-medium transition-colors hover:text-primaryds focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
            >
              {t.bookCall}
              <ArrowRight className="size-4" aria-hidden="true" />
            </button>
          </div>
        </header>
      </div>

      <div className="mx-auto max-w-6xl space-y-24 px-6 py-12 pb-24">
        <section>
          <Title>{t.includes}</Title>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {service.includes[lang].map((item) => (
              <li
                key={item}
                className="flex gap-3 rounded-xl bg-[#E8DED0] px-5 py-4 text-neutral-800"
              >
                <span className="text-primaryds" aria-hidden="true">
                  +
                </span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <Title>{t.howToHire}</Title>
          <div className="mt-8">
            <Steps steps={service.steps[lang]} />
          </div>
        </section>

        <section>
          <Title>{t.howWeWork}</Title>
          <div className="mt-8">
            <Steps steps={service.howWeWork[lang]} />
          </div>
        </section>

        <section>
          <Title>{t.faq}</Title>
          <div className="mt-8">
            <ServiceFaq items={service.faq[lang]} />
          </div>
        </section>

        <section>
          <Title>{t.otherServices}</Title>
          <ul className="mt-8 grid gap-4 md:grid-cols-3">
            {others.map((o) => (
              <li key={o.id}>
                <Link
                  href={servicePath(lang, o.id)}
                  className="group flex h-full flex-col gap-2 rounded-2xl bg-[#171718] p-6 text-white transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primaryds"
                >
                  <span className="text-xl font-medium">{o.name[lang]}</span>
                  <span className="text-zinc-300">{o.tagline[lang]}</span>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-secondaryds">
                    {t.customQuote}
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
      </div>

      {/* O bloco de contato é sempre o último da página */}
      <ContactBlock lang={lang} defaultService={service.id} />
    </>
  )
}
