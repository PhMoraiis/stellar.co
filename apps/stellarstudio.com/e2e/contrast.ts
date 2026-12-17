import type { Page } from '@playwright/test'

/** Instala `window.__contrast(a, b)`: razão WCAG entre duas cores CSS quaisquer (inclui oklch). */
export function installContrast() {
  const ctx = document.createElement('canvas').getContext('2d') as CanvasRenderingContext2D
  const rgb = (...layers: string[]) => {
    ctx.clearRect(0, 0, 1, 1)
    for (const css of layers) {
      ctx.fillStyle = css
      ctx.fillRect(0, 0, 1, 1)
    }
    return [...ctx.getImageData(0, 0, 1, 1).data.slice(0, 3)]
  }
  const lum = ([r, g, b]: number[]) => {
    const lin = (c: number) => {
      const s = c / 255
      return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
    }
    return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
  }
  // `fg` é composto sobre `bg` (cores com alfa, como `outline-ring/50`, contam pelo que aparece)
  ;(window as unknown as { __contrast: (fg: string, bg: string) => number }).__contrast = (
    fg,
    bg,
  ) => {
    const y = lum(rgb(bg))
    const x = lum(rgb(bg, fg))
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
  }
}

export const contrast = (page: Page, a: string, b: string) =>
  page.evaluate(
    ([x, y]) => (window as unknown as { __contrast: (a: string, b: string) => number }).__contrast(x, y),
    [a, b],
  )
