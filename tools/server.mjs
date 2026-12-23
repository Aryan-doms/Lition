// Minimal local static server. Support byte ranges so seeking works on iOS.
import { createServer } from 'node:http'
import { createReadStream, statSync } from 'node:fs'
import { extname } from 'node:path'

const root = new URL(process.argv.includes('--preview') ? '../dist/' : '../', import.meta.url)
const port = Number(process.env.PORT || 5173)
const types = { '.html':'text/html', '.css':'text/css', '.js':'text/javascript',
  '.png':'image/png', '.webp':'image/webp', '.svg':'image/svg+xml', '.mp3':'audio/mpeg' }

createServer((request, response) => {
  const finish = status => response.writeHead(status).end()
  if (!['GET','HEAD'].includes(request.method)) return finish(405)
  const path = request.url.split('?')[0].slice(1) || 'index.html'
  if (!/^(index\.html|compare\.html|studies\.js|studies\.css|pocket\.html|product\.html|shop\.js|style\.css|main\.js|local-mixtape\/(?:playlist\.js|(?:L4FZjlxtNtE|iX_TFkut1PM|your-fav)\.mp3)|assets\/mixtape\/(?:playlist\.js|track-[1-3]\.mp3)|assets\/[a-z0-9-]+\.(webp|png|svg|mp3|js))$/.test(path)) return finish(404)
  const file = new URL(path, root)
  const size = statSync(file, {throwIfNoEntry:false})?.size
  if (!size) return finish(404)
  const range = request.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
  const start = range ? Number(range[1]) : 0
  const end = range?.[2] ? Math.min(Number(range[2]), size - 1) : size - 1
  if (start > end) {
    response.setHeader('Content-Range', 'bytes */' + size)
    return finish(416)
  }
  if (range) response.setHeader('Content-Range', 'bytes ' + start + '-' + end + '/' + size)
  response.writeHead(range ? 206 : 200, {
    'Content-Type': types[extname(path)], 'Content-Length': end - start + 1,
    'Accept-Ranges': 'bytes', 'Cache-Control':'no-cache'
  })
  if (request.method === 'HEAD') return response.end()
  createReadStream(file, {start,end}).pipe(response)
}).listen(port, '127.0.0.1', () => console.log('Lition at http://127.0.0.1:' + port))
