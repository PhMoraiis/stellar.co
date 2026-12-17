import 'server-only'
import type { Lang } from '@/lib/i18n'

export type Dictionary = typeof import('../dictionaries/pt.json')

const dictionaries: Record<Lang, () => Promise<Dictionary>> = {
  en: () => import('../dictionaries/en.json').then((module) => module.default),
  'pt-BR': () =>
    import('../dictionaries/pt.json').then((module) => module.default),
}

export const getDictionary = async (lang: Lang): Promise<Dictionary> =>
  dictionaries[lang]()
