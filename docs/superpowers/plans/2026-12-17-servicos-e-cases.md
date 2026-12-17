# Serviços e Cases — Plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Criar seções de Serviços e Cases na home, páginas gerais com efeito de folhas empilhadas, páginas individuais de serviço e de case, formulário de orçamento por e-mail (Resend) atrás de uma configuração, política de privacidade e menu mobile, em pt-BR e en.

**Architecture:**
- Conteúdo em arquivos TypeScript tipados (`src/content/`), um módulo de rotas que traduz segmentos e slugs por idioma (`src/lib/routes.ts`) e duas rotas dinâmicas (`app/[lang]/[section]` e `app/[lang]/[section]/[slug]`), todas geradas estáticas com `dynamicParams = false`.
- O formulário usa uma Server Action fina sobre funções puras (validação, anti-spam, montagem do e-mail, envio via `fetch` à API do Resend).
- A configuração `PRIVACY_POLICY_REVIEWED` é inlinada no build e liga formulário, página de privacidade e links juntos.

**Tech Stack:** Next.js 15.5 (App Router), React 19, TypeScript, Tailwind 4, `motion`, Lenis, `vaul`, Radix/shadcn, Biome. Testes novos: Vitest (unitário) e Playwright Test (e2e contra `next start`).

**Spec:** `docs/superpowers/specs/2026-12-16-servicos-e-cases-design.md` (leia junto com este plano).

## Global Constraints

- App: `apps/stellarstudio.com`. Todos os caminhos abaixo são relativos a essa pasta, salvo quando começam com `docs/`.
- Idiomas: exatamente `'pt-BR'` e `'en'`. Todo texto novo nos dois.
- Segmentos traduzidos:

  | Seção | pt-BR | en |
  |---|---|---|
  | services | `servicos` | `services` |
  | cases | `cases` | `cases` |
  | privacy | `privacidade` | `privacy` |

- Nenhum preço em páginas novas, seções, folhas ou JSON-LD. Serviços mostram "Sob consulta" / "Custom quote".
- Placeholders de case:
  - `client` = "Case em breve" / "Case coming soon";
  - sem nomes de clientes, números ou depoimentos;
  - `noindex, follow`;
  - fora do sitemap.
- Página geral de cases: `noindex` e fora do sitemap enquanto todos os cases forem placeholder.
- Contatos:
  - WhatsApp `+55 61 99289-8846` → `https://wa.me/5561992898846`;
  - e-mail `hello@stellarbr.studio`;
  - Cal.com: `data-cal-namespace="30min"`, `data-cal-link="stellar-studio/30min"`, `data-cal-config='{"layout":"month_view"}'`.
- `PRIVACY_POLICY_REVIEWED`:
  - só vale `'true'` para ligar;
  - padrão desligado;
  - exposta ao build por `env` em `next.config.ts`.
- Resend:
  - `POST https://api.resend.com/emails` com `Authorization: Bearer ${RESEND_API_KEY}`;
  - `from` padrão `Site Stellar <site@stellarbr.studio>` (`CONTACT_FROM_EMAIL`);
  - `to` padrão `hello@stellarbr.studio` (`CONTACT_TO_EMAIL`);
  - `reply_to` = e-mail do lead;
  - assunto `Orçamento: {nome do serviço em pt-BR} — {nome}`.
- Nunca logar dados pessoais nem a chave. Logs só com `console.error`/`console.warn`.
- Sem novas bibliotecas de animação ou de formulário. Novas dependências permitidas: `vitest` e `@playwright/test` (dev).
- Visual:
  - Movatif caixa-alta nos títulos com ponto laranja (`text-primaryds`);
  - Inter no texto corrido;
  - cores `--background`, `#171718`, `primaryds`, `secondaryds`.
- Um único `h1` por página. Seções em `h2`, itens em `h3`.
- Comandos de verificação rodam em `apps/stellarstudio.com`:
  - `pnpm lint`
  - `pnpm exec tsc --noEmit`
  - `pnpm test`
  - `pnpm exec next build`
  - `pnpm test:e2e`
- Commits terminam com a linha `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`. Peça autorização ao dono antes do primeiro commit da execução.

## Review Focus

1. **Troca de idioma numa página interna** (`/pt-BR/servicos/site-institucional` → en) deve ir para `/en/services/institutional-website`, não para `/en/servicos/...` (404). Também deve preservar âncora (`/pt-BR#pricing` → `/en#pricing`). Teste na Task 3 (`translatePath`) e na Task 10 (e2e).
2. **Formulário em produção com a configuração ligada mas sem `RESEND_API_KEY`** deve mostrar erro, não fingir sucesso; o "sucesso simulado" vale só fora de produção. Teste na Task 5.
3. **Usuário legítimo que preenche muito rápido** (autopreenchimento, menos de 3 s) recebe "sucesso" sem envio. É o comportamento do spec. Mas um `startedAt` ausente ou inválido também conta como spam, e isso precisa estar coberto para não virar erro 500. Teste na Task 5.
4. **Mensagem com HTML/scripts ou quebras de linha** (`<script>`, `&`, `\n`) deve chegar escapada no HTML do e-mail e legível no texto. Teste na Task 5.
5. **Slug desconhecido, segmento do idioma errado ou privacidade com a configuração desligada** devem responder 404, nunca uma página vazia com 200. Teste na Task 4 (e2e).

---

## Antes de começar

- [ ] As mudanças anteriores desta conversa (Lighthouse/SEO, og-image, WhatsApp) ainda não foram commitadas. Pergunte ao dono se pode commitá-las em `main` como um commit separado antes de criar a branch.
- [ ] Criar a branch: `git switch -c feat/servicos-e-cases`

---

### Task 1: Infraestrutura de testes, idiomas e correções de base

**Files:**
- Create: `vitest.config.ts`, `playwright.config.ts`, `src/lib/i18n.ts`, `src/lib/i18n.test.ts`, `src/dictionaries/dictionaries.test.ts`, `src/test/empty.ts`
- Modify: `package.json` (scripts `test`, `test:e2e`, `test:e2e:privacy`), `src/app/dictionaries.ts`, `next.config.ts`, `src/hooks/useDictionary.ts`
- Create: `src/hooks/useLang.ts`

**Interfaces:**
- Produces:
  - `LANGS: readonly ['pt-BR', 'en']`
  - `type Lang = 'pt-BR' | 'en'`
  - `isLang(v: unknown): v is Lang`
  - `useLang(): Lang` (client, a partir de `useParams().lang`, padrão `'pt-BR'`)
  - `getDictionary(lang: Lang): Promise<Dictionary>` (servidor)
  - `type Dictionary = typeof import('../dictionaries/pt.json')`

- [ ] **Step 1: Instalar dependências.** Rodar `pnpm --filter stellarstudio.com add -D vitest @playwright/test`, depois `pnpm exec playwright install chromium`.
- [ ] **Step 2: Configurar o Vitest.** `vitest.config.ts`:
  - `environment: 'node'`;
  - `include: ['src/**/*.test.ts', 'src/**/*.test.tsx']`;
  - `resolve.alias`: `'@'` → `./src` e `'server-only'` → `./src/test/empty.ts` (arquivo vazio, para o import não lançar erro fora do React Server).
- [ ] **Step 3: Configurar o Playwright.** `playwright.config.ts`:
  - `testDir: 'e2e'`, `baseURL: 'http://localhost:3200'`, um projeto Chromium desktop e um `Pixel 7`;
  - `webServer.command`: `pnpm exec next build && pnpm exec next start -p 3200`, com `timeout: 300_000` e `reuseExistingServer: false`;
  - `grepInvert: /@privacy-on/` quando `process.env.PRIVACY_POLICY_REVIEWED !== 'true'`, e `grep: /@privacy-on/` quando for `'true'`.
- [ ] **Step 4: Scripts no `package.json`.**
  - `"test": "vitest run"`
  - `"test:e2e": "playwright test"`
  - `"test:e2e:privacy": "PRIVACY_POLICY_REVIEWED=true playwright test"`
- [ ] **Step 5: Escrever os testes que falham.**

```ts
// src/lib/i18n.test.ts
import { describe, expect, it } from 'vitest'
import { isLang, LANGS } from '@/lib/i18n'
import { getDictionary } from '@/app/dictionaries'

describe('i18n', () => {
  it('aceita só pt-BR e en', () => {
    expect(LANGS).toEqual(['pt-BR', 'en'])
    expect(isLang('pt-BR')).toBe(true)
    expect(isLang('pt')).toBe(false)
  })
  it('getDictionary devolve o idioma certo', async () => {
    expect((await getDictionary('en')).hero.badge).not.toBe((await getDictionary('pt-BR')).hero.badge)
  })
})

// src/dictionaries/dictionaries.test.ts — paridade de chaves (roda em todas as tasks seguintes)
import pt from './pt.json'
import en from './en.json'
const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) => (v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]))
it('pt.json e en.json têm as mesmas chaves', () => expect(keys(en).sort()).toEqual(keys(pt).sort()))
```

- [ ] **Step 6: Rodar e ver falhar.** `pnpm test`. Esperado: FAIL em `@/lib/i18n` (inexistente) e no teste do `getDictionary('en')`.
- [ ] **Step 7: Implementar.**
  - `src/lib/i18n.ts` (`LANGS`, `Lang`, `isLang`).
  - `src/app/dictionaries.ts`: mapa `Record<Lang, () => Promise<Dictionary>>`, com `en` importando `en.json`.
  - `src/hooks/useLang.ts`.
  - `useDictionary` passa a usar `useLang`.
  - `next.config.ts`: `compiler.removeConsole: process.env.NODE_ENV === 'production' ? { exclude: ['error', 'warn'] } : false` e `env: { PRIVACY_POLICY_REVIEWED: process.env.PRIVACY_POLICY_REVIEWED ?? 'false' }`.
- [ ] **Step 8: Rodar e ver passar.** `pnpm test`. Esperado: PASS. Depois `pnpm lint && pnpm exec tsc --noEmit`, sem erros.
- [ ] **Step 9: Commit.** `chore: add vitest/playwright, fix server dictionaries and keep error logs in production`

---

### Task 2: Conteúdo tipado (serviços e cases)

**Files:**
- Create: `src/content/types.ts`, `src/content/services.ts`, `src/content/cases.ts`, `src/content/content.test.ts`

**Interfaces:**
- Consumes: `Lang` (Task 1).
- Produces:
  - `type Localized<T> = Record<Lang, T>`
  - `type ServiceId = 'landing-page' | 'site-institucional' | 'sistema-web' | 'social-media' | 'branding' | 'ux-ui'`
  - `type Service`, `type Case`: exatamente como no spec, com `icon: string` (nome de ícone `lucide-react`) e sem campo de preço.
  - `SERVICES: Service[]` (ordenado por `order`)
  - `getService(id: ServiceId): Service`
  - `getServiceBySlug(lang: Lang, slug: string): Service | undefined`
  - `getFeaturedServices(): Service[]`
  - `CASES: Case[]`
  - `getCase(id: string): Case`
  - `getCaseBySlug(lang: Lang, slug: string): Case | undefined`
  - `getFeaturedCases(): Case[]`
  - `hasPublishedCases(): boolean`
  - `HIRING_STEPS: Localized<{ title: string; text: string }[]>` (padrão de 4 passos: Conversa, Proposta, Produção, Entrega; os serviços usam por padrão)

**Valores fixados:**

| id | order | featured | slug pt-BR | slug en | icon | deadline pt / en |
|---|---|---|---|---|---|---|
| landing-page | 1 | sim | `landing-page` | `landing-page` | `PanelsTopLeft` | "Entrega em 7 a 10 dias" / "Delivered in 7 to 10 days" |
| site-institucional | 2 | sim | `site-institucional` | `institutional-website` | `Globe` | "Entrega em 14 a 21 dias" / "Delivered in 14 to 21 days" |
| sistema-web | 3 | sim | `sistema-web` | `web-system` | `LayoutDashboard` | "Prazo negociado" / "Timeline agreed per project" |
| social-media | 4 | não | `social-media` | `social-media` | `Clapperboard` | "Contrato mínimo de 3 meses" / "3-month minimum contract" |
| branding | 5 | não | `branding` | `branding` | `Sparkles` | — |
| ux-ui | 6 | não | `design-de-produto-ux-ui` | `product-design-ux-ui` | `Figma` | — |

**Cases:**
- 3 entradas: `id` `case-1..3`, slugs `em-breve-1..3` (pt-BR) e `coming-soon-1..3` (en);
- `placeholder: true`, `featured: true`;
- `client` "Case em breve" / "Case coming soon";
- `gradient` respectivamente `['#E8642B', '#3A1A0E']`, `['#2A2A2D', '#0F0F10']`, `['#D9C3A5', '#6B5440']`;
- `services` respectivamente `['site-institucional']`, `['sistema-web']`, `['branding']`;
- listas vazias para `gallery` e `results`.

**Textos-base:**
- Usar só fatos do spec e do site de ofertas (`apps/ofertas.stellarstudio.com/src/components/landing-page.tsx`, arrays `sitePlans` e `socialMonthlyPlans`, sem os preços) e do FAQ em `src/dictionaries/pt.json` (`faq.a1`–`a7`: prazos típicos de 1 a 3 meses, suporte pós-lançamento, rede de especialistas).
- Branding e UX/UI só com o que o FAQ e a calculadora (`pricing.*`) dizem.
- Comentário no topo de `services.ts` e de `cases.ts`: "Textos-base pendentes de revisão do dono."

- [ ] **Step 1: Escrever o teste que falha** (`src/content/content.test.ts`). Asserções:
  - `SERVICES.map(s => s.id)` igual a `['landing-page','site-institucional','sistema-web','social-media','branding','ux-ui']`;
  - `getFeaturedServices().map(s => s.id)` igual a `['landing-page','site-institucional','sistema-web']`;
  - slugs únicos por idioma em serviços e em cases;
  - `getServiceBySlug('en','institutional-website')?.id === 'site-institucional'` e `getServiceBySlug('en','site-institucional') === undefined`;
  - toda string `Localized` (recursivo) não vazia nos dois idiomas;
  - nenhum texto de serviço contém `/R\$|\d+[.,]\d{2}/`;
  - todo case com `placeholder` tem `client` igual ao valor fixado e `results`/`gallery` vazios;
  - todo `Case.services` existe em `SERVICES`;
  - `getFeaturedCases()` tem 3 itens;
  - `hasPublishedCases() === false`.
- [ ] **Step 2: Rodar.** `pnpm test src/content`. Esperado: FAIL (módulos inexistentes).
- [ ] **Step 3: Implementar** os três arquivos com os valores acima.
- [ ] **Step 4: Rodar.** `pnpm test`. Esperado: PASS.
- [ ] **Step 5: Commit.** `feat: add typed services and cases content`

---

### Task 3: Rotas traduzidas e configuração de privacidade

**Files:**
- Create: `src/lib/routes.ts`, `src/lib/routes.test.ts`, `src/lib/flags.ts`

**Interfaces:**
- Consumes: `Lang`, `getService`, `getServiceBySlug`, `getCase`, `getCaseBySlug` (Tasks 1 e 2).
- Produces:
  - `type SectionId = 'services' | 'cases' | 'privacy'`
  - `SECTION_SEGMENTS: Record<SectionId, Record<Lang, string>>`
  - `sectionFromSegment(lang: Lang, segment: string): SectionId | null`
  - `homePath(lang: Lang, anchor?: string): string` (`'/pt-BR'` ou `'/pt-BR#pricing'`)
  - `sectionPath(lang: Lang, section: SectionId): string`
  - `servicePath(lang: Lang, id: ServiceId): string`
  - `casePath(lang: Lang, id: string): string`
  - `localizedPaths(target: { section?: SectionId; serviceId?: ServiceId; caseId?: string }): Record<Lang, string>`
  - `translatePath(pathname: string, to: Lang): string`
  - `isPrivacyPolicyReviewed(): boolean` (em `flags.ts`: `process.env.PRIVACY_POLICY_REVIEWED === 'true'`)

- [ ] **Step 1: Escrever o teste que falha.**

```ts
expect(servicePath('en', 'site-institucional')).toBe('/en/services/institutional-website')
expect(sectionPath('pt-BR', 'privacy')).toBe('/pt-BR/privacidade')
expect(sectionFromSegment('en', 'servicos')).toBeNull()
expect(translatePath('/pt-BR/servicos/site-institucional', 'en')).toBe('/en/services/institutional-website')
expect(translatePath('/en/cases/coming-soon-2', 'pt-BR')).toBe('/pt-BR/cases/em-breve-2')
expect(translatePath('/pt-BR', 'en')).toBe('/en')
expect(translatePath('/pt-BR#pricing', 'en')).toBe('/en#pricing')
expect(translatePath('/pt-BR/servicos/nao-existe', 'en')).toBe('/en/services') // slug desconhecido cai na página geral
expect(translatePath('/pt-BR/qualquer', 'en')).toBe('/en')                     // segmento desconhecido cai na home
expect(localizedPaths({ serviceId: 'ux-ui' })).toEqual({ 'pt-BR': '/pt-BR/servicos/design-de-produto-ux-ui', en: '/en/services/product-design-ux-ui' })
```

  Também testar `isPrivacyPolicyReviewed()` com `vi.stubEnv('PRIVACY_POLICY_REVIEWED', 'true' | 'TRUE' | '')` → `true`, `false`, `false`.
- [ ] **Step 2: Rodar.** `pnpm test src/lib/routes`. Esperado: FAIL.
- [ ] **Step 3: Implementar** `routes.ts` e `flags.ts`.
- [ ] **Step 4: Rodar.** `pnpm test`. Esperado: PASS.
- [ ] **Step 5: Commit.** `feat: add localized route helpers and privacy flag`

---

### Task 4: Esqueleto das rotas, metadados, sitemap e `llms.txt`

**Files:**
- Create:
  - `src/app/[lang]/[section]/page.tsx`
  - `src/app/[lang]/[section]/[slug]/page.tsx`
  - `src/components/PageShell/index.tsx`
  - `src/components/JsonLd/index.tsx`
  - `src/components/Breadcrumbs/index.tsx`
  - `src/lib/metadata.ts`, `src/lib/metadata.test.ts`
  - `src/app/sitemap.test.ts`
  - `e2e/routes.spec.ts`
- Modify: `src/components/StructuredData/index.tsx` (usar o `JsonLd` exportado), `src/app/[lang]/page.tsx` (usar `PageShell`), `src/app/sitemap.ts`, `public/llms.txt`

**Interfaces:**
- Consumes: Tasks 1–3.
- Produces:
  - `PageShell({ children }: { children: ReactNode })`: renderiza `Header`, `<main>{children}</main>`, `Footer` e `ScrollToTop`.
  - `JsonLd({ data }: { data: object })`
  - `Breadcrumbs({ lang, items }: { lang: Lang; items: { name: string; href?: string }[] })`: `nav[aria-label]` com `ol`, último item com `aria-current="page"`, mais o JSON-LD `BreadcrumbList` com URLs absolutas `https://stellarbr.studio...`.
  - `buildPageMetadata(input: { lang: Lang; paths: Record<Lang, string>; title: string; description: string; noindex?: boolean }): Metadata`. Usa `title.absolute`, canonical `paths[lang]`, `alternates.languages` com `pt-BR`, `en` e `x-default` = `paths['pt-BR']`, `openGraph` (url, locale `pt_BR`/`en_US`, og-image do idioma `/images/og-image.jpg` ou `/images/og-image-en.jpg`) e `robots: { index: false, follow: true }` quando `noindex`.
  - As páginas `[section]` e `[section]/[slug]`:
    - exportam `dynamicParams = false`;
    - `generateStaticParams` gera serviços e cases nos dois idiomas, e privacidade só quando `isPrivacyPolicyReviewed()`;
    - nesta task renderizam só `PageShell`, `Breadcrumbs` e o `h1`. O conteúdo vem nas Tasks 6–8 e 11.

- [ ] **Step 1: Escrever os testes que falham.**
  - `metadata.test.ts`: para `paths` de `ux-ui` em `en`:
    - `alternates.canonical === '/en/services/product-design-ux-ui'`;
    - `alternates.languages['x-default'] === '/pt-BR/servicos/design-de-produto-ux-ui'`;
    - `openGraph.locale === 'en_US'`;
    - com `noindex: true`, `robots` igual a `{ index: false, follow: true }`.
  - `sitemap.test.ts`, chamando `sitemap()` com o env desligado:
    - contém `https://stellarbr.studio/pt-BR`, `/en`, `/pt-BR/servicos`, `/en/services` e as 6 páginas de serviço em pt-BR;
    - **não** contém nenhuma URL com `/cases` nem `/privacidade`;
    - com `vi.stubEnv('PRIVACY_POLICY_REVIEWED','true')`, contém `/pt-BR/privacidade`;
    - cada entrada interna tem `alternates.languages['x-default']` igual à URL pt-BR;
    - a home mantém `x-default` = `https://stellarbr.studio`.
  - `e2e/routes.spec.ts` (`request.get` e status):
    - **200:** `/pt-BR/servicos`, `/en/services`, `/pt-BR/servicos/site-institucional`, `/en/services/institutional-website`, `/pt-BR/cases`, `/en/cases/coming-soon-1`;
    - **404:** `/en/servicos`, `/pt-BR/services`, `/pt-BR/servicos/nao-existe`, `/en/cases/em-breve-1`, `/pt-BR/privacidade`;
    - **HTML de `/pt-BR/cases` e `/pt-BR/cases/em-breve-1`** (como Googlebot): contém `<meta name="robots" content="noindex, follow"`;
    - **HTML de `/pt-BR/servicos/site-institucional`:** não contém esse `noindex` e contém `hrefLang="x-default"`;
    - cada página tem exatamente um `<h1`;
    - teste `@privacy-on`: `/pt-BR/privacidade` e `/en/privacy` → 200.
  - `llms.txt` (vitest lendo o arquivo): contém `https://stellarbr.studio/pt-BR/servicos` e o `servicePath('pt-BR', id)` absoluto de cada serviço.
- [ ] **Step 2: Rodar e ver falhar.** `pnpm test`. Esperado: FAIL em metadata, sitemap e llms.
- [ ] **Step 3: Implementar** os helpers, componentes, páginas-esqueleto, `sitemap.ts` (via `localizedPaths`, `hasPublishedCases`, `isPrivacyPolicyReviewed`) e a seção "Serviços" no `llms.txt`.
- [ ] **Step 4: Verificar.** `pnpm test` (PASS); `pnpm test:e2e e2e/routes.spec.ts` (PASS); `pnpm test:e2e:privacy e2e/routes.spec.ts` (PASS no teste `@privacy-on`).
- [ ] **Step 5: Commit.** `feat: add localized service, case and privacy routes with metadata and sitemap`

---

### Task 5: Bloco de contato, formulário de orçamento e envio

**Files:**
- Create:
  - `src/lib/quote/schema.ts`, `src/lib/quote/schema.test.ts`
  - `src/lib/quote/email.ts`, `src/lib/quote/email.test.ts`
  - `src/lib/quote/rate-limit.ts`, `src/lib/quote/rate-limit.test.ts`
  - `src/lib/quote/handle.ts`, `src/lib/quote/handle.test.ts`
  - `src/app/actions/quote.ts`
  - `src/components/ContactBlock/index.tsx`, `src/components/ContactBlock/QuoteForm.tsx`
  - `.env.example`
  - `e2e/contact.spec.ts`
- Modify: `src/dictionaries/pt.json`, `src/dictionaries/en.json` (grupos `contact` e `quoteForm`)

**Interfaces:**
- Consumes: `Lang`, `ServiceId`, `SERVICES`, `getService`, `sectionPath`, `isPrivacyPolicyReviewed`, `trackMetaEvent`.
- Produces:
  - `type QuoteField = 'name' | 'email' | 'whatsapp' | 'service' | 'budget' | 'message'`
  - `type QuoteErrorCode = 'required' | 'email' | 'tooShort' | 'tooLong' | 'invalid'`
  - `BUDGET_OPTIONS = ['ate-1k', '1k-5k', '5k-15k', '15k-mais', 'nao-sei'] as const`
  - `type QuoteData = { name: string; email: string; whatsapp?: string; service: ServiceId | 'unsure'; budget?: (typeof BUDGET_OPTIONS)[number]; message: string; lang: Lang; page: string }`
  - `validateQuote(raw: Record<string, string>): { ok: true; data: QuoteData } | { ok: false; errors: Partial<Record<QuoteField, QuoteErrorCode>> }`
  - `isSpam(raw: Record<string, string>, now: number): boolean`: campo `website` preenchido, ou `startedAt` ausente/não numérico, ou `now - Number(startedAt) < 3000`
  - `buildQuoteEmail(data: QuoteData): { subject: string; text: string; html: string }`
  - `createRateLimiter(opts: { limit: number; windowMs: number }): { check(key: string, now: number): boolean }`
  - `type QuoteState = { status: 'idle' | 'success' | 'invalid' | 'error' | 'rate_limited' | 'disabled'; errors?: Partial<Record<QuoteField, QuoteErrorCode>> }`
  - `handleQuote(raw: Record<string, string>, ctx: { ip: string; now: number; env: Record<string, string | undefined>; fetch: typeof fetch; limiter: ReturnType<typeof createRateLimiter> }): Promise<QuoteState>`
  - `submitQuote(prev: QuoteState, formData: FormData): Promise<QuoteState>` (`'use server'`): IP de `x-forwarded-for` via `headers()`, limiter único no módulo (5 em 10 min), `fetch` global, `process.env`
  - `ContactBlock({ lang, defaultService }: { lang: Lang; defaultService: ServiceId | 'unsure' })`: servidor; renderiza `QuoteForm` só se `isPrivacyPolicyReviewed()`
  - `QuoteForm` (client, `useActionState(submitQuote, { status: 'idle' })`): `id="orcamento"` no `section` que o contém

**Regras fixadas:**
- `name`: 2–100 caracteres após trim.
- `email`: até 254, regex `/^[^\s@]+@[^\s@]+\.[^\s@]+$/`.
- `whatsapp`: opcional, até 30, `/^[\d\s()+-]+$/`.
- `service`: um `ServiceId` ou `'unsure'`.
- `budget`: opcional, em `BUDGET_OPTIONS`.
- `message`: 20–2000 após trim.
- `lang`: `isLang`.
- `page`: caminho começando com `/`, até 200.

**Ordem em `handleQuote`:**
1. Configuração desligada → `disabled`.
2. Spam → `success` sem chamar `fetch`.
3. Limite estourado → `rate_limited`.
4. Inválido → `invalid` com erros.
5. Sem `RESEND_API_KEY`: fora de produção, `console.warn('[quote] envio simulado (sem RESEND_API_KEY)')` e `success`; em produção, `console.error('[quote] RESEND_API_KEY ausente')` e `error`.
6. Chama o Resend; resposta não-2xx → `console.error('[quote] resend status', res.status)` e `error`.
7. Senão, `success`.

**Textos fixados (pt / en):**
- Título do bloco: "Vamos fazer seu orçamento?" / "Shall we put together your quote?"
- Aviso LGPD: "Usamos seus dados só para responder a este pedido de orçamento. Veja a {link}." / "We use your data only to reply to this quote request. See our {link}.", com `{link}` = "Política de Privacidade" / "Privacy Policy".
- Faixas de orçamento: "Até R$ 1 mil", "R$ 1–5 mil", "R$ 5–15 mil", "Acima de R$ 15 mil", "Não sei" / "Up to R$ 1k", "R$ 1–5k", "R$ 5–15k", "Over R$ 15k", "Not sure".
- Opção de serviço "Não sei ainda" / "Not sure yet".

- [ ] **Step 1: Escrever os testes que falham.**
  - `schema.test.ts`:
    - payload válido → `ok`, com trim aplicado;
    - `message` com 19 caracteres → `tooShort`;
    - `email: 'a@b'` → `email`;
    - `service: 'x'` → `invalid`;
    - `isSpam` com `website: 'x'` → `true`;
    - `startedAt` ausente → `true`;
    - `startedAt: 'abc'` → `true`;
    - `now - startedAt = 2999` → `true`;
    - `3000` → `false`.
  - `email.test.ts`:
    - `subject === 'Orçamento: Site Institucional — Ana'`;
    - mensagem `'<script>x</script> & "y"\nlinha 2'` aparece no `html` como `&lt;script&gt;` e `&amp;`, sem `<script>`, com `<br>` na quebra;
    - o `text` contém a mensagem original e `Idioma: en`.
  - `rate-limit.test.ts`: 5 `check` no mesmo IP → `true`; o 6º → `false`; após `windowMs` → `true` de novo; outro IP → independente.
  - `handle.test.ts` com `fetch` falso (`vi.fn`):
    - desligado → `disabled` e `fetch` não chamado;
    - spam → `success` e `fetch` não chamado;
    - válido com `RESEND_API_KEY='k'` → `fetch` chamado uma vez com `https://api.resend.com/emails`, header `Authorization: 'Bearer k'` e body com `reply_to` = e-mail do lead, `to` = `['hello@stellarbr.studio']`, `from` = `'Site Stellar <site@stellarbr.studio>'`, depois `success`;
    - `fetch` com status 500 → `error`;
    - sem chave e `NODE_ENV='production'` → `error`;
    - sem chave e `NODE_ENV='development'` → `success`, e `fetch` não chamado;
    - 6º envio do mesmo IP → `rate_limited`;
    - em nenhum caso `console.*` recebe o e-mail ou o nome (espiar `console.warn`/`console.error` e verificar os argumentos).
  - `e2e/contact.spec.ts`:
    - em `/pt-BR/servicos/site-institucional`, o bloco tem o botão com `data-cal-link="stellar-studio/30min"`, link `https://wa.me/5561992898846` e `mailto:hello@stellarbr.studio`;
    - sem configuração ligada, não existe `form`;
    - `@privacy-on`: existe `form`; enviar vazio mostra erros com `aria-invalid="true"` e foco no campo Nome; o select de serviço vem com "Site Institucional" selecionado; o link do aviso LGPD aponta para `/pt-BR/privacidade`.
- [ ] **Step 2: Rodar.** `pnpm test src/lib/quote`. Esperado: FAIL.
- [ ] **Step 3: Implementar** os módulos, a action, os componentes, as chaves de dicionário e o `.env.example` (`RESEND_API_KEY=`, `CONTACT_TO_EMAIL=hello@stellarbr.studio`, `CONTACT_FROM_EMAIL=Site Stellar <site@stellarbr.studio>`, `PRIVACY_POLICY_REVIEWED=false`). No sucesso, o `QuoteForm` chama `trackMetaEvent('Lead')` uma única vez, troca o formulário pela mensagem de sucesso e move o foco para ela.
- [ ] **Step 4: Verificar.** `pnpm test` (PASS), `pnpm test:e2e e2e/contact.spec.ts` (PASS) e `pnpm test:e2e:privacy e2e/contact.spec.ts` (PASS).
- [ ] **Step 5: Commit.** `feat: add contact block with flag-gated quote form sent via Resend`

---

### Task 6: Página de serviço

**Files:**
- Create: `src/components/ServiceDetail/index.tsx`, `e2e/service-page.spec.ts`
- Modify: `src/app/[lang]/[section]/[slug]/page.tsx`, dicionários (grupo `servicePage`: `requestQuote`, `bookCall`, `includes`, `howToHire`, `howWeWork`, `faq`, `otherServices`, `customQuote`)

**Interfaces:**
- Consumes: `Service`, `HIRING_STEPS`, `Breadcrumbs`, `JsonLd`, `ContactBlock`, `servicePath`, `sectionPath`, `components/ui/accordion`.
- Produces: `ServiceDetail({ lang, service }: { lang: Lang; service: Service })`, renderizado no servidor. Só os botões do Cal e o acordeão são client.

**Layout:** o do spec (cabeçalho com nome, "Sob consulta · {deadline}", resumo e os botões "Pedir orçamento ↓" (`href="#orcamento"`) e "Agendar call"; depois incluso, como contratar, como trabalhamos, FAQ, outros serviços (os 3 seguintes na ordem, com volta ao início) e `ContactBlock` com `defaultService = service.id`). JSON-LD `Service`: `name`, `description` (`seo.description`), `provider` `{ '@type': 'Organization', name: 'Stellar Studio', url: 'https://stellarbr.studio' }`, `areaServed: 'BR'` e `url` absoluta. Sem `offers`.

- [ ] **Step 1: Escrever o teste que falha** (`e2e/service-page.spec.ts`), para `/pt-BR/servicos/site-institucional` e `/en/services/institutional-website`:
  - um `h1` com o nome do serviço;
  - os `h2` "O que está incluso", "Como contratar", "Como trabalhamos", "Perguntas frequentes" e "Outros serviços" (e os equivalentes em en);
  - texto "Sob consulta" e "Entrega em 14 a 21 dias";
  - nenhum texto casa com `/R\$\s?\d/`;
  - JSON-LD com `"@type":"Service"` e sem `"offers"`;
  - breadcrumb com link para `/pt-BR/servicos`;
  - clicar em "Pedir orçamento" leva ao elemento `#orcamento`;
  - 3 links em "Outros serviços", nenhum para a página atual;
  - `<title>` igual a `service.seo.title['pt-BR']`.
- [ ] **Step 2: Rodar.** `pnpm test:e2e e2e/service-page.spec.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS. Depois `pnpm test && pnpm lint`.
- [ ] **Step 5: Commit.** `feat: add service detail page`

---

### Task 7: Página de case

**Files:**
- Create: `src/components/CaseDetail/index.tsx`, `src/components/CaseDetail/CaseSections.tsx`, `src/components/CaseDetail/CaseSections.test.tsx`, `src/components/GrainGradient/index.tsx`, `e2e/case-page.spec.ts`
- Modify: `src/app/[lang]/[section]/[slug]/page.tsx`, dicionários (grupo `casePage`: `comingSoon`, `comingSoonText`, `challenge`, `solution`, `gallery`, `results`, `testimonial`, `otherCases`, `servicesInvolved`)

**Interfaces:**
- Consumes: `Case`, `getService`, `servicePath`, `casePath`, `Breadcrumbs`, `ContactBlock`.
- Produces:
  - `GrainGradient({ from, to, className }: { from: string; to: string; className?: string })`: div com gradiente radial e textura granulada (SVG `feTurbulence` em data URI como `background-image`), `aria-hidden`.
  - `CaseSections({ lang, item }: { lang: Lang; item: Case })`: componente puro, sem `Link` nem hooks, com `next/image` para a galeria. Renderiza desafio, solução, galeria (só se houver), resultados (só se houver) e depoimento (só se houver).
  - `CaseDetail({ lang, item })`:
    - cabeçalho com `client` e `title`;
    - pílulas dos serviços envolvidos, com links;
    - capa (`next/image` com `cover`, ou `GrainGradient`);
    - se `placeholder`: só o texto "Case em breve" / `comingSoonText`;
    - senão: `CaseSections` e "Outros cases";
    - por fim, `ContactBlock` com `defaultService` = primeiro serviço do case.

- [ ] **Step 1: Escrever os testes que falham.**
  - `CaseSections.test.tsx` (`renderToStaticMarkup` de `react-dom/server`): com um case de teste não placeholder, com 2 resultados, 1 imagem e sem depoimento, o markup contém os títulos de desafio, solução, galeria e resultados, os dois `value`, e não contém o título de depoimento. Com `results: []`, não contém o título de resultados.
  - `e2e/case-page.spec.ts` em `/pt-BR/cases/em-breve-1`:
    - `h1` contém "Case em breve";
    - não existem os `h2` Desafio nem Solução;
    - existe o bloco de contato;
    - o link do serviço envolvido aponta para `/pt-BR/servicos/site-institucional`;
    - o HTML tem `noindex, follow`.
- [ ] **Step 2: Rodar.** `pnpm test src/components/CaseDetail` e `pnpm test:e2e e2e/case-page.spec.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Commit.** `feat: add case detail page with placeholder state`

---

### Task 8: Páginas gerais com folhas empilhadas

**Files:**
- Create: `src/components/StackedSheets/index.tsx`, `src/components/StackedSheets/Sheet.tsx`, `e2e/stacked.spec.ts`
- Modify: `src/app/[lang]/[section]/page.tsx`, dicionários (grupo `listing`: `servicesTitle`, `servicesLead`, `casesTitle`, `casesLead`, `seeService`, `seeCase`, `home`)

**Interfaces:**
- Consumes: `SERVICES`, `CASES`, `servicePath`, `casePath`, `Breadcrumbs`, `GrainGradient`.
- Produces:
  - `type SheetItem = { id: string; number: string; title: string; tagline: string; tags: string[]; meta: string[]; href: string; ctaLabel: string; tone: 'light' | 'dark' | 'accent'; gradient?: [string, string] }`
  - `StackedSheets({ items }: { items: SheetItem[] })` (client):
    - `ol`, com cada item `li > article`, `h2`, `100svh`, `position: sticky; top: 0` e fundo opaco;
    - cada folha, exceto a última, aplica `scale` 1 → 0.92 e um overlay preto com opacidade 0 → 0.4, via `useScroll({ target: próximaFolha, offset: ['start end', 'start start'] })` e `useTransform`, só com `transform` e `opacity`;
    - com `useReducedMotion()`, nada de sticky nem transform, só `position: static`;
    - `number` no formato `01 / 06`;
    - `ctaLabel` descritivo ("Ver serviço Site Institucional");
    - os tons seguem `['light', 'dark', 'accent']` em ciclo.
  - Na página geral, os itens de serviço levam `meta = ['Sob consulta', deadline?]`, e os de case levam `meta = nomes dos serviços envolvidos`.

- [ ] **Step 1: Escrever o teste que falha** (`e2e/stacked.spec.ts`, desktop):
  - `/pt-BR/servicos` tem 6 `article` e um `h1` "Serviços";
  - o primeiro `article` tem `position: sticky` (computed style);
  - rolar com `mouse.wheel` até o fim chega ao `footer` visível (`toBeInViewport`), em até 40 passos de 600 px, sem travar;
  - CLS medido por `PerformanceObserver` (`layout-shift`) durante a rolagem fica abaixo de 0.01;
  - com `page.emulateMedia({ reducedMotion: 'reduce' })` e recarga, o primeiro `article` tem `position: static`;
  - a ordem de Tab alcança os 6 links "Ver serviço" em sequência;
  - `/en/cases` tem 3 `article`.
- [ ] **Step 2: Rodar.** `pnpm test:e2e e2e/stacked.spec.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar** o componente e as páginas gerais (topo com `h1` + frase, `Breadcrumbs`, depois `StackedSheets`).
- [ ] **Step 4: Rodar.** Esperado: PASS nos projetos desktop e Pixel 7. Se o Pixel 7 falhar só por fluidez, trocar por lista abaixo de 640 px (decisão permitida pelo spec) e registrar no PR.
- [ ] **Step 5: Commit.** `feat: add stacked sheets listing for services and cases`

---

### Task 9: Seções da home

**Files:**
- Create: `src/components/ServicesSection/index.tsx`, `src/components/CasesSection/index.tsx`, `e2e/home-sections.spec.ts`
- Modify: `src/app/[lang]/page.tsx`, dicionários (grupos `servicesSection` e `casesSection`)

**Interfaces:**
- Consumes: `getFeaturedServices`, `getFeaturedCases`, `servicePath`, `casePath`, `sectionPath`, `useLang`, `useDictionary`, `GrainGradient`.
- Produces:
  - `ServicesSection()`: `section#services`, layout da referência 1 descrito no spec. Círculos de ícone `bg-primaryds`, `bg-[#171718]` e `bg-secondaryds`, na ordem. Cada coluna é um único link (`h3` com o nome). Rodapé com o texto fixado, o link "Ver todos os serviços" e o botão "Vamos conversar" com os atributos do Cal.
  - `CasesSection()`: `section#cases`, layout da referência 2 (pílula "CASES", 3 cards altos com `GrainGradient` ou capa, `h3`, resumo) e link "Ver todos os cases".

**Textos fixados (pt / en):**
- `servicesSection.label`: "Serviços / 03" / "Services / 03"
- `servicesSection.title`: "Feito para fazer diferença" / "Made to make a difference" (ponto laranja renderizado à parte)
- `servicesSection.otherIdea`: "Tem outra ideia em mente? Montamos o time em volta do problema." / "Have something else in mind? We shape the team around the problem."
- `servicesSection.seeAll`: "Ver todos os serviços" / "See all services"
- `servicesSection.talk`: "Vamos conversar" / "Let's talk"
- `casesSection.seeAll`: "Ver todos os cases" / "See all cases"

**Ordem na home:** Hero, FastAbout, ServicesSection, Stats, CasesSection, Pricing, FAQ, PreFooter.

- [ ] **Step 1: Escrever o teste que falha** (`e2e/home-sections.spec.ts`), em `/pt-BR` e `/en`:
  - existe um único `h1`;
  - `#services` tem 3 links para as páginas dos serviços em destaque, mais o link para `/pt-BR/servicos` (`/en/services`);
  - `#cases` tem 3 links para cases, mais o link para `/pt-BR/cases`;
  - `#services` aparece no DOM depois de `#about` e antes de `#solutions`; `#cases` depois de `#solutions` e antes de `#pricing`;
  - o botão "Vamos conversar" tem `data-cal-link="stellar-studio/30min"`.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS. Depois Lighthouse rápido da home (Task 12, Step 2) para checar que não houve regressão de CLS.
- [ ] **Step 5: Commit.** `feat: add services and cases hooks to the home page`

---

### Task 10: Navegação (header, menu mobile, troca de idioma, rodapé)

**Files:**
- Create: `src/components/Header/MobileMenu.tsx`, `src/lib/nav.ts`, `src/lib/nav.test.ts`, `e2e/navigation.spec.ts`
- Modify: `src/components/Header/index.tsx`, `src/components/SwitcherLanguage/index.tsx`, `src/components/Footer/index.tsx`, dicionários (`headerAndFooter.services`, `cases`, `privacy`, `menu`, `closeMenu`)

**Interfaces:**
- Consumes: `homePath`, `sectionPath`, `translatePath`, `isPrivacyPolicyReviewed`, `useLang`, `components/ui/drawer`.
- Produces:
  - `navLinks(lang: Lang, isHome: boolean, dict: Dictionary): { desktop: NavLink[]; all: NavLink[] }`, com `type NavLink = { name: string; href: string; section?: string }`:
    - `desktop`: Serviços, Cases, Orçamentos, FAQ;
    - `all`: Serviços, Cases, Sobre, Soluções, Orçamentos, FAQ;
    - âncoras viram `#pricing` quando `isHome` e `homePath(lang, 'pricing')` fora da home.
  - `MobileMenu({ links, lang }: { links: NavLink[]; lang: Lang })`:
    - botão `md:hidden` com `aria-label` = `dict.headerAndFooter.menu`, `aria-expanded` e `aria-controls`;
    - gaveta `vaul` grafite com os links, o `SwitcherOrigin` e o botão do Cal;
    - fecha ao clicar num link.
  - `SwitcherOrigin` passa a navegar para `translatePath(pathname + hash, novoIdioma)`.
  - `Footer`: lista com Serviços, Cases, Sobre, Soluções, Orçamentos e FAQ. Privacidade entra só com a configuração ligada.

- [ ] **Step 1: Escrever os testes que falham.**
  - `nav.test.ts`:
    - `navLinks('en', false, dict).desktop.map(l => l.href)` igual a `['/en/services', '/en/cases', '/en#pricing', '/en#faq']`;
    - com `isHome: true`, `['/en/services', '/en/cases', '#pricing', '#faq']`;
    - `all` tem 6 itens.
  - `e2e/navigation.spec.ts`:
    - **Desktop:** em `/pt-BR/servicos/site-institucional`, clicar em "Orçamentos" vai para `/pt-BR` e deixa `#pricing` no viewport.
    - **Troca de idioma na página do serviço:** com `window.__marker = 1` antes, a URL vira `/en/services/institutional-website`, o marcador continua e `document.documentElement.lang === 'en'`.
    - **Pixel 7:** o botão de menu tem `aria-expanded="false"`; ao clicar, vira `"true"` e a gaveta mostra 6 links; Tab circula dentro dela; Esc fecha e o foco volta ao botão; clicar em "Cases" navega para `/pt-BR/cases` e fecha a gaveta.
    - **Rodapé:** sem link para `/pt-BR/privacidade`; `@privacy-on`, com link.
- [ ] **Step 2: Rodar.** Esperado: FAIL.
- [ ] **Step 3: Implementar.** Manter o visual atual do header no desktop. O `useActiveSection` continua só na home. Fora da home, o link ativo é o de Serviços ou Cases, conforme o pathname.
- [ ] **Step 4: Rodar.** `pnpm test`, `pnpm test:e2e e2e/navigation.spec.ts` e `pnpm test:e2e:privacy e2e/navigation.spec.ts`. Esperado: PASS.
- [ ] **Step 5: Commit.** `feat: add services/cases navigation, mobile menu and localized language switch`

---

### Task 11: Política de privacidade

**Files:**
- Create: `src/content/privacy.ts`, `src/components/PrivacyPolicy/index.tsx`, `e2e/privacy.spec.ts`
- Modify: `src/app/[lang]/[section]/page.tsx`

**Interfaces:**
- Consumes: `Localized`, `isPrivacyPolicyReviewed`, `buildPageMetadata`.
- Produces: `PRIVACY_POLICY: { updatedAt: string; sections: Localized<{ title: string; body: string[] }[]> }`, com as seções na ordem do spec. Controlador "Stellar Studio", CNPJ `[preencher]`. Operadores: Resend, Vercel, Meta, Google, Cal.com. Direitos do titular: art. 18 da LGPD. Contato: `hello@stellarbr.studio`. Comentário no topo: "RASCUNHO — pendente de revisão jurídica. Só é publicado com PRIVACY_POLICY_REVIEWED=true."

- [ ] **Step 1: Escrever o teste que falha** (`e2e/privacy.spec.ts`):
  - `@privacy-on`: `/pt-BR/privacidade` tem `h1` "Política de Privacidade" e menciona "Resend", "Meta", "Google", "Cal.com", "art. 18" e `hello@stellarbr.studio`; `/en/privacy` tem `h1` "Privacy Policy";
  - sem configuração: as duas rotas → 404 (o teste da Task 4 já cobre; aqui, só o `@privacy-on`).
- [ ] **Step 2: Rodar.** `pnpm test:e2e:privacy e2e/privacy.spec.ts`. Esperado: FAIL.
- [ ] **Step 3: Implementar.**
- [ ] **Step 4: Rodar.** Esperado: PASS.
- [ ] **Step 5: Commit.** `feat: add flag-gated privacy policy draft`

---

### Task 12: Verificação final de qualidade

**Files:** nenhum novo. Corrigir o que falhar nas tasks donas.

- [ ] **Step 1: Suíte completa.** `pnpm lint && pnpm exec tsc --noEmit && pnpm test && pnpm test:e2e && pnpm test:e2e:privacy`. Esperado: tudo PASS.
- [ ] **Step 2: Lighthouse.** Com `next start -p 3200` rodando, executar:

  ```
  npx lighthouse http://localhost:3200/pt-BR --quiet --chrome-flags="--headless=new" --output=json --output-path=/tmp/lh-home.json
  ```

  Repetir com `--preset=desktop`, depois para `/pt-BR/servicos`, `/pt-BR/servicos/site-institucional` e `/pt-BR/cases/em-breve-1` (mobile). Esperado:
  - home: Performance, Acessibilidade e SEO = 100;
  - páginas novas: Performance ≥ 95, Acessibilidade = 100, SEO = 100 (a página de case placeholder pode perder pontos em SEO só pelo `noindex`; é aceitável);
  - Best Practices só pode cair pelos itens já conhecidos (`_vercel/insights` local e cookie do Meta Pixel).
- [ ] **Step 3: CPU lenta.** No Chrome DevTools, com CPU 4x e "Mid-tier mobile", rolar `/pt-BR/servicos` até o footer. O empilhamento tem que ficar fluido (sem trancos visíveis). Se não ficar, aplicar o fallback de lista da Task 8 abaixo de 640 px.
- [ ] **Step 4: Reler os critérios de aceite 1–9 do spec** e marcar cada um com o teste ou a verificação que o cobre.
- [ ] **Step 5: Commit final**, se houve correções: `fix: address final QA findings for services and cases`. Depois disso, seguir a skill `superpowers:finishing-a-development-branch`.
