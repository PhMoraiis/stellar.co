import { expect, test } from '@playwright/test'
import { contrast, installContrast } from './contrast'

test.beforeEach(async ({ page }) => {
  await page.addInitScript(installContrast)
})

const CTAS = [
  { name: 'CTA do serviço', selector: 'main a[href="#orcamento"]' },
  // Botão do Cal no bloco de contato (ContactActions), escopado à seção #orcamento
  {
    name: 'botão Cal do contato',
    selector: 'section#orcamento button[data-cal-link]',
  },
]

for (const { name, selector } of CTAS) {
  test(`${name}: texto >= 4.5:1 no repouso e no hover`, async ({
    page,
    hasTouch,
  }) => {
    await page.goto('/pt-BR/servicos/site-institucional')
    const cta = page.locator(selector)
    await expect(cta).toHaveCount(1)
    await cta.scrollIntoViewIfNeeded()
    const colors = () =>
      cta.evaluate(el => {
        const s = getComputedStyle(el)
        return { fg: s.color, bg: s.backgroundColor }
      })

    const rest = await colors()
    const restRatio = await contrast(page, rest.fg, rest.bg)
    console.log(
      `[contraste] ${name} repouso ${restRatio.toFixed(2)} (${rest.fg} sobre ${rest.bg})`
    )
    expect(restRatio).toBeGreaterThanOrEqual(4.5)

    // Sem ponteiro com hover (celular), o Tailwind não aplica `hover:`: só o repouso vale
    if (hasTouch) return

    await cta.hover()
    // Espera a transição de cor assentar: o fundo muda e para de mudar
    await expect.poll(async () => (await colors()).bg).not.toBe(rest.bg)
    let prev = ''
    await expect
      .poll(async () => {
        const cur = JSON.stringify(await colors())
        const settled = cur === prev
        prev = cur
        return settled
      })
      .toBe(true)
    const hover = await colors()
    const hoverRatio = await contrast(page, hover.fg, hover.bg)
    console.log(
      `[contraste] ${name} hover ${hoverRatio.toFixed(2)} (${hover.fg} sobre ${hover.bg})`
    )
    expect(hoverRatio).toBeGreaterThanOrEqual(4.5)
  })
}

test('home #services: ícone contra o círculo >= 3:1 (WCAG 1.4.11)', async ({
  page,
}) => {
  await page.goto('/pt-BR')
  const icons = page.locator('#services svg[aria-hidden="true"].size-5')
  const n = await icons.count()
  expect(n).toBeGreaterThanOrEqual(3)
  for (let i = 0; i < n; i++) {
    const { fg, bg } = await icons.nth(i).evaluate(svg => ({
      fg: getComputedStyle(svg).color,
      bg: getComputedStyle(svg.parentElement as Element).backgroundColor,
    }))
    const ratio = await contrast(page, fg, bg)
    console.log(
      `[contraste] ícone ${i + 1}: ${ratio.toFixed(2)} (${fg} sobre ${bg})`
    )
    expect(ratio, `ícone ${i + 1}`).toBeGreaterThanOrEqual(3)
  }
})

async function assertCtaContrast(
  page: import('@playwright/test').Page,
  cta: import('@playwright/test').Locator,
  name: string,
  hover: boolean,
) {
  const colors = () =>
    cta.evaluate(el => {
      const s = getComputedStyle(el)
      return { fg: s.color, bg: s.backgroundColor }
    })
  const rest = await colors()
  const restRatio = await contrast(page, rest.fg, rest.bg)
  console.log(`[contraste] ${name} repouso ${restRatio.toFixed(2)} (${rest.fg} sobre ${rest.bg})`)
  expect(restRatio).toBeGreaterThanOrEqual(4.5)
  if (!hover) return

  await cta.hover()
  await expect.poll(async () => (await colors()).bg).not.toBe(rest.bg)
  let prev = ''
  await expect
    .poll(async () => {
      const cur = JSON.stringify(await colors())
      const settled = cur === prev
      prev = cur
      return settled
    })
    .toBe(true)
  const h = await colors()
  const hoverRatio = await contrast(page, h.fg, h.bg)
  console.log(`[contraste] ${name} hover ${hoverRatio.toFixed(2)} (${h.fg} sobre ${h.bg})`)
  expect(hoverRatio).toBeGreaterThanOrEqual(4.5)
}

test('gaveta mobile: botão Cal >= 4.5:1 no repouso', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'mobile only')
  await page.goto('/pt-BR')
  await page.waitForLoadState('networkidle')
  await page.locator('header button[aria-expanded]').click()
  const cta = page.getByRole('dialog').locator('button[data-cal-link]')
  await expect(cta).toBeVisible()
  await assertCtaContrast(page, cta, 'Cal da gaveta', false)
})

test('header compacto: botão Cal >= 4.5:1 no repouso e no hover', async ({ page, isMobile }) => {
  test.skip(isMobile, 'desktop only')
  await page.goto('/pt-BR')
  await page.waitForLoadState('networkidle')
  // O header compacto só aparece ao rolar para cima (Lenis: espera assentar entre os passos)
  const settle = async () => {
    let last = -1
    await expect
      .poll(
        async () => {
          const y = await page.evaluate(() => Math.round(window.scrollY))
          const done = y === last && y > 0
          last = y
          return done
        },
        { intervals: [300] },
      )
      .toBe(true)
  }
  await page.mouse.wheel(0, 1500)
  await settle()
  await page.mouse.wheel(0, -100)
  await expect(page.locator('header .bg-primary')).toBeVisible({ timeout: 10_000 })
  const cta = page.locator('header button[data-cal-link]')
  await expect(cta).toHaveCount(1)
  await expect(cta).toBeVisible()
  await page.mouse.move(0, 400)
  await assertCtaContrast(page, cta, 'Cal do header compacto', true)
})
