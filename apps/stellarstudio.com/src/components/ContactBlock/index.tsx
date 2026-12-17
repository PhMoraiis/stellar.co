import { getDictionary } from '@/app/dictionaries'
import { SERVICES } from '@/content/services'
import type { ServiceId } from '@/content/types'
import { isPrivacyPolicyReviewed } from '@/lib/flags'
import type { Lang } from '@/lib/i18n'
import { homePath, sectionPath, servicePath } from '@/lib/routes'
import ContactActions from './ContactActions'
import QuoteForm from './QuoteForm'

type Props = {
  lang: Lang
  defaultService: ServiceId | 'unsure'
  /**
   * Caminho da página de origem, registrado no e-mail do pedido. Padrão: a
   * página do serviço pré-selecionado (ou a home, se for "Não sei ainda").
   */
  page?: string
}

export default async function ContactBlock({
  lang,
  defaultService,
  page,
}: Props) {
  const dict = await getDictionary(lang)
  const showForm = isPrivacyPolicyReviewed()
  const services = [...SERVICES]
    .sort((a, b) => a.order - b.order)
    .map(s => ({ id: s.id, name: s.name[lang] }))
  const title = dict.contact.title

  return (
    <section
      id="orcamento"
      aria-labelledby="orcamento-title"
      className="scroll-mt-28 px-4 pb-24 sm:px-6"
    >
      <div className="mx-auto max-w-6xl rounded-3xl bg-[#171718] px-6 py-12 text-white sm:px-10 lg:px-14 lg:py-16">
        <div
          className={
            showForm
              ? 'grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]'
              : 'grid gap-12'
          }
        >
          <div className="flex flex-col gap-8">
            <h2
              id="orcamento-title"
              className="font-movatif text-3xl uppercase leading-tight sm:text-4xl lg:text-5xl"
            >
              {title.slice(0, -1)}
              <span className="text-primaryds">{title.slice(-1)}</span>
            </h2>
            <p className="max-w-md text-zinc-300">{dict.contact.text}</p>
            <ContactActions
              calLabel={dict.contact.calButton}
              directLabel={dict.contact.direct}
              whatsappLabel={dict.contact.whatsappLabel}
              whatsappNumber={dict.contact.whatsappNumber}
              emailLabel={dict.contact.emailLabel}
            />
          </div>

          {showForm && (
            <QuoteForm
              lang={lang}
              page={
                page ??
                (defaultService === 'unsure'
                  ? homePath(lang)
                  : servicePath(lang, defaultService))
              }
              defaultService={defaultService}
              services={services}
              dict={dict.quoteForm}
              whatsappNumber={dict.contact.whatsappNumber}
              privacyHref={sectionPath(lang, 'privacy')}
            />
          )}
        </div>
      </div>
    </section>
  )
}
