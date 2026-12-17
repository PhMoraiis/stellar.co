'use client'

import Link from 'next/link'
import {
  type FormEvent,
  startTransition,
  useActionState,
  useEffect,
  useRef,
  useState,
} from 'react'
import { submitQuote } from '@/app/actions/quote'
import type { Dictionary } from '@/app/dictionaries'
import type { ServiceId } from '@/content/types'
import type { Lang } from '@/lib/i18n'
import { trackMetaEvent } from '@/lib/meta-pixel'
import type { QuoteState } from '@/lib/quote/handle'
import {
  BUDGET_OPTIONS,
  QUOTE_FIELDS,
  QUOTE_LIMITS,
  type QuoteErrors,
  type QuoteField,
  validateQuote,
} from '@/lib/quote/schema'
import { CONTACT_EMAIL, WHATSAPP_URL } from './contacts'

type Props = {
  lang: Lang
  page: string
  defaultService: ServiceId | 'unsure'
  services: { id: ServiceId; name: string }[]
  dict: Dictionary['quoteForm']
  whatsappNumber: string
  privacyHref: string
}

const INITIAL: QuoteState = { status: 'idle' }

const inputClass =
  'w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-zinc-500 focus:border-primaryds focus:outline-none focus-visible:ring-2 focus-visible:ring-primaryds aria-[invalid=true]:border-red-400'

function formToRecord(form: HTMLFormElement): Record<string, string> {
  const raw: Record<string, string> = {}
  for (const [key, value] of new FormData(form).entries()) {
    if (typeof value === 'string') raw[key] = value
  }
  return raw
}

function focusFirstError(form: HTMLFormElement | null, errs: QuoteErrors) {
  const first = QUOTE_FIELDS.find(f => errs[f])
  if (!first) return
  const el = form?.elements.namedItem(first)
  if (el instanceof HTMLElement) el.focus()
}

export default function QuoteForm({
  lang,
  page,
  defaultService,
  services,
  dict,
  whatsappNumber,
  privacyHref,
}: Props) {
  const [state, formAction, pending] = useActionState(submitQuote, INITIAL)
  const [errors, setErrors] = useState<QuoteErrors>({})
  // Marcado só no cliente: a página é estática, então um valor do build
  // invalidaria a checagem de 3 segundos
  const [startedAt, setStartedAt] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  const leadTracked = useRef(false)

  useEffect(() => {
    setStartedAt(String(Date.now()))
  }, [])

  useEffect(() => {
    if (state.status === 'success') {
      if (!leadTracked.current) {
        leadTracked.current = true
        trackMetaEvent('Lead')
      }
      successRef.current?.focus()
    } else if (state.status === 'invalid' && state.errors) {
      setErrors(state.errors)
      focusFirstError(formRef.current, state.errors)
    }
  }, [state])

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const result = validateQuote(formToRecord(form))
    if (!result.ok && Object.keys(result.errors).length > 0) {
      setErrors(result.errors)
      focusFirstError(form, result.errors)
      return
    }
    setErrors({})
    const data = new FormData(form)
    startTransition(() => formAction(data))
  }

  function clearError(name: string) {
    if (name in errors) {
      setErrors(prev => {
        const next = { ...prev }
        delete next[name as QuoteField]
        return next
      })
    }
  }

  if (state.status === 'success') {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        className="flex flex-col justify-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-8 focus:outline-none focus-visible:ring-2 focus-visible:ring-primaryds"
      >
        <p className="font-movatif text-2xl uppercase">
          {dict.successTitle}
        </p>
        <p className="text-zinc-300">{dict.successText}</p>
      </div>
    )
  }

  const describedBy = (field: QuoteField, hint?: string) =>
    [hint, errors[field] ? `quote-${field}-error` : undefined]
      .filter(Boolean)
      .join(' ') || undefined

  const fieldError = (field: QuoteField) =>
    errors[field] ? (
      <p id={`quote-${field}-error`} className="mt-2 text-sm text-red-300">
        {dict.errors[errors[field]]}
      </p>
    ) : null

  // `invalid` sem erro de campo só ocorre com campos ocultos adulterados
  const invalidWithoutField =
    state.status === 'invalid' && Object.keys(state.errors ?? {}).length === 0
  const statusMessage =
    state.status === 'error' ||
    state.status === 'rate_limited' ||
    state.status === 'disabled'
      ? dict.status[state.status]
      : invalidWithoutField
        ? dict.status.error
        : null

  const [noticeBefore, noticeAfter] = dict.privacyNotice.split('{link}')

  return (
    <form
      ref={formRef}
      // Sem JS (ou antes da hidratação) um envio nativo nunca pode ser GET:
      // os dados pessoais iriam para a URL, logs e histórico
      method="post"
      onSubmit={handleSubmit}
      onChange={e => clearError((e.target as HTMLInputElement).name)}
      noValidate
      aria-label={dict.title}
      className="flex flex-col gap-5"
    >
      <input type="hidden" name="lang" value={lang} />
      <input type="hidden" name="page" value={page} />
      <input type="hidden" name="startedAt" value={startedAt} />

      {/* Honeypot: fora da tela e escondido de leitores de tela e do Tab */}
      <div
        aria-hidden="true"
        className="absolute -left-[9999px] h-px w-px overflow-hidden"
      >
        <label htmlFor="quote-website">{dict.honeypot}</label>
        <input
          id="quote-website"
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          defaultValue=""
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="quote-name" className="mb-2 block text-sm">
            {dict.name}
          </label>
          <input
            id="quote-name"
            name="name"
            type="text"
            autoComplete="name"
            maxLength={QUOTE_LIMITS.name.max}
            aria-required="true"
            aria-invalid={errors.name ? true : undefined}
            aria-describedby={describedBy('name')}
            className={inputClass}
          />
          {fieldError('name')}
        </div>

        <div>
          <label htmlFor="quote-email" className="mb-2 block text-sm">
            {dict.email}
          </label>
          <input
            id="quote-email"
            name="email"
            type="email"
            autoComplete="email"
            maxLength={QUOTE_LIMITS.email.max}
            aria-required="true"
            aria-invalid={errors.email ? true : undefined}
            aria-describedby={describedBy('email')}
            className={inputClass}
          />
          {fieldError('email')}
        </div>

        <div>
          <label htmlFor="quote-whatsapp" className="mb-2 block text-sm">
            {dict.whatsapp}{' '}
            <span className="text-zinc-400">{dict.optional}</span>
          </label>
          <input
            id="quote-whatsapp"
            name="whatsapp"
            type="tel"
            autoComplete="tel"
            maxLength={QUOTE_LIMITS.whatsapp.max}
            aria-invalid={errors.whatsapp ? true : undefined}
            aria-describedby={describedBy('whatsapp')}
            className={inputClass}
          />
          {fieldError('whatsapp')}
        </div>

        <div>
          <label htmlFor="quote-service" className="mb-2 block text-sm">
            {dict.service}
          </label>
          <select
            id="quote-service"
            name="service"
            defaultValue={defaultService}
            aria-required="true"
            aria-invalid={errors.service ? true : undefined}
            aria-describedby={describedBy('service')}
            className={inputClass}
          >
            {services.map(s => (
              <option key={s.id} value={s.id} className="text-black">
                {s.name}
              </option>
            ))}
            <option value="unsure" className="text-black">
              {dict.serviceUnsure}
            </option>
          </select>
          {fieldError('service')}
        </div>
      </div>

      <div>
        <label htmlFor="quote-budget" className="mb-2 block text-sm">
          {dict.budget} <span className="text-zinc-400">{dict.optional}</span>
        </label>
        <select
          id="quote-budget"
          name="budget"
          defaultValue=""
          aria-invalid={errors.budget ? true : undefined}
          aria-describedby={describedBy('budget')}
          className={inputClass}
        >
          <option value="" className="text-black">
            {dict.budgetPlaceholder}
          </option>
          {BUDGET_OPTIONS.map(b => (
            <option key={b} value={b} className="text-black">
              {dict.budgetOptions[b]}
            </option>
          ))}
        </select>
        {fieldError('budget')}
      </div>

      <div>
        <label htmlFor="quote-message" className="mb-2 block text-sm">
          {dict.message}
        </label>
        <textarea
          id="quote-message"
          name="message"
          rows={5}
          maxLength={QUOTE_LIMITS.message.max}
          aria-required="true"
          aria-invalid={errors.message ? true : undefined}
          aria-describedby={describedBy('message', 'quote-message-hint')}
          className={inputClass}
        />
        <p id="quote-message-hint" className="mt-2 text-sm text-zinc-400">
          {dict.messageHint}
        </p>
        {fieldError('message')}
      </div>

      <div aria-live="polite">
        {Object.keys(errors).length > 0 && (
          <p className="text-sm text-red-300">{dict.status.invalid}</p>
        )}
        {statusMessage && (
          <p role="alert" className="text-sm text-red-300">
            {statusMessage}{' '}
            <a href={WHATSAPP_URL} className="underline" target="_blank" rel="noopener noreferrer">
              {whatsappNumber}
            </a>{' '}
            ·{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="underline">
              {CONTACT_EMAIL}
            </a>
          </p>
        )}
      </div>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-zinc-400 sm:max-w-xs">
          {noticeBefore}
          <Link href={privacyHref} className="underline hover:text-white">
            {dict.privacyLink}
          </Link>
          {noticeAfter}
        </p>
        <button
          type="submit"
          // Desabilitado até a montagem: bloqueia também o envio pelo Enter
          disabled={pending || !startedAt}
          aria-disabled={pending || !startedAt}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-white px-6 py-3 font-medium text-[#171718] transition-colors hover:bg-zinc-200 disabled:cursor-wait disabled:opacity-60"
        >
          {pending ? dict.submitting : dict.submit}
        </button>
      </div>
    </form>
  )
}
