import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import type { Case } from '@/content/types'
import CaseSections from './CaseSections'

vi.mock('next/image', () => ({
  default: ({ src, alt }: { src: string; alt: string }) => (
    // biome-ignore lint/performance/noImgElement: mock de next/image no ambiente node
    <img src={src} alt={alt} />
  ),
}))

const base: Case = {
  id: 'teste',
  slug: { 'pt-BR': 'teste', en: 'test' },
  placeholder: false,
  featured: false,
  order: 1,
  client: { 'pt-BR': 'Cliente', en: 'Client' },
  title: { 'pt-BR': 'Titulo', en: 'Title' },
  excerpt: { 'pt-BR': 'Resumo', en: 'Excerpt' },
  gradient: ['#000000', '#111111'],
  services: ['branding'],
  challenge: { 'pt-BR': 'Texto do desafio', en: 'Challenge text' },
  solution: { 'pt-BR': 'Texto da solução', en: 'Solution text' },
  gallery: [{ src: '/a.png', alt: { 'pt-BR': 'Imagem A', en: 'Image A' } }],
  results: {
    'pt-BR': [
      { value: '+120%', label: 'Leads' },
      { value: '3x', label: 'Vendas' },
    ],
    en: [
      { value: '+120%', label: 'Leads' },
      { value: '3x', label: 'Sales' },
    ],
  },
  seo: {
    'pt-BR': { title: 't', description: 'd' },
    en: { title: 't', description: 'd' },
  },
}

describe('CaseSections', () => {
  it('renders challenge, solution, gallery and results but no testimonial', () => {
    const html = renderToStaticMarkup(<CaseSections lang="pt-BR" item={base} />)
    for (const h of ['Desafio', 'Solução', 'Galeria', 'Resultados']) {
      expect(html).toContain(h)
    }
    expect(html).toContain('+120%')
    expect(html).toContain('3x')
    expect(html).toContain('Imagem A')
    expect(html).not.toContain('Depoimento')
  })

  it('omits the results title when there are no results', () => {
    const html = renderToStaticMarkup(
      <CaseSections
        lang="pt-BR"
        item={{ ...base, results: { 'pt-BR': [], en: [] } }}
      />
    )
    expect(html).not.toContain('Resultados')
  })

  it('renders the testimonial when present', () => {
    const html = renderToStaticMarkup(
      <CaseSections
        lang="en"
        item={{
          ...base,
          testimonial: {
            'pt-BR': { quote: 'q', author: 'a', role: 'r' },
            en: { quote: 'Great work', author: 'Ann', role: 'CEO' },
          },
        }}
      />
    )
    expect(html).toContain('Testimonial')
    expect(html).toContain('Great work')
  })
})
