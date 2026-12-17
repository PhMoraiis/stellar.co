import type { Lang } from '@/lib/i18n'

export type Localized<T> = Record<Lang, T>

export type ServiceId =
  | 'landing-page'
  | 'site-institucional'
  | 'sistema-web'
  | 'social-media'
  | 'branding'
  | 'ux-ui'

export type Step = { title: string; text: string }

export type Service = {
  id: ServiceId
  slug: Localized<string>
  featured: boolean
  order: number
  /** Nome de ícone do `lucide-react`. */
  icon: string
  name: Localized<string>
  tagline: Localized<string>
  tags: Localized<string[]>
  /** Parágrafos separados por "\n\n" (2 a 3). */
  summary: Localized<string>
  includes: Localized<string[]>
  deadline?: Localized<string>
  steps: Localized<Step[]>
  howWeWork: Localized<Step[]>
  faq: Localized<{ q: string; a: string }[]>
  seo: Localized<{ title: string; description: string }>
}

export type Case = {
  id: string
  slug: Localized<string>
  placeholder: boolean
  featured: boolean
  order: number
  client: Localized<string>
  title: Localized<string>
  excerpt: Localized<string>
  cover?: string
  gradient: [string, string]
  services: ServiceId[]
  challenge: Localized<string>
  solution: Localized<string>
  gallery: { src: string; alt: Localized<string> }[]
  results: Localized<{ value: string; label: string }[]>
  testimonial?: Localized<{ quote: string; author: string; role: string }>
  seo: Localized<{ title: string; description: string }>
}
