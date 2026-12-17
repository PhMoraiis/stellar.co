import type { MetadataRoute } from 'next'
import { SERVICES } from '@/content/services'
import { CASES, hasPublishedCases } from '@/content/cases'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import { LANGS } from '@/lib/i18n'
import { localizedPaths } from '@/lib/routes'

const baseUrl = 'https://stellarbr.studio'

// Só URLs canônicas e indexáveis: a raiz redireciona e âncoras (#) são ignoradas pelos buscadores
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    'pt-BR': `${baseUrl}/pt-BR`,
    en: `${baseUrl}/en`,
    'x-default': baseUrl,
  }

  const entries: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/pt-BR`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
      alternates: { languages },
    },
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
      alternates: { languages },
    },
  ]

  const targets: { paths: ReturnType<typeof localizedPaths>; priority: number }[] = [
    { paths: localizedPaths({ section: 'services' }), priority: 0.9 },
    ...SERVICES.map((s) => ({
      paths: localizedPaths({ serviceId: s.id }),
      priority: 0.8,
    })),
  ]
  if (hasPublishedCases()) {
    targets.push({ paths: localizedPaths({ section: 'cases' }), priority: 0.7 })
    for (const c of CASES.filter((c) => !c.placeholder)) {
      targets.push({ paths: localizedPaths({ caseId: c.id }), priority: 0.6 })
    }
  }
  if (isPrivacyPolicyReviewed()) {
    targets.push({ paths: localizedPaths({ section: 'privacy' }), priority: 0.3 })
  }

  for (const { paths, priority } of targets) {
    const alt = {
      languages: {
        'pt-BR': `${baseUrl}${paths['pt-BR']}`,
        en: `${baseUrl}${paths.en}`,
        'x-default': `${baseUrl}${paths['pt-BR']}`,
      },
    }
    for (const lang of LANGS) {
      entries.push({
        url: `${baseUrl}${paths[lang]}`,
        lastModified: new Date(),
        changeFrequency: 'monthly',
        priority,
        alternates: alt,
      })
    }
  }

  return entries
}
