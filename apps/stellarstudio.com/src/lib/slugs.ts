// Tabela de slugs segura para o client: não importa conteúdo (services/cases).
// `src/content/*` lê os slugs daqui; `routes.ts` depende só deste módulo.
import type { ServiceId } from '@/content/types'
import type { Lang } from '@/lib/i18n'

type Slugs = Record<Lang, string>

export const SERVICE_SLUGS: Record<ServiceId, Slugs> = {
  'landing-page': { 'pt-BR': 'landing-page', en: 'landing-page' },
  'site-institucional': { 'pt-BR': 'site-institucional', en: 'institutional-website' },
  'sistema-web': { 'pt-BR': 'softwares', en: 'software' },
  'social-media': { 'pt-BR': 'social-media', en: 'social-media' },
  branding: { 'pt-BR': 'branding', en: 'branding' },
  'ux-ui': { 'pt-BR': 'design-de-produto-ux-ui', en: 'product-design-ux-ui' },
}

export const CASE_SLUGS: Record<string, Slugs> = {
  'lumi-care': { 'pt-BR': 'lumi-care', en: 'lumi-care' },
  'hook-asaas': { 'pt-BR': 'hook-asaas', en: 'hook-asaas' },
  pathway: { 'pt-BR': 'pathway', en: 'pathway' },
}

export function serviceIdFromSlug(lang: Lang, slug: string): ServiceId | undefined {
  return (Object.keys(SERVICE_SLUGS) as ServiceId[]).find(id => SERVICE_SLUGS[id][lang] === slug)
}

export function caseIdFromSlug(lang: Lang, slug: string): string | undefined {
  return Object.keys(CASE_SLUGS).find(id => CASE_SLUGS[id][lang] === slug)
}
