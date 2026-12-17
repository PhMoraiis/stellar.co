// Textos-base pendentes de revisão do dono.
import type { Case } from './types'
import type { Lang } from '@/lib/i18n'

const CLIENT = { 'pt-BR': 'Case em breve', en: 'Case coming soon' }

const placeholderTexts = {
  title: { 'pt-BR': 'Case em breve', en: 'Case coming soon' },
  excerpt: {
    'pt-BR': 'Este projeto será publicado em breve.',
    en: 'This project will be published soon.',
  },
  challenge: {
    'pt-BR': 'O desafio deste projeto será publicado em breve.',
    en: 'The challenge of this project will be published soon.',
  },
  solution: {
    'pt-BR': 'A solução deste projeto será publicada em breve.',
    en: 'The solution for this project will be published soon.',
  },
  seo: {
    'pt-BR': {
      title: 'Case em breve | Stellar Studio',
      description: 'Este projeto da Stellar Studio será publicado em breve.',
    },
    en: {
      title: 'Case coming soon | Stellar Studio',
      description: 'This Stellar Studio project will be published soon.',
    },
  },
}

const base = {
  placeholder: true,
  featured: true,
  client: CLIENT,
  ...placeholderTexts,
  gallery: [],
  results: { 'pt-BR': [], en: [] },
}

export const CASES: Case[] = [
  {
    ...base,
    id: 'case-1',
    slug: { 'pt-BR': 'em-breve-1', en: 'coming-soon-1' },
    order: 1,
    gradient: ['#E8642B', '#3A1A0E'],
    services: ['site-institucional'],
  },
  {
    ...base,
    id: 'case-2',
    slug: { 'pt-BR': 'em-breve-2', en: 'coming-soon-2' },
    order: 2,
    gradient: ['#2A2A2D', '#0F0F10'],
    services: ['sistema-web'],
  },
  {
    ...base,
    id: 'case-3',
    slug: { 'pt-BR': 'em-breve-3', en: 'coming-soon-3' },
    order: 3,
    gradient: ['#D9C3A5', '#6B5440'],
    services: ['branding'],
  },
]

export function getCase(id: string): Case {
  const found = CASES.find(c => c.id === id)
  if (!found) throw new Error(`Case not found: ${id}`)
  return found
}

export function getCaseBySlug(lang: Lang, slug: string): Case | undefined {
  return CASES.find(c => c.slug[lang] === slug)
}

export function getFeaturedCases(): Case[] {
  return CASES.filter(c => c.featured).sort((a, b) => a.order - b.order)
}

export function hasPublishedCases(): boolean {
  return CASES.some(c => !c.placeholder)
}
