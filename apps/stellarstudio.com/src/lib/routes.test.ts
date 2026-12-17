import { afterEach, describe, expect, it, vi } from 'vitest'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import {
  casePath,
  homePath,
  localizedPaths,
  sectionFromSegment,
  sectionPath,
  servicePath,
  translatePath,
} from '@/lib/routes'

afterEach(() => vi.unstubAllEnvs())

describe('route builders', () => {
  it('builds home, section, service and case paths', () => {
    expect(homePath('pt-BR')).toBe('/pt-BR')
    expect(homePath('pt-BR', 'pricing')).toBe('/pt-BR#pricing')
    expect(servicePath('en', 'site-institucional')).toBe('/en/services/institutional-website')
    expect(sectionPath('pt-BR', 'privacy')).toBe('/pt-BR/privacidade')
    expect(casePath('en', 'case-2')).toBe('/en/cases/coming-soon-2')
  })

  it('resolves section segments per language', () => {
    expect(sectionFromSegment('pt-BR', 'servicos')).toBe('services')
    expect(sectionFromSegment('en', 'servicos')).toBeNull()
  })

  it('returns paths for every language', () => {
    expect(localizedPaths({ serviceId: 'ux-ui' })).toEqual({
      'pt-BR': '/pt-BR/servicos/design-de-produto-ux-ui',
      en: '/en/services/product-design-ux-ui',
    })
    expect(localizedPaths({ section: 'cases' })).toEqual({ 'pt-BR': '/pt-BR/cases', en: '/en/cases' })
    expect(localizedPaths({})).toEqual({ 'pt-BR': '/pt-BR', en: '/en' })
  })
})

describe('translatePath', () => {
  it('translates service and case slugs', () => {
    expect(translatePath('/pt-BR/servicos/site-institucional', 'en')).toBe('/en/services/institutional-website')
    expect(translatePath('/en/cases/coming-soon-2', 'pt-BR')).toBe('/pt-BR/cases/em-breve-2')
    expect(translatePath('/pt-BR/privacidade', 'en')).toBe('/en/privacy')
  })

  it('handles home and hash', () => {
    expect(translatePath('/pt-BR', 'en')).toBe('/en')
    expect(translatePath('/pt-BR#pricing', 'en')).toBe('/en#pricing')
    expect(translatePath('/pt-BR/servicos#x', 'en')).toBe('/en/services')
  })

  it('falls back for unknown input', () => {
    expect(translatePath('/pt-BR/servicos/nao-existe', 'en')).toBe('/en/services')
    expect(translatePath('/pt-BR/qualquer', 'en')).toBe('/en')
    expect(translatePath('/fr/servicos', 'en')).toBe('/en')
    expect(translatePath('/', 'en')).toBe('/en')
  })
})

describe('isPrivacyPolicyReviewed', () => {
  it('is true only for exact "true"', () => {
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', 'true')
    expect(isPrivacyPolicyReviewed()).toBe(true)
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', 'TRUE')
    expect(isPrivacyPolicyReviewed()).toBe(false)
    vi.stubEnv('PRIVACY_POLICY_REVIEWED', '')
    expect(isPrivacyPolicyReviewed()).toBe(false)
  })
})
