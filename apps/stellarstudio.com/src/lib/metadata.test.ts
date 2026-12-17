import { describe, expect, it } from 'vitest'
import { localizedPaths } from '@/lib/routes'
import { buildPageMetadata } from './metadata'

const paths = localizedPaths({ serviceId: 'ux-ui' })
const base = { lang: 'en' as const, paths, title: 'T', description: 'D' }

describe('buildPageMetadata', () => {
  it('monta canonical, hreflang e Open Graph', () => {
    const m = buildPageMetadata(base)
    expect(m.alternates?.canonical).toBe('/en/services/product-design-ux-ui')
    const languages = m.alternates?.languages as Record<string, string>
    expect(languages['x-default']).toBe('/pt-BR/servicos/design-de-produto-ux-ui')
    expect(languages['pt-BR']).toBe(paths['pt-BR'])
    expect(m.openGraph?.locale).toBe('en_US')
    expect(m.title).toEqual({ absolute: 'T' })
  })

  it('só marca noindex quando pedido', () => {
    expect(buildPageMetadata(base).robots).toBeUndefined()
    expect(buildPageMetadata({ ...base, noindex: true }).robots).toEqual({
      index: false,
      follow: true,
    })
  })
})
