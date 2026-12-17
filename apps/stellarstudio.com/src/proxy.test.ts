import { NextRequest } from 'next/server'
import { describe, expect, it } from 'vitest'
import { proxy } from './proxy'

const req = (path: string) =>
  new NextRequest(`https://stellarbr.studio${path}`, {
    headers: { 'accept-language': 'pt-BR' },
  })

describe('proxy', () => {
  it('não redireciona o otimizador de imagens do Next', () => {
    const res = proxy(req('/_next/image?url=%2Fimages%2Fcases%2Flumi-care%2Fcapa.webp&w=1200&q=75'))
    expect(res?.headers.get('location') ?? null).toBeNull()
  })

  it('não redireciona arquivos públicos', () => {
    expect(proxy(req('/images/og-image.jpg'))?.headers.get('location') ?? null).toBeNull()
  })

  it('redireciona caminho sem idioma para o idioma preferido', () => {
    expect(proxy(req('/cases'))?.headers.get('location')).toBe('https://stellarbr.studio/pt-BR/cases')
  })
})
