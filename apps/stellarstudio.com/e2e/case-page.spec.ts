import { expect, test } from '@playwright/test'

const path = '/pt-BR/cases/lumi-care'

test.describe(path, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(path)
  })

  test('mostra capa, desafio, solução e galeria', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('main')).toContainText('Lumi Care')
    await expect(page.getByRole('heading', { level: 2, name: 'Desafio' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Solução' })).toBeVisible()
    await expect(page.getByRole('heading', { level: 2, name: 'Galeria' })).toBeVisible()
    await expect(page.getByText('Case em breve')).toHaveCount(0)
    const cover = page.locator('main img[src*="lumi-care"]').first()
    await expect(cover).toBeVisible()
    await expect.poll(() => cover.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0)
    await expect(page.locator('#orcamento')).toBeVisible()
  })

  test('galeria com texto alternativo em todas as imagens', async ({ page }) => {
    const imgs = page.getByRole('heading', { level: 2, name: 'Galeria' }).locator('xpath=..').locator('img')
    expect(await imgs.count()).toBeGreaterThanOrEqual(2)
    for (const alt of await imgs.evaluateAll(list => list.map(i => i.getAttribute('alt'))))
      expect(alt?.trim().length).toBeGreaterThan(10)
  })

  test('link do serviço envolvido', async ({ page }) => {
    await expect(
      page.locator('main a[href="/pt-BR/servicos/site-institucional"]').first(),
    ).toBeVisible()
  })

  test('outros cases com links para os demais projetos', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 2, name: 'Outros cases' })).toBeVisible()
    await expect(page.locator('main a[href="/pt-BR/cases/hook-asaas"]')).toHaveCount(1)
    await expect(page.locator('main a[href="/pt-BR/cases/pathway"]')).toHaveCount(1)
  })

  test('indexável', async ({ page }) => {
    const content = await page.locator('meta[name="robots"]').getAttribute('content')
    expect(content ?? '').not.toContain('noindex')
  })
})
