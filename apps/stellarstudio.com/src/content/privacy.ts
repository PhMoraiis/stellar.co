// RASCUNHO — pendente de revisão jurídica. Só é publicado com PRIVACY_POLICY_REVIEWED=true.
//
// Texto-base descrito a partir do que o site faz hoje. Itens entre colchetes
// (`[preencher]`, `[definir com a revisão jurídica]`) e qualquer base legal ou
// prazo marcado como proposta dependem da revisão. Não é aconselhamento jurídico.
// Também pendente: a classificação de Meta e Google como operadores (podem ser
// controladores independentes) e a afirmação de que não vendemos dados.
import type { Localized } from '@/content/types'

/** E-mail de contato da política (também usado pelo componente). */
export const PRIVACY_CONTACT_EMAIL = 'hello@stellarbr.studio'

export type PrivacySection = { title: string; body: string[] }

export const PRIVACY_POLICY: {
  updatedAt: string
  sections: Localized<PrivacySection[]>
} = {
  updatedAt: '2026-12-17',
  sections: {
    'pt-BR': [
      {
        title: 'Quem é o controlador',
        body: [
          'O controlador dos dados pessoais tratados neste site é a Stellar Studio, inscrita no CNPJ sob o nº [preencher].',
          'Esta política explica, em linguagem simples, quais dados coletamos, para que os usamos e quais são os seus direitos, conforme a Lei Geral de Proteção de Dados (Lei nº 13.709/2018, a LGPD).',
        ],
      },
      {
        title: 'Dados coletados',
        body: [
          'Formulário de orçamento: nome, e-mail, WhatsApp (opcional), serviço de interesse, faixa de investimento (opcional) e a mensagem que você escrever. Também registramos o idioma e a página de onde o envio partiu.',
          'Agendamento: se você marcar uma conversa pelo Cal.com, os dados informados no agendamento (como nome, e-mail e horário escolhido) ficam com o Cal.com e conosco.',
          'Métricas e anúncios: o site usa Meta Pixel, Google Analytics e Google Tag Manager, que usam cookies e identificadores para medir visitas e a efetividade de anúncios, e Vercel Analytics, que mede o uso do site. Esses serviços podem coletar dados como endereço IP, tipo de navegador e dispositivo, páginas visitadas e origem do acesso.',
        ],
      },
      {
        title: 'Finalidade e base legal',
        body: [
          'Formulário de orçamento: usamos seus dados para responder ao seu pedido e preparar uma proposta. Base legal proposta: execução de procedimentos preliminares relacionados a contrato, a pedido do titular (art. 7º, V, da LGPD) [a confirmar pela revisão jurídica].',
          'Agendamento: usamos os dados para marcar e realizar a conversa solicitada, com a mesma base legal proposta para o formulário [a confirmar pela revisão jurídica].',
          'Métricas e anúncios: usamos esses dados para entender como o site é usado e medir anúncios. A base legal (legítimo interesse ou consentimento) está [a definir pela revisão jurídica].',
        ],
      },
      {
        title: 'Compartilhamento com operadores',
        body: [
          'Compartilhamos dados com empresas que tratam os dados em nosso nome (operadores): Resend (envio do e-mail gerado pelo formulário), Vercel (hospedagem do site e Vercel Analytics), Meta (Meta Pixel), Google (Google Analytics e Google Tag Manager) e Cal.com (agendamento). A classificação de Meta e Google como operadores [a confirmar com a revisão jurídica], pois podem atuar como controladores independentes.',
          'Alguns desses operadores podem tratar dados fora do Brasil. As condições dessa transferência internacional estão [a confirmar com a revisão jurídica].',
          'Não vendemos dados pessoais [confirmar com a revisão jurídica].',
        ],
      },
      {
        title: 'Retenção',
        body: [
          'Mensagens do formulário e dados de agendamento: guardados pelo prazo [definir com a revisão jurídica].',
          'Dados de métricas e anúncios: seguem os prazos dos próprios serviços (Meta, Google e Vercel) e as configurações que adotarmos, a [definir com a revisão jurídica].',
        ],
      },
      {
        title: 'Direitos do titular',
        body: [
          'Nos termos do art. 18 da LGPD, você pode solicitar, a qualquer momento: confirmação de que tratamos seus dados; acesso aos dados; correção de dados incompletos, inexatos ou desatualizados; anonimização, bloqueio ou eliminação de dados desnecessários ou tratados em desconformidade; portabilidade; informação sobre com quem compartilhamos os dados; informação sobre a possibilidade de não consentir e suas consequências; e revogação do consentimento, quando for a base legal.',
          'Você também pode peticionar à Autoridade Nacional de Proteção de Dados (ANPD).',
        ],
      },
      {
        title: 'Contato',
        body: [
          'Para exercer seus direitos ou tirar dúvidas sobre esta política, escreva para hello@stellarbr.studio.',
        ],
      },
      {
        title: 'Atualizações desta política',
        body: [
          'Podemos atualizar esta política quando o site ou a lei mudarem. A data da última atualização aparece no topo desta página, e a versão vigente é sempre a publicada aqui.',
        ],
      },
    ],
    en: [
      {
        title: 'Who is the controller',
        body: [
          'The controller of the personal data processed on this website is Stellar Studio, registered under CNPJ (Brazilian company tax ID) no. [to be filled in].',
          'This policy explains in plain language what data we collect, why we use it and what rights you have under the Brazilian General Data Protection Law (Law no. 13,709/2018, the LGPD).',
        ],
      },
      {
        title: 'Data we collect',
        body: [
          'Quote form: name, e-mail, WhatsApp (optional), service of interest, budget range (optional) and the message you write. We also record the language and the page the submission came from.',
          'Scheduling: if you book a call through Cal.com, the details you give when booking (such as name, e-mail and chosen time) are held by Cal.com and by us.',
          'Metrics and ads: the site uses Meta Pixel, Google Analytics and Google Tag Manager, which use cookies and identifiers to measure visits and ad performance, and Vercel Analytics, which measures site usage. These services may collect data such as IP address, browser and device type, pages visited and traffic source.',
        ],
      },
      {
        title: 'Purpose and legal basis',
        body: [
          'Quote form: we use your data to answer your request and prepare a proposal. Proposed legal basis: performance of preliminary procedures related to a contract, at the data subject\'s request (art. 7, V, of the LGPD) [to be confirmed by legal review].',
          'Scheduling: we use the data to book and hold the call you requested, on the same proposed legal basis as the form [to be confirmed by legal review].',
          'Metrics and ads: we use this data to understand how the site is used and to measure ads. The legal basis (legitimate interest or consent) is [to be defined by legal review].',
        ],
      },
      {
        title: 'Sharing with processors',
        body: [
          'We share data with companies that process it on our behalf (processors): Resend (sending the e-mail generated by the form), Vercel (site hosting and Vercel Analytics), Meta (Meta Pixel), Google (Google Analytics and Google Tag Manager) and Cal.com (scheduling). The classification of Meta and Google as processors is [to be confirmed by legal review], as they may act as independent controllers.',
          'Some of these processors may process data outside Brazil. The terms of this international transfer are [to be confirmed by legal review].',
          'We do not sell personal data [to be confirmed by legal review].',
        ],
      },
      {
        title: 'Retention',
        body: [
          'Form messages and scheduling data: retention period: [to be defined by legal review].',
          'Metrics and ads data: follow the retention periods of the services themselves (Meta, Google and Vercel) and the settings we adopt, [to be defined by legal review].',
        ],
      },
      {
        title: 'Your rights',
        body: [
          'Under art. 18 of the LGPD, you may at any time request: confirmation that we process your data; access to the data; correction of incomplete, inaccurate or outdated data; anonymization, blocking or deletion of unnecessary data or data processed in breach of the law; portability; information about who we share data with; information about the possibility of refusing consent and its consequences; and withdrawal of consent, where consent is the legal basis.',
          'You may also file a complaint with the Brazilian National Data Protection Authority (ANPD).',
        ],
      },
      {
        title: 'Contact',
        body: [
          'To exercise your rights or ask questions about this policy, write to hello@stellarbr.studio.',
        ],
      },
      {
        title: 'Updates to this policy',
        body: [
          'We may update this policy when the site or the law changes. The date of the last update is shown at the top of this page, and the version published here is always the current one.',
        ],
      },
    ],
  },
}
