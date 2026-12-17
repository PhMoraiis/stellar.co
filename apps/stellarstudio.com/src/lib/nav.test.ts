import { describe, expect, it } from 'vitest'
import en from '@/dictionaries/en.json'
import pt from '@/dictionaries/pt.json'
import { footerLinks, navLinks } from './nav'

describe('navLinks', () => {
  it('desktop fora da home: rotas e âncoras absolutas', () => {
    expect(navLinks('en', false, en).desktop.map((l) => l.href)).toEqual([
      '/en/services',
      '/en/cases',
      '/en#pricing',
      '/en#faq',
    ])
  })

  it('desktop na home: âncoras locais', () => {
    expect(navLinks('en', true, en).desktop.map((l) => l.href)).toEqual([
      '/en/services',
      '/en/cases',
      '#pricing',
      '#faq',
    ])
  })

  it('all tem 6 itens na ordem do menu', () => {
    const { all } = navLinks('pt-BR', false, pt)
    expect(all.map((l) => l.name)).toEqual([
      'Serviços',
      'Cases',
      'Sobre',
      'Soluções',
      'Orçamentos',
      'FAQ',
    ])
    expect(all.map((l) => l.href)).toEqual([
      '/pt-BR/servicos',
      '/pt-BR/cases',
      '/pt-BR#about',
      '/pt-BR#solutions',
      '/pt-BR#pricing',
      '/pt-BR#faq',
    ])
  })
})

describe('footerLinks', () => {
  it('só inclui Privacidade com a política revisada', () => {
    expect(footerLinks('pt-BR', false, pt, false)).toHaveLength(6)
    const withPrivacy = footerLinks('pt-BR', false, pt, true)
    expect(withPrivacy).toHaveLength(7)
    expect(withPrivacy.at(-1)).toMatchObject({ name: 'Privacidade', href: '/pt-BR/privacidade' })
  })
})
