import { expect, test } from '@playwright/test'
import { getFeaturedCases } from '@/content/cases'
import { getFeaturedServices } from '@/content/services'
import type { Lang } from '@/lib/i18n'
import { casePath, sectionPath, servicePath } from '@/lib/routes'

const LANGS: Lang[] = ['pt-BR', 'en']
const TALK = { 'pt-BR': 'Vamos conversar', en: "Let's talk" }

for (const lang of LANGS) {
  test.describe(`home sections ${lang}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.goto(`/${lang}`)
    })

    test('keeps a single h1', async ({ page }) => {
      await expect(page.locator('h1')).toHaveCount(1)
    })

    test('services section links to featured services and the listing', async ({ page }) => {
      const hrefs = await page.locator('#services a').evaluateAll((as) =>
        as.map((a) => a.getAttribute('href')),
      )
      for (const s of getFeaturedServices()) expect(hrefs).toContain(servicePath(lang, s.id))
      expect(hrefs).toContain(sectionPath(lang, 'services'))
      await expect(page.locator('#services h2')).toHaveCount(1)
      await expect(page.locator('#services h3')).toHaveCount(3)
      await expect(page.locator('#services')).not.toContainText(/R\$|\$\s?\d/)
    })

    test('cases section links to cases and the listing, with unique link names', async ({
      page,
    }) => {
      const links = page.locator('#cases a')
      const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute('href')))
      for (const c of getFeaturedCases()) expect(hrefs).toContain(casePath(lang, c.id))
      expect(hrefs).toContain(sectionPath(lang, 'cases'))
      await expect(page.locator('#cases h3')).toHaveCount(3)
      const names = await links.evaluateAll((as) =>
        as.map((a) => a.getAttribute('aria-label') ?? a.textContent?.trim()),
      )
      expect(new Set(names).size).toBe(names.length)
    })

    test('sections are ordered in the DOM', async ({ page }) => {
      const order = await page.evaluate(() => {
        const pos = (id: string) => {
          const el = document.getElementById(id)
          const about = document.getElementById('about')
          return el && about ? Boolean(about.compareDocumentPosition(el) & 4) : false
        }
        const precedes = (a: string, b: string) => {
          const x = document.getElementById(a)
          const y = document.getElementById(b)
          return Boolean(x && y && x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING)
        }
        return {
          servicesAfterAbout: pos('services'),
          servicesBeforeSolutions: precedes('services', 'solutions'),
          solutionsBeforeCases: precedes('solutions', 'cases'),
          casesBeforePricing: precedes('cases', 'pricing'),
        }
      })
      expect(order).toEqual({
        servicesAfterAbout: true,
        servicesBeforeSolutions: true,
        solutionsBeforeCases: true,
        casesBeforePricing: true,
      })
    })

    test('talk button opens Cal.com', async ({ page }) => {
      const btn = page.locator('#services').getByRole('button', { name: TALK[lang] })
      await expect(btn).toHaveAttribute('data-cal-link', 'stellar-studio/30min')
      await expect(btn).toHaveAttribute('data-cal-namespace', '30min')
    })
  })
}
