export default function StructuredData() {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "name": "Stellar Studio",
    "alternateName": "Stellar",
    "url": "https://stellarbr.studio",
    "logo": "https://stellarbr.studio/icons/icon-256x256.png",
    "email": "hello@stellarbr.studio",
    "description": "Stellar é uma agência de tecnologia estratégica e criativa especializada em design, desenvolvimento web e mobile, branding e soluções digitais inovadoras.",
    "foundingDate": "2024",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "BR",
      "addressLocality": "Brasília"
    },
    "contactPoint": {
      "@type": "ContactPoint",
      "contactType": "customer service",
      "email": "hello@stellarbr.studio",
      "telephone": "+55-61-99289-8846",
      "availableLanguage": ["Portuguese", "English"]
    },
    "sameAs": [
      "https://www.linkedin.com/company/stellarstudiobr",
      "https://www.instagram.com/stellarstudio.br/"
    ],
    "serviceArea": {
      "@type": "Country",
      "name": "Brasil"
    },
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Serviços de Tecnologia",
      "itemListElement": [
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Design Digital",
            "description": "Criação de interfaces e experiências digitais únicas"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Desenvolvimento Web",
            "description": "Desenvolvimento de aplicações web modernas e responsivas"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Desenvolvimento Mobile",
            "description": "Criação de aplicativos móveis para iOS e Android"
          }
        },
        {
          "@type": "Offer",
          "itemOffered": {
            "@type": "Service",
            "name": "Branding",
            "description": "Desenvolvimento de identidade visual e estratégia de marca"
          }
        }
      ]
    }
  }

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Stellar Studio",
    "url": "https://stellarbr.studio",
    "description": "Agência de tecnologia estratégica e criativa especializada em design, desenvolvimento web e mobile, branding e soluções digitais inovadoras.",
    "inLanguage": ["pt-BR", "en"],
    "publisher": {
      "@type": "Organization",
      "name": "Stellar Studio"
    }
  }

  return (
    <>
      <JsonLd data={organizationSchema} />
      <JsonLd data={websiteSchema} />
    </>
  )
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: JSON-LD estático, com "<" escapado
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, '\\u003c')
      }}
    />
  )
}
