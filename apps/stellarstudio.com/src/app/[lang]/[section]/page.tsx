import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageShell from '@/components/PageShell'
import { hasPublishedCases } from '@/content/cases'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import { isLang, LANGS, type Lang } from '@/lib/i18n'
import { buildPageMetadata } from '@/lib/metadata'
import {
  localizedPaths,
  SECTION_SEGMENTS,
  type SectionId,
  sectionFromSegment,
} from '@/lib/routes'

export const dynamicParams = false

export function generateStaticParams() {
  const sections: SectionId[] = ['services', 'cases']
  if (isPrivacyPolicyReviewed()) sections.push('privacy')
  return LANGS.flatMap((lang) =>
    sections.map((s) => ({ lang, section: SECTION_SEGMENTS[s][lang] })),
  )
}

const TEXT: Record<SectionId, Record<Lang, { title: string; description: string }>> = {
  services: {
    'pt-BR': {
      title: 'Serviços',
      description:
        'Conheça os serviços da Stellar Studio: landing pages, sites institucionais, sistemas web, social media, branding e design de produto.',
    },
    en: {
      title: 'Services',
      description:
        'Explore Stellar Studio services: landing pages, institutional websites, web systems, social media, branding and product design.',
    },
  },
  cases: {
    'pt-BR': {
      title: 'Cases',
      description: 'Projetos desenvolvidos pela Stellar Studio.',
    },
    en: {
      title: 'Cases',
      description: 'Projects built by Stellar Studio.',
    },
  },
  privacy: {
    'pt-BR': {
      title: 'Política de Privacidade',
      description: 'Como a Stellar Studio trata os dados pessoais coletados neste site.',
    },
    en: {
      title: 'Privacy Policy',
      description: 'How Stellar Studio handles the personal data collected on this website.',
    },
  },
}

function resolve(lang: string, segment: string): { lang: Lang; section: SectionId } | null {
  if (!isLang(lang)) return null
  const section = sectionFromSegment(lang, segment)
  if (!section) return null
  if (section === 'privacy' && !isPrivacyPolicyReviewed()) return null
  return { lang, section }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string; section: string }>
}): Promise<Metadata> {
  const { lang: rawLang, section: segment } = await params
  const r = resolve(rawLang, segment)
  if (!r) return {}
  const { title, description } = TEXT[r.section][r.lang]
  return buildPageMetadata({
    lang: r.lang,
    paths: localizedPaths({ section: r.section }),
    title,
    description,
    // Listagem de cases fica fora do índice enquanto todos forem placeholder
    noindex: r.section === 'cases' && !hasPublishedCases(),
  })
}

export default async function SectionPage({
  params,
}: {
  params: Promise<{ lang: string; section: string }>
}) {
  const { lang: rawLang, section: segment } = await params
  const r = resolve(rawLang, segment)
  if (!r) notFound()
  const { lang, section } = r

  return (
    <PageShell>
      <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
        <Breadcrumbs
          lang={lang}
          items={[
            { name: 'Stellar Studio', href: `/${lang}` },
            { name: TEXT[section][lang].title },
          ]}
        />
        <h1 className="mt-6 text-4xl font-bold">{TEXT[section][lang].title}</h1>
      </div>
    </PageShell>
  )
}

