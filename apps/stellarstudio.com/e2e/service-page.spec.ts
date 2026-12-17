import { expect, test } from '@playwright/test'
import { getService } from '@/content/services'

const service = getService('site-institucional')

const cases = [
  {
    lang: 'pt-BR' as const,
    path: '/pt-BR/servicos/site-institucional',
    servicesHref: '/pt-BR/servicos',
    headings: [
      'O que está incluso',
      'Como contratar',
      'Como trabalhamos',
      'Perguntas frequentes',
      'Outros serviços',
    ],
    custom: 'Sob consulta',
    deadline: 'Entrega em 14 a 21 dias',
    quote: 'Pedir orçamento',
    others: 'Outros serviços',
    home: 'Início',
    parent: 'Serviços',
  },
  {
    lang: 'en' as const,
    path: '/en/services/institutional-website',
    servicesHref: '/en/services',
    headings: [
      "What's included",
      'How to hire us',
      'How we work',
      'Frequently asked questions',
      'Other services',
    ],
    custom: 'Custom quote',
    deadline: 'Delivered in 14 to 21 days',
    quote: 'Request a quote',
    others: 'Other services',
    home: 'Home',
    parent: 'Services',
  },
]

for (const c of cases) {
  test.describe(c.path, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(c.path)
    })

    test('estrutura, textos e sem preço', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1)
      await expect(page.locator('h1')).toContainText(service.name[c.lang])
      for (const h of c.headings) {
        await expect(page.getByRole('heading', { level: 2, name: h })).toBeVisible()
      }
      await expect(page.getByText(c.custom, { exact: false }).first()).toBeVisible()
      await expect(page.getByText(c.deadline).first()).toBeVisible()
      const body = await page.locator('body').innerText()
      expect(body).not.toMatch(/R\$\s?\d/)
    })

    test('respostas do FAQ estão no HTML do servidor, sem clique', async ({ request }) => {
      const res = await request.get(c.path)
      const html = await res.text()
      for (const item of service.faq[c.lang]) {
        // O HTML escapa aspas/apóstrofos; compara pelo trecho inicial sem eles.
        const probe = item.a.split(/["'&<>]/)[0].trim()
        expect(html, item.q).toContain(probe)
      }
    })

    test('FAQ abre e fecha pelo teclado', async ({ page }) => {
      const first = page.locator('details summary').first()
      const details = page.locator('details').first()
      await expect(details).not.toHaveAttribute('open', '')
      await first.focus()
      await page.keyboard.press('Enter')
      await expect(details).toHaveAttribute('open', '')
      await page.keyboard.press('Enter')
      await expect(details).not.toHaveAttribute('open', '')
    })

    test('JSON-LD Service sem offers', async ({ page }) => {
      const blocks = await page
        .locator('script[type="application/ld+json"]')
        .allTextContents()
      const svc = blocks.find((b) => b.includes('"@type":"Service"'))
      expect(svc).toBeTruthy()
      expect(svc).not.toContain('"offers"')
    })

    test('breadcrumb, título e âncora do orçamento', async ({ page }) => {
      await expect(
        page
          .getByRole('navigation', { name: /breadcrumb|trilha/i })
          .locator(`a[href="${c.servicesHref}"]`),
      ).toBeVisible()
      const crumbs = page.getByRole('navigation', { name: /breadcrumb|trilha/i })
      await expect(crumbs.locator('li').nth(0).locator('a')).toHaveText(c.home)
      await expect(crumbs.locator('li').nth(1).locator('a')).toHaveText(c.parent)
      await expect(page).toHaveTitle(service.seo[c.lang].title)
      await page.getByRole('link', { name: new RegExp(c.quote) }).first().click()
      await expect(page).toHaveURL(/#orcamento$/)
      await expect(page.locator('#orcamento')).toBeInViewport()
    })

    test('3 outros serviços, sem a página atual', async ({ page }) => {
      const section = page.locator('section', {
        has: page.getByRole('heading', { level: 2, name: c.others }),
      })
      const links = section.locator('a')
      await expect(links).toHaveCount(3)
      const hrefs = await links.evaluateAll((as) =>
        as.map((a) => a.getAttribute('href')),
      )
      expect(hrefs).not.toContain(c.path)
    })
  })
}
