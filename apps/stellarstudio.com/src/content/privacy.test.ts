import { describe, expect, it } from 'vitest'
import { LANGS } from '@/lib/i18n'
import { PRIVACY_POLICY } from '@/content/privacy'

// Ordem fixada pelo spec (seção "Política de privacidade")
const ORDER: Record<(typeof LANGS)[number], RegExp[]> = {
  'pt-BR': [
    /controlador/i,
    /dados coletados/i,
    /finalidade e base legal/i,
    /compartilhamento/i,
    /reten/i,
    /direitos/i,
    /contato/i,
    /atualiza/i,
  ],
  en: [
    /controller/i,
    /data we collect/i,
    /purpose and legal basis/i,
    /sharing/i,
    /retention/i,
    /rights/i,
    /contact/i,
    /updates/i,
  ],
}

describe('PRIVACY_POLICY', () => {
  it('tem o mesmo número de seções nos dois idiomas', () => {
    expect(PRIVACY_POLICY.sections['pt-BR'].length).toBe(PRIVACY_POLICY.sections.en.length)
  })

  for (const lang of LANGS) {
    it(`segue a ordem do spec em ${lang}`, () => {
      const titles = PRIVACY_POLICY.sections[lang].map((s) => s.title)
      expect(titles.length).toBe(ORDER[lang].length)
      ORDER[lang].forEach((re, i) => {
        expect(titles[i]).toMatch(re)
      })
    })

    it(`todas as seções têm corpo preenchido em ${lang}`, () => {
      for (const s of PRIVACY_POLICY.sections[lang]) {
        expect(s.title.trim()).not.toBe('')
        expect(s.body.length).toBeGreaterThan(0)
        for (const p of s.body) expect(p.trim()).not.toBe('')
      }
    })
  }

  for (const lang of LANGS) {
    it(`cita todos os operadores em ${lang}`, () => {
      const text = PRIVACY_POLICY.sections[lang].flatMap((s) => s.body).join('\n')
      for (const op of ['Resend', 'Vercel', 'Meta', 'Google', 'Cal.com']) {
        expect(text).toContain(op)
      }
    })

    // Guarda até a revisão jurídica: remover esta asserção quando o CNPJ for preenchido
    it(`ainda tem o placeholder de CNPJ em ${lang}`, () => {
      const text = PRIVACY_POLICY.sections[lang].flatMap((s) => s.body).join('\n')
      expect(text).toMatch(/\[(preencher|to be filled in)\]/)
    })
  }

  it('updatedAt é uma data ISO válida', () => {
    expect(PRIVACY_POLICY.updatedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(Number.isNaN(Date.parse(PRIVACY_POLICY.updatedAt))).toBe(false)
  })
})
