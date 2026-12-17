'use client'

import { createRef, useMemo } from 'react'
import Sheet, { type SheetItem, type SheetTone } from './Sheet'

export type { SheetItem, SheetTone }

/**
 * Folhas empilhadas: cada `article` gruda no topo e a seguinte sobe por cima.
 * Sem trava nem captura da roda: a rolagem é a do navegador e do Lenis.
 */
export default function StackedSheets({ items }: { items: SheetItem[] }) {
  // Cada folha precisa do elemento da seguinte para medir a entrada dela
  const refs = useMemo(() => items.map(() => createRef<HTMLElement>()), [items])

  return (
    <ol className="relative">
      {/* `contents`: o li não vira a caixa que limita o sticky; o article gruda no ol */}
      {items.map((item, i) => (
        <li key={item.id} className="contents">
          <Sheet item={item} self={refs[i]} next={refs[i + 1]} />
        </li>
      ))}
    </ol>
  )
}
