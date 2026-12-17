# Serviços e Cases — páginas novas e ganchos na home

Site: `apps/stellarstudio.com` (Next.js 15, App Router, rota `[lang]` com `pt-BR` e `en`, gerada estática).
Status: aprovado pelo dono em 2026-12-17.

## Intenção

Hoje o site é uma página única com cerca de 300 palavras. Isso limita a busca orgânica e não mostra o que a Stellar faz nem para quem já fez. Queremos:

- dar a cada serviço uma página própria, que possa aparecer no Google para buscas específicas (por exemplo, "criação de landing page");
- mostrar cases de clientes para gerar confiança (o conteúdo real entra depois; por ora são placeholders);
- levar o visitante da home até esses conteúdos com dois "ganchos" (seções de destaque);
- captar orçamento de quem ainda não quer marcar uma call, sem perder quem já quer.

## Objetivos

1. Seção **Serviços** na home com 3 destaques e link "Ver todos".
2. Seção **Cases** na home com 3 destaques e link "Ver todos".
3. **Página geral de Serviços** e **página geral de Cases**, com efeito de páginas empilhadas no scroll.
4. **Uma página por serviço** (6) e **uma página por case**.
5. **Formulário de orçamento** enviado por e-mail (Resend) e **botão do Cal.com** no fim de cada página de serviço e de case.
6. **Página de política de privacidade** (texto-base para revisão jurídica).
7. Tudo em português e inglês, com o mesmo header, navbar e footer da home.

## Não objetivos

- Blog, área do cliente, CMS ou painel de edição de conteúdo.
- Escrever cases reais (o dono do site fornece o material depois).
- Banner de consentimento de cookies (ver "Pendências").
- Mudar o site de ofertas (`apps/ofertas.stellarstudio.com`).

## Anti-objetivos (seria fracasso mesmo funcionando)

- Publicar clientes, números ou depoimentos inventados. Placeholder tem que parecer placeholder e não pode ser indexado.
- Perder as notas atuais do Lighthouse da home (100 em Performance, Acessibilidade e SEO).
- O efeito de empilhar travar a rolagem, ficar preso no celular ou ignorar "reduzir movimento".
- Fugir da identidade atual.
- Expor a chave do Resend no código ou no cliente.

## Restrições

- **Identidade visual:**
  - fundo `--background` (cinza-claro) e grafite `#171718` (rodapé);
  - destaque `--primaryds` (laranja), apoio `--secondaryds`;
  - títulos em Movatif caixa-alta com ponto laranja no fim e texto em Inter;
  - entradas suaves com `motion`, scroll suave com Lenis.
- **Stack existente:** Tailwind 4, `motion`, Lenis, Radix/shadcn (`components/ui`), Biome. Não adicionar biblioteca de animação nem de formulário.
- **i18n:**
  - textos curtos de interface ficam em `src/dictionaries/{pt,en}.json`, lidos por `useDictionary()` (client) ou pelo mesmo JSON no servidor;
  - **(decisão do autor)** o helper `src/app/dictionaries.ts` (`getDictionary`) está quebrado: a chave `en` importa `pt.json` e as chaves são `'en' | 'pt'`, não `'pt-BR'`. Corrigir para `'pt-BR' | 'en'` com o JSON certo e usá-lo nas páginas de servidor;
  - a troca de idioma passa por `LanguageTransition` (fade sem recarregar) e precisa continuar funcionando nas páginas novas.
- **Rotas estáticas:**
  - `app/[lang]/layout.tsx` tem `dynamicParams = false` e `generateStaticParams`;
  - as rotas novas também devem ser geradas no build (`generateStaticParams`) e responder 404 para slugs desconhecidos.
- **Middleware (`src/proxy.ts`):** redireciona caminhos sem idioma para `/{locale}...`. As rotas novas já ficam sob `[lang]`.
- **Segredos:**
  - `RESEND_API_KEY` só em variável de ambiente (Vercel), lida no servidor;
  - nunca em código, log, cliente ou repositório.
- **LGPD:**
  - o formulário coleta dados pessoais: pedir o mínimo e informar a finalidade junto ao botão de envio;
  - linkar a política de privacidade.

## Abordagens consideradas

| Tema | Opção escolhida | Alternativas descartadas |
|---|---|---|
| **Estrutura de navegação** | Home com 3 destaques por bloco, link para página geral, e daí para as páginas individuais. Escolha do dono. | Uma página por item linkada direto da home, sem página geral. |
| **Endereços** | **Caminhos traduzidos** (`/pt-BR/servicos/site-institucional`, `/en/services/institutional-website`), com um mapa de segmentos por idioma e uma única implementação de página. Melhor para SEO em inglês, sem código duplicado. | Mesmo caminho nos dois idiomas (`/en/servicos`): simples, mas ruim em inglês. |
| **Conteúdo** | **Arquivos de dados tipados** (`src/content/services.ts`, `src/content/cases.ts`) com texto nos dois idiomas. | Dicionários JSON: ficariam enormes e sem tipagem. |
| **Efeito da página geral** | **`position: sticky` + `motion`** (`useScroll`/`useTransform`) para encolher e escurecer a folha coberta. Lista simples com "reduzir movimento". | Só CSS sticky (sem encolher/escurecer suave). Troca com encaixe e painel fixo com lista: rejeitados pelo dono. |
| **Fim das páginas** | **Formulário por e-mail (Resend) + botão do Cal.com.** Escolha do dono. | Só Cal.com. Formulário que abre WhatsApp/Direct. |
| **Envio do formulário** | **Server Action** do Next chamando a API do Resend no servidor. | API route dedicada: mais código, sem ganho. |

## Arquitetura

### Rotas (sob `src/app/[lang]/`)

| Página | pt-BR | en |
|---|---|---|
| Geral de serviços | `/pt-BR/servicos` | `/en/services` |
| Serviço | `/pt-BR/servicos/[slug]` | `/en/services/[slug]` |
| Geral de cases | `/pt-BR/cases` | `/en/cases` |
| Case | `/pt-BR/cases/[slug]` | `/en/cases/[slug]` |
| Privacidade | `/pt-BR/privacidade` | `/en/privacy` |

**Implementação dos caminhos traduzidos.** Next não permite nomes de pasta diferentes por idioma.

- Usar um segmento dinâmico `app/[lang]/[section]/page.tsx` e `app/[lang]/[section]/[slug]/page.tsx`.
- `generateStaticParams` gera só as combinações válidas, por exemplo `{lang:'pt-BR', section:'servicos'}` e `{lang:'en', section:'services'}`.
- `dynamicParams = false` garante 404 para qualquer outra combinação.
- Um módulo `src/lib/routes.ts` concentra:
  - o mapa `{ services: { 'pt-BR': 'servicos', en: 'services' }, cases: {...}, privacy: { 'pt-BR': 'privacidade', en: 'privacy' } }`;
  - helpers para montar URLs (`servicePath(lang, serviceId)`).
- A troca de idioma precisa traduzir também o segmento e o slug: hoje `SwitcherLanguage` só troca o prefixo, e isso deve passar a usar os helpers.
- Alternativa equivalente: `rewrites` no `next.config.ts`. O construtor escolhe, desde que o resultado seja o mesmo.

**Nomes das peças.** A página `[section]` decide entre serviços, cases e privacidade pelo valor do segmento. Os nomes de arquivos e componentes ficam a critério do construtor.

### Conteúdo (`src/content/`)

```ts
type Localized<T> = { 'pt-BR': T; en: T }

type Service = {
  id: 'landing-page' | 'site-institucional' | 'sistema-web' | 'social-media' | 'branding' | 'ux-ui'
  slug: Localized<string>          // ex.: { 'pt-BR': 'site-institucional', en: 'institutional-website' }
  featured: boolean                // os 3 da home
  order: number
  icon: string                     // nome de ícone (lucide/phosphor), escolhido pelo construtor
  name: Localized<string>
  tagline: Localized<string>       // 1 frase (card da home e folha da página geral)
  tags: Localized<string[]>        // etiquetas do card
  summary: Localized<string>       // resumo (2–3 parágrafos curtos)
  includes: Localized<string[]>    // o que está incluso
  deadline?: Localized<string>
  steps: Localized<{ title: string; text: string }[]>   // passo a passo da contratação
  howWeWork: Localized<{ title: string; text: string }[]>
  faq: Localized<{ q: string; a: string }[]>
  seo: Localized<{ title: string; description: string }>
}

type Case = {
  id: string
  slug: Localized<string>
  placeholder: boolean             // true = conteúdo provisório
  featured: boolean
  order: number
  client: Localized<string>
  title: Localized<string>
  excerpt: Localized<string>
  cover?: string                   // caminho em /public/images/cases/...
  gradient: [string, string]       // usado quando não há capa
  services: Service['id'][]        // liga o case aos serviços
  challenge: Localized<string>
  solution: Localized<string>
  gallery: { src: string; alt: Localized<string> }[]
  results: Localized<{ value: string; label: string }[]>
  testimonial?: Localized<{ quote: string; author: string; role: string }>
  seo: Localized<{ title: string; description: string }>
}
```

### Serviços (6)

| id | Nome pt-BR / en | Home | Fonte do conteúdo |
|---|---|---|---|
| landing-page | Landing Page / Landing Page | sim | Site de ofertas: escopo, entrega em 7–10 dias |
| site-institucional | Site Institucional / Institutional Website | sim | Site de ofertas: até 5 páginas, blog, SEO básico, 14–21 dias |
| sistema-web | Sistema Web / Web System | sim | Site de ofertas: dashboards, integrações, autenticação, prazo negociado |
| social-media | Social Media / Social Media | não | Site de ofertas: planos Starter, Essencial e Crescimento (Reels/artes, contrato mínimo de 3 meses) |
| branding | Branding / Branding | não | FAQ do site: "Branding" e "identidade visual"; sem escopo nem preço definidos |
| ux-ui | Design de Produto e UX/UI / Product Design & UX/UI | não | FAQ e calculadora do site ("Product Design", prototipagem, testes de usabilidade); sem preço definido |

**Textos.**
- O construtor escreve um texto-base a partir desses fatos, sem inventar números, prazos ou promessas que não estejam no projeto.
- Todo texto novo é rascunho para revisão do dono.

**Preços (decisão do dono).**
- Nenhum valor aparece nas páginas novas, na seção da home, nas folhas da página geral nem no JSON-LD. Todos os serviços mostram **"Sob consulta"** (en: "Custom quote"), com o botão do formulário e do Cal.
- **(decisão do autor)** O dono decidiu isso para Landing Page, Site Institucional e Social Media. Estendo a regra a Sistema Web, Branding e UX/UI por consistência: um único serviço com valor destoaria dos demais.
- O prazo (`deadline`) continua aparecendo quando estiver definido no site de ofertas (Landing Page 7–10 dias, Site Institucional 14–21 dias, Sistema Web "prazo negociado"). Social Media mostra "contrato mínimo de 3 meses".
- Os preços continuam só no site de ofertas.

### Cases (placeholders)

- 3 entradas com `placeholder: true`, `featured: true`, nome "Case em breve" (en: "Case coming soon") e texto curto explicando que o projeto será publicado em breve. Sem nomes de clientes nem números.
- Fundos com gradiente e textura granulada nos tons da marca (laranja, grafite, areia), como na referência.
- **Páginas de case placeholder:** `robots: noindex, follow`, fora do sitemap e com o bloco de contato no fim.
- A página geral e a seção da home mostram os placeholders normalmente.
- **(decisão do autor)** Enquanto **todos** os cases forem placeholder, a página geral de cases (`/pt-BR/cases`, `/en/cases`) também leva `noindex, follow` e fica fora do sitemap. Assim que existir um case real, ela passa a ser indexada, sem mudança de código (regra calculada a partir dos dados).
- Quando um case for preenchido (`placeholder: false`), entra no sitemap e passa a ser indexado.

## Páginas e seções

Todas usam o `Header`, o `Footer` e o `ScrollToTop` atuais, com o conteúdo principal dentro de `<main>`.

### Header e navegação

- **Links:**
  - os links atuais (`#about`, `#solutions`, `#pricing`, `#faq`) passam a ser absolutos para a home do idioma (`/pt-BR#pricing`) quando não se está na home;
  - na home, continuam com scroll suave (`SmoothScrollLink`).
- **Itens novos:** **Serviços** e **Cases** entram no menu e no rodapé. Novas chaves em `headerAndFooter`: `services`, `cases`, `privacy`.
- **(decisão do autor)** O header atual é estreito, com 2 links de cada lado do logo. O menu passa a ser **Serviços, Cases, Orçamentos, FAQ**:
  - "Sobre" e "Soluções" saem do header e continuam no rodapé;
  - o construtor ajusta o espaçamento sem mudar o visual.
  - **Correção da revisão:** não existe menu mobile hoje. A barra do topo mostra os links inline em qualquer tela, e a barra compacta (depois de rolar) usa `hidden sm:flex`, mostrando no celular só o botão do Cal. Decisão do dono: **criar um menu hambúrguer**.
  - No header compacto e na barra do topo em telas pequenas, um botão de menu (ícone, com `aria-label`, `aria-expanded` e `aria-controls`) abre uma gaveta com todos os links: Serviços, Cases, Sobre, Soluções, Orçamentos, FAQ, o seletor de idioma e o botão "Agendar Meet".
  - Usar `vaul` (já instalado; `components/ui/drawer.tsx`), no estilo atual (fundo grafite, Movatif, ponto laranja).
  - Foco preso na gaveta enquanto aberta, fecha com Esc e ao navegar, devolve o foco ao botão.
  - No desktop o header continua como está, com os 4 links do menu.
- **Rodapé:** ganha o link para a política de privacidade (só com `PRIVACY_POLICY_REVIEWED` ligado).

### Home

**Nova ordem:**
1. Hero
2. Por que nós existimos
3. **Serviços**
4. Soluções (Stats)
5. **Cases**
6. Orçamento
7. FAQ
8. PreFooter
9. Footer

**Seção Serviços** (referência 1: "Built to make a difference"):
- **Topo:** rótulo `SERVIÇOS / 03` à esquerda, título grande em Movatif com ponto laranja ao centro e frase de apoio à direita. Linhas finas separando topo, colunas e rodapé.
- **Colunas:** 3, uma por serviço `featured`, separadas por linhas verticais. Cada coluna é um link para a página do serviço e tem:
  - número (`01`) e ícone num círculo colorido no topo;
  - nome grande embaixo, `tagline` e `tags` em pílulas com borda.
- **Círculos:** laranja (`primaryds`), grafite e laranja claro (`secondaryds`), no lugar do verde-limão e do azul da referência.
- **Rodapé da seção:** à esquerda, "Tem outra ideia em mente? Montamos o time em volta do problema." À direita:
  - link **"Ver todos os serviços →"** para a página geral;
  - **"Vamos conversar"**, que abre o Cal.com (namespace `30min`, como no Hero).
- **Responsivo:** colunas empilhadas no mobile.

**Seção Cases** (referência 2: três cards altos):
- **Topo:** rótulo `CASES` numa pílula com borda, linha fina, título à esquerda e texto de apoio à direita.
- **Cards:** 3 cards altos com capa (ou gradiente granulado), título e resumo embaixo. Cada card leva à página do case.
- **Rodapé da seção:** link **"Ver todos os cases →"**.

**Cabeçalhos.** Os títulos das seções são `h2` e os nomes dos itens `h3`, mantendo um único `h1` na página.

### Página geral (Serviços e Cases): páginas empilhadas

- **Topo:**
  - um `h1` grande ("Serviços." / "Cases.") e frase de apoio;
  - uma breadcrumb discreta (Início › Serviços), também em JSON-LD `BreadcrumbList`.
- **Folhas:**
  - uma por item, cada uma ocupando a altura da tela (`100svh`), com `position: sticky; top: 0` e fundo opaco;
  - conforme a seguinte sobe, a anterior encolhe levemente (escala de ~1 para ~0,92) e escurece (overlay até ~40%), com `useScroll`/`useTransform` do `motion` ligados ao scroll da folha seguinte;
  - as folhas alternam fundos da paleta: claro, grafite, laranja.
- **Conteúdo da folha:**
  - número `0X / 06`, nome em Movatif, `tagline`, `tags`, "Sob consulta" e prazo (serviços) ou cliente e serviços envolvidos (cases);
  - botão **"Ver serviço →"** / **"Ver case →"**.
- **Fim:** depois da última folha, o `Footer` aparece normalmente. Sem trava de scroll nem captura do evento de roda: a rolagem é a do navegador e do Lenis.
- **"Reduzir movimento"** (`prefers-reduced-motion`): sem sticky nem animação, as folhas viram uma lista vertical comum.
- **Mobile:** mantém o empilhamento só se ficar fluido. Em telas pequenas, o construtor pode trocar por lista, e isso precisa ser verificado num celular real ou num perfil de CPU lenta.
- Cada folha é um `article` com `h2`. O link do botão tem texto descritivo ("Ver serviço Site Institucional").

### Página de serviço

```
[ header ]
Início › Serviços › Site Institucional
SITE INSTITUCIONAL.                       Sob consulta · 14–21 dias
resumo                                    [ Pedir orçamento ↓ ]  [ Agendar call ]
──────────────────────────────────────────────────────────────────────────────
O que está incluso        lista em duas colunas
Como contratar            01 Conversa → 02 Proposta → 03 Produção → 04 Entrega
Como trabalhamos          etapas/forma de trabalho
Perguntas frequentes      acordeão (components/ui/accordion)
Outros serviços           3 links para os demais serviços
──────────────────────────────────────────────────────────────────────────────
Bloco de contato (ver abaixo)
[ footer ]
```

- **"Pedir orçamento ↓"** rola até o formulário. **"Agendar call"** abre o Cal.com.
- **Metadados:** `seo.title` e `seo.description` do idioma, canonical, `hreflang` (pt-BR, en, x-default para a versão pt-BR) e og-image do site.
- **JSON-LD:** `Service` (nome, descrição, `provider` = Stellar Studio, `areaServed` = BR, sem `offers`/preço) e `BreadcrumbList`.
- As perguntas frequentes **não** usam marcação `FAQPage`: o Google restringe esse resultado rico a sites governamentais e de saúde, então a marcação não traz ganho.

### Página de case

```
[ header ]
Início › Cases › [Cliente]
[CLIENTE]. título                          serviços envolvidos (pílulas → páginas de serviço)
capa grande (ou gradiente)
──────────────────────────────────────────────────────────────────────────────
Desafio · Solução · Galeria de telas · Resultados (números) · Depoimento (se houver)
Outros cases
──────────────────────────────────────────────────────────────────────────────
Bloco de contato
[ footer ]
```

- Em placeholder, mostrar só a capa em gradiente, "Case em breve" e o bloco de contato, sem seções vazias.

### Bloco de contato (fim de serviço e de case)

**Duas colunas:**
- À esquerda: título ("Vamos fazer seu orçamento?"), o botão do Cal.com e os contatos diretos:
  - WhatsApp `+55 61 99289-8846` (`https://wa.me/5561992898846`);
  - e-mail `hello@stellarbr.studio`.
- À direita: o formulário.

**Campos do formulário:**

| Campo | Obrigatório | Observação |
|---|---|---|
| Nome | sim | |
| E-mail | sim | validado |
| WhatsApp | não | |
| Serviço | sim | select com os 6 serviços, pré-selecionado com o da página; no case, "Não sei ainda" |
| Orçamento estimado | não | faixas: até R$ 1 mil, R$ 1–5 mil, R$ 5–15 mil, acima de R$ 15 mil, não sei |
| Mensagem | sim | 20–2.000 caracteres |
| Honeypot | — | escondido de pessoas e de leitores de tela |

- **Aviso LGPD:** junto ao botão, "Usamos seus dados só para responder a este pedido de orçamento. Veja a [Política de Privacidade]." Sem caixa de marketing: não haverá envio de newsletter.
- **Estados:**
  - enviando (botão desabilitado);
  - sucesso (mensagem no lugar do formulário);
  - erro (mensagem com o e-mail e o WhatsApp como alternativa).
- Erros de campo anunciados para leitor de tela (`aria-invalid`, `aria-describedby`, foco no primeiro erro).
- **Sucesso:** dispara `trackMetaEvent('Lead')` (o tipo `MetaStandardEvent` em `src/lib/meta-pixel.ts` já aceita `'Lead'`).

### Envio (Server Action + Resend)

- **Validação:** repetida no servidor (mesmas regras) e normalização dos campos.
- **Descarte silencioso de spam:** se o honeypot vier preenchido ou se o envio ocorrer menos de 3 segundos após o carregamento (timestamp em campo oculto), responder sucesso sem enviar.
- **Limite de taxa:**
  - simples, por IP, em memória (até 5 envios em 10 minutos);
  - na Vercel cada instância tem a própria memória, então é proteção parcial;
  - aceitável para começar, e registrado como pendência para trocar por um armazenamento compartilhado se houver abuso.
- **Chamada ao Resend:** via `fetch` na API REST (`POST https://api.resend.com/emails`), sem SDK, para não adicionar dependência. O construtor pode usar o SDK oficial se preferir.
  - `from`: `Site Stellar <site@stellarbr.studio>` (exige domínio verificado no Resend);
  - `to`: `CONTACT_TO_EMAIL` (padrão `hello@stellarbr.studio`);
  - `reply_to`: e-mail do lead;
  - assunto: `Orçamento: {serviço} — {nome}`;
  - corpo em texto e HTML simples com todos os campos, o idioma e a página de origem;
  - todo conteúdo do usuário vai escapado no HTML.
- **Variáveis de ambiente:** `RESEND_API_KEY` (obrigatória com o formulário ligado), `CONTACT_TO_EMAIL` e `CONTACT_FROM_EMAIL` (com padrões) e `PRIVACY_POLICY_REVIEWED` (liga formulário e privacidade).
  - Sem chave em desenvolvimento: logar no servidor que o envio foi simulado, sem logar os dados pessoais, e retornar sucesso.
  - Documentar as variáveis num `.env.example` (sem valores reais).
- **Registro:** nenhum log com dados pessoais. Em erro, logar só o status da resposta do Resend.
  - `next.config.ts` tem `compiler.removeConsole` ligado em produção, o que apaga todo `console.*`, inclusive no servidor. Mudar para `removeConsole: { exclude: ['error', 'warn'] }` e usar `console.error`/`console.warn` nesses registros.

### Política de privacidade e liberação do formulário (decisão do dono)

- O formulário **só vai ao ar com a política revisada**. Tudo é construído, mas fica atrás de uma configuração de build: `PRIVACY_POLICY_REVIEWED=true` (variável de ambiente lida no servidor durante o build; as páginas são estáticas, então mudar o valor exige novo deploy).
- **Com a configuração desligada (padrão):**
  - o bloco de contato mostra só o botão do Cal.com, o WhatsApp e o e-mail;
  - a página de privacidade não é gerada (rota responde 404), não aparece no rodapé, no sitemap nem no `llms.txt`;
  - a Server Action recusa envios.
- **Com a configuração ligada:** formulário, página de privacidade, link no rodapé, entrada no sitemap e aviso de LGPD aparecem juntos.


- **Rotas:** `/pt-BR/privacidade` e `/en/privacy`, texto em `src/content/privacy.ts`.
- **Seções do texto-base:**
  - quem é o controlador (Stellar Studio; CNPJ como `[preencher]`);
  - dados coletados (formulário, agendamento via Cal.com, Meta Pixel, Google Analytics/Tag Manager, Vercel Analytics);
  - finalidade e base legal (execução de procedimentos preliminares a contrato para o formulário; legítimo interesse ou consentimento para métricas e anúncios, a definir pela revisão jurídica);
  - compartilhamento com operadores (Resend, Vercel, Meta, Google, Cal.com);
  - retenção;
  - direitos do titular (art. 18 da LGPD);
  - contato (e-mail);
  - data de atualização.
- **Aviso:** no código e no arquivo de conteúdo, deixar claro que é rascunho pendente de revisão jurídica. Ele só é publicado quando o dono ligar `PRIVACY_POLICY_REVIEWED`, depois da revisão.
- **Indexação:** `noindex` não é necessário. A página entra no sitemap com prioridade baixa.

## SEO, desempenho e acessibilidade

- **Sitemap:** inclui página geral de serviços, página geral de cases (só se houver ao menos um case real), as 6 páginas de serviço, cases não placeholder e privacidade, cada uma com `alternates.languages`. Manter `x-default` apontando para a raiz apenas na home; nas páginas internas, apontar `x-default` para a versão pt-BR.
- **`llms.txt`:** acrescentar links para a página geral de serviços e para cada serviço.
- **Conteúdo e geração:** o conteúdo das páginas tem que estar no HTML do servidor. Componentes client só onde há interação ou animação.
- **Imagens:** de case com `next/image`, tamanhos responsivos e `alt` descritivo.
- **Metas de qualidade:**
  - home sem regressão no Lighthouse (100 em Performance, Acessibilidade e SEO, mobile e desktop);
  - páginas novas com pelo menos 95 em Performance e 100 em Acessibilidade e SEO;
  - CLS 0 nas folhas empilhadas;
  - `pnpm lint` e `next build` sem erros.
- **Teclado:** navegação completa, foco visível e ordem lógica de tabulação nas folhas empilhadas.

## Critérios de aceite

1. Home mostra as seções Serviços (3) e Cases (3) com links para as páginas e para as páginas gerais, nos dois idiomas.
2. `/pt-BR/servicos` e `/en/services` mostram as 6 folhas empilhando com o scroll, sem prender a rolagem, terminando no footer; com "reduzir movimento", lista simples.
3. Cada serviço tem página nos dois idiomas, com caminhos traduzidos; trocar o idioma numa página interna leva à mesma página no outro idioma, com o fade atual e sem recarregar.
4. Os mesmos itens 2 e 3 valem para cases. Cases placeholder têm `noindex` e ficam fora do sitemap.
5. Com `PRIVACY_POLICY_REVIEWED` ligado, o formulário valida, envia o e-mail pelo Resend com `reply_to` do lead, mostra sucesso e erro, ignora spam pelo honeypot e pelo tempo mínimo, e registra Lead no Pixel.
6. Qualquer combinação de rota fora das previstas responde 404.
7. Com `PRIVACY_POLICY_REVIEWED` desligado: sem formulário, sem página de privacidade (404) e sem links para ela; o bloco de contato mostra Cal, WhatsApp e e-mail. Ligado: tudo aparece nos dois idiomas.
8. No celular, o menu hambúrguer abre a gaveta com todos os links, é operável por teclado e leitor de tela.
9. Metas de qualidade da seção anterior atingidas.

## Fica a critério do construtor

- Nomes de arquivos, componentes e a organização interna de `src/content/` e `src/lib/routes.ts`.
- Segmento dinâmico ou `rewrites` para os caminhos traduzidos.
- Ícones de cada serviço (dentro de lucide/phosphor/react-icons, que já estão no projeto).
- Curvas e valores exatos do efeito de empilhar (dentro do que foi descrito).
- Comportamento do efeito no mobile, desde que fluido.
- `fetch` direto ou SDK do Resend.
- Textos-base dos serviços e da privacidade, dentro das regras de não inventar.

## Pendências do dono (não bloqueiam a construção)

- **Resend:**
  - criar a conta;
  - verificar o domínio `stellarbr.studio` (registros DNS);
  - criar a chave;
  - configurar `RESEND_API_KEY` na Vercel.
- **Revisão de textos:**
  - revisar os textos-base dos 6 serviços;
  - revisão jurídica da política de privacidade, informar o CNPJ e, depois, ligar `PRIVACY_POLICY_REVIEWED` na Vercel para liberar o formulário.
- **Cases:** enviar os cases reais (cliente, autorização de divulgação, imagens, desafio, solução, resultados, depoimento).
- **Consentimento de cookies:** avaliar com a revisão jurídica a necessidade de um banner de consentimento para Meta Pixel e Google Analytics (fora deste escopo).
- **Spam:** se houver abuso no formulário, trocar o limite de taxa em memória por armazenamento compartilhado.
