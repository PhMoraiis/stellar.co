import { expect, test } from '@playwright/test'

// Testes só por request: rodar no mobile não acrescenta nada
test.beforeEach(({ request: _request }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'request-based; desktop only')
})

const GOOGLEBOT = { 'user-agent': 'Googlebot' }
const NOINDEX = '<meta name="robots" content="noindex, follow"'

const ok = [
  '/pt-BR/servicos',
  '/en/services',
  '/pt-BR/servicos/site-institucional',
  '/en/services/institutional-website',
  '/pt-BR/cases',
  '/en/cases/hook-asaas',
  '/pt-BR/cases/pathway',
]
const notFound = [
  '/en/servicos',
  '/pt-BR/services',
  '/pt-BR/servicos/nao-existe',
  '/pt-BR/cases/em-breve-1',
  '/en/cases/coming-soon-1',
  '/pt-BR/privacidade',
]

for (const path of ok) {
  test(`200 e um único h1 em ${path}`, async ({ request }) => {
    const res = await request.get(path, { headers: GOOGLEBOT })
    expect(res.status()).toBe(200)
    expect(((await res.text()).match(/<h1/g) ?? []).length).toBe(1)
  })
}

for (const path of notFound) {
  test(`404 em ${path}`, async ({ request }) => {
    expect((await request.get(path)).status()).toBe(404)
  })
}

for (const path of ['/pt-BR/cases', '/en/cases/lumi-care']) {
  test(`indexável em ${path}`, async ({ request }) => {
    const html = await (await request.get(path, { headers: GOOGLEBOT })).text()
    expect(html).not.toContain(NOINDEX)
  })
}

test('sitemap lista os cases publicados', async ({ request }) => {
  const xml = await (await request.get('/sitemap.xml')).text()
  for (const slug of ['lumi-care', 'hook-asaas', 'pathway']) {
    expect(xml).toContain(`/pt-BR/cases/${slug}`)
    expect(xml).toContain(`/en/cases/${slug}`)
  }
})

test('serviço é indexável e tem hreflang x-default', async ({ request }) => {
  const html = await (
    await request.get('/pt-BR/servicos/site-institucional', { headers: GOOGLEBOT })
  ).text()
  expect(html).not.toContain(NOINDEX)
  expect(html).toContain('hrefLang="x-default"')
})

test('@privacy-on política de privacidade responde 200', async ({ request }) => {
  for (const path of ['/pt-BR/privacidade', '/en/privacy']) {
    const res = await request.get(path, { headers: GOOGLEBOT })
    expect(res.status()).toBe(200)
    expect(((await res.text()).match(/<h1/g) ?? []).length).toBe(1)
  }
})
