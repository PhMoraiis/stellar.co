import type { ServiceId } from '@/content/types'
import { LANGS, isLang, type Lang } from '@/lib/i18n'
import { CASE_SLUGS, SERVICE_SLUGS, caseIdFromSlug, serviceIdFromSlug } from '@/lib/slugs'

export type SectionId = 'services' | 'cases' | 'privacy'

export const SECTION_SEGMENTS: Record<SectionId, Record<Lang, string>> = {
  services: { 'pt-BR': 'servicos', en: 'services' },
  cases: { 'pt-BR': 'cases', en: 'cases' },
  privacy: { 'pt-BR': 'privacidade', en: 'privacy' },
}

export function sectionFromSegment(lang: Lang, segment: string): SectionId | null {
  for (const id of Object.keys(SECTION_SEGMENTS) as SectionId[]) {
    if (SECTION_SEGMENTS[id][lang] === segment) return id
  }
  return null
}

export function homePath(lang: Lang, anchor?: string): string {
  return anchor ? `/${lang}#${anchor}` : `/${lang}`
}

export function sectionPath(lang: Lang, section: SectionId): string {
  return `/${lang}/${SECTION_SEGMENTS[section][lang]}`
}

export function servicePath(lang: Lang, id: ServiceId): string {
  return `${sectionPath(lang, 'services')}/${SERVICE_SLUGS[id][lang]}`
}

export function casePath(lang: Lang, id: string): string {
  const slugs = CASE_SLUGS[id]
  if (!slugs) throw new Error(`Case not found: ${id}`)
  return `${sectionPath(lang, 'cases')}/${slugs[lang]}`
}

export function localizedPaths(target: {
  section?: SectionId
  serviceId?: ServiceId
  caseId?: string
}): Record<Lang, string> {
  const out = {} as Record<Lang, string>
  for (const lang of LANGS) {
    if (target.serviceId) out[lang] = servicePath(lang, target.serviceId)
    else if (target.caseId) out[lang] = casePath(lang, target.caseId)
    else if (target.section) out[lang] = sectionPath(lang, target.section)
    else out[lang] = homePath(lang)
  }
  return out
}

/** Traduz um pathname para outro idioma; o hash só é preservado na home. */
export function translatePath(pathname: string, to: Lang): string {
  const hashIndex = pathname.indexOf('#')
  const hash = hashIndex >= 0 ? pathname.slice(hashIndex + 1) : ''
  const path = hashIndex >= 0 ? pathname.slice(0, hashIndex) : pathname
  const [first, second, third] = path.split('/').filter(Boolean)

  if (!isLang(first)) return homePath(to)
  if (!second) return homePath(to, hash || undefined)

  const section = sectionFromSegment(first, second)
  if (!section) return homePath(to)
  if (third) {
    if (section === 'services') {
      const id = serviceIdFromSlug(first, third)
      if (id) return servicePath(to, id)
    } else if (section === 'cases') {
      const id = caseIdFromSlug(first, third)
      if (id) return casePath(to, id)
    }
  }
  return sectionPath(to, section)
}
