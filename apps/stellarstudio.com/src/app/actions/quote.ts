'use server'

import { headers } from 'next/headers'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import { handleQuote, type QuoteState } from '@/lib/quote/handle'
import { createRateLimiter } from '@/lib/quote/rate-limit'

// Único por instância do servidor: até 5 envios em 10 minutos por IP
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 })

export async function submitQuote(
  _prev: QuoteState,
  formData: FormData
): Promise<QuoteState> {
  const raw: Record<string, string> = {}
  for (const [key, value] of formData.entries()) {
    if (typeof value === 'string') raw[key] = value
  }

  const forwarded = (await headers()).get('x-forwarded-for')
  const ip = forwarded?.split(',')[0]?.trim() || 'unknown'

  return handleQuote(raw, {
    ip,
    now: Date.now(),
    env: {
      ...process.env,
      // Mesma configuração de build que decidiu renderizar o formulário
      PRIVACY_POLICY_REVIEWED: isPrivacyPolicyReviewed() ? 'true' : 'false',
    },
    fetch,
    limiter,
  })
}
