import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import CaseDetail from '@/components/CaseDetail'
import PageShell from '@/components/PageShell'
import ServiceDetail from '@/components/ServiceDetail'
import { CASES, getCaseBySlug } from '@/content/cases'
import { getServiceBySlug, SERVICES } from '@/content/services'
import { isLang, LANGS, type Lang } from '@/lib/i18n'
import { buildPageMetadata } from '@/lib/metadata'
import {
  localizedPaths,
  SECTION_SEGMENTS,
  sectionFromSegment,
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

  if (r.kind === 'service') {
    return (
      <PageShell>
        <ServiceDetail lang={r.lang} service={r.service} />
      </PageShell>
    )
  }

  return (
    <PageShell>
      <CaseDetail lang={r.lang} item={r.item} />
    </PageShell>
  )
}
