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

const tracks = [
  { title: 'Window Seat', file: 'window-seat', seconds: 48 },
  { title: 'After Hours', file: 'after-hours', seconds: 56 },
  { title: 'Soft Focus', file: 'soft-focus', seconds: 60 }
]
const audio = $('audio')
const slider = $('.scrubber input')
const canvas = $('canvas')
const context = canvas.getContext('2d')
let current = 0
const time = seconds => Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0')

// A printed waveform for each track. The lit section follows actual playback.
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
  for (let i = 0; i < columns; i++) {
    const offset = i / columns
    const samples = envelopes[current]
    const from = Math.floor(offset * samples.length)
    const to = Math.ceil((i + 1) / columns * samples.length)
    const level = Math.max(...samples.slice(from, to))
    const size = Math.max(.05, level / 100) * height
    context.fillStyle = offset <= slider.value / slider.max ? '#ff641e' : '#b9b6ad'
    context.fillRect(i * width / columns, (height - size) / 2, 2.7, size)
  }
}
new ResizeObserver(waveform).observe(canvas)
function updateTime() {
  const duration = audio.duration || tracks[current].seconds
  slider.max = duration
  slider.value = audio.currentTime
  $('#elapsed').textContent = time(audio.currentTime)
  $('#duration').textContent = time(Math.round(duration))
  slider.setAttribute('aria-valuetext', time(audio.currentTime) + ' of ' + time(Math.round(duration)))
  waveform()
}
function syncControls() {
  const playing = !audio.paused
  document.body.classList.toggle('playing', playing)
  $('#sound').setAttribute('aria-pressed', playing)
  $('#sound-state').textContent = playing ? 'Sound on' : 'Sound off'
  $('#play').setAttribute('aria-label', playing ? 'Pause' : 'Play')
  $('[data-key="play"]').setAttribute('aria-label', playing ? 'Pause' : 'Play')
}
async function play() {
  $('#error').textContent = ''
  try { await audio.play() }
  catch (error) {
    if (error.name !== 'AbortError') $('#error').textContent = 'Couldn’t play this track. Try the next one.'
    syncControls()
  }
}
function changeTrack(step) {
  current = (current + step + tracks.length) % tracks.length
  const track = tracks[current]
  audio.src = './assets/' + track.file + '.mp3'
  $('#mixtape').textContent = track.title
  $('#counter').textContent = '0' + (current + 1) + ' / 03'
  updateTime()
  play()
}
audio.addEventListener('play', syncControls)
audio.addEventListener('pause', syncControls)
audio.addEventListener('timeupdate', updateTime)
audio.addEventListener('loadedmetadata', updateTime)
audio.addEventListener('ended', () => changeTrack(1))
slider.addEventListener('input', () => {
  audio.currentTime = Number(slider.value)
  updateTime()
})
$('#next').onclick = () => changeTrack(1)
$('#prev').onclick = () => changeTrack(-1)
$('#play').onclick = $('#sound').onclick = () => audio.paused ? play() : audio.pause()
updateTime()

// Key row center, width, height and rotation in each original photograph.
const keyRows = {
  'walnut.webp': [910, 589, 321, 48, 15],
  'panorama.webp': [1022, 472, 140, 22, 14],
  'morning.webp': [292, 998, 237, 37, 14]
}
const photo = $('picture img')
const keys = $('.keys')
function alignKeys() {
  const coords = keyRows[photo.currentSrc.split('/').pop()]
  keys.hidden = !coords || !photo.naturalWidth
  if (keys.hidden) return
  const [x, y, width, height, angle] = coords
  const scale = Math.max(photo.clientWidth / photo.naturalWidth, photo.clientHeight / photo.naturalHeight)
  const [px, py] = getComputedStyle(photo).objectPosition.split(' ').map(n => parseFloat(n) / 100)
  keys.style.left = x * scale + (photo.clientWidth - photo.naturalWidth * scale) * px + 'px'
  keys.style.top = y * scale + (photo.clientHeight - photo.naturalHeight * scale) * py + 'px'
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
