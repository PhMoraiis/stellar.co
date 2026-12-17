import { describe, expect, it } from 'vitest'
import { SERVICES } from '@/content/services'
import { isSpam, SERVICE_IDS, validateQuote } from '@/lib/quote/schema'

const valid = {
  name: '  Ana  ',
  email: ' ana@example.com ',
  whatsapp: '(61) 99999-0000',
  service: 'site-institucional',
  budget: '1k-5k',
  message: '  Quero um site novo para a minha empresa.  ',
  lang: 'pt-BR',
  page: '/pt-BR/servicos/site-institucional',
}

describe('SERVICE_IDS', () => {
  it('matches the ids in SERVICES', () => {
    expect([...SERVICE_IDS].sort()).toEqual(SERVICES.map(s => s.id).sort())
  })
})

describe('validateQuote', () => {
  it('accepts a valid payload and trims the fields', () => {
    const r = validateQuote(valid)
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data).toEqual({
      name: 'Ana',
      email: 'ana@example.com',
      whatsapp: '(61) 99999-0000',
      service: 'site-institucional',
      budget: '1k-5k',
      message: 'Quero um site novo para a minha empresa.',
      lang: 'pt-BR',
      page: '/pt-BR/servicos/site-institucional',
    })
  })

  it('collapses newlines and repeated spaces in single-line fields', () => {
    const r = validateQuote({
      ...valid,
      name: '  Ana \n  Maria\t Silva ',
      whatsapp: '(61)\n99999   0000',
      page: '/pt-BR/\nservicos',
      message: 'linha um do pedido\n\nlinha dois do pedido',
    })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data.name).toBe('Ana Maria Silva')
    expect(r.data.whatsapp).toBe('(61) 99999 0000')
    expect(r.data.page).toBe('/pt-BR/ servicos')
    // A mensagem é multilinha e não é alterada
    expect(r.data.message).toBe('linha um do pedido\n\nlinha dois do pedido')
  })

  it('treats empty optional fields as absent', () => {
    const r = validateQuote({ ...valid, whatsapp: ' ', budget: '' })
    expect(r.ok).toBe(true)
    if (!r.ok) return
    expect(r.data.whatsapp).toBeUndefined()
    expect(r.data.budget).toBeUndefined()
  })

  it('accepts "unsure" as service', () => {
    expect(validateQuote({ ...valid, service: 'unsure' }).ok).toBe(true)
  })

  it('flags a 19-character message as tooShort', () => {
    const r = validateQuote({ ...valid, message: 'a'.repeat(19) })
    expect(r).toEqual({ ok: false, errors: { message: 'tooShort' } })
  })

  it('flags a message over 2000 characters as tooLong', () => {
    const r = validateQuote({ ...valid, message: 'a'.repeat(2001) })
    expect(r).toEqual({ ok: false, errors: { message: 'tooLong' } })
  })

  it('flags an invalid email', () => {
    const r = validateQuote({ ...valid, email: 'a@b' })
    expect(r).toEqual({ ok: false, errors: { email: 'email' } })
  })

  it('flags an unknown service as invalid', () => {
    const r = validateQuote({ ...valid, service: 'x' })
    expect(r).toEqual({ ok: false, errors: { service: 'invalid' } })
  })

  it('reports required fields when the payload is empty', () => {
    const r = validateQuote({ lang: 'pt-BR', page: '/pt-BR' })
    expect(r).toEqual({
      ok: false,
      errors: {
        name: 'required',
        email: 'required',
        service: 'required',
        message: 'required',
      },
    })
  })

  it('validates name length, whatsapp and budget', () => {
    const r = validateQuote({
      ...valid,
      name: 'A',
      whatsapp: 'abc',
      budget: 'muito',
    })
    expect(r).toEqual({
      ok: false,
      errors: { name: 'tooShort', whatsapp: 'invalid', budget: 'invalid' },
    })
  })

  it('rejects a bad lang or page', () => {
    expect(validateQuote({ ...valid, lang: 'fr' }).ok).toBe(false)
    expect(validateQuote({ ...valid, page: 'https://evil.test' }).ok).toBe(false)
    expect(validateQuote({ ...valid, page: `/${'a'.repeat(200)}` }).ok).toBe(
      false
    )
  })
})

describe('isSpam', () => {
  const now = 1_000_000
  const base = { startedAt: String(now - 10_000) }

  it('is spam when the honeypot is filled', () => {
    expect(isSpam({ ...base, website: 'x' }, now)).toBe(true)
  })

  it('is spam when startedAt is missing', () => {
    expect(isSpam({}, now)).toBe(true)
  })

  it('is spam when startedAt is not numeric', () => {
    expect(isSpam({ startedAt: 'abc' }, now)).toBe(true)
  })

  it('is spam when submitted 2999 ms after load', () => {
    expect(isSpam({ startedAt: String(now - 2999) }, now)).toBe(true)
  })

  it('is not spam when submitted 3000 ms after load', () => {
    expect(isSpam({ startedAt: String(now - 3000) }, now)).toBe(false)
  })
})
