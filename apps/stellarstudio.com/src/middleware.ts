export { proxy as middleware } from './proxy'

// O Next só lê o `config` declarado neste arquivo: reexportar de './proxy' fazia o matcher ser ignorado
export const config = {
  matcher: [
    // Ignora rotas internas e arquivos públicos (ex.: .png, .svg, .js)
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)',
  ],
}
