import type { Dictionary } from '@/app/dictionaries'
import type { Lang } from '@/lib/i18n'
import { homePath, sectionPath } from '@/lib/routes'

/** `section` identifica o destino: 'services' e 'cases' são páginas; o resto é âncora da home. */
export type NavLink = { name: string; href: string; section?: string }

type NavDictionary = Pick<Dictionary, 'headerAndFooter'>

export function navLinks(
  lang: Lang,
  isHome: boolean,
  dict: NavDictionary,
): { desktop: NavLink[]; all: NavLink[] } {
  const t = dict.headerAndFooter
  const anchor = (section: string, name: string): NavLink => ({
    name,
    section,
    href: isHome ? `#${section}` : homePath(lang, section),
  })

  const services: NavLink = { name: t.services, section: 'services', href: sectionPath(lang, 'services') }
  const cases: NavLink = { name: t.cases, section: 'cases', href: sectionPath(lang, 'cases') }
  const about = anchor('about', t.about)
  const solutions = anchor('solutions', t.solutions)
  const pricing = anchor('pricing', t.pricing)
  const faq = anchor('faq', t.faq)

  return {
    desktop: [services, cases, pricing, faq],
    all: [services, cases, about, solutions, pricing, faq],
  }
}

export function footerLinks(
  lang: Lang,
  isHome: boolean,
  dict: NavDictionary,
  showPrivacy: boolean,
): NavLink[] {
  const { all } = navLinks(lang, isHome, dict)
  if (!showPrivacy) return all
  return [
    ...all,
    { name: dict.headerAndFooter.privacy, section: 'privacy', href: sectionPath(lang, 'privacy') },
  ]
}

/** Serviços/Cases ficam ativos em toda a seção (listagem e detalhes). */
export function isSectionActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`)
}
