'use client'

import en from '@/dictionaries/en.json'
import pt from '@/dictionaries/pt.json'
import { useLang } from '@/hooks/useLang'

export function useDictionary() {
  return useLang() === 'en' ? en : pt
}
