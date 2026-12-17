// RASCUNHO — pendente de revisão jurídica. Só é publicado com PRIVACY_POLICY_REVIEWED=true.
// O texto vive em `src/content/privacy.ts`; este componente só o apresenta.
import Breadcrumbs from '@/components/Breadcrumbs'
import { PRIVACY_CONTACT_EMAIL, PRIVACY_POLICY } from '@/content/privacy'
import type { Lang } from '@/lib/i18n'

const EMAIL = PRIVACY_CONTACT_EMAIL

const LABELS: Record<Lang, { title: string; home: string; updated: string; locale: string }> = {
  'pt-BR': {
    title: 'Política de Privacidade',
    home: 'Stellar Studio',
    updated: 'Atualizada em',
    locale: 'pt-BR',
  },
  en: { title: 'Privacy Policy', home: 'Stellar Studio', updated: 'Last updated', locale: 'en-US' },
}

// Transforma o e-mail de contato em link mailto sem alterar o texto
function withMailto(text: string) {
  const parts = text.split(EMAIL)
  return parts.flatMap((part, i) =>
    i === 0
      ? [part]
      : [
          <a
            key={`${i}-${part.length}`}
            href={`mailto:${EMAIL}`}
            className="text-zinc-900 underline underline-offset-4 hover:text-primaryds"
          >
            {EMAIL}
          </a>,
          part,
        ],
  )
}

export default function PrivacyPolicy({ lang }: { lang: Lang }) {
  const t = LABELS[lang]
  const date = new Date(`${PRIVACY_POLICY.updatedAt}T00:00:00Z`).toLocaleDateString(t.locale, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  return (
    <div className="mx-auto max-w-6xl px-6 pt-32 pb-24">
      <Breadcrumbs
        lang={lang}
        items={[{ name: t.home, href: `/${lang}` }, { name: t.title }]}
      />
      <article className="mt-10 max-w-3xl text-zinc-700">
        <header>
          <h1 className="font-movatif text-4xl uppercase leading-none text-zinc-900 md:text-6xl">
            {t.title}
            <span aria-hidden="true" className="text-primaryds">.</span>
          </h1>
          <p className="mt-6 text-sm text-zinc-600">
            {t.updated}{' '}
            <time dateTime={PRIVACY_POLICY.updatedAt}>{date}</time>
          </p>
        </header>
        {PRIVACY_POLICY.sections[lang].map((section) => (
          <section key={section.title} className="mt-10">
            <h2 className="text-xl font-semibold text-zinc-900 md:text-2xl">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="mt-4 leading-relaxed">
                {withMailto(paragraph)}
              </p>
            ))}
          </section>
        ))}
      </article>
    </div>
  )
}
