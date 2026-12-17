import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handleQuote } from '@/lib/quote/handle'
import { createRateLimiter } from '@/lib/quote/rate-limit'

const NOW = 1_000_000
const LEAD_NAME = 'Ana Teste'
const LEAD_EMAIL = 'ana.teste@example.com'

const raw = {
  name: LEAD_NAME,
  email: LEAD_EMAIL,
  whatsapp: '',
  service: 'site-institucional',
  budget: '',
  message: 'Quero um site novo para a minha empresa.',
  lang: 'pt-BR',
  page: '/pt-BR/servicos/site-institucional',
  website: '',
  startedAt: String(NOW - 10_000),
}

const ON = { PRIVACY_POLICY_REVIEWED: 'true' }

function okFetch(status = 200) {
  return vi.fn(async () => new Response('{}', { status })) as unknown as
    typeof fetch & ReturnType<typeof vi.fn>
}

function ctx(
  env: Record<string, string | undefined>,
  fetchImpl: typeof fetch = okFetch(),
  limiter = createRateLimiter({ limit: 5, windowMs: 600_000 })
) {
  return { ip: '1.1.1.1', now: NOW, env, fetch: fetchImpl, limiter }
}

let warn: ReturnType<typeof vi.spyOn>
let error: ReturnType<typeof vi.spyOn>

beforeEach(() => {
  warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
  error = vi.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  // Nenhum log pode conter dados pessoais nem a chave
  for (const spy of [warn, error]) {
    const logged = JSON.stringify(spy.mock.calls)
    expect(logged).not.toContain(LEAD_EMAIL)
    expect(logged).not.toContain(LEAD_NAME)
    expect(logged).not.toContain('secret-key')
  }
  vi.restoreAllMocks()
})

describe('handleQuote', () => {
  it('returns disabled when the privacy flag is off, without fetching', async () => {
    const f = okFetch()
    const r = await handleQuote(raw, ctx({ RESEND_API_KEY: 'k' }, f))
    expect(r).toEqual({ status: 'disabled' })
    expect(f).not.toHaveBeenCalled()
  })

  it('silently succeeds on spam without fetching', async () => {
    const f = okFetch()
    const r = await handleQuote(
      { ...raw, website: 'http://spam.test' },
      ctx({ ...ON, RESEND_API_KEY: 'k' }, f)
    )
    expect(r).toEqual({ status: 'success' })
    expect(f).not.toHaveBeenCalled()
  })

  it('returns invalid with field errors', async () => {
    const f = okFetch()
    const r = await handleQuote(
      { ...raw, email: 'a@b' },
      ctx({ ...ON, RESEND_API_KEY: 'k' }, f)
    )
    expect(r).toEqual({ status: 'invalid', errors: { email: 'email' } })
    expect(f).not.toHaveBeenCalled()
  })

  it('sends the email through Resend and succeeds', async () => {
    const f = okFetch()
    const r = await handleQuote(raw, ctx({ ...ON, RESEND_API_KEY: 'k' }, f))
    expect(r).toEqual({ status: 'success' })
    expect(f).toHaveBeenCalledTimes(1)
    const [url, init] = f.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://api.resend.com/emails')
    expect(init.method).toBe('POST')
    expect((init.headers as Record<string, string>).Authorization).toBe(
      'Bearer k'
    )
    const body = JSON.parse(init.body as string)
    expect(body.reply_to).toBe(LEAD_EMAIL)
    expect(body.to).toEqual(['hello@stellarbr.studio'])
    expect(body.from).toBe('Site Stellar <site@stellarbr.studio>')
    expect(body.subject).toBe(`Orçamento: Site Institucional — ${LEAD_NAME}`)
  })

  it('uses CONTACT_TO_EMAIL and CONTACT_FROM_EMAIL when set', async () => {
    const f = okFetch()
    await handleQuote(
      raw,
      ctx(
        {
          ...ON,
          RESEND_API_KEY: 'k',
          CONTACT_TO_EMAIL: 'to@example.com',
          CONTACT_FROM_EMAIL: 'From <from@example.com>',
        },
        f
      )
    )
    const body = JSON.parse((f.mock.calls[0] as [string, RequestInit])[1].body as string)
    expect(body.to).toEqual(['to@example.com'])
    expect(body.from).toBe('From <from@example.com>')
  })

  it('returns error when Resend answers non-2xx', async () => {
    const r = await handleQuote(
      raw,
      ctx({ ...ON, RESEND_API_KEY: 'secret-key' }, okFetch(500))
    )
    expect(r).toEqual({ status: 'error' })
    expect(error).toHaveBeenCalledWith('[quote] resend status', 500)
  })

  it('returns error when fetch throws', async () => {
    const f = vi.fn(async () => {
      throw new Error('network down')
    }) as unknown as typeof fetch
    const r = await handleQuote(raw, ctx({ ...ON, RESEND_API_KEY: 'k' }, f))
    expect(r).toEqual({ status: 'error' })
  })

  it('returns error in production without RESEND_API_KEY', async () => {
    const f = okFetch()
    const r = await handleQuote(raw, ctx({ ...ON, NODE_ENV: 'production' }, f))
    expect(r).toEqual({ status: 'error' })
    expect(f).not.toHaveBeenCalled()
    expect(error).toHaveBeenCalledWith('[quote] RESEND_API_KEY ausente')
  })

  it('simulates success outside production without RESEND_API_KEY', async () => {
    const f = okFetch()
    const r = await handleQuote(raw, ctx({ ...ON, NODE_ENV: 'development' }, f))
    expect(r).toEqual({ status: 'success' })
    expect(f).not.toHaveBeenCalled()
    expect(warn).toHaveBeenCalledWith(
      '[quote] envio simulado (sem RESEND_API_KEY)'
    )
  })

  it('rate-limits the 6th submission from the same IP', async () => {
    const f = okFetch()
    const c = ctx({ ...ON, RESEND_API_KEY: 'k' }, f)
    for (let i = 0; i < 5; i++) {
      expect(await handleQuote(raw, c)).toEqual({ status: 'success' })
    }
    expect(await handleQuote(raw, c)).toEqual({ status: 'rate_limited' })
    expect(f).toHaveBeenCalledTimes(5)
  })

  it('does not spend rate-limit quota on invalid submissions', async () => {
    const f = okFetch()
    const c = ctx({ ...ON, RESEND_API_KEY: 'k' }, f)
    const bad = { ...raw, message: 'curta' }
    for (let i = 0; i < 6; i++) {
      expect((await handleQuote(bad, c)).status).toBe('invalid')
    }
    expect(await handleQuote(raw, c)).toEqual({ status: 'success' })
    expect(f).toHaveBeenCalledTimes(1)
  })

  it('passes an abort signal to the Resend request', async () => {
    const f = okFetch()
    await handleQuote(raw, ctx({ ...ON, RESEND_API_KEY: 'k' }, f))
    const init = (f as unknown as ReturnType<typeof vi.fn>).mock.calls[0][1]
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it.each(['AbortError', 'TimeoutError'])(
    'returns a generic error when the request is aborted (%s)',
    async (name) => {
      const f = vi.fn(async () => {
        throw new DOMException('The operation timed out', name)
      }) as unknown as typeof fetch
      const r = await handleQuote(raw, ctx({ ...ON, RESEND_API_KEY: 'k' }, f))
      expect(r).toEqual({ status: 'error' })
      expect(error).toHaveBeenCalledWith('[quote] resend request failed')
    }
  )
})
