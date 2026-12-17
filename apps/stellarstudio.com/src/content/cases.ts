// Textos-base pendentes de revisão do dono (rascunho a partir dos repositórios dos projetos).
// Imagens da Hook Asaas usam dados fictícios. Sem resultados numéricos até o cliente confirmar.
import type { Case } from './types'
import type { Lang } from '@/lib/i18n'
import { CASE_SLUGS } from '@/lib/slugs'

const IMG = '/images/cases'
const noResults = { 'pt-BR': [], en: [] }

export const CASES: Case[] = [
  {
    id: 'lumi-care',
    slug: CASE_SLUGS['lumi-care'],
    placeholder: false,
    featured: true,
    order: 1,
    client: { 'pt-BR': 'Lumi Care', en: 'Lumi Care' },
    title: {
      'pt-BR': 'Do Instagram a um site completo para uma corretora de seguros',
      en: 'From Instagram to a complete website for an insurance broker',
    },
    excerpt: {
      'pt-BR': 'Site com cotação online, blog e páginas por especialidade para a Lumi Care, corretora de Brasília.',
      en: 'A website with online quotes, a blog and specialty pages for Lumi Care, a broker in Brasília.',
    },
    cover: `${IMG}/lumi-care/capa.webp`,
    gradient: ['#1F4E73', '#0A1628'],
    services: ['site-institucional'],
    challenge: {
      'pt-BR':
        'A Lumi Care é uma corretora de seguros de Brasília especializada em seguro de responsabilidade civil para médicos e dentistas, além de planos de saúde e seguros em geral. A presença digital da marca se resumia ao Instagram e a um link encurtado, e a primeira página que criamos em 2023, ainda com o nome Essenseg, já não dava conta de explicar produtos técnicos nem de levar o visitante até um pedido de cotação.',
      en: 'Lumi Care is an insurance broker in Brasília specialized in professional liability insurance for doctors and dentists, as well as health plans and general insurance. Its online presence came down to Instagram and a short link, and the first page we built in 2023, still under the Essenseg name, could no longer explain technical products or lead visitors to a quote request.',
    },
    solution: {
      'pt-BR':
        'Criamos um site com mais de 20 páginas organizadas por público: responsabilidade civil para médicos e dentistas, planos de saúde e odontológicos, seguros de vida, auto, residencial e viagem, e um blog com artigos. A cotação acontece em um formulário de quatro etapas que leva cerca de um minuto, com proteção contra spam e a opção de seguir pelo WhatsApp. Cookies e mapas só carregam com o consentimento do visitante, e as páginas passam por testes automáticos de acessibilidade no computador e no celular.',
      en: 'We built a website with more than 20 pages organized by audience: professional liability for doctors and dentists, health and dental plans, life, car, home and travel insurance, plus a blog. Quotes happen in a four-step form that takes about a minute, with spam protection and the option to continue on WhatsApp. Cookies and maps only load with the visitor’s consent, and every page goes through automated accessibility tests on desktop and mobile.',
    },
    gallery: [
      {
        src: `${IMG}/lumi-care/rc-profissional.webp`,
        alt: {
          'pt-BR': 'Página de seguro de responsabilidade civil para médicos, com título grande sobre foto de uma médica',
          en: 'Professional liability insurance page for doctors, with a large headline over a photo of a doctor',
        },
      },
      {
        src: `${IMG}/lumi-care/cotacao.webp`,
        alt: {
          'pt-BR': 'Página de cotação com o primeiro passo do formulário em quatro etapas',
          en: 'Quote page showing the first step of the four-step form',
        },
      },
      {
        src: `${IMG}/lumi-care/conteudo.webp`,
        alt: {
          'pt-BR': 'Blog da Lumi Care com artigos filtrados por saúde, seguros e campanhas',
          en: 'Lumi Care blog with articles filtered by health, insurance and campaigns',
        },
      },
      {
        src: `${IMG}/lumi-care/mobile.webp`,
        alt: {
          'pt-BR': 'Duas telas de celular: a página inicial e o formulário de cotação',
          en: 'Two phone screens: the home page and the quote form',
        },
      },
    ],
    results: noResults,
    seo: {
      'pt-BR': {
        title: 'Case Lumi Care: site para corretora | Stellar Studio',
        description:
          'Como criamos o site da Lumi Care, corretora de seguros de Brasília, com cotação online em quatro etapas, blog e páginas por especialidade.',
      },
      en: {
        title: 'Lumi Care case: insurance broker website | Stellar Studio',
        description:
          'How we built the website for Lumi Care, an insurance broker in Brasília, with a four-step online quote, a blog and specialty pages.',
      },
    },
  },
  {
    id: 'hook-asaas',
    slug: CASE_SLUGS['hook-asaas'],
    placeholder: false,
    featured: true,
    order: 2,
    client: { 'pt-BR': 'Hook Asaas', en: 'Hook Asaas' },
    title: {
      'pt-BR': 'Painel para revendas acompanharem os pagamentos do Asaas',
      en: 'A dashboard for resellers to track their Asaas payments',
    },
    excerpt: {
      'pt-BR': 'Plataforma que recebe os avisos de pagamento do Asaas e mostra vendas e faturamento de cada revenda.',
      en: 'A platform that receives Asaas payment notifications and shows each reseller’s sales and revenue.',
    },
    cover: `${IMG}/hook-asaas/capa.webp`,
    gradient: ['#8A3F22', '#1E1410'],
    services: ['sistema-web'],
    challenge: {
      'pt-BR':
        'Revendas que vendem produtos digitais cobrados pelo Asaas precisavam acompanhar os próprios pagamentos sem planilhas e sem acesso à conta principal. Cada revenda tem vários produtos, e cada aviso de pagamento precisa chegar à revenda certa, sem se perder e sem ser contado duas vezes.',
      en: 'Resellers of digital products billed through Asaas needed to follow their own payments without spreadsheets and without access to the main account. Each reseller has several products, and every payment notice has to reach the right reseller without getting lost or being counted twice.',
    },
    solution: {
      'pt-BR':
        'Desenvolvemos uma plataforma com duas áreas: a administração cadastra as revendas, e cada revenda cadastra seus produtos e recebe uma chave exclusiva para cada um. Os avisos do Asaas entram em uma fila com novas tentativas automáticas, cada evento é registrado uma única vez e pode ser reprocessado. No painel, a revenda vê clientes e vendas do dia, o faturamento do mês e o detalhe de cada pagamento, em português ou inglês, no tema claro ou escuro.',
      en: 'We built a platform with two areas: administrators register resellers, and each reseller registers its products and gets a unique key for each one. Asaas notices go into a queue with automatic retries, every event is stored exactly once and can be reprocessed. On the dashboard, resellers see today’s customers and sales, the month’s revenue and the details of each payment, in Portuguese or English, in light or dark mode.',
    },
    gallery: [
      {
        src: `${IMG}/hook-asaas/dashboard-escuro.webp`,
        alt: {
          'pt-BR': 'Painel no tema escuro com gráfico de clientes do dia e barras de faturamento do mês (dados fictícios)',
          en: 'Dark mode dashboard with a chart of today’s customers and monthly revenue bars (sample data)',
        },
      },
      {
        src: `${IMG}/hook-asaas/webhooks.webp`,
        alt: {
          'pt-BR': 'Lista de avisos de pagamento com evento, status, produto e data (dados fictícios)',
          en: 'List of payment notices with event, status, product and date (sample data)',
        },
      },
      {
        src: `${IMG}/hook-asaas/detalhe-webhook.webp`,
        alt: {
          'pt-BR': 'Janela com o detalhe de um aviso de pagamento e o conteúdo recebido (dados fictícios)',
          en: 'Window with the details of a payment notice and the received content (sample data)',
        },
      },
      {
        src: `${IMG}/hook-asaas/produtos.webp`,
        alt: {
          'pt-BR': 'Tela de produtos da revenda, cada um com sua chave exclusiva e status (dados fictícios)',
          en: 'Reseller products screen, each with its own key and status (sample data)',
        },
      },
    ],
    results: noResults,
    seo: {
      'pt-BR': {
        title: 'Case Hook Asaas: painel de pagamentos | Stellar Studio',
        description:
          'Como desenvolvemos uma plataforma que recebe os avisos de pagamento do Asaas e mostra vendas e faturamento para cada revenda.',
      },
      en: {
        title: 'Hook Asaas case: payments dashboard | Stellar Studio',
        description:
          'How we built a platform that receives Asaas payment notifications and shows sales and revenue for each reseller.',
      },
    },
  },
  {
    id: 'pathway',
    slug: CASE_SLUGS.pathway,
    placeholder: false,
    featured: true,
    order: 3,
    client: { 'pt-BR': 'Pathway (projeto autoral)', en: 'Pathway (in-house project)' },
    title: {
      'pt-BR': 'Landing page para um aplicativo de finanças pessoais',
      en: 'A landing page for a personal finance app',
    },
    excerpt: {
      'pt-BR': 'Conceito nosso: uma página clara para quem quer organizar metas, ganhos e gastos.',
      en: 'Our own concept: a clear page for people who want to organize goals, income and expenses.',
    },
    cover: `${IMG}/pathway/capa.webp`,
    gradient: ['#F3D28E', '#D9A24E'],
    services: ['landing-page'],
    challenge: {
      'pt-BR':
        'Pathway é um conceito de aplicativo de finanças pessoais criado pela Stellar. O desafio era apresentar um produto financeiro de um jeito leve e confiável, explicar em poucos segundos o que ele faz e convidar a pessoa a experimentar.',
      en: 'Pathway is a personal finance app concept created by Stellar. The challenge was to present a financial product in a light, trustworthy way, explain what it does in a few seconds and invite people to try it.',
    },
    solution: {
      'pt-BR':
        'Desenhamos e desenvolvemos uma landing page com chamada principal direta, demonstração do produto, recursos, planos de preço e perguntas frequentes, com tema claro e escuro e animações sutis. A página está publicada e funciona bem no computador e no celular.',
      en: 'We designed and built a landing page with a direct headline, a product preview, features, pricing plans and FAQs, with light and dark modes and subtle animations. The page is live and works well on desktop and mobile.',
    },
    gallery: [
      {
        src: `${IMG}/pathway/precos.webp`,
        alt: {
          'pt-BR': 'Seção de preços com plano mensal e anual em cartões coloridos',
          en: 'Pricing section with monthly and yearly plans on colored cards',
        },
      },
      {
        src: `${IMG}/pathway/chamada.webp`,
        alt: {
          'pt-BR': 'Chamada final em bloco dourado com o botão “Comece hoje”',
          en: 'Final call to action on a golden block with a “Start today” button',
        },
      },
    ],
    results: noResults,
    seo: {
      'pt-BR': {
        title: 'Case Pathway: landing page de finanças | Stellar Studio',
        description:
          'Landing page que criamos para o Pathway, nosso conceito de aplicativo de finanças pessoais: metas, ganhos e gastos em um só lugar.',
      },
      en: {
        title: 'Pathway case: finance landing page | Stellar Studio',
        description:
          'The landing page we created for Pathway, our personal finance app concept: goals, income and expenses in one place.',
      },
    },
  },
]

export function getCase(id: string): Case {
  const found = CASES.find(c => c.id === id)
  if (!found) throw new Error(`Case not found: ${id}`)
  return found
}

export function getCaseBySlug(lang: Lang, slug: string): Case | undefined {
  return CASES.find(c => c.slug[lang] === slug)
}

export function getFeaturedCases(): Case[] {
  return CASES.filter(c => c.featured).sort((a, b) => a.order - b.order)
}

export function hasPublishedCases(): boolean {
  return CASES.some(c => !c.placeholder)
}
