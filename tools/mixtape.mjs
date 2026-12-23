// Optional local tape. Leave the working player untouched until every file decodes.
import { spawnSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { join, basename, extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const tracks = ['your-fav', 'L4FZjlxtNtE', 'iX_TFkut1PM']
const folder = fileURLToPath(new URL('../local-mixtape/',import.meta.url))
mkdirSync(folder,{recursive:true})
const stage = mkdtempSync(join(folder,'.stage-'))
function run(command,args,capture=false) {
  const result = spawnSync(command,args,{
    stdio:['ignore',capture?'pipe':'inherit','inherit'],maxBuffer:24*1024*1024
  })
  if (result.error) throw result.error
  if (result.status !== 0) throw Error(command + ' failed. The active playlist has not changed.')
  return result.stdout
}
function download(id) {
  run('yt-dlp',[
    '--ignore-config','--no-playlist','--no-cache-dir','--retries','1','--extractor-retries','1',
    '-x','--audio-format','mp3','--audio-quality','2','--embed-metadata',
    '--output',join(stage,'%(id)s.%(ext)s'),'https://music.youtube.com/watch?v='+id
  ])
}
function tags(path,fallback) {
  const info = run('ffprobe',['-v','error','-show_entries','format_tags=title,artist','-of','json',path],true)
  const {title,artist} = JSON.parse(info).format?.tags || {}
  return {title:title?.trim() || fallback,artist:artist?.trim() || ''}
}
function inspect(path) {
  // Downmix to a small PCM stream for a real duration and waveform.
  const pcm = run('ffmpeg',['-v','error','-xerror','-i',path,'-vn','-ac','1','-ar','8000','-f','s16le','pipe:1'],true)
  const count = pcm.length/2
  if (count < 8000) throw Error('No usable audio in '+path)
  const wave = Array.from({length:512},(_,i)=>{
    const start = Math.floor(i*count/512)
    const end = Math.floor((i+1)*count/512)
    let sum = 0
    for (let j=start;j<end;j++) sum += pcm.readInt16LE(j*2)**2
    return Math.sqrt(sum/(end-start))
  })
  const peak = Math.max(...wave)
  if (!peak) throw Error('Silent audio in '+path)
  return {seconds:Math.round(count/8000),wave:wave.map(n=>Math.round(100*n/peak))}
}
try {
  const playlist = []
  const inputs = process.argv.slice(2)
  if (inputs.length && inputs.length !== 3) throw Error('Pass all three audio paths in playlist order, or no arguments.')
  for (const [i,file] of tracks.entries()) {
    const target = join(folder,file+'.mp3')
    const output = join(stage,file+'.mp3')
    const input = inputs[i] || (file === 'your-fav' ? join(folder,'your fav.m4a') : null)
    console.log('Checking track '+(i+1)+' of '+tracks.length)
    if (input) {
      run('ffmpeg',['-v','error','-xerror','-i',input,'-vn','-map','0:a:0','-codec:a','libmp3lame','-q:a','2',output])
    } else if (!existsSync(target)) {
      download(file)
    }
    const path = existsSync(output) ? output : target
    const fallback = input ? basename(input,extname(input)) : 'Track '+(i+1)
    const track = {file,...tags(path,fallback),...inspect(path)}
    if (!inputs.length && file === 'your-fav') track.title = 'Your Fav'
    console.log([track.title,track.artist].filter(Boolean).join(' — '))
    playlist.push(track)
  }
  const manifest = join(stage,'playlist.js')
  writeFileSync(manifest,'window.litionTape = '+JSON.stringify(playlist)+';\n')
  for (const {file} of playlist) {
    const output = join(stage,file+'.mp3')
    if (existsSync(output)) renameSync(output,join(folder,file+'.mp3'))
  }
  renameSync(manifest,join(folder,'playlist.js'))
  console.log('Local Mixtape ready. Reload index.html.')
} catch (error) {
  console.error(error.message)
  process.exitCode = 1
} finally {
  rmSync(stage,{recursive:true,force:true})
}
