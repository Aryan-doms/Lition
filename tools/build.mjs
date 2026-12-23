import { cp, mkdir, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = new URL('../', import.meta.url)
const out = new URL('dist/', root)
await mkdir(out, { recursive: true })
for (const name of ['index.html', 'pocket.html', 'product.html', 'shop.js', 'compare.html', 'studies.js', 'studies.css', 'style.css', 'main.js', 'assets']) {
  await cp(new URL(name, root), new URL(name, out), { recursive: true })
}
// The optional private tape belongs only to the working directory.
await mkdir(new URL('local-mixtape/',out), {recursive:true})
await writeFile(new URL('local-mixtape/playlist.js',out),'// Use the original three recordings.\n')
console.log('Static site built at', fileURLToPath(out))
