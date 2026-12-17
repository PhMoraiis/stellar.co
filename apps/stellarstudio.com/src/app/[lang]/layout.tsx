import type { Metadata } from 'next'
import HtmlLang from '@/components/HtmlLang'

// Gera as duas versões no build (HTML estático e cacheável) e responde 404 para qualquer outro valor de [lang]
export const dynamicParams = false

export function generateStaticParams() {
  return [{ lang: 'pt-BR' }, { lang: 'en' }]
}

// Função para gerar metadados baseados no idioma
export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const { lang } = await params
  
  // Configurações de idioma
  const locales = {
    'pt-BR': {
      title: 'Stellar | Agência de Tecnologia Estratégica e Criativa',
      description: 'Stellar é uma agência de tecnologia estratégica e criativa especializada em design, desenvolvimento web e mobile, branding e soluções digitais inovadoras para empresas que querem se destacar no mercado.',
      keywords: [
        'agência de tecnologia',
        'design digital',
        'desenvolvimento web',
        'desenvolvimento mobile',
        'branding',
        'soluções digitais',
        'UX/UI design',
        'aplicações web',
        'aplicações mobile',
        'consultoria tecnológica',
        'transformação digital'
      ],
      locale: 'pt_BR',
      lang: 'pt-BR',
      ogImage: '/images/og-image.jpg',
      ogImageAlt: 'Stellar Studio - Agência de Tecnologia'
    },
    'en': {
      title: 'Stellar | Strategic and Creative Technology Agency',
      description: 'Stellar is a strategic and creative technology agency specialized in design, web and mobile development, branding and innovative digital solutions for companies that want to stand out in the market.',
      keywords: [
        'technology agency',
        'digital design',
        'web development',
        'mobile development',
        'branding',
        'digital solutions',
        'UX/UI design',
        'web applications',
        'mobile applications',
        'technology consulting',
        'digital transformation'
      ],
      locale: 'en_US',
      lang: 'en',
      ogImage: '/images/og-image-en.jpg',
      ogImageAlt: 'Stellar Studio - Technology Agency'
    }
  }

  const config = locales[lang as keyof typeof locales] || locales['pt-BR']

  return {
    // `absolute` evita que o template do layout raiz repita "| Stellar Studio" no fim
    title: {
      absolute: config.title,
      template: '%s | Stellar Studio'
    },
    description: config.description,
    keywords: config.keywords,
    authors: [{ name: 'Stellar Studio' }],
    creator: 'Stellar Studio',
    publisher: 'Stellar Studio',
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    metadataBase: new URL('https://stellarbr.studio'),
    alternates: {
      canonical: `/${lang}`,
      languages: {
        'pt-BR': '/pt-BR',
        'en': '/en',
        // A raiz redireciona conforme o idioma do navegador
        'x-default': '/',
      },
    },
    openGraph: {
      type: 'website',
      locale: config.locale,
      url: `https://stellarbr.studio/${lang}`,
      title: config.title,
      description: config.description,
      siteName: 'Stellar Studio',
      images: [
        {
          url: config.ogImage,
          width: 1200,
          height: 630,
          alt: config.ogImageAlt,
        },
      ],
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-video-preview': -1,
        'max-image-preview': 'large',
        'max-snippet': -1,
      },
    },
    verification: {
      google: 'vbr2Pic0ChQLdNGomO3bIS4M9L3y6hCVswVS02qQsC4',
      yandex: '0e6969f1923bc884',
    },
  }
}

export default async function LangLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const { lang } = await params

  // O lang no conteúdo já sai no HTML do servidor; o HtmlLang corrige o <html> no cliente
  return (
    <div lang={lang}>
      <HtmlLang lang={lang} />
      {children}
    </div>
  )
}