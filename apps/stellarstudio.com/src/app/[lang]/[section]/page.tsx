import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { type Dictionary, getDictionary } from '@/app/dictionaries'
import Breadcrumbs from '@/components/Breadcrumbs'
import PageShell from '@/components/PageShell'
import PrivacyPolicy from '@/components/PrivacyPolicy'
import StackedSheets, { type SheetItem, type SheetTone } from '@/components/StackedSheets'
import { CASES, hasPublishedCases } from '@/content/cases'
import { getService, SERVICES } from '@/content/services'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import { isLang, LANGS, type Lang } from '@/lib/i18n'
import { buildPageMetadata } from '@/lib/metadata'
import {
  casePath,
  homePath,
  localizedPaths,
  SECTION_SEGMENTS,
  type SectionId,
  sectionFromSegment,
  servicePath,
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
        'Conheça os serviços da Stellar Studio: landing pages, sites institucionais, softwares, social media, branding e design de produto.',
    },
    en: {
      title: 'Services',
      description:
        'Explore Stellar Studio services: landing pages, institutional websites, software, social media, branding and product design.',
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
    title: `${title} | Stellar Studio`,
    description,
    // Listagem de cases fica fora do índice enquanto todos forem placeholder
    noindex: r.section === 'cases' && !hasPublishedCases(),
  })
}

const TONES: SheetTone[] = ['light', 'dark', 'accent']

const sheetNumber = (i: number, total: number) =>
  `${String(i + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`

function serviceSheets(lang: Lang, dict: Dictionary): SheetItem[] {
  const sorted = [...SERVICES].sort((a, b) => a.order - b.order)
  return sorted.map((s, i) => {
    const deadline = s.deadline?.[lang]
    return {
      id: s.id,
      number: sheetNumber(i, sorted.length),
      title: s.name[lang],
      tagline: s.tagline[lang],
      tags: s.tags[lang],
      // Nunca preço: só "Sob consulta" e o prazo, quando houver
      meta: deadline ? [dict.servicePage.customQuote, deadline] : [dict.servicePage.customQuote],
      href: servicePath(lang, s.id),
      ctaLabel: `${dict.listing.seeService} ${s.name[lang]}`,
      tone: TONES[i % TONES.length],
    }
  })
}

function caseSheets(lang: Lang, dict: Dictionary): SheetItem[] {
  const sorted = [...CASES].sort((a, b) => a.order - b.order)
  return sorted.map((c, i) => ({
    id: c.id,
    number: sheetNumber(i, sorted.length),
    label: c.client[lang],
    title: c.title[lang],
    tagline: c.excerpt[lang],
    tags: [],
    meta: c.services.map((id) => getService(id).name[lang]),
    href: casePath(lang, c.id),
    // Placeholders têm o mesmo título: o número deixa cada link distinto (WCAG 2.4.4)
    ctaLabel: c.placeholder
      ? `${dict.listing.seeCasePlaceholder} ${String(i + 1).padStart(2, '0')}`
      : `${dict.listing.seeCase} ${c.client[lang]}`,
    tone: TONES[i % TONES.length],
    gradient: c.gradient,
    cover: c.cover,
  }))
}

function Listing({
  lang,
  section,
  dict,
}: {
  lang: Lang
  section: 'services' | 'cases'
  dict: Dictionary
}) {
  const t = dict.listing
  const title = section === 'services' ? t.servicesTitle : t.casesTitle
  const lead = section === 'services' ? t.servicesLead : t.casesLead
  const items = section === 'services' ? serviceSheets(lang, dict) : caseSheets(lang, dict)

  return (
    <>
      <div className="mx-auto max-w-6xl px-6 pt-28 pb-8 md:pt-32 md:pb-12">
        <Breadcrumbs
          lang={lang}
          items={[{ name: t.home, href: homePath(lang) }, { name: title }]}
        />
        <header className="mt-6 max-w-3xl">
          <h1 className="font-movatif text-5xl uppercase leading-none md:text-7xl">
            {title}
            <span className="text-primaryds">.</span>
          </h1>
          <p className="mt-4 text-lg text-zinc-600 md:text-xl">{lead}</p>
        </header>
      </div>
      <StackedSheets items={items} />
    </>
  )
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

  const dict = await getDictionary(lang)
  if (section !== 'privacy') {
    return (
      <PageShell>
        <Listing lang={lang} section={section} dict={dict} />
      </PageShell>
    )
  }

  return (
    <PageShell>
      <PrivacyPolicy lang={lang} homeLabel={dict.listing.home} />
    </PageShell>
  )
}
