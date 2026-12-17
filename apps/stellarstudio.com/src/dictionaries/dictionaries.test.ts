import { expect, it } from 'vitest'
import en from './en.json'
import pt from './pt.json'

const keys = (o: object, p = ''): string[] =>
  Object.entries(o).flatMap(([k, v]) =>
    v && typeof v === 'object' && !Array.isArray(v)
      ? keys(v, `${p}${k}.`)
      : [`${p}${k}`],
  )

it('pt.json e en.json têm as mesmas chaves', () =>
  expect(keys(en).sort()).toEqual(keys(pt).sort()))
