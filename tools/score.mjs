// Offline music source. Only the rendered mp3s and their envelope data ship to the site.
import { spawnSync } from 'node:child_process'
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const asset = name => fileURLToPath(new URL('../assets/' + name, import.meta.url))
const rate = 44100
const tau = Math.PI * 2
const hz = pitch => 440 * 2 ** ((pitch - 69) / 12)
const scores = [
  ['window-seat',48,[[41,57,60,64,67],[40,55,59,62,67],[38,53,57,60,64],[36,52,55,59,62]],
    [76,79,81,84,83,79,76,71,69,72,76,79,74,72,71,67]],
  ['after-hours',56,[[33,55,59,60,64],[38,54,57,60,64],[31,54,57,59,62],[36,52,55,59,62]],
    [72,71,67,64,66,69,72,76,74,71,69,66,67,64,62,59]],
  ['soft-focus',60,[[34,53,57,60,62],[36,55,58,62,65],[38,53,57,60,64],[41,57,60,64,67]],
    [69,72,77,76,74,70,67,65,64,65,69,72,76,77,81,79]]
]
const envelopes = []
for (const [index, [name, duration, chords, tune]] of scores.entries()) {
  let seed = 12431 + index
  function random() {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const frames = duration * rate
  const samples = new Float32Array(frames * 2)
  const beat = duration / 64
  function add(at, length, volume, pan, shape) {
    const start = Math.round(at * beat * rate)
    const count = Math.min(frames - start, Math.floor(length * rate))
    for (let i = 0; i < count; i++) {
      const value = volume * shape(i / rate) * Math.min(1,(count - i) / 500)
      samples[2*(start+i)] += value * (1 - pan)
      samples[2*(start+i)+1] += value * (1 + pan)
    }
  }
  function key(at, note, volume, sustain, pan = 0) {
    const w = tau * hz(note)
    add(at, 3.4 * sustain, volume, pan, t => {
      const phase = w*t + .0022*w*t*Math.sin(4*t)
      const bell = Math.sin(phase + .76*Math.exp(-7*t)*Math.sin(phase*2))
      const chorus = Math.sin(phase*1.004) + .22*Math.sin(phase*2.001)
      return (.68*bell + .32*chorus) * Math.exp(-2.1*t/sustain) * (1-Math.exp(-160*t))
    })
  }
  for (let bar = 0; bar < 16; bar++) {
    const start = bar * 4
    const [root,...voicing] = chords[bar%4]
    voicing.forEach((note,i) => {
      key(start+i*.019,note,.10,1.78,(i-1.5)*.22)
      if (index !== 2 && bar%2 === 0) key(start+2.56+i*.011,note,.051,.86,(1.5-i)*.22)
    })
    for (const pos of [0,2.56]) {
      const f = tau * hz(root + (pos && bar%2 ? 7 : 0))
      add(start+pos,1.65,pos ? .102 : .154,0,t => (Math.sin(f*t)+.22*Math.sin(2*f*t))*(1-Math.exp(-90*t))*Math.exp(-2.2*t))
    }
    const pattern = [[.55,1.5,2,3.55],[.05,1,2.55,3],[.55,1.55,2.55,3.55]][(index + Math.floor(bar/4))%3]
    pattern.forEach((offset,i) => {
      if ((bar%4===3 && i>1) || (bar<2 && i%2) || (bar%3===0 && i===1)) return
      key(start+offset,tune[bar%4*4+i] + (bar>=8 && bar<12 && index!==2 ? 12 : 0),.087+random()*.031,1.2,.17*Math.cos(bar+i))
    })
    if (bar === 15 || (bar < 2 && index===1)) continue
    for (const pos of [0, index === 1 ? 1.55 : 2.55]) {
      add(start+pos,.44,.20,0,t => Math.sin(tau*(49*t+1.92*(1-Math.exp(-38*t))))*Math.exp(-12*t))
    }
    for (const pos of [1.02,3.03]) {
      let low = 0
      add(start+pos,.35,.075,0,t => {
        low = .62*low + .38*(random()*2-1)
        return (low + .28*Math.sin(tau*184*t))*Math.exp(-20*t)
      })
    }
    let last = 0
    for (let eighth=0; eighth<8; eighth++) {
      add(start+eighth/2+(eighth%2)*.055,.16,eighth%2 ? .012 : .006,-.26,t => {
        const noise = random() - .5
        const high = noise - last
        last = noise
        return high*Math.exp(-45*t)
      })
    }
  }
  const echo = Math.floor(beat * .75 * rate)*2
  let peak = 0
  for (let i=0; i < samples.length; i++) {
    if (i>=echo) samples[i] += samples[(i-echo)^1]*.19
    samples[i] *= Math.min(1,i/(rate*.08),(samples.length-i)/(rate*3.3))
    peak = Math.max(peak,Math.abs(samples[i]))
  }
  for (let i=0; i<samples.length; i++) samples[i] *= .82/peak
  envelopes.push(Array.from({length:512},(_, n) => {
    const part = samples.subarray(n*samples.length/512,(n+1)*samples.length/512)
    const rms = Math.sqrt(part.reduce((sum,v)=>sum+v*v,0)/part.length)
    return Math.min(100,Math.round(rms*460))
  }))
  const result = spawnSync('ffmpeg',['-loglevel','error','-y','-f','f32le','-ar',String(rate),'-ac','2','-i','pipe:0','-codec:a','libmp3lame','-b:a','160k',asset(name+'.mp3')],{input:Buffer.from(samples.buffer)})
  if (result.status !== 0) throw new Error(result.error || result.stderr)
  console.log(name, duration + 's')
}
writeFileSync(asset('waves.js'), 'const envelopes = ' + JSON.stringify(envelopes) + '\n')
