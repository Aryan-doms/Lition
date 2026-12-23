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
  roll($('header'), [{opacity:0}, {opacity:1}], { duration: 420, delay: 1740 })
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
const files = []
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
let view = 'local'
let request
const sources = ['local','files','online']
const visibleTracks = () => ({local:mixtape, online:results, files})[view]

function waveform() {
  const restingBar = document.documentElement.dataset.theme === 'dark' ? '#938e84' : '#928d82'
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
    context.fillStyle = offset <= slider.value / slider.max ? '#fa6428' : restingBar
    context.fillRect(i * width / columns, (height - size) / 2, 2.7, size)
  }
}
new ResizeObserver(waveform).observe(canvas)
function updateTime() {
  const {currentTime:position, duration:length} = audio
  const duration = Number.isFinite(length) && length > 0 ? length : queue[current].seconds
  slider.disabled = !duration
  slider.max = duration || 1
  slider.value = position
  $('#elapsed').textContent = time(position)
  if (!appleSelection) $('#clock').textContent = time(position).padStart(5, '0')
  $('#duration').textContent = duration ? time(Math.round(duration)) : '–:––'
  slider.setAttribute('aria-valuetext', time(position) + ' of ' + $('#duration').textContent)
  waveform()
}
let appleSelection = null
function isCurrent(track) {
  if (appleSelection) return track === appleSelection
  return track === queue[current] || Boolean(track.id && track.id === queue[current].id)
}
function markSelection(reveal = false) {
  const shown = visibleTracks()
  Array.from(songs.children).forEach((row, i) => {
    const selected = isCurrent(shown[i])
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
    length.textContent = track.embed ? 'Preview' : track.seconds ? time(track.seconds) : ''
    row.title = track.title
    if (track.artist) {
      const artist = document.createElement('small')
      artist.textContent = track.artist
      title.append(artist)
      row.title += ' — ' + track.artist
    }
    row.append(number, title, length)
    row.onclick = () => {
      if (track.embed) openPreview(track, i)
      else if (isCurrent(track)) togglePlayback()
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
  $('#face-controls').children[1]?.setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('[data-key="play"]').setAttribute('aria-label', playing ? 'Pause' : 'Play')
}
function showError() {
  $('#error').textContent = !queue[current].id ? 'Couldn’t play this track. Try the next one.' : 'Stream unavailable. Pick another track or switch to Mixtape.'
  syncControls()
}
async function play() {
  closePreview()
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
  closePreview()
  audio.pause()
  $('#error').textContent = ''
  queue = list
  current = index
  const track = list[index]
  audio.src = track.url || (track.file ? './assets/' + track.file + '.mp3' : api + encodeURIComponent(track.id) + '/stream?app_name=Lition')
  displayTrack(track, index, list.length)
  markSelection(true)
  syncControls()
  setVolume()
  updateTime()
  play()
}
function displayTrack(track, index, total) {
  $('#mixtape').textContent = $('#now').textContent = track.title
  $('#mixtape').classList.toggle('long', track.title.length > 19)
  $('#artist').textContent = track.artist || ''
  $('#source').textContent = track.embed ? 'Apple Music preview' : track.file ? 'Lition Mixtape' : track.url ? 'Files' : 'Audius'
  $('#counter').textContent = pad(index + 1) + ' / ' + pad(total)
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
$('#play').onclick = togglePlayback
function setVolume() {
  volume.disabled = false
  try { audio.volume = Number(volume.value) / 100 }
  catch { volume.disabled = true }
  $('#face-volume').value = volume.value
  $('#level').textContent = 'VOL ' + pad(Math.round(audio.volume * 100))
  if (volume.disabled || Math.abs(audio.volume * 100 - volume.value) > 1) {
    $('#level').textContent = 'Device vol'
    volume.disabled = true
  }
  $('#face-volume').disabled = volume.disabled
}
volume.addEventListener('input', setVolume)
setVolume()

function browse(source) {
  closePreview()
  const online = source === 'online'
  request?.abort()
  request = null
  view = source
  $('#choose').hidden = source !== 'files'
  search.hidden = !online
  for (const name of sources) {
    $('#' + name).setAttribute('aria-pressed', name === source)
  }
  $('#notice').textContent = ''
  renderList()
  if (online && !results.length) searchCatalog()
}
for (const source of sources) {
  $('#' + source).onclick = () => browse(source)
}
$('#choose').onclick = () => $('#import').click()
$('#import').addEventListener('change', event => {
  for (const file of event.target.files) {
    if (!file.type.startsWith('audio/') && !/\.(mp3|wav|m4a|ogg|flac|aac|opus)$/i.test(file.name)) continue
    files.push({title:file.name.replace(/\.[^.]+$/, ''), url:URL.createObjectURL(file)})
  }
  event.target.value = ''
  if (queue === files) $('#counter').textContent = pad(current + 1) + ' / ' + pad(files.length)
  renderList()
})
search.addEventListener('submit', event => {
  event.preventDefault()
  searchCatalog()
})
const catalog = $('#catalog')
catalog.addEventListener('change', searchCatalog)
function searchCatalog() {
  closePreview()
  request?.abort()
  request = null
  const term = query.value.trim()
  if (catalog.value === 'audius') return loadAudius(term)
  results = []
  renderList()
  if (!term) {
    $('#notice').textContent = 'Search Apple Music for a song or artist.'
    return
  }
  loadApple(term)
}

// Only metadata is read from the Search API. Apple hosts and plays the preview.
let searchId = 0
async function appleMetadata(term, signal) {
  const params = new URLSearchParams({term, country:'IN', media:'music', entity:'song', limit:'20'})
  const url = 'https://itunes.apple.com/search?' + params
  try {
    const response = await fetch(url, {signal, credentials:'omit'})
    if (!response.ok) throw new Error('Search unavailable')
    return await response.json()
  } catch (error) {
    if (signal.aborted || error.name !== 'TypeError') throw error
    // Apple's documented callback transport also works with a file origin.
    return new Promise((resolve, reject) => {
      const key = 'litionMusicSearch' + ++searchId
      const script = document.createElement('script')
      function clean() {
        script.remove()
        delete window[key]
        signal.removeEventListener('abort', fail)
      }
      function fail() { clean(); reject(new Error('Catalog unavailable')) }
      window[key] = data => { clean(); resolve(data) }
      script.onerror = fail
      signal.addEventListener('abort', fail, {once:true})
      script.referrerPolicy = 'no-referrer'
      script.src = url + '&callback=' + key
      document.head.append(script)
    })
  }
}
async function loadApple(term) {
  const controller = new AbortController()
  request = controller
  const timeout = setTimeout(() => controller.abort(), 10000)
  const notice = $('#notice')
  notice.textContent = 'Searching Apple Music…'
  try {
    const data = await appleMetadata(term, controller.signal)
    if (request !== controller || controller.signal.aborted) return
    const seen = new Set()
    for (const track of data.results) {
      if (!track?.trackName || !track.artistName || !Number.isSafeInteger(track.trackId) ||
          !Number.isSafeInteger(track.collectionId) || seen.has(track.trackId)) continue
      seen.add(track.trackId)
      // Preserve the store's canonical album slug when supplied. Only Apple hosts can be framed.
      let path = '/in/album/' + track.collectionId
      if (track.trackViewUrl) {
        try {
          const link = new URL(track.trackViewUrl)
          if (link.hostname === 'music.apple.com' && link.pathname.startsWith('/in/album/') &&
              link.pathname.endsWith('/' + track.collectionId)) path = link.pathname
        } catch { /* Use the numeric album link. */ }
      }
      const embed = 'https://embed.music.apple.com' + path + '?i=' + track.trackId
      results.push({title:track.trackName, artist:track.artistName, embed})
    }
    notice.textContent = results.length ? '' : 'No songs found. Try another title.'
    renderList()
  } catch {
    if (request === controller) notice.textContent = 'Apple Music unavailable. Try Audius or Mixtape.'
  } finally {
    clearTimeout(timeout)
    if (request === controller) request = null
  }
}
const preview = $('#preview')
function openPreview(track, index) {
  if (track === appleSelection) return closePreview()
  audio.pause()
  appleSelection = track
  displayTrack(track, index, results.length)
  markSelection()
  $('#error').textContent = ''
  const frame = document.createElement('iframe')
  frame.title = track.title + ' by ' + track.artist
  frame.allow = 'autoplay; encrypted-media; fullscreen'
  frame.src = track.embed + '&theme=' + document.documentElement.dataset.theme
  $('#embed').replaceChildren(frame)
  preview.hidden = false
  $('.scrubber').hidden = $('.times').hidden = true
  $('#clock').textContent = 'Apple'
  if (window.matchMedia?.('(max-width:800px)').matches) {
    preview.scrollIntoView({behavior:reduceMotion.matches ? 'instant' : 'smooth',block:'nearest'})
  }
}
function closePreview() {
  if (!appleSelection) return
  appleSelection = null
  $('#embed').replaceChildren()
  preview.hidden = true
  $('.scrubber').hidden = $('.times').hidden = false
  displayTrack(queue[current], current, queue.length)
  markSelection()
  updateTime()
}
$('#close-preview').onclick = closePreview
$('#match-track').onclick = () => {
  if (!appleSelection) return
  query.value = (appleSelection.title + ' ' + appleSelection.artist).slice(0,100)
  catalog.value = 'audius'
  searchCatalog()
}
window.addEventListener('hashchange', () => {
  if (location.hash !== '#listen') closePreview()
})
// An empty search returns to the Audius chart. Browsing never starts playback.
async function loadAudius(term) {
  request?.abort()
  const controller = new AbortController()
  request = controller
  const timeout = setTimeout(() => controller.abort(), 10000)
  controller.signal.addEventListener('abort', () => clearTimeout(timeout), {once:true})
  results = []
  renderList()
  const notice = $('#notice')
  notice.textContent = term ? 'Searching…' : 'Loading trending tracks…'
  try {
    const params = new URLSearchParams({app_name:'Lition', limit:'20'})
    if (term) params.set('query', term)
    const route = term ? 'search' : 'trending'
    const response = await fetch(api + route + '?' + params, {signal:controller.signal, credentials:'omit'})
    if (!response.ok) throw new Error('Search unavailable')
    const {data} = await response.json()
    if (request !== controller || controller.signal.aborted) return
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
}
renderList()
updateTime()

// Front elevation. These coordinates are measured in upright.webp source pixels.
const keyRow = { x:1027.5, y:574.5, width:241, height:55 }
const photo = $('picture img')
const keys = $('.keys')
function alignKeys() {
  keys.hidden = !photo.naturalWidth
  if (keys.hidden) return
  const {x,y,width,height} = keyRow
  const scale = Math.max(photo.clientWidth / photo.naturalWidth, photo.clientHeight / photo.naturalHeight)
  const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map(n => parseFloat(n) / 100)
  keys.style.left = photo.parentElement.offsetLeft + x * scale + (photo.clientWidth - photo.naturalWidth * scale) * px + 'px'
  keys.style.top = photo.parentElement.offsetTop + y * scale + (photo.clientHeight - photo.naturalHeight * scale) * py + 'px'
  keys.style.width = width * scale + 'px'
  keys.style.height = Math.max(height * scale, 26) + 'px'
}
for (const key of keys.children) {
  key.onclick = () => $('#' + key.dataset.key).click()
}
photo.addEventListener('load', alignKeys)
new ResizeObserver(alignKeys).observe(photo)
alignKeys()

// The collection owns its gestures and keys only while interacting with the covers.
function setupPocket(deck) {
  const items = Array.from(deck.children)
  const clamp = n => Math.max(0, Math.min(items.length - 1, n))
  let index = items.findIndex(item => item.hasAttribute('data-player'))
  let drag = null
  let swiped = false

  function arrange(position) {
    items.forEach((item, i) => {
      const delta = i - position
      const distance = Math.abs(delta)
      const hinge = Math.min(1, distance)
      const side = Math.sign(delta)
      const offset = 82 * hinge + Math.max(0, distance - 1) * 25
      item.style.setProperty('--x', side * offset + '%')
      item.style.setProperty('--angle', -side * hinge * 54 + 'deg')
      item.style.setProperty('--scale', Math.max(.56, 1 - .13 * hinge - distance * .05))
      item.style.zIndex = Math.round((items.length - distance) * 100)
    })
  }
  function select(next, focus = true) {
    index = clamp(next)
    arrange(index)
    items.forEach((item, i) => {
      item.tabIndex = i === index ? 0 : -1
      item.setAttribute('aria-pressed', i === index)
    })
    $('#item-name').textContent = items[index].getAttribute('aria-label')
    deck.dispatchEvent(new Event('pocketchange'))
    if (focus) items[index].focus({preventScroll:true})
  }
  items.forEach((item, i) => {
    item.onclick = event => { if (!swiped || !event.detail) select(i) }
  })
  deck.onpointerdown = event => {
    if (!event.isPrimary || event.button !== 0) return
    drag = { x:event.clientX, id:event.pointerId, step:Math.max(100, items[index].offsetWidth * .65) }
    swiped = false
    event.target.setPointerCapture(event.pointerId)
  }
  deck.onpointermove = event => {
    if (!drag || event.pointerId !== drag.id) return
    const dx = drag.x - event.clientX
    if (!swiped && Math.abs(dx) < 8) return
    swiped = true
    deck.classList.add('dragging')
    if (!reduceMotion.matches) arrange(clamp(index + dx / drag.step))
  }
  deck.onpointerup = event => {
    if (!drag || event.pointerId !== drag.id) return
    const dx = drag.x - event.clientX
    const steps = Math.abs(dx) < 30 ? 0 : Math.sign(dx) * Math.max(1, Math.round(Math.abs(dx) / drag.step))
    drag = null
    deck.classList.remove('dragging')
    if (steps || swiped) {
      swiped = true
      select(index + steps)
    }
  }
  deck.onpointercancel = deck.onlostpointercapture = event => {
    if (!drag || event.pointerId !== drag.id) return
    drag = null
    deck.classList.remove('dragging')
    arrange(index)
  }
  deck.addEventListener('keydown', event => {
    if (event.altKey || event.metaKey || event.ctrlKey) return
    const keys = {ArrowLeft:index - 1, ArrowRight:index + 1, Home:0, End:items.length - 1}
    if (!Object.hasOwn(keys, event.key)) return
    event.preventDefault()
    select(keys[event.key])
  })
  select(index, false)
}
setupPocket($('#deck'))
