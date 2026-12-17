'use client'

import { useParams } from 'next/navigation'
import { isLang, type Lang } from '@/lib/i18n'

export function useLang(): Lang {
  const params = useParams()
  const raw = Array.isArray(params?.lang) ? params.lang[0] : params?.lang
  return isLang(raw) ? raw : 'pt-BR'
}
