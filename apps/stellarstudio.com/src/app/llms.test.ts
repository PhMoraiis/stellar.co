import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { SERVICES } from '@/content/services'
import { sectionPath, servicePath } from '@/lib/routes'

const txt = readFileSync(join(process.cwd(), 'public/llms.txt'), 'utf8')

describe('llms.txt', () => {
  it('lista a página geral e cada serviço', () => {
    expect(txt).toContain(`https://stellarbr.studio${sectionPath('pt-BR', 'services')}`)
    for (const s of SERVICES) {
      expect(txt).toContain(`https://stellarbr.studio${servicePath('pt-BR', s.id)}`)
    }
  })
})
