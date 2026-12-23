const $ = selector => document.querySelector(selector)
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)')
const heading = $('h1')
const scene = $('.scene')
let finishIntro = () => {}

// Motion stays inside the hero. Layout and anchors are at their final positions throughout.
function intro() {
  finishIntro()
  if (reduceMotion.matches || !heading.animate || window.scrollY > 5) return
  $('.hero').classList.add('entering')
  const animations = []
  const cleanups = []
  const roll = (element, frames, timing) => {
    const animation = element.animate(frames, { fill: 'both', ...timing })
    animations.push(animation)
    return animation
  }
  const parts = [...document.querySelectorAll('.reel')]
  const extras = [
    'M0 0H61L101 116L141 0H202L129 194H73Z',
    'M0 0H78V194H0Z',
    'M0 0H75L113 51L151 0H223L151 94L223 194H147L111 142L73 194H0L72 95Z',
    'M0 0H78V137L39 194L0 137Z',
    'M0 0H80L131 89L181 0H263V194H192V95L139 186H122L71 95V194H0Z',
    'M0 0H239V53H75V72H211V120H75V141H239V194H0Z'
  ]
  parts.forEach((part, index) => {
    const target = part.firstElementChild
    const strip = document.createElementNS(part.namespaceURI, 'g')
    const count = 4 + index % 3
    const pitch = 223
    part.append(strip)
    strip.append(target)
    for (let i = 1; i <= count + 3; i++) {
      const glyph = target.cloneNode()
      if (i % 2) glyph.setAttribute('d', extras[index])
      glyph.setAttribute('transform', 'translate(0 ' + i * pitch + ')')
      strip.append(glyph)
    }
    const distance = count * pitch + [80, 20, 130, 45, 25, 94][index]
    roll(strip, [
      { transform: 'translateY(-' + distance + 'px)', easing: 'cubic-bezier(.38,0,.15,1)', offset: 0 },
      { transform: 'translateY(5px)', offset: .89, easing: 'ease-out' },
      { transform: 'translateY(0px)' }
    ], { duration: 850 + index * 55, delay: index * 36 })
    cleanups.push(() => strip.replaceWith(target))
  })
  // Close the slot aperture before the type moves, hiding the spare rows.
  roll($('.wordmark'), [
    { clipPath: 'inset(-140% 0)' },
    { clipPath: 'inset(0% 0)' }
  ], { duration: 660, delay: 470, easing: 'cubic-bezier(.44,0,.22,1)' })
  roll($('.sign'), [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: 1210 })
  const reveal = { duration: 910, delay: 1290, easing: 'cubic-bezier(.77,0,.13,1)' }
  roll(heading, [
    { transform: 'translateY(-' + scene.offsetHeight / 2 + 'px)' },
    { transform: 'translateY(0)' }
  ], reveal)
  roll(scene, [{clipPath:'inset(0 0 100%)'}, {clipPath:'inset(0 0 0%)'}], reveal)
  const photoReveal = roll($('picture img'), [{transform:'scale(1.11)'}, {transform:'scale(1)'}],
    { duration: 1380, delay: 1290, easing: 'cubic-bezier(.22,.6,.25,1)' })
  for (const element of [$('header'), $('.caption')]) {
    roll(element, [{opacity:0}, {opacity:1}], { duration: 420, delay: 1740 })
  }
  finishIntro = () => {
    $('.hero').classList.remove('entering')
    animations.forEach(animation => animation.cancel())
    cleanups.forEach(clean => clean())
    finishIntro = () => {}
  }
  photoReveal.onfinish = finishIntro
}

if (!location.hash || location.hash === '#home') intro()
$('.logo').addEventListener('click', event => {
  if (window.scrollY <= 5) {
    event.preventDefault()
    intro()
  }
})
reduceMotion.addEventListener('change', () => finishIntro())
window.addEventListener('scroll', () => { if (window.scrollY > 5) finishIntro() }, {passive: true})
document.addEventListener('keydown', e => { if (e.key === 'Escape' || e.key === 'Tab') finishIntro() })

const mixtape = [
  { title: 'Window Seat', file: 'window-seat', seconds: 48 },
  { title: 'After Hours', file: 'after-hours', seconds: 56 },
  { title: 'Soft Focus', file: 'soft-focus', seconds: 60 }
]
const audio = $('audio')
const slider = $('.scrubber input')
const canvas = $('canvas')
const context = canvas.getContext('2d')
const songs = $('#songs')
const volume = $('#volume')
const search = $('#search')
const query = $('#query')
const api = 'https://api.audius.co/v1/tracks/'
const pad = n => String(n).padStart(2, '0')
const time = seconds => Math.floor(seconds / 60) + ':' + pad(Math.floor(seconds % 60))

// A pending search should never replace the playing queue.
let queue = mixtape
let results = []
let current = 0
let searching = false
let request
const visibleTracks = () => searching ? results : mixtape

function waveform() {
  const width = canvas.clientWidth
  const height = canvas.clientHeight
  const dpi = window.devicePixelRatio || 1
  if (canvas.width !== Math.round(width * dpi) || canvas.height !== Math.round(height * dpi)) {
    canvas.width = Math.round(width * dpi)
    canvas.height = Math.round(height * dpi)
  }
  context.setTransform(dpi, 0, 0, dpi, 0, 0)
  context.clearRect(0, 0, width, height)
  const columns = Math.floor(width / 5)
  const samples = queue === mixtape ? envelopes[current] : null
  for (let i = 0; i < columns; i++) {
    const offset = i / columns
    // Streams have no precomputed waveform. Give them a time ruler.
    let size = i % 10 === 0 ? 28 : i % 5 === 0 ? 17 : 8
    if (samples) {
      const from = Math.floor(offset * samples.length)
      const to = Math.ceil((i + 1) / columns * samples.length)
      const level = Math.max(...samples.slice(from, to))
      size = Math.max(.05, level / 100) * height
    }
    context.fillStyle = offset <= slider.value / slider.max ? '#fa6428' : '#bab5aa'
    context.fillRect(i * width / columns, (height - size) / 2, 2.7, size)
  }
}
new ResizeObserver(waveform).observe(canvas)
function updateTime() {
  const duration = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : queue[current].seconds
  slider.disabled = !duration
  slider.max = duration || 1
  slider.value = audio.currentTime
  $('#elapsed').textContent = time(audio.currentTime)
  $('#clock').textContent = time(audio.currentTime).padStart(5, '0')
  $('#duration').textContent = duration ? time(Math.round(duration)) : '–:––'
  slider.setAttribute('aria-valuetext', time(audio.currentTime) + ' of ' + $('#duration').textContent)
  waveform()
}
function markSelection(reveal = false) {
  const shown = visibleTracks()
  Array.from(songs.children).forEach((row, i) => {
    const selected = shown[i] === queue[current] || (shown[i].id && shown[i].id === queue[current].id)
    row.setAttribute('aria-current', selected ? 'true' : 'false')
    if (selected && reveal) {
      const top = row.offsetTop
      if (top < songs.scrollTop || top + row.offsetHeight > songs.scrollTop + songs.clientHeight) {
        songs.scrollTop = top - row.offsetHeight
      }
    }
  })
}
function renderList() {
  const list = visibleTracks()
  songs.replaceChildren()
  list.forEach((track, i) => {
    const row = document.createElement('button')
    const title = document.createElement('span')
    const number = document.createElement('span')
    const length = document.createElement('span')
    number.textContent = pad(i + 1)
    title.textContent = track.title
    length.textContent = track.seconds ? time(track.seconds) : ''
    row.title = track.title
    if (track.artist) {
      const artist = document.createElement('small')
      artist.textContent = track.artist
      title.append(artist)
      row.title += ' — ' + track.artist
    }
    row.append(number, title, length)
    row.onclick = () => {
      if (queue === list && current === i) togglePlayback()
      else selectTrack(list, i)
    }
    songs.append(row)
  })
  songs.scrollTop = 0
  markSelection(true)
}
function syncControls() {
  const playing = !audio.paused && !audio.error
  document.body.classList.toggle('playing', playing)
  $('#sound').setAttribute('aria-pressed', playing)
  $('#sound-state').textContent = playing ? 'Sound on' : 'Sound off'
  $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('[data-key="play"]').setAttribute('aria-label', playing ? 'Pause' : 'Play')
}
function showError() {
  $('#error').textContent = queue === mixtape ? 'Couldn’t play this track. Try the next one.' : 'Stream unavailable. Pick another track or switch to Mixtape.'
  syncControls()
}
async function play() {
  $('#error').textContent = ''
  const track = queue[current]
  try {
    if (audio.error) audio.load()
    await audio.play()
  } catch (error) {
    if (track === queue[current] && error.name !== 'AbortError') showError()
  }
}
function selectTrack(list, index) {
  queue = list
  current = index
  const track = list[index]
  audio.src = track.file ? './assets/' + track.file + '.mp3' : api + encodeURIComponent(track.id) + '/stream?app_name=Lition'
  $('#mixtape').textContent = $('#now').textContent = track.title
  $('#mixtape').classList.toggle('long', track.title.length > 19)
  $('#artist').textContent = track.artist || ''
  $('#source').textContent = track.file ? 'Lition Mixtape' : 'Audius'
  $('#counter').textContent = pad(index + 1) + ' / ' + pad(list.length)
  markSelection(true)
  updateTime()
  play()
}
const togglePlayback = () => audio.paused || audio.error ? play() : audio.pause()
const changeTrack = step => selectTrack(queue, (current + step + queue.length) % queue.length)
audio.addEventListener('play', syncControls)
audio.addEventListener('pause', syncControls)
audio.addEventListener('error', showError)
audio.addEventListener('timeupdate', updateTime)
audio.addEventListener('loadedmetadata', updateTime)
audio.addEventListener('ended', () => changeTrack(1))
slider.addEventListener('input', () => {
  audio.currentTime = Number(slider.value)
  updateTime()
})
$('#next').onclick = () => changeTrack(1)
$('#prev').onclick = () => changeTrack(-1)
$('#play').onclick = $('#sound').onclick = togglePlayback
function setVolume() {
  try { audio.volume = Number(volume.value) / 100 }
  catch { volume.disabled = true }
  $('#level').textContent = 'VOL ' + pad(Math.round(audio.volume * 100))
  if (volume.disabled || Math.abs(audio.volume * 100 - volume.value) > 1) {
    $('#level').textContent = 'Device vol'
    volume.disabled = true
  }
}
volume.addEventListener('input', setVolume)
setVolume()

function browse(online) {
  request?.abort()
  request = null
  searching = online
  search.hidden = !online
  $('#local').setAttribute('aria-pressed', !online)
  $('#online').setAttribute('aria-pressed', online)
  $('#notice').textContent = online && !results.length ? 'Enter a song title.' : ''
  renderList()
  if (online) query.focus()
}
$('#local').onclick = () => browse(false)
$('#online').onclick = () => browse(true)
search.addEventListener('submit', async event => {
  event.preventDefault()
  const term = query.value.trim()
  if (!term) return
  request?.abort()
  const controller = new AbortController()
  request = controller
  const timeout = setTimeout(() => controller.abort(), 10000)
  results = []
  renderList()
  const notice = $('#notice')
  notice.textContent = 'Searching…'
  try {
    const params = new URLSearchParams({query:term, app_name:'Lition', limit:'20'})
    const response = await fetch(api + 'search?' + params, {signal:controller.signal, credentials:'omit'})
    if (!response.ok) throw new Error('Search unavailable')
    const {data} = await response.json()
    if (request !== controller) return
    results = data.filter(t => t && typeof t.title === 'string' && typeof t.id === 'string' &&
      /^[a-zA-Z0-9_-]+$/.test(t.id) && !t.is_stream_gated && t.is_streamable !== false &&
      t.access?.stream !== false && t.is_available !== false && !t.is_delete && !t.is_unlisted)
      .map(t => ({id:t.id, title:t.title, artist:t.user?.name || 'Audius', seconds:Math.max(0, Math.round(t.duration) || 0)}))
    notice.textContent = results.length ? '' : 'No playable matches. Try another title.'
    renderList()
  } catch {
    if (request === controller) notice.textContent = 'Audius unavailable. Try again or choose Mixtape.'
  } finally {
    clearTimeout(timeout)
    if (request === controller) request = null
  }
})
renderList()
updateTime()

// Key row center, width, height and rotation in each original photograph.
const keyRows = { 'window-seat.webp': [930, 610, 294, 43, 11.5] }
const photo = $('picture img')
const keys = $('.keys')
function alignKeys() {
  const coords = keyRows[photo.currentSrc.split('/').pop()]
  keys.hidden = !coords || !photo.naturalWidth
  if (keys.hidden) return
  const [x, y, width, height, angle] = coords
  const scale = Math.max(photo.clientWidth / photo.naturalWidth, photo.clientHeight / photo.naturalHeight)
  const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map(n => parseFloat(n) / 100)
  keys.style.left = photo.parentElement.offsetLeft + x * scale + (photo.clientWidth - photo.naturalWidth * scale) * px + 'px'
  keys.style.top = photo.parentElement.offsetTop + y * scale + (photo.clientHeight - photo.naturalHeight * scale) * py + 'px'
  keys.style.width = width * scale + 'px'
  keys.style.height = Math.max(height * scale, 26) + 'px'
  keys.style.setProperty('--tilt', angle + 'deg')
}
for (const key of keys.children) {
  key.onclick = () => $('#' + key.dataset.key).click()
}
photo.addEventListener('load', alignKeys)
new ResizeObserver(alignKeys).observe(photo)
alignKeys()
