import { describe, expect, it } from 'vitest'
import { CASES } from '@/content/cases'
import { SERVICES } from '@/content/services'
import { CASE_SLUGS, SERVICE_SLUGS } from '@/lib/slugs'

describe('slug table parity', () => {
  it('covers every service with the same slugs', () => {
    expect(Object.keys(SERVICE_SLUGS).sort()).toEqual(SERVICES.map(s => s.id).sort())
    for (const s of SERVICES) expect(s.slug).toEqual(SERVICE_SLUGS[s.id])
  })

  it('covers every case with the same slugs', () => {
    expect(Object.keys(CASE_SLUGS).sort()).toEqual(CASES.map(c => c.id).sort())
    for (const c of CASES) expect(c.slug).toEqual(CASE_SLUGS[c.id])
  })
})
