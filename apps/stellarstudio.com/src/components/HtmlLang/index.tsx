'use client'

import { useEffect } from 'react'

/**
 * O <html> vive no layout raiz, que não recebe o idioma da rota.
 * Ajusta o atributo depois da hidratação e a cada troca de idioma.
 */
export default function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])

  return null
}
