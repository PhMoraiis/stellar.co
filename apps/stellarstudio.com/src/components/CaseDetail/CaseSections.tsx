import Image from 'next/image'
// Dicionário importado direto (JSON) para manter a renderização síncrona.
import en from '@/dictionaries/en.json'
import pt from '@/dictionaries/pt.json'
import type { Case } from '@/content/types'
import type { Lang } from '@/lib/i18n'

function Title({ children }: { children: string }) {
  return (
    <h2 className="font-movatif text-3xl uppercase leading-tight md:text-5xl">
      {children}
      <span className="text-primaryds">.</span>
    </h2>
  )
}

export default function CaseSections({
  lang,
  item,
}: {
  lang: Lang
  item: Case
}) {
  const t = (lang === 'en' ? en : pt).casePage
  const results = item.results[lang]
  const testimonial = item.testimonial?.[lang]

  return (
    <div className="space-y-24">
      <section>
        <Title>{t.challenge}</Title>
        <p className="mt-8 max-w-3xl text-lg text-zinc-700">
          {item.challenge[lang]}
        </p>
      </section>

      <section>
        <Title>{t.solution}</Title>
        <p className="mt-8 max-w-3xl text-lg text-zinc-700">
          {item.solution[lang]}
        </p>
      </section>

      {item.gallery.length > 0 && (
        <section>
          <Title>{t.gallery}</Title>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2">
            {item.gallery.map(img => (
              <li
                key={`${img.src}-${img.alt[lang]}`}
                className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#E8DED0]"
              >
                <Image
                  src={img.src}
                  alt={img.alt[lang]}
                  fill
                  sizes="(min-width: 640px) 50vw, 100vw"
                  className="object-cover"
                />
              </li>
            ))}
          </ul>
        </section>
      )}

      {results.length > 0 && (
        <section>
          <Title>{t.results}</Title>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {results.map(r => (
              <li
                key={`${r.value}-${r.label}`}
                className="rounded-2xl bg-[#171718] p-6 text-white"
              >
                <span className="font-movatif text-4xl text-primaryds">
                  {r.value}
                </span>
                <p className="mt-2 text-zinc-300">{r.label}</p>
              </li>
            ))}
          </ul>
        </section>
      )}

      {testimonial && (
        <section>
          <Title>{t.testimonial}</Title>
          <figure className="mt-8 max-w-3xl rounded-2xl bg-[#E8DED0] p-8 text-neutral-800">
            <blockquote className="text-xl">{testimonial.quote}</blockquote>
            <figcaption className="mt-4 text-sm font-medium">
              {testimonial.author}, {testimonial.role}
            </figcaption>
          </figure>
        </section>
      )}
    </div>
  )
}
