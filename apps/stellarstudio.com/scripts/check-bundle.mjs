// Guard: o conteúdo de serviços não pode vazar para os chunks do client.
// Rode depois de `next build`: `pnpm test:bundle`.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'

const DIR = join(process.cwd(), process.env.NEXT_DIST_DIR || '.next', 'static', 'chunks')
const NEEDLES = [
  'Uma página objetiva para apresentar seu negócio e receber contatos.',
  'A focused page to present your business and receive inquiries.',
]

if (!existsSync(DIR)) {
  console.error('check-bundle: .next/static/chunks não existe. Rode `pnpm build` antes.')
  process.exit(2)
}

function* walk(dir) {
  for (const name of readdirSync(dir)) {
    const p = join(dir, name)
    if (statSync(p).isDirectory()) yield* walk(p)
    else if (p.endsWith('.js')) yield p
  }
}

const hits = []
for (const file of walk(DIR)) {
  const text = readFileSync(file, 'utf8')
  for (const needle of NEEDLES) if (text.includes(needle)) hits.push(`${file}: "${needle}"`)
}

if (hits.length) {
  console.error('check-bundle: conteúdo de serviços encontrado no bundle do client:')
  for (const h of hits) console.error(`  ${h}`)
  process.exit(1)
}
console.log('check-bundle: OK (nenhum texto de serviço nos chunks do client).')
