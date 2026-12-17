import type { MetadataRoute } from 'next'

const baseUrl = 'https://stellarbr.studio'

// Só URLs canônicas e indexáveis: a raiz redireciona e âncoras (#) são ignoradas pelos buscadores
export default function sitemap(): MetadataRoute.Sitemap {
  const languages = {
    'pt-BR': `${baseUrl}/pt-BR`,
    en: `${baseUrl}/en`,
    'x-default': baseUrl,
  }

  return [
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
}
