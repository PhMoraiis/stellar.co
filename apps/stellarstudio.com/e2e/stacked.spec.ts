import { expect, type Page, test } from '@playwright/test'
import { SERVICES } from '@/content/services'

const PATH = '/pt-BR/servicos'
const sorted = [...SERVICES].sort((a, b) => a.order - b.order)

/** Rola com a roda do mouse (o Lenis anima) até a condição valer, em até `max` passos. */
async function wheelUntil(page: Page, done: () => Promise<boolean>, max = 40) {
  for (let i = 0; i < max; i++) {
    if (await done()) return
    await page.mouse.wheel(0, 600)
    // Dá um quadro ao Lenis antes de checar de novo
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))))
  }
}

test.describe(PATH, () => {
  test.beforeEach(async ({ page }) => {
    await page.goto(PATH)
  })

  test('6 folhas em article, h1 e textos sem preço', async ({ page }) => {
    await expect(page.locator('h1')).toHaveCount(1)
    await expect(page.locator('h1')).toHaveText(/^Serviços\.?$/)
    const articles = page.locator('main ol > li > article')
    await expect(articles).toHaveCount(6)
    await expect(articles.locator('h2')).toHaveCount(6)
    await expect(articles.first()).toContainText('01 / 06')
    await expect(articles.first()).toContainText(sorted[0].name['pt-BR'])
    await expect(articles.filter({ hasText: 'Sob consulta' })).toHaveCount(6)
    const body = await page.locator('body').innerText()
    expect(body).not.toMatch(/R\$\s?\d/)
  })

  test('folha gruda no topo, encolhe e a rolagem chega ao footer', async ({ page }) => {
    const first = page.locator('main article').first()
    await expect(first).toHaveCSS('position', 'sticky')

    await page.evaluate(() => {
      const w = window as unknown as { __cls: number }
      w.__cls = 0
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as (PerformanceEntry & {
          value: number
          hadRecentInput: boolean
        })[]) {
          if (!entry.hadRecentInput) w.__cls += entry.value
        }
      }).observe({ type: 'layout-shift', buffered: false })
    })

    // Meio da rolagem: a primeira folha precisa estar presa em top 0 e já encolhida
    const pastTwoSheets = () =>
      page.evaluate(() => {
        const second = document.querySelectorAll('main article')[1]
        return second ? second.getBoundingClientRect().top <= 0 : false
      })
    await wheelUntil(page, pastTwoSheets)
    await expect.poll(pastTwoSheets, { timeout: 10_000 }).toBe(true)
    await expect
      .poll(() => first.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBe(0)
    await expect.poll(() => first.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none')

    // Todas grudam: quando a última chega ao topo, as 6 dividem o mesmo top (sem sticky, ficariam 1 tela de distância)
    const lastAtTop = () =>
      page.evaluate(() => {
        const all = document.querySelectorAll('main article')
        return all[all.length - 1].getBoundingClientRect().top <= 0
      })
    await wheelUntil(page, lastAtTop)
    await expect.poll(lastAtTop, { timeout: 10_000 }).toBe(true)
    const spread = await page.evaluate(() => {
      const tops = [...document.querySelectorAll('main article')].map(
        (el) => el.getBoundingClientRect().top,
      )
      return Math.max(...tops) - Math.min(...tops)
    })
    expect(spread).toBeLessThan(1)

    // Fim: o footer aparece, sem trava de scroll
    const footer = page.locator('footer').last()
    await wheelUntil(page, async () => {
      const r = await footer.boundingBox()
      return !!r && r.y < (page.viewportSize()?.height ?? 0)
    })
    await expect(footer).toBeInViewport({ timeout: 10_000 })

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    expect(cls).toBeLessThan(0.01)
  })

  test('reduzir movimento: folhas estáticas, sem transform', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    const first = page.locator('main article').first()
    await expect(first).toHaveCSS('position', 'static')
    const scrolled = () => page.evaluate(() => window.scrollY > 1000)
    await wheelUntil(page, scrolled)
    await expect.poll(scrolled).toBe(true)
    await expect(first).toHaveCSS('transform', 'none')
  })

  test('Tab alcança os 6 links "Ver serviço" em sequência', async ({ page }) => {
    const expected = sorted.map((s) => `Ver serviço ${s.name['pt-BR']}`)
    const seen: string[] = []
    for (let i = 0; i < 80 && seen.length < expected.length; i++) {
      await page.keyboard.press('Tab')
      const label = await page.evaluate(
        () => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '',
      )
      if (label.startsWith('Ver serviço')) seen.push(label)
      else if (seen.length > 0) break
    }
    expect(seen).toEqual(expected)
  })
})

test('breadcrumb legível sobre o fundo da página (AA)', async ({ page }) => {
  await page.goto(PATH)
  const link = page.getByRole('navigation', { name: 'Trilha de navegação' }).getByRole('link')
  await expect(link).toHaveText('Início')
  const ratio = await link.evaluate((el) => {
    // O Chrome devolve oklch() no computed style; o canvas converte qualquer cor CSS para sRGB
    const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
    const rgb = (css: string) => {
      ctx.clearRect(0, 0, 1, 1)
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
      return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
    }
    const lum = ([r, g, b]: number[]) => {
      const lin = (c: number) => {
        const s = c / 255
        return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
      }
      return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
    }
    const fg = lum(rgb(getComputedStyle(el).color))
    const bg = lum(rgb(getComputedStyle(document.body).backgroundColor))
    return (Math.max(fg, bg) + 0.05) / (Math.min(fg, bg) + 0.05)
  })
  expect(ratio).toBeGreaterThanOrEqual(4.5)
})

test('/pt-BR/cases: cliente na folha e CTAs com texto único', async ({ page }) => {
  await page.goto('/pt-BR/cases')
  const articles = page.locator('main ol > li > article')
  await expect(articles).toHaveCount(3)
  await expect(articles.locator('p', { hasText: /^Case em breve$/ })).toHaveCount(3)
  const ctas = await articles.getByRole('link').allInnerTexts()
  const labels = ctas.map((t) => t.replace(/\s+/g, ' ').trim())
  expect(labels).toEqual(['Ver case em breve 01', 'Ver case em breve 02', 'Ver case em breve 03'])
  expect(new Set(labels).size).toBe(labels.length)
})

test('/en/cases tem 3 folhas', async ({ page }) => {
  await page.goto('/en/cases')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('main ol > li > article')).toHaveCount(3)
  await expect(page.getByRole('link', { name: /^See case/ })).toHaveCount(3)
})
