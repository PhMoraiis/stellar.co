import { expect, test } from '@playwright/test'

test('/en: aria-labels de header e rodapé em inglês', async ({ page, isMobile }) => {
  await page.goto('/en')
  await expect(page.locator('header[aria-label="Main navigation"]')).toHaveCount(1)
  await expect(page.getByRole('link', { name: 'Stellar Studio - Home' }).first()).toBeAttached()
  if (!isMobile) {
    await expect(page.locator('nav[aria-label="Primary menu"]')).toHaveCount(1)
    await expect(page.locator('nav[aria-label="Secondary menu"]')).toHaveCount(1)
  }
  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: 'Stellar Studio on WhatsApp' })).toBeAttached()
  await expect(footer.getByRole('link', { name: 'Stellar Studio on Instagram' })).toBeAttached()
  // Nenhum rótulo (aria-label) em português escapa para /en
  const labels = await page.locator('[aria-label]').evaluateAll(els =>
    els.map(e => e.getAttribute('aria-label') ?? ''),
  )
  for (const l of labels) {
    expect(l, l).not.toMatch(/Navegação|Voltar ao topo|Menu principal|Menu secundário|da Stellar Studio|Página inicial|Seção principal/)
  }
})

test('/en: botão de voltar ao topo em inglês', async ({ page }) => {
  await page.goto('/en')
  await page.evaluate(() => window.scrollTo(0, 3000))
  await expect(page.getByRole('button', { name: 'Back to top' })).toBeAttached({ timeout: 10_000 })
})

test('/pt-BR mantém os rótulos em português', async ({ page }) => {
  await page.goto('/pt-BR')
  await expect(page.locator('header[aria-label="Navegação principal"]')).toHaveCount(1)
  await expect(page.locator('footer').getByRole('link', { name: 'WhatsApp da Stellar Studio' })).toBeAttached()
})
