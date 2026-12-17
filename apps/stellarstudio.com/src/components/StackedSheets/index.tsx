'use client'

import { useLenis } from 'lenis/react'
import { createRef, type FocusEvent, useEffect, useMemo, useState } from 'react'
import Sheet, { type SheetItem, type SheetTone } from './Sheet'

export type { SheetItem, SheetTone }

/** Mesma condição da variante `stack` em `globals.css`: fora dela, lista comum. */
const STACK_QUERY = '(prefers-reduced-motion: no-preference) and (min-height: 561px)'

/** Liga a animação só no cliente, depois de montar: o HTML do servidor fica igual. */
function useCanStack() {
  const [canStack, setCanStack] = useState(false)
  useEffect(() => {
    const mq = window.matchMedia(STACK_QUERY)
    const update = () => setCanStack(mq.matches)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])
  return canStack
}

/**
 * Folhas empilhadas: cada `article` gruda no topo e a seguinte sobe por cima.
 * Sem trava nem captura da roda: a rolagem é a do navegador e do Lenis.
 */
export default function StackedSheets({ items }: { items: SheetItem[] }) {
  // Cada folha precisa do elemento da seguinte para medir a entrada dela
  const refs = useMemo(() => items.map(() => createRef<HTMLElement>()), [items])
  const canStack = useCanStack()
  const lenis = useLenis()

  // Foco numa folha coberta por outra (Shift+Tab, ou Tab depois de rolar): o navegador não
  // rola, porque o sticky já está "na tela". Rola até a posição natural da folha (WCAG 2.4.11).
  const handleFocus = (event: FocusEvent<HTMLOListElement>) => {
    const target = event.target
    // O React zera `currentTarget` depois do despacho: guarda antes do rAF
    const list = event.currentTarget
    const index = refs.findIndex((r) => r.current?.contains(target))
    if (index < 0) return
    // Depois do quadro: deixa terminar a rolagem que o próprio navegador fizer no foco
    requestAnimationFrame(() => {
      const box = target.getBoundingClientRect()
      const hit = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2)
      const covered = refs.some((r, j) => j !== index && r.current?.contains(hit))
      if (!covered) return

      const listTop = list.getBoundingClientRect().top + window.scrollY
      // offsetHeight ignora o transform; as folhas anteriores somam a posição sem sticky
      const offset = refs
        .slice(0, index)
        .reduce((sum, r) => sum + (r.current?.offsetHeight ?? 0), 0)
      const y = listTop + offset
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true })
      else window.scrollTo(0, y)
    })
  }

  return (
    // `contents` tira a semântica de lista no Safari; os roles a devolvem
    // biome-ignore lint/a11y/useSemanticElements lint/a11y/noRedundantRoles: necessário com li em display: contents
    <ol role="list" className="relative" onFocus={handleFocus}>
      {/* `contents`: o li não vira a caixa que limita o sticky; o article gruda no ol */}
      {items.map((item, i) => (
        // biome-ignore lint/a11y/useSemanticElements lint/a11y/noRedundantRoles: necessário com display: contents
        <li key={item.id} role="listitem" className="contents">
          <Sheet item={item} self={refs[i]} next={refs[i + 1]} animate={canStack} />
        </li>
      ))}
    </ol>
  )
}
