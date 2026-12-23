import { spawnSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { basename, extname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const tracks = ['track-1', 'track-2', 'track-3']
const folder = fileURLToPath(new URL('../assets/mixtape/', import.meta.url))
const manifestPath = join(folder, 'playlist.js')
mkdirSync(folder, { recursive: true })
const stage = mkdtempSync(join(folder, '.stage-'))

function run(command,args,capture=false) {
  const result = spawnSync(command, args, {
    stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'],
    maxBuffer: 64 * 1024 * 1024
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(command + ' failed. The active playlist has not changed.')
  return result.stdout
}

function previousPlaylist() {
  if (!existsSync(manifestPath)) return []
  const source = readFileSync(manifestPath, 'utf8')
  const match = source.match(/^window\.litionTape = (.+);\s*$/)
  if (!match) throw Error('Cannot read the existing Mixtape manifest.')
  const playlist = JSON.parse(match[1])
  if (!Array.isArray(playlist)) throw Error('The existing Mixtape manifest is invalid.')
  return playlist
}

function tags(path, fallback) {
  const info = run('ffprobe', [
    '-v', 'error', '-show_entries', 'format_tags=title,artist', '-of', 'json', path
  ], true)
  const { title, artist } = JSON.parse(info).format?.tags || {}
  return { title: title?.trim() || fallback, artist: artist?.trim() || '' }
}

function inspect(path) {
  const pcm = run('ffmpeg', [
    '-v', 'error', '-xerror', '-i', path, '-vn', '-ac', '1', '-ar', '8000', '-f', 's16le', 'pipe:1'
  ], true)
  const count = pcm.length / 2
  if (count < 8000) throw Error('No usable audio in ' + path)
  const wave = Array.from({ length: 512 }, (_, i) => {
    const start = Math.floor(i * count / 512)
    const end = Math.floor((i + 1) * count / 512)
    let sum = 0
    for (let j = start; j < end; j++) sum += pcm.readInt16LE(j * 2) ** 2
    return Math.sqrt(sum / (end - start))
  })
  const peak = Math.max(...wave)
  if (!peak) throw Error('Silent audio in ' + path)
  return { seconds: Math.round(count / 8000), wave: wave.map(value => Math.round(100 * value / peak)) }
}

try {
  const playlist = []
  const inputs = process.argv.slice(2).map(path => resolve(path))
  if (inputs.length && inputs.length !== tracks.length) {
    throw Error('Pass exactly three audio paths in playlist order, or no paths to refresh the existing files.')
  }
  const oldPlaylist = previousPlaylist()

  // Refresh metadata in listening order, while new imports use the supplied order.
  const order = oldPlaylist.map(track => track.file)
  const refresh = !inputs.length && order.length === tracks.length && tracks.every(file => order.includes(file))
  const slots = refresh ? order : tracks
  for (const [index, file] of slots.entries()) {
    const target = join(folder, file + '.mp3')
    const output = join(stage, file + '.mp3')
    const input = inputs[index]
    let audioPath = target
    let fallbackTitle = oldPlaylist[index]?.title || 'Track ' + (index + 1)

    console.log('Checking track ' + (index + 1) + ' of ' + tracks.length)
    if (input) {
      if (!existsSync(input)) throw Error('Audio file not found: ' + input)
      fallbackTitle = basename(input, extname(input))
        .replace(/[_-]+/g, ' ')
        .replace(/\b[a-z]/g, letter => letter.toUpperCase())
        .trim() || fallbackTitle
      if (extname(input).toLowerCase() === '.mp3') {
        copyFileSync(input, output)
      } else {
        run('ffmpeg', [
          '-v', 'error', '-xerror', '-i', input, '-vn', '-map', '0:a:0',
          '-codec:a', 'libmp3lame', '-q:a', '2', output
        ])
      }
      audioPath = output
    } else if (!existsSync(target)) {
      throw Error('Missing ' + target + '. Add three MP3s or pass three audio paths.')
    }

    const metadata = tags(audioPath, fallbackTitle)
    const audio = inspect(audioPath)
    playlist.push({
      file,
      ...metadata,
      ...audio,
      src: './assets/mixtape/' + file + '.mp3'
    })
    console.log([metadata.title, metadata.artist].filter(Boolean).join(' — '))
  }

  const stagedManifest = join(stage, 'playlist.js')
  writeFileSync(stagedManifest, 'window.litionTape = ' + JSON.stringify(playlist) + ';\n')
  if (inputs.length) {
    for (const file of tracks) renameSync(join(stage, file + '.mp3'), join(folder, file + '.mp3'))
  }
  renameSync(stagedManifest, manifestPath)
  console.log('Shared Mixtape is ready. Reload index.html.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  rmSync(stage, { recursive: true, force: true })
}
