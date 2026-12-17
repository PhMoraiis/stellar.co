import { describe, expect, it } from 'vitest'
import { buildQuoteEmail } from '@/lib/quote/email'
import type { QuoteData } from '@/lib/quote/schema'

const data: QuoteData = {
  name: 'Ana',
  email: 'ana@example.com',
  whatsapp: '(61) 99999-0000',
  service: 'site-institucional',
  budget: '5k-15k',
  message: '<script>x</script> & "y"\nlinha 2',
  lang: 'en',
  page: '/en/services/institutional-website',
}

describe('buildQuoteEmail', () => {
  it('uses the pt-BR service name and the lead name in the subject', () => {
    expect(buildQuoteEmail(data).subject).toBe(
      'Orçamento: Site Institucional — Ana'
    )
  })

  it('uses "Não sei ainda" when the service is unsure', () => {
    expect(buildQuoteEmail({ ...data, service: 'unsure' }).subject).toBe(
      'Orçamento: Não sei ainda — Ana'
    )
  })

  it('escapes user content in the html and keeps line breaks', () => {
    const { html } = buildQuoteEmail(data)
    expect(html).toContain('&lt;script&gt;')
    expect(html).toContain('&amp;')
    expect(html).toContain('&quot;y&quot;')
    expect(html).not.toContain('<script>')
    expect(html).toContain('<br>linha 2')
  })

  it('escapes every user field in the html', () => {
    const { html } = buildQuoteEmail({ ...data, name: '<b>Ana</b>' })
    expect(html).not.toContain('<b>Ana</b>')
    expect(html).toContain('&lt;b&gt;Ana&lt;/b&gt;')
  })

  it('keeps the original message, the language and the page in the text', () => {
    const { text } = buildQuoteEmail(data)
    expect(text).toContain(data.message)
    expect(text).toContain('Idioma: en')
    expect(text).toContain('Página: /en/services/institutional-website')
    expect(text).toContain('WhatsApp: (61) 99999-0000')
  })
})
