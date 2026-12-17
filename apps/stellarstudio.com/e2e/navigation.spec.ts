import { expect, type Page, test } from '@playwright/test'
import { contrast, installContrast } from './contrast'

const SERVICE = '/pt-BR/servicos/site-institucional'

const menuButton = (page: Page) => page.locator('header button[aria-expanded]')
const drawer = (page: Page) => page.getByRole('dialog')

async function open(page: Page, path: string) {
  await page.addInitScript(installContrast)
  await page.goto(path)
  await page.waitForLoadState('networkidle')
}

test.describe('desktop', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(isMobile, 'desktop only')
  })

  test('Orçamentos fora da home leva a /pt-BR#pricing e mostra a seção', async ({ page }) => {
    await open(page, SERVICE)
    await page.locator('header').getByRole('link', { name: 'Orçamentos' }).click()
    await expect(page).toHaveURL(/\/pt-BR#pricing$/)
    await expect(page.locator('#pricing')).toBeInViewport()
  })

  test('links do header têm contraste AA no topo da página interna', async ({ page }) => {
    await open(page, SERVICE)
    const links = page.locator('header nav a')
    await expect(links).toHaveCount(4)
    const pairs = await links.evaluateAll((els) =>
      els.map((el) => {
        const r = el.getBoundingClientRect()
        const behind = document
          .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
          .filter((e) => !e.closest('header'))
          .map((e) => getComputedStyle(e).backgroundColor)
          .find((c) => c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent')
        const page = getComputedStyle(document.body).backgroundColor
        return {
          fg: getComputedStyle(el).color,
          bg: behind ?? (page === 'rgba(0, 0, 0, 0)' ? 'rgb(255,255,255)' : page),
        }
      }),
    )
    for (const { fg, bg } of pairs) {
      expect(await contrast(page, fg, bg), `${fg} sobre ${bg}`).toBeGreaterThanOrEqual(4.5)
    }
  })

  test('scroll-padding-top cobre o header fixo (WCAG 2.4.11)', async ({ page }) => {
    await open(page, SERVICE)
    const padding = await page.evaluate(() =>
      Number.parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop),
    )
    const header = await page.locator('header').first().evaluate((el) => el.getBoundingClientRect().bottom)
    expect(padding).toBeGreaterThanOrEqual(header)
  })

  test('link ativo: aria-current na listagem, estilo ativo no detalhe', async ({ page }) => {
    await open(page, '/pt-BR/servicos')
    const services = page.locator('header nav').getByRole('link', { name: 'Serviços' })
    await expect(services).toHaveAttribute('aria-current', 'page')
    await expect(page.locator('header nav').getByRole('link', { name: 'Cases' })).not.toHaveAttribute(
      'aria-current',
      'page',
    )

    await page.goto(SERVICE)
    const detail = page.locator('header nav').getByRole('link', { name: 'Serviços' })
    await expect(detail).not.toHaveAttribute('aria-current', 'page')
    await expect(detail).toHaveAttribute('data-active', 'true')
  })

  test('troca de idioma na página do serviço, sem recarregar', async ({ page }) => {
    await open(page, SERVICE)
    await page.evaluate(() => {
      ;(window as unknown as { __marker: number }).__marker = 1
    })
    const toggle = page.locator('footer').getByRole('switch')
    await toggle.scrollIntoViewIfNeeded()
    await toggle.click()
    await expect(page).toHaveURL(/\/en\/services\/institutional-website$/, { timeout: 15_000 })
    expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1)
    await expect
      .poll(() => page.evaluate(() => document.documentElement.lang))
      .toBe('en')
  })

  test('compacto depois de rolar: links legíveis sobre o fundo grafite', async ({ page }) => {
    await open(page, '/pt-BR')
    await page.mouse.wheel(0, 1500)
    await page.waitForTimeout(500)
    await page.mouse.wheel(0, -200)
    const links = page.locator('header nav a')
    await expect(links.first()).toBeVisible()
    const fg = await links.last().evaluate((el) => getComputedStyle(el.querySelector('span') ?? el).color)
    const bg = await page.locator('header > div').evaluate((el) => getComputedStyle(el).backgroundColor)
    expect(await contrast(page, fg, bg)).toBeGreaterThanOrEqual(4.5)
  })
})

test.describe('menu mobile', () => {
  test.beforeEach(({ isMobile }) => {
    test.skip(!isMobile, 'mobile only')
  })

  test('abre, prende o foco, fecha com Esc e devolve o foco', async ({ page }) => {
    await open(page, '/pt-BR/servicos')
    const button = menuButton(page)
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toHaveAttribute('aria-label', 'Menu')
    await button.click()
    await expect(button).toHaveAttribute('aria-expanded', 'true')
    await expect(drawer(page)).toBeVisible()
    await expect(drawer(page).getByRole('link')).toHaveCount(6)
    await expect(drawer(page).getByRole('heading', { name: 'Menu' })).toBeAttached()

    for (let i = 0; i < 14; i++) {
      await page.keyboard.press('Tab')
      const inside = await page.evaluate(
        () => !!document.activeElement?.closest('[role="dialog"]'),
      )
      expect(inside, `Tab #${i + 1} saiu da gaveta`).toBe(true)
    }

    await page.keyboard.press('Escape')
    await expect(drawer(page)).toBeHidden()
    await expect(button).toHaveAttribute('aria-expanded', 'false')
    await expect(button).toBeFocused()
  })

  test('clicar em Cases navega e fecha a gaveta', async ({ page }) => {
    await open(page, '/pt-BR/servicos')
    await menuButton(page).click()
    await drawer(page).getByRole('link', { name: 'Cases' }).click()
    await expect(page).toHaveURL(/\/pt-BR\/cases$/)
    await expect(drawer(page)).toBeHidden()
  })

  test('âncora na home fecha a gaveta e rola até a seção', async ({ page }) => {
    await open(page, '/pt-BR')
    await menuButton(page).click()
    await drawer(page).getByRole('link', { name: 'Orçamentos' }).click()
    await expect(drawer(page)).toBeHidden()
    await expect(page.locator('#pricing')).toBeInViewport({ timeout: 10_000 })
  })

  test('âncora fora da home leva à home e mostra a seção', async ({ page }) => {
    await open(page, SERVICE)
    await menuButton(page).click()
    await drawer(page).getByRole('link', { name: 'Orçamentos' }).click()
    await expect(page).toHaveURL(/\/pt-BR#pricing$/)
    await expect(drawer(page)).toBeHidden()
    await expect(page.locator('#pricing')).toBeInViewport({ timeout: 10_000 })
  })

  test('botão do Cal e troca de idioma na gaveta', async ({ page }) => {
    await open(page, SERVICE)
    await page.evaluate(() => {
      ;(window as unknown as { __marker: number }).__marker = 1
    })
    await menuButton(page).click()
    const cal = drawer(page).getByRole('button', { name: 'Agendar Meet' })
    await expect(cal).toHaveAttribute('data-cal-link', 'stellar-studio/30min')
    await expect(cal).toHaveAttribute('data-cal-namespace', '30min')

    await drawer(page).getByRole('switch').click()
    await expect(page).toHaveURL(/\/en\/services\/institutional-website$/, { timeout: 15_000 })
    expect(await page.evaluate(() => (window as unknown as { __marker?: number }).__marker)).toBe(1)
    await expect(drawer(page)).toBeHidden()
  })
})

test.describe('rodapé', () => {
  test('lista os 6 links e esconde Privacidade com a política desligada', async ({ page }) => {
    await open(page, '/pt-BR/servicos')
    const footer = page.locator('footer')
    for (const name of ['Serviços', 'Cases', 'Sobre', 'Soluções', 'Orçamentos', 'FAQ']) {
      await expect(footer.getByRole('link', { name, exact: true })).toBeAttached()
    }
    await expect(footer.getByRole('link', { name: 'Orçamentos' })).toHaveAttribute('href', '/pt-BR#pricing')
    await expect(footer.locator('a[href="/pt-BR/privacidade"]')).toHaveCount(0)
  })

  test('mostra Privacidade com a política ligada @privacy-on', async ({ page }) => {
    await open(page, '/pt-BR/servicos')
    await expect(page.locator('footer a[href="/pt-BR/privacidade"]')).toHaveCount(1)
  })
})
