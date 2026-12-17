import { describe, expect, it } from 'vitest'
import type { Case } from '@/content/types'
import { otherCases } from './otherCases'

const mk = (id: string, order: number, placeholder: boolean) =>
  ({ id, order, placeholder }) as Case

describe('otherCases', () => {
  it('excludes the current case and placeholders, sorted by order', () => {
    const all = [
      mk('c', 3, false),
      mk('p', 2, true),
      mk('a', 1, false),
      mk('b', 4, false),
    ]
    expect(otherCases(all, 'a').map(c => c.id)).toEqual(['c', 'b'])
  })
  it('is empty when the only others are placeholders', () => {
    const all = [mk('a', 1, false), mk('p1', 2, true), mk('p2', 3, true)]
    expect(otherCases(all, 'a')).toEqual([])
  })
  it('caps at 3', () => {
    const all = [1, 2, 3, 4, 5].map(n => mk(`c${n}`, n, false))
    expect(otherCases(all, 'c1').map(c => c.id)).toEqual(['c2', 'c3', 'c4'])
  })
})
