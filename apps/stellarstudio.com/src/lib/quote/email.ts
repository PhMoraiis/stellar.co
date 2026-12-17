import { getService } from '@/content/services'
import type { Budget, QuoteData } from '@/lib/quote/schema'

// E-mail interno para a equipe: rótulos sempre em pt-BR.
const BUDGET_LABELS: Record<Budget, string> = {
  'ate-1k': 'Até R$ 1 mil',
  '1k-5k': 'R$ 1–5 mil',
  '5k-15k': 'R$ 5–15 mil',
  '15k-mais': 'Acima de R$ 15 mil',
  'nao-sei': 'Não sei',
}

const EMPTY = '—'

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function serviceName(data: QuoteData): string {
  return data.service === 'unsure'
    ? 'Não sei ainda'
    : getService(data.service).name['pt-BR']
}

export function buildQuoteEmail(data: QuoteData): {
  subject: string
  text: string
  html: string
} {
  const service = serviceName(data)
  // Quebras de linha no nome não podem ir para o assunto
  const subjectName = data.name.replace(/\s+/g, ' ')

  const rows: [string, string][] = [
    ['Nome', data.name],
    ['E-mail', data.email],
    ['WhatsApp', data.whatsapp ?? EMPTY],
    ['Serviço', service],
    ['Orçamento', data.budget ? BUDGET_LABELS[data.budget] : EMPTY],
    ['Idioma', data.lang],
    ['Página', data.page],
  ]

  const message = data.message.replace(/\r\n?/g, '\n')

  const text = [
    ...rows.map(([label, value]) => `${label}: ${value}`),
    '',
    'Mensagem:',
    message,
  ].join('\n')

  const htmlRows = rows
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:4px 12px 4px 0">${escapeHtml(label)}</th><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`
    )
    .join('')

  const html = [
    '<div style="font-family:Arial,sans-serif;font-size:14px;color:#171718">',
    '<h1 style="font-size:18px">Novo pedido de orçamento</h1>',
    `<table cellpadding="0" cellspacing="0">${htmlRows}</table>`,
    '<h2 style="font-size:16px;margin-top:16px">Mensagem</h2>',
    `<p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    '</div>',
  ].join('')

  return {
    subject: `Orçamento: ${service} — ${subjectName}`,
    text,
    html,
  }
}
