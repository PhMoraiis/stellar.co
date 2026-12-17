import { buildQuoteEmail } from '@/lib/quote/email'
import type { createRateLimiter } from '@/lib/quote/rate-limit'
import { isSpam, type QuoteErrors, validateQuote } from '@/lib/quote/schema'

export type QuoteState = {
  status: 'idle' | 'success' | 'invalid' | 'error' | 'rate_limited' | 'disabled'
  errors?: QuoteErrors
}

export const RESEND_ENDPOINT = 'https://api.resend.com/emails'
const RESEND_TIMEOUT_MS = 10_000
const DEFAULT_TO = 'hello@stellarbr.studio'
const DEFAULT_FROM = 'Site Stellar <site@stellarbr.studio>'

type Ctx = {
  ip: string
  now: number
  env: Record<string, string | undefined>
  fetch: typeof fetch
  limiter: ReturnType<typeof createRateLimiter>
}

// Regra: nenhum log pode conter dados pessoais nem a chave do Resend.
export async function handleQuote(
  raw: Record<string, string>,
  ctx: Ctx
): Promise<QuoteState> {
  const { env } = ctx

  if (env.PRIVACY_POLICY_REVIEWED !== 'true') return { status: 'disabled' }

  if (isSpam(raw, ctx.now)) return { status: 'success' }

  // Valida antes de limitar: só envios válidos gastam a cota do IP
  const result = validateQuote(raw)
  if (!result.ok) return { status: 'invalid', errors: result.errors }

  if (!ctx.limiter.check(ctx.ip, ctx.now)) return { status: 'rate_limited' }

  const apiKey = env.RESEND_API_KEY?.trim()
  if (!apiKey) {
    if (env.NODE_ENV === 'production') {
      console.error('[quote] RESEND_API_KEY ausente')
      return { status: 'error' }
    }
    console.warn('[quote] envio simulado (sem RESEND_API_KEY)')
    return { status: 'success' }
  }

  const { subject, text, html } = buildQuoteEmail(result.data)

  let res: Response
  try {
    res = await ctx.fetch(RESEND_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM,
        to: [env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO],
        reply_to: result.data.email,
        subject,
        text,
        html,
      }),
      signal: AbortSignal.timeout(RESEND_TIMEOUT_MS),
    })
  } catch {
    // Timeout (AbortError/TimeoutError) cai aqui também. O erro não é logado: a mensagem poderia carregar dados da requisição
    console.error('[quote] resend request failed')
    return { status: 'error' }
  }

  if (!res.ok) {
    console.error('[quote] resend status', res.status)
    return { status: 'error' }
  }

  return { status: 'success' }
}
