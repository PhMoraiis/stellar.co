import { expect, test } from '@playwright/test'

const PAGE = '/pt-BR/servicos/site-institucional'

test('bloco de contato tem Cal.com, WhatsApp e e-mail', async ({ page }) => {
  await page.goto(PAGE)
  const block = page.locator('section#orcamento')
  await expect(block).toBeVisible()
  await expect(
    block.getByRole('heading', { level: 2, name: 'Vamos fazer seu orçamento?' })
  ).toBeVisible()
  await expect(
    block.locator('button[data-cal-link="stellar-studio/30min"]')
  ).toHaveAttribute('data-cal-namespace', '30min')
  await expect(
    block.locator('a[href="https://wa.me/5561992898846"]')
  ).toBeVisible()
  await expect(
    block.locator('a[href="mailto:hello@stellarbr.studio"]')
  ).toBeVisible()
})

test('sem a configuração ligada não há formulário', async ({ page }) => {
  await page.goto(PAGE)
  await expect(page.locator('section#orcamento')).toBeVisible()
  await expect(page.locator('form')).toHaveCount(0)
})

test.describe('@privacy-on formulário de orçamento', () => {
  test('@privacy-on mostra o formulário com o serviço da página', async ({
    page,
  }) => {
    await page.goto(PAGE)
    const form = page.locator('section#orcamento form')
    await expect(form).toHaveCount(1)
    await expect(
      form.locator('select[name="service"] option:checked')
    ).toHaveText('Site Institucional')
    await expect(
      form.getByRole('link', { name: 'Política de Privacidade' })
    ).toHaveAttribute('href', '/pt-BR/privacidade')
  })

  test('@privacy-on enviar vazio marca os erros e foca o Nome', async ({
    page,
  }) => {
    await page.goto(PAGE)
    const form = page.locator('section#orcamento form')
    await form.getByRole('button', { name: 'Enviar pedido' }).click()

    const name = form.getByLabel('Nome', { exact: true })
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toBeFocused()
    await expect(name).toHaveAttribute('aria-describedby', /quote-name-error/)
    await expect(form.locator('#quote-name-error')).toHaveText(
      'Campo obrigatório.'
    )
    await expect(form.locator('[name="email"]')).toHaveAttribute(
      'aria-invalid',
      'true'
    )
    await expect(form.locator('[name="message"]')).toHaveAttribute(
      'aria-invalid',
      'true'
    )
  })

  test('@privacy-on antes da hidratação o envio é POST e o botão está desabilitado', async ({
    request,
  }) => {
    // HTML do servidor, sem JS: nenhum envio nativo pode virar GET com PII
    const html = await (await request.get(PAGE)).text()
    const form = html.match(/<form[^>]*>/)?.[0] ?? ''
    expect(form).toContain('method="post"')
    const submit = html.match(/<button[^>]*type="submit"[^>]*>/)?.[0] ?? ''
    expect(submit).toMatch(/\sdisabled(=""|\s|>)/)
  })

  test('@privacy-on depois da montagem o botão de envio fica habilitado', async ({
    page,
  }) => {
    await page.goto(PAGE)
    const form = page.locator('section#orcamento form')
    await expect(form).toHaveAttribute('method', 'post')
    await expect(
      form.getByRole('button', { name: 'Enviar pedido' })
    ).toBeEnabled()
  })

  test('@privacy-on o honeypot fica fora da árvore de acessibilidade', async ({
    page,
  }) => {
    await page.goto(PAGE)
    const honeypot = page.locator('section#orcamento input[name="website"]')
    await expect(honeypot).toHaveAttribute('tabindex', '-1')
    await expect(
      page.locator('section#orcamento [aria-hidden="true"] input[name="website"]')
    ).toHaveCount(1)
  })
})
