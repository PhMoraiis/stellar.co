import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import ContactBlock from '@/components/ContactBlock'
import PageShell from '@/components/PageShell'
import { CASES, getCaseBySlug } from '@/content/cases'
import { getServiceBySlug, SERVICES } from '@/content/services'
import { isLang, LANGS, type Lang } from '@/lib/i18n'
import { buildPageMetadata } from '@/lib/metadata'
import {
  casePath,
  localizedPaths,
  SECTION_SEGMENTS,
  sectionFromSegment,
  sectionPath,
  servicePath,
} from '@/lib/routes'

export const dynamicParams = false

export function generateStaticParams() {
  return LANGS.flatMap((lang) => [
    ...SERVICES.map((s) => ({
      lang,
      section: SECTION_SEGMENTS.services[lang],
      slug: s.slug[lang],
    })),
    ...CASES.map((c) => ({
      lang,
      section: SECTION_SEGMENTS.cases[lang],
      slug: c.slug[lang],
    })),
  ])
}

type Resolved =
  | { kind: 'service'; lang: Lang; service: NonNullable<ReturnType<typeof getServiceBySlug>> }
  | { kind: 'case'; lang: Lang; item: NonNullable<ReturnType<typeof getCaseBySlug>> }

function resolve(lang: string, segment: string, slug: string): Resolved | null {
  if (!isLang(lang)) return null
  const section = sectionFromSegment(lang, segment)
  if (section === 'services') {
    const service = getServiceBySlug(lang, slug)
    return service ? { kind: 'service', lang, service } : null
  }
  if (section === 'cases') {
    const item = getCaseBySlug(lang, slug)
    return item ? { kind: 'case', lang, item } : null
  }
  return null
}

type P = Promise<{ lang: string; section: string; slug: string }>

export async function generateMetadata({ params }: { params: P }): Promise<Metadata> {
  const { lang, section, slug } = await params
  const r = resolve(lang, section, slug)
  if (!r) return {}
  if (r.kind === 'service') {
    return buildPageMetadata({
      lang: r.lang,
      paths: localizedPaths({ serviceId: r.service.id }),
      title: r.service.seo[r.lang].title,
      description: r.service.seo[r.lang].description,
    })
  }
  return buildPageMetadata({
    lang: r.lang,
    paths: localizedPaths({ caseId: r.item.id }),
    title: r.item.seo[r.lang].title,
    description: r.item.seo[r.lang].description,
    noindex: r.item.placeholder,
  })
}

export default async function DetailPage({ params }: { params: P }) {
  const { lang, section, slug } = await params
  const r = resolve(lang, section, slug)
  if (!r) notFound()

  const isService = r.kind === 'service'
  const name = isService ? r.service.name[r.lang] : r.item.title[r.lang]
  const parent = isService
    ? { name: r.lang === 'en' ? 'Services' : 'Serviços', href: sectionPath(r.lang, 'services') }
    : { name: 'Cases', href: sectionPath(r.lang, 'cases') }
  const defaultService = isService
    ? r.service.id
    : (r.item.services[0] ?? 'unsure')
  const page = isService
    ? servicePath(r.lang, r.service.id)
    : casePath(r.lang, r.item.id)

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
        <Breadcrumbs
          lang={r.lang}
          items={[
            { name: 'Stellar Studio', href: `/${r.lang}` },
            parent,
            { name },
          ]}
        />
        <h1 className="mt-6 text-4xl font-bold">{name}</h1>
      </div>
      {/* O bloco de contato é sempre o último da página */}
      <ContactBlock lang={r.lang} defaultService={defaultService} page={page} />
    </PageShell>
  )
}
