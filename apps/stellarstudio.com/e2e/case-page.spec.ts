import { expect, test } from '@playwright/test'

const path = '/pt-BR/cases/em-breve-1'

test.describe(path, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(path)
  })

  test('placeholder mostra só o aviso, sem desafio nem solução', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toContainText('Case em breve')
    await expect(page.getByRole('heading', { level: 2, name: 'Desafio' })).toHaveCount(0)
    await expect(page.getByRole('heading', { level: 2, name: 'Solução' })).toHaveCount(0)
    await expect(page.locator('#orcamento')).toBeVisible()
  })

  test('link do serviço envolvido', async ({ page }) => {
    await expect(
      page.locator('main a[href="/pt-BR/servicos/site-institucional"]').first(),
    ).toBeVisible()
  })

  test('noindex, follow', async ({ page }) => {
    const content = await page.locator('meta[name="robots"]').getAttribute('content')
    expect(content).toContain('noindex')
    expect(content).toContain('follow')
  })
})
