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
