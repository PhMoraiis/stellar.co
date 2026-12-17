import { type NextRequest, NextResponse } from 'next/server'
import { match } from '@formatjs/intl-localematcher'
import Negotiator from 'negotiator'

const locales = ['en', 'pt-BR']
const defaultLocale = 'pt-BR'

// Get the preferred locale from request headers
function getLocale(request: NextRequest): string {
  const negotiatorHeaders = Object.fromEntries(request.headers)
  
  // Sem Accept-Language o Negotiator devolve '*', que quebra o match
  const languages = new Negotiator({ headers: negotiatorHeaders })
    .languages()
    .filter(language => language !== '*')
  return match(languages, locales, defaultLocale)
}

export function proxy(request: NextRequest) {
  // Check if there is any supported locale in the pathname
  const { pathname } = request.nextUrl

  const isPublicFile = /\.[^/]+$/.test(pathname)
  // Rotas internas do Next (otimizador de imagens, chunks) nunca recebem prefixo de idioma
  const isStaticRoute =
    pathname.startsWith('/_next/') ||
    pathname.startsWith('/images/') ||
    pathname.startsWith('/fonts/') ||
    pathname.startsWith('/favicon.ico')

  if (isPublicFile || isStaticRoute) {
    return NextResponse.next()
  }

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )
 
  if (pathnameHasLocale) return
 
  // Redirect if there is no locale
  const locale = getLocale(request)
  request.nextUrl.pathname = `/${locale}${pathname}`
  // e.g. incoming request is /products
  // The new URL is now /pt-BR/products
  return NextResponse.redirect(request.nextUrl)
}
