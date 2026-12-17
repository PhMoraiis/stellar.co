import { expect, test } from '@playwright/test'

test.describe('@privacy-on política de privacidade', () => {
  test('@privacy-on pt-BR traz h1, operadores, art. 18 e contato', async ({ page }) => {
    await page.goto('/pt-BR/privacidade')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Política de Privacidade/)
    const main = page.locator('main')
    for (const term of ['Resend', 'Meta', 'Google', 'Cal.com', 'art. 18', 'hello@stellarbr.studio']) {
      await expect(main).toContainText(term)
    }
    await expect(page.locator('a[href="mailto:hello@stellarbr.studio"]').first()).toBeVisible()
    await expect(page.locator('main time[datetime]')).toHaveCount(1)
  })

  test('@privacy-on en traz h1 Privacy Policy e o e-mail', async ({ page }) => {
    await page.goto('/en/privacy')
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Privacy Policy/)
    await expect(page.locator('a[href="mailto:hello@stellarbr.studio"]').first()).toBeVisible()
  })
})
