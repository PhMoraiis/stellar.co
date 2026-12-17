import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { LANGS } from '@/lib/i18n'
import {
  CASES,
  getCaseBySlug,
  getFeaturedCases,
  hasPublishedCases,
} from '@/content/cases'
import {
  SERVICES,
  getFeaturedServices,
  getServiceBySlug,
} from '@/content/services'

function collectStrings(value: unknown, out: string[] = []): string[] {
  if (typeof value === 'string') out.push(value)
  else if (Array.isArray(value)) for (const v of value) collectStrings(v, out)
  else if (value && typeof value === 'object')
    for (const v of Object.values(value)) collectStrings(v, out)
  return out
}

function isLocalized(v: unknown): v is Record<string, unknown> {
  return !!v && typeof v === 'object' && LANGS.every(l => l in (v as object))
}

function checkLocalized(value: unknown, path: string, errors: string[]) {
  if (isLocalized(value)) {
    for (const lang of LANGS) {
      const strings = collectStrings(value[lang])
      if (strings.length === 0 && !Array.isArray(value[lang]))
        errors.push(`${path}.${lang} empty`)
      for (const s of strings)
        if (s.trim() === '') errors.push(`${path}.${lang} has empty string`)
    }
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value))
      checkLocalized(v, `${path}.${k}`, errors)
  }
}

describe('content', () => {
  it('orders services', () => {
    expect(SERVICES.map(s => s.id)).toEqual([
      'landing-page',
      'site-institucional',
      'sistema-web',
      'social-media',
      'branding',
      'ux-ui',
    ])
  })

  it('features three services', () => {
    expect(getFeaturedServices().map(s => s.id)).toEqual([
      'landing-page',
      'site-institucional',
      'sistema-web',
    ])
  })

  it('has unique slugs per language', () => {
    for (const lang of LANGS) {
      const s = SERVICES.map(x => x.slug[lang])
      expect(new Set(s).size).toBe(s.length)
      const c = CASES.map(x => x.slug[lang])
      expect(new Set(c).size).toBe(c.length)
    }
  })

  it('resolves service by slug per language', () => {
    expect(getServiceBySlug('en', 'institutional-website')?.id).toBe(
      'site-institucional'
    )
    expect(getServiceBySlug('en', 'site-institucional')).toBeUndefined()
    expect(getCaseBySlug('pt-BR', 'lumi-care')?.id).toBe('lumi-care')
    expect(getCaseBySlug('en', 'hook-asaas')?.id).toBe('hook-asaas')
  })

  it('has non-empty Localized strings in every language', () => {
    const errors: string[] = []
    for (const s of SERVICES) checkLocalized(s, `service:${s.id}`, errors)
    for (const c of CASES) checkLocalized(c, `case:${c.id}`, errors)
    expect(errors).toEqual([])
  })

  it('has no price text in services', () => {
    for (const s of SERVICES) {
      for (const text of collectStrings(s))
        expect(text).not.toMatch(/R\$|\d+[.,]\d{2}/)
    }
  })

  it('keeps case placeholders minimal', () => {
    for (const c of CASES.filter(x => x.placeholder)) {
      expect(c.client).toEqual({
        'pt-BR': 'Case em breve',
        en: 'Case coming soon',
      })
      expect(c.results['pt-BR']).toEqual([])
      expect(c.results.en).toEqual([])
      expect(c.gallery).toEqual([])
    }
  })

  it('links cases to existing services', () => {
    const ids = SERVICES.map(s => s.id)
    for (const c of CASES)
      for (const id of c.services) expect(ids).toContain(id)
  })

  it('features the three published cases in order', () => {
    expect(getFeaturedCases().map(c => c.id)).toEqual(['lumi-care', 'hook-asaas', 'pathway'])
    expect(hasPublishedCases()).toBe(true)
    expect(CASES.filter(c => c.placeholder)).toEqual([])
  })

  it('points every published case image to a file in public/', () => {
    for (const c of CASES.filter(x => !x.placeholder)) {
      expect(c.cover, c.id).toBeTruthy()
      expect(c.gallery.length, c.id).toBeGreaterThanOrEqual(2)
      for (const src of [c.cover as string, ...c.gallery.map(g => g.src)])
        expect(existsSync(join(process.cwd(), 'public', src)), src).toBe(true)
    }
  })

  it('respects seo limits for cases', () => {
    for (const c of CASES)
      for (const lang of LANGS) {
        expect(c.seo[lang].title.length).toBeLessThanOrEqual(60)
        expect(c.seo[lang].description.length).toBeLessThanOrEqual(160)
      }
  })

  it('respects seo limits', () => {
    for (const s of SERVICES)
      for (const lang of LANGS) {
        expect(s.seo[lang].title.length).toBeLessThanOrEqual(60)
        expect(s.seo[lang].description.length).toBeLessThanOrEqual(160)
      }
  })
})
