import { describe, expect, it } from 'vitest'
import { getDictionary } from '@/app/dictionaries'
import { isLang, LANGS } from '@/lib/i18n'

describe('i18n', () => {
  it('aceita só pt-BR e en', () => {
    expect(LANGS).toEqual(['pt-BR', 'en'])
    expect(isLang('pt-BR')).toBe(true)
    expect(isLang('pt')).toBe(false)
  })
  it('getDictionary devolve o idioma certo', async () => {
    expect((await getDictionary('en')).hero.badge).not.toBe(
      (await getDictionary('pt-BR')).hero.badge,
    )
  })
})
