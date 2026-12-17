import Link from 'next/link'
import JsonLd from '@/components/JsonLd'
import type { Lang } from '@/lib/i18n'

const BASE = 'https://stellarbr.studio'

type Item = { name: string; href?: string }

export default function Breadcrumbs({ lang, items }: { lang: Lang; items: Item[] }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      ...(item.href ? { item: `${BASE}${item.href}` } : {}),
    })),
  }

  return (
    <>
      <nav aria-label={lang === 'en' ? 'Breadcrumb' : 'Trilha de navegação'}>
        <ol className="flex flex-wrap items-center gap-2 text-sm text-white/60">
          {items.map((item, i) => {
            const last = i === items.length - 1
            return (
              <li key={`${item.name}-${i}`} className="flex items-center gap-2">
                {item.href && !last ? (
                  <Link href={item.href} className="hover:text-white">
                    {item.name}
                  </Link>
                ) : (
                  <span aria-current={last ? 'page' : undefined}>{item.name}</span>
                )}
                {!last && <span aria-hidden="true">/</span>}
              </li>
            )
          })}
        </ol>
      </nav>
      <JsonLd data={schema} />
    </>
  )
}
