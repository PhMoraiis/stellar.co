import { afterEach, describe, expect, it, vi } from 'vitest'
import sitemap from './sitemap'

const B = 'https://stellarbr.studio'
const urls = () => sitemap().map((e) => e.url)

afterEach(() => vi.unstubAllEnvs())

describe('sitemap', () => {
  it('inclui home, listagem e serviços', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', '')
    const u = urls()
    for (const p of ['/pt-BR', '/en', '/pt-BR/servicos', '/en/services']) {
      expect(u).toContain(B + p)
    }
    expect(u.filter((x) => x.startsWith(`${B}/pt-BR/servicos/`))).toHaveLength(6)
  })

  it('inclui a listagem e os cases publicados', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', '')
    const u = urls()
    for (const p of ['/pt-BR/cases', '/en/cases', '/pt-BR/cases/lumi-care', '/en/cases/hook-asaas', '/pt-BR/cases/pathway'])
      expect(u).toContain(B + p)
  })

  it('exclui privacidade com o env desligado', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', '')
    const u = urls()
    expect(u.some((x) => x.includes('/privacidade') || x.includes('/privacy'))).toBe(false)
  })

  it('inclui privacidade com o env ligado', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', 'true')
    expect(urls()).toContain(`${B}/pt-BR/privacidade`)
  })

  it('usa x-default pt-BR nas internas e a raiz na home', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', 'true')
    for (const e of sitemap()) {
      const xd = e.alternates?.languages?.['x-default']
      if (e.url === `${B}/pt-BR` || e.url === `${B}/en`) expect(xd).toBe(B)
      else expect(xd).toBe(e.alternates?.languages?.['pt-BR'])
    }
  })
})
