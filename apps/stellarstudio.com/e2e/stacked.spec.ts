import { expect, type Locator, type Page, test } from '@playwright/test'
import { SERVICES } from '@/content/services'
import { contrast, installContrast } from './contrast'

const PATH = '/pt-BR/servicos'
const sorted = [...SERVICES].sort((a, b) => a.order - b.order)

/**
 * Rola com a roda do mouse (o Lenis anima) até a condição valer, em até `max` passos,
 * e depois espera o Lenis assentar. Falha com mensagem clara se a condição nunca valer.
 */
async function wheelUntil(page: Page, label: string, done: () => Promise<boolean>, max = 40) {
  for (let i = 0; i < max; i++) {
    if (await done()) break
    await page.mouse.wheel(0, 600)
    // Dá um quadro ao Lenis antes de checar de novo
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => r(null))))
  }
  await expect
    .poll(done, {
      timeout: 10_000,
      message: `wheelUntil: "${label}" não aconteceu após ${max} passos de 600 px`,
    })
    .toBe(true)
}

/** O link está de fato visível: o ponto central dele não está coberto por outra coisa. */
const isHittable = (link: Locator) =>
  link.evaluate((el) => {
    const r = el.getBoundingClientRect()
    const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
    return !!hit && (hit === el || el.contains(hit))
  })

const activeLabel = (page: Page) =>
  page.evaluate(() => document.activeElement?.textContent?.replace(/\s+/g, ' ').trim() ?? '')

test.describe(PATH, () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(installContrast)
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
    await wheelUntil(page, 'segunda folha no topo', () =>
      page.evaluate(() => {
        const second = document.querySelectorAll('main article')[1]
        return second ? second.getBoundingClientRect().top <= 0 : false
      }),
    )
    await expect
      .poll(() => first.evaluate((el) => Math.round(el.getBoundingClientRect().top)))
      .toBe(0)
    await expect.poll(() => first.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none')

    // Todas grudam: quando a última chega ao topo, as 6 dividem o mesmo top (sem sticky, ficariam 1 tela de distância)
    await wheelUntil(page, 'última folha no topo', () =>
      page.evaluate(() => {
        const all = document.querySelectorAll('main article')
        return all[all.length - 1].getBoundingClientRect().top <= 0
      }),
    )
    const spread = await page.evaluate(() => {
      const tops = [...document.querySelectorAll('main article')].map(
        (el) => el.getBoundingClientRect().top,
      )
      return Math.max(...tops) - Math.min(...tops)
    })
    expect(spread).toBeLessThan(1)

    // Fim: o footer aparece, sem trava de scroll
    const footer = page.locator('footer').last()
    await wheelUntil(page, 'footer na tela', async () => {
      const r = await footer.boundingBox()
      return !!r && r.y < (page.viewportSize()?.height ?? 0)
    })
    await expect(footer).toBeInViewport()

    const cls = await page.evaluate(() => (window as unknown as { __cls: number }).__cls)
    expect(cls).toBeLessThan(0.01)
  })

  test('reduzir movimento: folhas estáticas, sem transform nem overlay', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.reload()
    const first = page.locator('main article').first()
    await expect(first).toHaveCSS('position', 'static')
    await expect(first.locator('[data-sheet-overlay]')).toBeHidden()
    await wheelUntil(page, 'rolou 1000 px', () => page.evaluate(() => window.scrollY > 1000))
    await expect(first).toHaveCSS('transform', 'none')
  })

  test('Tab alcança os 6 links "Ver serviço" em sequência', async ({ page }) => {
    const expected = sorted.map((s) => `Ver serviço ${s.name['pt-BR']}`)
    const seen: string[] = []
    for (let i = 0; i < 80 && seen.length < expected.length; i++) {
      await page.keyboard.press('Tab')
      const label = await activeLabel(page)
      if (label.startsWith('Ver serviço')) seen.push(label)
      else if (seen.length > 0) break
    }
    expect(seen).toEqual(expected)
  })

  test('anel de foco contrasta com a folha nos 3 tons (3:1)', async ({ page }) => {
    const ctas = page.locator('main article').getByRole('link')
    for (let i = 0; i < 80; i++) {
      await page.keyboard.press('Tab')
      if ((await activeLabel(page)).startsWith('Ver serviço')) break
    }
    // Primeiras 3 folhas: claro, grafite, laranja
    for (let n = 0; n < 3; n++) {
      if (n > 0) await page.keyboard.press('Tab')
      const cta = ctas.nth(n)
      await expect(cta).toBeFocused()
      await expect(cta).not.toHaveCSS('outline-style', 'none')
      // `transition-colors` também anima o outline-color: espera a transição acabar
      await expect
        .poll(
          async () => {
            const { outline, sheet } = await cta.evaluate((el) => ({
              outline: getComputedStyle(el).outlineColor,
              sheet: getComputedStyle(el.closest('article') as Element).backgroundColor,
            }))
            return contrast(page, outline, sheet)
          },
          { message: `anel de foco da folha ${n + 1}` },
        )
        .toBeGreaterThanOrEqual(3)
    }
  })

  test('Shift+Tab para uma folha coberta rola até ela e o link fica visível', async ({ page }) => {
    await wheelUntil(page, 'última folha no topo', () =>
      page.evaluate(() => {
        const all = document.querySelectorAll('main article')
        return all[all.length - 1].getBoundingClientRect().top <= 0
      }),
    )
    const ctas = page.locator('main article').getByRole('link')
    await ctas.last().focus()
    await page.keyboard.press('Shift+Tab')
    await expect(ctas.nth(4)).toBeFocused()
    await expect(ctas.nth(4)).toHaveText(`Ver serviço ${sorted[4].name['pt-BR']}`)
    await expect.poll(() => isHittable(ctas.nth(4))).toBe(true)
  })

  test('breadcrumb legível sobre o fundo da página (AA)', async ({ page }) => {
    const link = page.getByRole('navigation', { name: 'Trilha de navegação' }).getByRole('link')
    await expect(link).toHaveText('Início')
    const color = await link.evaluate((el) => getComputedStyle(el).color)
    const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor)
    expect(await contrast(page, color, bg)).toBeGreaterThanOrEqual(4.5)
  })
})

test.describe('tela baixa (844×390): lista comum', () => {
  test.use({ viewport: { width: 844, height: 390 } })

  test('sem sticky nem recorte, e o primeiro CTA é alcançável', async ({ page }) => {
    await page.goto(PATH)
    const first = page.locator('main article').first()
    await expect(first).toHaveCSS('position', 'static')
    await expect(first.locator('[data-sheet-overlay]')).toBeHidden()
    // Nada cortado: o conteúdo cabe na folha
    expect(await first.evaluate((el) => el.scrollHeight <= el.clientHeight + 1)).toBe(true)
    const cta = first.getByRole('link')
    await cta.scrollIntoViewIfNeeded()
    await expect(cta).toBeInViewport()
    await expect.poll(() => isHittable(cta)).toBe(true)
  })
})

test('/pt-BR/cases: cliente na folha e CTAs com texto único', async ({ page }) => {
  await page.goto('/pt-BR/cases')
  const articles = page.locator('main ol > li > article')
  await expect(articles).toHaveCount(3)
  for (const client of ['Lumi Care', 'Hook Asaas', 'Pathway'])
    await expect(articles.filter({ hasText: client })).toHaveCount(1)
  const ctas = await articles.getByRole('link').allInnerTexts()
  const labels = ctas.map((t) => t.replace(/\s+/g, ' ').trim())
  expect(labels).toHaveLength(3)
  for (const label of labels) expect(label).toMatch(/^Ver case /)
  // A capa do projeto aparece na folha
  await expect(articles.locator('img[src*="capa"]')).toHaveCount(3)
  expect(new Set(labels).size).toBe(labels.length)
})

test('/en/cases tem 3 folhas', async ({ page }) => {
  await page.goto('/en/cases')
  await expect(page.locator('h1')).toHaveCount(1)
  await expect(page.locator('main ol > li > article')).toHaveCount(3)
  await expect(page.getByRole('link', { name: /^See case/ })).toHaveCount(3)
})

// Ao abrir a página, a primeira folha já mostra título, resumo e tags, sem precisar rolar.
// O botão também aparece numa tela de notebook comum (1440×900) e no celular.
for (const path of ['/pt-BR/servicos', '/pt-BR/cases']) {
  test(`${path}: primeira folha visível ao abrir, sem rolar`, async ({ page }, testInfo) => {
    if (testInfo.project.name === 'desktop') await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto(path)
    const first = page.locator('main article').first()
    await expect(first.locator('h2')).toBeInViewport({ ratio: 1 })
    await expect(first.locator('h2 + p')).toBeInViewport({ ratio: 1 })
    await expect(first.getByRole('link')).toBeInViewport({ ratio: 1 })
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
  })

  test(`${path}: em 1280×720, título, resumo e tags da primeira folha visíveis`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop', 'só desktop')
    await page.setViewportSize({ width: 1280, height: 720 })
    await page.goto(path)
    const first = page.locator('main article').first()
    await expect(first.locator('h2')).toBeInViewport({ ratio: 1 })
    await expect(first.locator('h2 + p')).toBeInViewport({ ratio: 1 })
    const tags = first.locator('h2 ~ ul')
    if (await tags.count()) await expect(tags).toBeInViewport()
  })
}
