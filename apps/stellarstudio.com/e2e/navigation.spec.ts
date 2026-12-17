import { expect, type Locator, type Page, test } from '@playwright/test'
import { contrast, installContrast } from './contrast'

const SERVICE = '/pt-BR/servicos/site-institucional'

const menuButton = (page: Page) => page.locator('header button[aria-expanded]')
const drawer = (page: Page) => page.getByRole('dialog')

async function open(page: Page, path: string) {
  await page.addInitScript(installContrast)
  await page.goto(path)
  await page.waitForLoadState('networkidle')
}

type Backdrop = { error?: string; bg?: string; tag?: string; className?: string }

/**
 * Cor real atrás do ponto central de `target`: o elemento mais alto, fora do header, com
 * `background-color` opaco. Falha se antes dele houver imagem/gradiente ou mídia (não dá para
 * medir contraste), ou se nada tiver cor de fundo (sem fallback silencioso).
 */
const backdropBehind = (target: Locator): Promise<Backdrop> =>
  target.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const stack = document
      .elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      .filter((e) => !e.closest('header'))
    for (const e of stack) {
      const style = getComputedStyle(e)
      const label = `${e.tagName.toLowerCase()}.${String(e.className).slice(0, 60)}`
      if (['CANVAS', 'IMG', 'VIDEO', 'PICTURE'].includes(e.tagName)) {
        return { error: `mídia (${label}) atrás do header: contraste não mensurável` }
      }
      if (style.backgroundImage !== 'none') {
        return { error: `background-image em ${label}: contraste não mensurável` }
      }
      const c = style.backgroundColor
      if (c !== 'rgba(0, 0, 0, 0)' && c !== 'transparent') {
        return { bg: c, tag: e.tagName, className: String(e.className) }
      }
    }
    return { error: 'nenhum elemento com background-color atrás do header' }
  })

async function expectBackdropContrast(page: Page, fg: string, target: Locator, what: string) {
  const backdrop = await backdropBehind(target)
  expect(backdrop.error, `${what}: ${backdrop.error}`).toBeUndefined()
  const ratio = await contrast(page, fg, backdrop.bg as string)
  expect(ratio, `${what}: ${fg} sobre ${backdrop.bg}`).toBeGreaterThanOrEqual(4.5)
  return { ...backdrop, ratio }
}

/**
 * No topo das listagens o header fica sobre o fundo claro da página (o título vem antes das
 * folhas empilhadas); se uma folha estiver ali, tem de ser a de tom claro (bg-background).
 */
function expectLightListingTop(b: Backdrop) {
  if (b.tag === 'ARTICLE') expect(b.className).toContain('bg-background')
  else expect(b.tag).toBe('BODY')
}

const TOP_PAGES = [
  { name: 'detalhe', path: SERVICE },
  { name: 'listagem de serviços', path: '/pt-BR/servicos' },
  { name: 'listagem de cases', path: '/pt-BR/cases' },
  { name: 'home', path: '/pt-BR' },
]

test.describe('contraste do header no topo da página (AA 4.5:1)', () => {
  for (const { name, path } of TOP_PAGES) {
    test(`${name}`, async ({ page, isMobile }) => {
      await open(page, path)
      await expect(page.locator('header').first()).toBeVisible()

      if (isMobile) {
        const button = menuButton(page)
        await expect(button).toBeVisible()
        const color = await button.evaluate((el) => getComputedStyle(el).color)
        const hit = await expectBackdropContrast(page, color, button, `hambúrguer em ${name}`)
        console.log(`[contraste] mobile ${name}: hambúrguer ${hit.ratio.toFixed(2)} sobre ${hit.tag}`)

        // Logo: não é texto (3:1), mas precisa estar legível
        const logo = page.locator('header a[aria-label*="Stellar"]')
        const fill = await logo.locator('path').first().evaluate((el) => getComputedStyle(el).fill)
        const backdrop = await backdropBehind(logo)
        expect(backdrop.error, backdrop.error).toBeUndefined()
        expect(await contrast(page, fill, backdrop.bg as string), `logo ${fill}`).toBeGreaterThanOrEqual(3)
        if (name.startsWith('listagem')) expectLightListingTop(backdrop)
        return
      }

      const links = page.locator('header nav a')
      await expect(links).toHaveCount(4)
      const ratios: string[] = []
      for (let i = 0; i < 4; i++) {
        const link = links.nth(i)
        const color = await link.evaluate((el) => getComputedStyle(el).color)
        const hit = await expectBackdropContrast(page, color, link, `link ${i + 1} em ${name}`)
        ratios.push(hit.ratio.toFixed(2))
        // Nas listagens, quem está atrás do header é a primeira folha (tom claro)
        if (name.startsWith('listagem')) expectLightListingTop(hit)
      }
      console.log(`[contraste] desktop ${name}: ${ratios.join(', ')}`)
    })
  }
})

test.describe('contraste do header compacto (depois de rolar)', () => {
  /** Espera o Lenis parar: scrollY igual em duas leituras seguidas. */
  const settle = async (page: Page) => {
    let last = -1
    await expect
      .poll(async () => {
        const y = await page.evaluate(() => Math.round(window.scrollY))
        const done = y === last && y > 0
        last = y
        return done
      }, { intervals: [300] })
      .toBe(true)
  }
  const compact = (page: Page) => page.locator('header .bg-primary')

  async function showCompact(page: Page, beforeUp?: () => Promise<void>) {
    await page.mouse.wheel(0, 1500)
    await settle(page)
    await beforeUp?.()
    await settle(page)
    await page.mouse.wheel(0, -100)
    await expect(compact(page)).toBeVisible({ timeout: 10_000 })
  }

  const colorOf = (l: Locator) => l.evaluate((el) => getComputedStyle(el.querySelector('span') ?? el).color)

  for (const { name, path, goTo } of [
    { name: 'home', path: '/pt-BR', goTo: '#pricing' },
    { name: 'listagem de serviços', path: '/pt-BR/servicos', goTo: '' },
  ]) {
    test(`${name}: link ativo e inativo`, async ({ page, isMobile }) => {
      await open(page, path)
      await showCompact(page, async () => {
        if (goTo) {
          await page.evaluate((id) => document.querySelector(id)?.scrollIntoView({ behavior: 'instant' }), goTo)
        }
      })
      const bg = await compact(page).evaluate((el) => getComputedStyle(el).backgroundColor)
      expect(bg).not.toBe('rgba(0, 0, 0, 0)')

      if (isMobile) {
        const color = await menuButton(page).evaluate((el) => getComputedStyle(el).color)
        expect(await contrast(page, color, bg), `hambúrguer ${color} sobre ${bg}`).toBeGreaterThanOrEqual(4.5)
        return
      }

      const active = page.locator('header nav a[data-active="true"]')
      await expect(active).toHaveCount(1)
      const inactive = page.locator('header nav a:not([data-active])')
      expect(await inactive.count()).toBeGreaterThan(0)
      for (const [label, link] of [
        ['ativo', active.first()],
        ['inativo', inactive.first()],
      ] as const) {
        const color = await colorOf(link)
        const ratio = await contrast(page, color, bg)
        console.log(`[contraste] compacto ${name} ${label}: ${ratio.toFixed(2)}`)
        expect(ratio, `${label}: ${color} sobre ${bg}`).toBeGreaterThanOrEqual(4.5)
      }
    })
  }
})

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
    const controls = await button.getAttribute('aria-controls')
    expect(controls).toBeTruthy()
    await expect(page.locator(`[id="${controls}"]`)).toHaveCount(1)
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
