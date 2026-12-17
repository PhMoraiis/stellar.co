import type { Metadata } from 'next'
import { LANGS, type Lang } from '@/lib/i18n'

const OG_LOCALE: Record<Lang, string> = { 'pt-BR': 'pt_BR', en: 'en_US' }
const OG_IMAGE: Record<Lang, string> = {
  'pt-BR': '/images/og-image.jpg',
  en: '/images/og-image-en.jpg',
}

export function buildPageMetadata(input: {
  lang: Lang
  paths: Record<Lang, string>
  title: string
  description: string
  noindex?: boolean
}): Metadata {
  const { lang, paths, title, description, noindex } = input
  const languages: Record<string, string> = { 'x-default': paths['pt-BR'] }
  for (const l of LANGS) languages[l] = paths[l]

  return {
    // `absolute` evita que o template do layout raiz repita "| Stellar Studio"
    title: { absolute: title },
    description,
    alternates: { canonical: paths[lang], languages },
    openGraph: {
      type: 'website',
      locale: OG_LOCALE[lang],
      url: `https://stellarbr.studio${paths[lang]}`,
      title,
      description,
      siteName: 'Stellar Studio',
      images: [{ url: OG_IMAGE[lang], width: 1200, height: 630, alt: 'Stellar Studio' }],
    },
    ...(noindex ? { robots: { index: false, follow: true } } : {}),
  }
}
