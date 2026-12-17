import type { ServiceId } from '@/content/types'
import { isLang, type Lang } from '@/lib/i18n'

// Este módulo roda também no cliente (validação antes do envio), por isso
// não importa o conteúdo dos serviços. O teste garante que a lista abaixo
// acompanha `SERVICES`.
export const SERVICE_IDS = [
  'landing-page',
  'site-institucional',
  'sistema-web',
  'social-media',
  'branding',
  'ux-ui',
] as const satisfies readonly ServiceId[]

export const BUDGET_OPTIONS = [
  'ate-1k',
  '1k-5k',
  '5k-15k',
  '15k-mais',
  'nao-sei',
] as const

export type Budget = (typeof BUDGET_OPTIONS)[number]
export type QuoteService = ServiceId | 'unsure'

export type QuoteField =
  | 'name'
  | 'email'
  | 'whatsapp'
  | 'service'
  | 'budget'
  | 'message'

export type QuoteErrorCode =
  | 'required'
  | 'email'
  | 'tooShort'
  | 'tooLong'
  | 'invalid'

export type QuoteErrors = Partial<Record<QuoteField, QuoteErrorCode>>

export type QuoteData = {
  name: string
  email: string
  whatsapp?: string
  service: QuoteService
  budget?: Budget
  message: string
  lang: Lang
  page: string
}

/** Ordem dos campos na tela; usada para focar o primeiro erro. */
export const QUOTE_FIELDS: readonly QuoteField[] = [
  'name',
  'email',
  'whatsapp',
  'service',
  'budget',
  'message',
]

export const QUOTE_LIMITS = {
  name: { min: 2, max: 100 },
  email: { max: 254 },
  whatsapp: { max: 30 },
  message: { min: 20, max: 2000 },
  page: { max: 200 },
} as const

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const WHATSAPP_RE = /^[\d\s()+-]+$/
const SPAM_MIN_MS = 3000

function isService(v: string): v is QuoteService {
  return v === 'unsure' || (SERVICE_IDS as readonly string[]).includes(v)
}

function isBudget(v: string): v is Budget {
  return (BUDGET_OPTIONS as readonly string[]).includes(v)
}

function lengthError(
  value: string,
  limits: { min?: number; max: number }
): QuoteErrorCode | undefined {
  if (!value) return 'required'
  if (limits.min !== undefined && value.length < limits.min) return 'tooShort'
  if (value.length > limits.max) return 'tooLong'
  return undefined
}

export function validateQuote(
  raw: Record<string, string>
):
  | { ok: true; data: QuoteData }
  | { ok: false; errors: QuoteErrors } {
  const get = (k: string) => (typeof raw[k] === 'string' ? raw[k].trim() : '')
  // Campos de uma linha: quebras e espaços repetidos viram um espaço só
  const getLine = (k: string) => get(k).replace(/\s+/g, ' ')
  const name = getLine('name')
  const email = get('email')
  const whatsapp = getLine('whatsapp')
  const service = get('service')
  const budget = get('budget')
  const message = get('message')
  const lang = get('lang')
  const page = getLine('page')

  const errors: QuoteErrors = {}

  const nameError = lengthError(name, QUOTE_LIMITS.name)
  if (nameError) errors.name = nameError

  const emailError = lengthError(email, QUOTE_LIMITS.email)
  if (emailError) errors.email = emailError
  else if (!EMAIL_RE.test(email)) errors.email = 'email'

  if (whatsapp) {
    if (whatsapp.length > QUOTE_LIMITS.whatsapp.max) errors.whatsapp = 'tooLong'
    else if (!WHATSAPP_RE.test(whatsapp)) errors.whatsapp = 'invalid'
  }

  if (!service) errors.service = 'required'
  else if (!isService(service)) errors.service = 'invalid'

  if (budget && !isBudget(budget)) errors.budget = 'invalid'

  const messageError = lengthError(message, QUOTE_LIMITS.message)
  if (messageError) errors.message = messageError

  // `lang` e `page` são campos ocultos: valor inválido indica adulteração,
  // e não há campo visível para apontar o erro.
  const pageOk = page.startsWith('/') && page.length <= QUOTE_LIMITS.page.max

  if (Object.keys(errors).length > 0 || !isLang(lang) || !pageOk) {
    return { ok: false, errors }
  }

  return {
    ok: true,
    data: {
      name,
      email,
      ...(whatsapp ? { whatsapp } : {}),
      service: service as QuoteService,
      ...(budget ? { budget: budget as Budget } : {}),
      message,
      lang,
      page,
    },
  }
}

/**
 * Descarte silencioso: honeypot preenchido, ou envio sem carimbo de tempo
 * válido, ou feito menos de 3 s depois de o formulário aparecer.
 */
export function isSpam(raw: Record<string, string>, now: number): boolean {
  if (typeof raw.website === 'string' && raw.website.trim() !== '') return true
  const startedAt = raw.startedAt
  if (typeof startedAt !== 'string' || startedAt.trim() === '') return true
  const started = Number(startedAt)
  if (!Number.isFinite(started)) return true
  return now - started < SPAM_MIN_MS
}
