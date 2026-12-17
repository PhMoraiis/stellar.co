import type { Case } from '@/content/types'

/** Outros cases publicados (sem placeholders), por ordem, até 3, sem o atual. */
export function otherCases(all: Case[], currentId: string): Case[] {
  return [...all]
    .sort((a, b) => a.order - b.order)
    .filter(c => c.id !== currentId && !c.placeholder)
    .slice(0, 3)
}
