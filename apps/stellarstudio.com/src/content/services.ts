// Textos-base pendentes de revisão do dono.
// Convenção: `summary` é uma única string com parágrafos separados por "\n\n".
// Nenhum texto deste arquivo traz preço: todos os serviços são "Sob consulta".
import type { Lang } from '@/lib/i18n'
import type { Localized, Service, ServiceId, Step } from './types'

export const HIRING_STEPS: Localized<Step[]> = {
  'pt-BR': [
    {
      title: 'Conversa',
      text: 'Você entra em contato e conversamos para entender as suas necessidades.',
    },
    {
      title: 'Proposta',
      text: 'Propomos a melhor solução e enviamos uma proposta personalizada.',
    },
    {
      title: 'Produção',
      text: 'Planejamento, design, desenvolvimento e testes, conforme o escopo combinado.',
    },
    {
      title: 'Entrega',
      text: 'Entregamos o projeto e oferecemos suporte técnico e manutenção pós-lançamento.',
    },
  ],
  en: [
    {
      title: 'Conversation',
      text: 'You get in touch and we talk to understand your needs.',
    },
    {
      title: 'Proposal',
      text: 'We propose the best solution and send you a personalized proposal.',
    },
    {
      title: 'Production',
      text: 'Planning, design, development and testing, according to the agreed scope.',
    },
    {
      title: 'Delivery',
      text: 'We deliver the project and offer technical support and maintenance after launch.',
    },
  ],
}

const network: Localized<Step> = {
  'pt-BR': {
    title: 'Rede de especialistas',
    text: 'Trabalhamos com uma rede de especialistas em diversas áreas, quando necessário, para garantir qualidade e eficiência em cada etapa.',
  },
  en: {
    title: 'Network of experts',
    text: 'We work with a network of experts in various fields, whenever necessary, to ensure quality and efficiency at every stage.',
  },
}

const customProposal: Localized<Step> = {
  'pt-BR': {
    title: 'Proposta personalizada',
    text: 'O valor é definido após a análise do escopo e pode ter condições de pagamento adaptadas ao seu projeto.',
  },
  en: {
    title: 'Personalized proposal',
    text: 'The value is defined after analyzing the scope and can come with payment terms adapted to your project.',
  },
}

const faqPricing: Localized<{ q: string; a: string }> = {
  'pt-BR': {
    q: 'Como funciona o orçamento?',
    a: 'O valor é sob consulta. Ele é definido após a análise detalhada do escopo e podemos criar propostas com condições de pagamento adaptadas ao projeto.',
  },
  en: {
    q: 'How does the quote work?',
    a: 'The value is a custom quote. It is defined after a detailed analysis of the scope, and we can create proposals with payment terms adapted to the project.',
  },
}

const faqStart: Localized<{ q: string; a: string }> = {
  'pt-BR': {
    q: 'Como faço para começar?',
    a: 'Basta entrar em contato conosco. Vamos entender suas necessidades, propor a melhor solução e enviar uma proposta personalizada para dar início ao projeto.',
  },
  en: {
    q: 'How do I get started?',
    a: "Just contact us. We'll understand your needs, propose the best solution, and send you a personalized proposal to get the project started.",
  },
}

export const SERVICES: Service[] = [
  {
    id: 'landing-page',
    slug: { 'pt-BR': 'landing-page', en: 'landing-page' },
    featured: true,
    order: 1,
    icon: 'PanelsTopLeft',
    name: { 'pt-BR': 'Landing Page', en: 'Landing Page' },
    tagline: {
      'pt-BR':
        'Uma página objetiva para apresentar seu negócio e receber contatos.',
      en: 'A focused page to present your business and receive inquiries.',
    },
    tags: {
      'pt-BR': ['Design no Figma', 'Responsiva', 'Formulário de contato'],
      en: ['Figma design', 'Responsive', 'Contact form'],
    },
    summary: {
      'pt-BR':
        'Ideal para profissionais autônomos e negócios locais que ainda não têm presença online.\n\nÉ uma página responsiva, com design personalizado no Figma, pensada para apresentar seus serviços e levar o visitante a entrar em contato.',
      en: 'Ideal for independent professionals and local businesses that do not have an online presence yet.\n\nIt is a responsive page with a custom Figma design, built to present your services and lead the visitor to get in touch.',
    },
    includes: {
      'pt-BR': [
        'Design personalizado no Figma',
        '1 página responsiva (desktop e mobile)',
        'Seções: hero, serviços, depoimentos e CTA',
        'Formulário de contato funcional',
        'Orientação de hospedagem',
        '1 rodada de revisões',
      ],
      en: [
        'Custom design in Figma',
        '1 responsive page (desktop and mobile)',
        'Sections: hero, services, testimonials and CTA',
        'Working contact form',
        'Hosting guidance',
        '1 round of revisions',
      ],
    },
    deadline: {
      'pt-BR': 'Entrega em 7 a 10 dias',
      en: 'Delivered in 7 to 10 days',
    },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Design antes do código',
          text: 'O layout é desenhado de forma personalizada no Figma antes de ir para o ar.',
        },
        {
          title: 'Revisão combinada',
          text: 'O escopo inclui 1 rodada de revisões, alinhada na proposta.',
        },
        customProposal['pt-BR'],
      ],
      en: [
        {
          title: 'Design before code',
          text: 'The layout is custom designed in Figma before it goes live.',
        },
        {
          title: 'Agreed revision',
          text: 'The scope includes 1 round of revisions, aligned in the proposal.',
        },
        customProposal.en,
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quanto tempo leva para ficar pronta?',
          a: 'A entrega da Landing Page é em 7 a 10 dias.',
        },
        {
          q: 'Vocês ajudam com a hospedagem?',
          a: 'Sim, a orientação de hospedagem está incluída no serviço.',
        },
        faqPricing['pt-BR'],
        faqStart['pt-BR'],
      ],
      en: [
        {
          q: 'How long does it take to be ready?',
          a: 'The Landing Page is delivered in 7 to 10 days.',
        },
        {
          q: 'Do you help with hosting?',
          a: 'Yes, hosting guidance is included in the service.',
        },
        faqPricing.en,
        faqStart.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Landing Page profissional | Stellar Studio',
        description:
          'Landing Page responsiva com design personalizado no Figma, formulário de contato e entrega em 7 a 10 dias. Peça um orçamento.',
      },
      en: {
        title: 'Professional Landing Page | Stellar Studio',
        description:
          'Responsive Landing Page with custom Figma design, contact form and delivery in 7 to 10 days. Request a quote.',
      },
    },
  },
  {
    id: 'site-institucional',
    slug: { 'pt-BR': 'site-institucional', en: 'institutional-website' },
    featured: true,
    order: 2,
    icon: 'Globe',
    name: { 'pt-BR': 'Site Institucional', en: 'Institutional Website' },
    tagline: {
      'pt-BR':
        'Uma presença digital completa e profissional para a sua empresa.',
      en: 'A complete, professional digital presence for your company.',
    },
    tags: {
      'pt-BR': ['Até 5 páginas', 'Blog', 'SEO básico'],
      en: ['Up to 5 pages', 'Blog', 'Basic SEO'],
    },
    summary: {
      'pt-BR':
        'Para empresas que querem uma presença digital completa e profissional.\n\nInclui tudo da Landing Page, com até 5 páginas completas, blog ou sistema de atualizações, SEO básico configurado e otimização de performance.',
      en: 'For companies that want a complete and professional digital presence.\n\nIt includes everything in the Landing Page, with up to 5 full pages, a blog or updates system, basic SEO setup and performance optimization.',
    },
    includes: {
      'pt-BR': [
        'Tudo do serviço de Landing Page',
        'Até 5 páginas completas',
        'Blog ou sistema de atualizações',
        'SEO básico configurado',
        'Otimização de performance',
        '2 rodadas de revisões',
      ],
      en: [
        'Everything in the Landing Page service',
        'Up to 5 full pages',
        'Blog or updates system',
        'Basic SEO setup',
        'Performance optimization',
        '2 rounds of revisions',
      ],
    },
    deadline: {
      'pt-BR': 'Entrega em 14 a 21 dias',
      en: 'Delivered in 14 to 21 days',
    },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Estrutura completa',
          text: 'Pensamos as páginas do site como um conjunto, com blog ou sistema de atualizações.',
        },
        {
          title: 'Revisões',
          text: 'O escopo inclui 2 rodadas de revisões, alinhadas na proposta.',
        },
        network['pt-BR'],
        customProposal['pt-BR'],
      ],
      en: [
        {
          title: 'Complete structure',
          text: 'We plan the site pages as a whole, with a blog or updates system.',
        },
        {
          title: 'Revisions',
          text: 'The scope includes 2 rounds of revisions, aligned in the proposal.',
        },
        network.en,
        customProposal.en,
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quanto tempo leva para ficar pronto?',
          a: 'A entrega do Site Institucional é em 14 a 21 dias.',
        },
        {
          q: 'Quantas páginas o site pode ter?',
          a: 'O serviço inclui até 5 páginas completas, além de blog ou sistema de atualizações.',
        },
        {
          q: 'Que tipo de suporte posso esperar após o lançamento?',
          a: 'Oferecemos suporte técnico e manutenção pós-lançamento para garantir a estabilidade, segurança e funcionamento adequado do produto.',
        },
        faqPricing['pt-BR'],
      ],
      en: [
        {
          q: 'How long does it take to be ready?',
          a: 'The Institutional Website is delivered in 14 to 21 days.',
        },
        {
          q: 'How many pages can the site have?',
          a: 'The service includes up to 5 full pages, plus a blog or updates system.',
        },
        {
          q: 'What kind of support can I expect after launch?',
          a: 'We provide post-launch technical support and maintenance to ensure product stability, security, and proper functioning.',
        },
        faqPricing.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Site Institucional profissional | Stellar Studio',
        description:
          'Site institucional com até 5 páginas, blog, SEO básico e otimização de performance. Entrega em 14 a 21 dias. Peça um orçamento.',
      },
      en: {
        title: 'Professional Institutional Website | Stellar Studio',
        description:
          'Institutional website with up to 5 pages, blog, basic SEO and performance optimization. Delivered in 14 to 21 days. Request a quote.',
      },
    },
  },
  {
    id: 'sistema-web',
    slug: { 'pt-BR': 'sistema-web', en: 'web-system' },
    featured: true,
    order: 3,
    icon: 'LayoutDashboard',
    name: { 'pt-BR': 'Sistema Web', en: 'Web System' },
    tagline: {
      'pt-BR':
        'Sistemas sob medida para digitalizar os processos do seu negócio.',
      en: 'Tailor-made systems to digitize your business processes.',
    },
    tags: {
      'pt-BR': ['Dashboards', 'Integrações', 'Autenticação'],
      en: ['Dashboards', 'Integrations', 'Authentication'],
    },
    summary: {
      'pt-BR':
        'Para negócios com processos que precisam ser digitalizados. Desenvolvemos sistemas e aplicações web customizadas.\n\nO projeto começa com uma discovery call, e o prazo é negociado conforme o escopo.',
      en: 'For businesses with processes that need to be digitized. We build custom web systems and applications.\n\nThe project starts with a discovery call, and the timeline is agreed according to the scope.',
    },
    includes: {
      'pt-BR': [
        'Sistemas e aplicações web customizadas',
        'Dashboards e painéis administrativos',
        'Integrações de API (pagamentos, CRM...)',
        'Autenticação e gestão de usuários',
        'Design system completo',
        'Suporte pós-entrega por 30 dias',
      ],
      en: [
        'Custom web systems and applications',
        'Dashboards and admin panels',
        'API integrations (payments, CRM...)',
        'Authentication and user management',
        'Complete design system',
        'Post-delivery support for 30 days',
      ],
    },
    deadline: { 'pt-BR': 'Prazo negociado', en: 'Timeline agreed per project' },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Discovery call',
          text: 'Antes da proposta, uma conversa de descoberta para entender os processos que serão digitalizados.',
        },
        {
          title: 'Etapas completas',
          text: 'Planejamento, design, desenvolvimento e testes fazem parte do projeto.',
        },
        network['pt-BR'],
        {
          title: 'Suporte após a entrega',
          text: 'O escopo inclui suporte pós-entrega por 30 dias.',
        },
      ],
      en: [
        {
          title: 'Discovery call',
          text: 'Before the proposal, a discovery conversation to understand the processes to be digitized.',
        },
        {
          title: 'Full stages',
          text: 'Planning, design, development and testing are part of the project.',
        },
        network.en,
        {
          title: 'Support after delivery',
          text: 'The scope includes post-delivery support for 30 days.',
        },
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quanto tempo demora um projeto típico?',
          a: 'O prazo varia conforme a complexidade, mas projetos típicos duram entre 1 e 3 meses, incluindo etapas de planejamento, design, desenvolvimento e testes. Para o Sistema Web, o prazo é negociado.',
        },
        {
          q: 'Preciso de uma conversa antes da proposta?',
          a: 'Sim. O Sistema Web requer uma discovery call para entendermos o seu processo.',
        },
        {
          q: 'Que tipo de suporte posso esperar após a entrega?',
          a: 'O serviço inclui suporte pós-entrega por 30 dias. Também oferecemos suporte técnico e manutenção pós-lançamento.',
        },
        faqPricing['pt-BR'],
      ],
      en: [
        {
          q: 'How long does a typical project take?',
          a: 'The timeframe varies depending on the complexity, but typical projects last between 1 and 3 months, including planning, design, development and testing stages. For the Web System, the timeline is agreed per project.',
        },
        {
          q: 'Do I need a conversation before the proposal?',
          a: 'Yes. The Web System requires a discovery call so we can understand your process.',
        },
        {
          q: 'What kind of support can I expect after delivery?',
          a: 'The service includes post-delivery support for 30 days. We also provide post-launch technical support and maintenance.',
        },
        faqPricing.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Sistema Web sob medida | Stellar Studio',
        description:
          'Sistemas e aplicações web customizadas, com dashboards, integrações de API e autenticação. Prazo negociado. Peça um orçamento.',
      },
      en: {
        title: 'Custom Web System | Stellar Studio',
        description:
          'Custom web systems and applications with dashboards, API integrations and authentication. Timeline agreed per project. Request a quote.',
      },
    },
  },
  {
    id: 'social-media',
    slug: { 'pt-BR': 'social-media', en: 'social-media' },
    featured: false,
    order: 4,
    icon: 'Clapperboard',
    name: { 'pt-BR': 'Social Media', en: 'Social Media' },
    tagline: {
      'pt-BR':
        'Conteúdo mensal em Reels e artes para manter suas redes ativas.',
      en: 'Monthly Reels and feed designs to keep your social networks active.',
    },
    tags: {
      'pt-BR': ['Reels', 'Artes para feed', 'Plano mensal'],
      en: ['Reels', 'Feed designs', 'Monthly plan'],
    },
    summary: {
      'pt-BR':
        'Serviço mensal de produção de conteúdo, com Reels e artes para o feed.\n\nHá três planos, Starter, Essencial e Crescimento, que variam em volume de conteúdo, planejamento e relatórios. Todos têm contrato mínimo de 3 meses.',
      en: 'A monthly content production service, with Reels and feed designs.\n\nThere are three plans, Starter, Essencial and Crescimento, which vary in content volume, planning and reports. All have a 3-month minimum contract.',
    },
    includes: {
      'pt-BR': [
        'Reels de até 60s por mês',
        'Artes mensais para o feed',
        'Planejamento de conteúdo',
        'Arte de capa para os Reels',
        'Revisões por post',
        'Nos planos maiores: agendamento e publicação, relatórios de desempenho e entrega em 48h úteis',
      ],
      en: [
        'Reels of up to 60s per month',
        'Monthly feed designs',
        'Content planning',
        'Cover art for Reels',
        'Revisions per post',
        'On the larger plans: scheduling and publishing, performance reports and delivery in 48 business hours',
      ],
    },
    deadline: {
      'pt-BR': 'Contrato mínimo de 3 meses',
      en: '3-month minimum contract',
    },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Planejamento mensal',
          text: 'O conteúdo é planejado com antecedência, de forma mensal ou quinzenal, conforme o plano.',
        },
        {
          title: 'Design por post',
          text: 'Cada post tem design personalizado, com revisões conforme o plano contratado.',
        },
        {
          title: 'Contrato mínimo',
          text: 'O serviço tem contrato mínimo de 3 meses.',
        },
      ],
      en: [
        {
          title: 'Monthly planning',
          text: 'Content is planned in advance, monthly or biweekly, depending on the plan.',
        },
        {
          title: 'Design per post',
          text: 'Each post has a custom design, with revisions according to the chosen plan.',
        },
        {
          title: 'Minimum contract',
          text: 'The service has a 3-month minimum contract.',
        },
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quais são os planos de Social Media?',
          a: 'Starter, Essencial e Crescimento. Eles variam em quantidade de Reels e artes por mês, planejamento e relatórios.',
        },
        {
          q: 'Existe fidelidade mínima?',
          a: 'Sim, o contrato mínimo é de 3 meses.',
        },
        {
          q: 'Qual plano é o ideal para mim?',
          a: 'O Starter é o ponto de entrada para quem ainda não tem presença ativa nas redes. O Essencial busca consistência e o Crescimento trata Social Media como canal de aquisição. Conversamos para indicar o melhor para você.',
        },
        faqPricing['pt-BR'],
      ],
      en: [
        {
          q: 'What are the Social Media plans?',
          a: 'Starter, Essencial and Crescimento. They vary in the number of Reels and designs per month, planning and reports.',
        },
        {
          q: 'Is there a minimum commitment?',
          a: 'Yes, the minimum contract is 3 months.',
        },
        {
          q: 'Which plan is right for me?',
          a: 'Starter is the entry point for those who do not have an active presence on social networks yet. Essencial aims at consistency, and Crescimento treats Social Media as an acquisition channel. We talk to recommend the best fit.',
        },
        faqPricing.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Social Media: Reels e artes mensais | Stellar Studio',
        description:
          'Planos mensais de Social Media com Reels e artes para o feed: Starter, Essencial e Crescimento. Contrato mínimo de 3 meses.',
      },
      en: {
        title: 'Social Media: monthly Reels and designs | Stellar Studio',
        description:
          'Monthly Social Media plans with Reels and feed designs: Starter, Essencial and Crescimento. 3-month minimum contract.',
      },
    },
  },
  {
    id: 'branding',
    slug: { 'pt-BR': 'branding', en: 'branding' },
    featured: false,
    order: 5,
    icon: 'Sparkles',
    name: { 'pt-BR': 'Branding', en: 'Branding' },
    tagline: {
      'pt-BR': 'Identidade visual para fazer da sua marca algo inesquecível.',
      en: 'Visual identity to make your brand unforgettable.',
    },
    tags: {
      'pt-BR': ['Identidade visual', 'Design para papéis', 'Ilustrações'],
      en: ['Visual identity', 'Stationery design', 'Illustrations'],
    },
    summary: {
      'pt-BR':
        'Branding é uma das soluções que oferecemos para transformar ideias em produtos digitais de alto impacto.\n\nO escopo é definido junto com você, a partir de uma conversa e de uma proposta personalizada.',
      en: 'Branding is one of the solutions we offer to turn ideas into high-impact digital products.\n\nThe scope is defined together with you, from a conversation and a personalized proposal.',
    },
    includes: {
      'pt-BR': [
        'Identidade visual',
        'Design para papéis',
        'Ilustrações customizadas',
      ],
      en: ['Visual identity', 'Stationery design', 'Custom illustrations'],
    },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Escopo sob medida',
          text: 'Entendemos suas necessidades para definir o que a sua marca precisa.',
        },
        network['pt-BR'],
        customProposal['pt-BR'],
      ],
      en: [
        {
          title: 'Tailored scope',
          text: 'We understand your needs to define what your brand requires.',
        },
        network.en,
        customProposal.en,
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quais serviços a Stellar Studio oferece?',
          a: 'Oferecemos soluções completas em Branding, Design de Produto, UX/UI Design, Desenvolvimento Front-end e Back-end.',
        },
        {
          q: 'Quanto tempo demora um projeto típico?',
          a: 'O prazo varia conforme a complexidade, mas projetos típicos duram entre 1 e 3 meses, incluindo etapas de planejamento, design, desenvolvimento e testes.',
        },
        faqPricing['pt-BR'],
        faqStart['pt-BR'],
      ],
      en: [
        {
          q: 'What services does Stellar Studio offer?',
          a: 'We offer complete solutions in Branding, Product Design, UX/UI Design, Front-end and Back-end Development.',
        },
        {
          q: 'How long does a typical project take?',
          a: 'The timeframe varies depending on the complexity, but typical projects last between 1 and 3 months, including planning, design, development and testing stages.',
        },
        faqPricing.en,
        faqStart.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Branding e identidade visual | Stellar Studio',
        description:
          'Branding e identidade visual para a sua marca, com design para papéis e ilustrações customizadas. Peça um orçamento.',
      },
      en: {
        title: 'Branding and visual identity | Stellar Studio',
        description:
          'Branding and visual identity for your brand, with stationery design and custom illustrations. Request a quote.',
      },
    },
  },
  {
    id: 'ux-ui',
    slug: { 'pt-BR': 'design-de-produto-ux-ui', en: 'product-design-ux-ui' },
    featured: false,
    order: 6,
    icon: 'Figma',
    name: {
      'pt-BR': 'Design de Produto e UX/UI',
      en: 'Product Design & UX/UI',
    },
    tagline: {
      'pt-BR':
        'Do protótipo ao teste de usabilidade, design pensado para o seu produto.',
      en: 'From prototype to usability testing, design thought for your product.',
    },
    tags: {
      'pt-BR': ['Product Design', 'Prototipagem', 'Testes de usabilidade'],
      en: ['Product Design', 'Prototyping', 'Usability testing'],
    },
    summary: {
      'pt-BR':
        'Design de Produto e UX/UI é uma das nossas soluções para transformar ideias em produtos digitais de alto impacto.\n\nTrabalhamos de produtos completos a entregas específicas, com prototipagem e testes de usabilidade como possíveis entregas extras.',
      en: 'Product Design and UX/UI is one of our solutions to turn ideas into high-impact digital products.\n\nWe work from complete products to specific deliverables, with prototyping and usability testing as possible extra deliverables.',
    },
    includes: {
      'pt-BR': [
        'Design de Produto',
        'UX/UI Design',
        'Prototipagem',
        'Testes de usabilidade',
      ],
      en: [
        'Product Design',
        'UX/UI Design',
        'Prototyping',
        'Usability testing',
      ],
    },
    steps: HIRING_STEPS,
    howWeWork: {
      'pt-BR': [
        {
          title: 'Do conceito ao teste',
          text: 'Prototipagem e testes de usabilidade podem fazer parte do projeto.',
        },
        network['pt-BR'],
        customProposal['pt-BR'],
      ],
      en: [
        {
          title: 'From concept to test',
          text: 'Prototyping and usability testing can be part of the project.',
        },
        network.en,
        customProposal.en,
      ],
    },
    faq: {
      'pt-BR': [
        {
          q: 'Quanto tempo demora um projeto típico?',
          a: 'O prazo varia conforme a complexidade, mas projetos típicos duram entre 1 e 3 meses, incluindo etapas de planejamento, design, desenvolvimento e testes.',
        },
        {
          q: 'O valor da calculadora do site é final?',
          a: 'Não. A calculadora fornece uma estimativa inicial. O valor final é definido após análise detalhada do escopo, requisitos técnicos e recursos envolvidos.',
        },
        faqPricing['pt-BR'],
        faqStart['pt-BR'],
      ],
      en: [
        {
          q: 'How long does a typical project take?',
          a: 'The timeframe varies depending on the complexity, but typical projects last between 1 and 3 months, including planning, design, development and testing stages.',
        },
        {
          q: 'Is the value from the website calculator final?',
          a: 'No. The calculator provides an initial estimate. The final value is determined after a detailed analysis of the scope, technical requirements, and resources involved.',
        },
        faqPricing.en,
        faqStart.en,
      ],
    },
    seo: {
      'pt-BR': {
        title: 'Design de Produto e UX/UI | Stellar Studio',
        description:
          'Design de Produto e UX/UI, com prototipagem e testes de usabilidade, para transformar ideias em produtos digitais. Peça um orçamento.',
      },
      en: {
        title: 'Product Design & UX/UI | Stellar Studio',
        description:
          'Product Design and UX/UI, with prototyping and usability testing, to turn ideas into digital products. Request a quote.',
      },
    },
  },
]

export function getService(id: ServiceId): Service {
  const found = SERVICES.find(s => s.id === id)
  if (!found) throw new Error(`Service not found: ${id}`)
  return found
}

export function getServiceBySlug(
  lang: Lang,
  slug: string
): Service | undefined {
  return SERVICES.find(s => s.slug[lang] === slug)
}

export function getFeaturedServices(): Service[] {
  return SERVICES.filter(s => s.featured).sort((a, b) => a.order - b.order)
}
