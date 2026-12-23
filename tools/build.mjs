import { cp, mkdir, rm } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const out = new URL('dist/', root)
await mkdir(out, { recursive: true })
for (const name of ['index.html', 'shop.js', 'studies.js', 'studies.css', 'style.css', 'main.js', 'assets']) {
  await cp(new URL(name, root), new URL(name, out), { recursive: true })
}
await rm(new URL('local-mixtape/', out), { recursive: true, force: true })
console.log('Static site built at', fileURLToPath(out))
