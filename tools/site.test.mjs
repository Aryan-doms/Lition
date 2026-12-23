import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync, existsSync } from 'node:fs'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const html = read('index.html')
const logic = html.match(/<script>([\s\S]+?)<\/script>/)[1] + '\n;' + read('assets/waves.js') + '\n' + read('main.js') + '\n;\n' + read('shop.js')

test('local assets, unique ids, linked sections and audio files resolve', () => {
  const ids = [...html.matchAll(/\bid="(.*?)"/g)].map(m => m[1])
  assert.equal(new Set(ids).size, ids.length)
  for (const [,url] of html.matchAll(/(?:src|srcset|href)="(.*?)"/g)) {
    if (url === '#product-l01') assert.match(logic, /'l01'/)
    else if (url.startsWith('#')) assert.ok(ids.includes(url.slice(1)))
    else assert.ok(url.startsWith('./') && existsSync(url.split("?")[0]), url)
  }
  for (const [,name] of logic.matchAll(/file: '([\w-]+)'/g)) {
    assert.ok(existsSync('./assets/' + name + '.mp3'))
  }
  assert.equal(html.match(/class="reel"/g).length, 6)
})

// Run the actual page code with deterministic event, audio, canvas and animation doubles.
// No browser or network is needed. These tests do not assert rendered CSS or audible output.
function setup({ reduced = false, viewport, study, hash = '', protocol = 'http:', tape, saved = new Map(), fetch = async () => { throw new Error('Offline') } } = {}) {
  const animations = []
  const calls = []
  class Element extends EventTarget {
    children = []
    offsetWidth = 300
    offsetHeight = 48
    value = ''
    getAttribute(k) { return this.attrs[k] }
    hasAttribute(k) { return Object.hasOwn(this.attrs,k) }
    setPointerCapture() {}
    offsetTop = 0
    offsetLeft = 0
    scrollTop = 0
    clientHeight = 144
    focus() { this.focused = true }
    replaceChildren(...items) { this.children = []; this.append(...items) }
    getBoundingClientRect() { return this.rect || {top:0,left:10,width:200,height:200} }
    showModal() {this.open=true}
    close() {this.open=false; this.dispatchEvent(new Event('close'))}
    scrollIntoView() {this.scrolled=true}
    remove() {this.removed=true}
    dataset = {}
    attrs = {}
    classes = new Set()
    classList = {
      add: k => this.classes.add(k),
      remove: k => this.classes.delete(k),
      toggle: (k,on) => on ? this.classes.add(k) : this.classes.delete(k)
    }
    style = { setProperty(k,v) { this[k] = v } }
    setAttribute(k,v) { this.attrs[k] = String(v) }
    get firstElementChild() { return this.children[0] }
    append(...children) { for (const child of children) {
      if (child.parent) child.parent.children = child.parent.children.filter(c => c !== child)
      child.parent = this
      this.children.push(child) }
    }
    cloneNode() { return new Element() }
    replaceWith(target) {
      this.parent.children = this.parent.children.filter(c => c !== this)
      this.parent.append(target)
    }
    animate(frames, timing) {
      const animation = { frames, timing, cancel() { this.cancelled = true } }
      animations.push(animation)
      return animation
    }
    click() {
      this.dispatchEvent(new Event('click'))
      this.onclick?.({detail:0})
    }
  }
  const elements = new Map()
  function get(selector) {
    if (!elements.has(selector)) elements.set(selector, new Element())
    return elements.get(selector)
  }
  const markup = html.split('<div id="deck"')[1].split('</div>')[0]
  for (const [,attributes, label, copy] of markup.matchAll(/<button (.*?)aria-label="([^"]+)" data-copy="([^"]+)"/g)) {
    const item = new Element()
    item.setAttribute('aria-label', label)
    if (attributes.includes('data-player')) item.setAttribute('data-player', '')
    item.dataset.copy = copy
    get('#deck').append(item)
  }
  const parts = Array.from({ length:6 }, () => {
    const reel = new Element()
    reel.append(new Element())
    return reel
  })
  for (const key of ['prev','play','next']) {
    const button = get('[data-key="' + key + '"]')
    button.dataset.key = key
    get('.keys').append(button)
  }
  const audio = Object.assign(get('audio'), {
    currentTime: 0, paused: true, duration: NaN,
    play() { this.paused = false; this.dispatchEvent(new Event('play')) },
    pause() { this.paused = true; this.dispatchEvent(new Event('pause')) }
  })
  Object.assign(get('canvas'), {
    clientWidth: 500, clientHeight: 100,
    getContext: () => ({ setTransform(){}, clearRect(){}, fillRect(...args){ calls.push(args) } })
  })
  get('.scene').offsetHeight = 500
  get('picture img').currentSrc = ''
  get('#volume').value = 80
  get('#now').textContent = html.match(/<span id="now">([^<]+)</)[1]
  get('picture img').parentElement = get('picture')
  for(const sel of ['#face-controls','#product-views','.prints']) get(sel).append(new Element(),new Element(),new Element())
  for(const [,time,slot] of html.matchAll(/data-time="([^"]+)" data-slot="([^"]+)"/g)) {
    const tab=new Element()
    tab.dataset = {time,slot}
    tab.setAttribute('aria-pressed',slot === 'current')
    get('.day-tabs').append(tab)
  }
  for (const [,detail,title,copy] of html.matchAll(/data-detail="([^"]+)" data-title="([^"]+)" data-copy="([^"]+)"/g)) {
    const button = new Element()
    button.dataset = {detail,title,copy}
    get('.actions').append(button)
  }
  get('#about').rect={top:1800,height:2350}
  get('.day').offsetHeight=1000
  const document = Object.assign(new EventTarget(), {
    documentElement:get('html'), getElementById:id=>get("#"+id), querySelector: get, querySelectorAll: () => parts, body: get('body'), head: get('head'), createElementNS: () => new Element(), createElement: () => new Element()
  })
  const window = Object.assign(new EventTarget(), { scrollY: 0, devicePixelRatio: 1, litionTape:tape })
  const location={hash,protocol}
  window.scrollTo = options => {window.scrollY=options.top}
  const env = vm.createContext({
    document, window, location, fetch, Event,
    requestAnimationFrame:callback=>callback(),
    localStorage:{getItem:key=>saved.get(key),setItem:(key,val)=>saved.set(key,val)},
    URL: {createObjectURL:file => 'blob:' + file.name}, URLSearchParams, AbortController, setTimeout, clearTimeout,
    matchMedia: () => Object.assign(new EventTarget(), { matches: reduced }),
    ResizeObserver: class { observe() {} }, getComputedStyle: el => el.style
  })
  if (viewport) {
    window.innerHeight = viewport
    get('#manual').rect = {top:1800}
  }
  vm.runInContext(logic, env)
  if (study) {
    location.search = '?study=' + study
    vm.runInContext(read('studies.js'),env)
  }
  return { get, audio, window, document, parts, animations, calls, location }
}

test('six staggered reels, clean landing, replay and scroll interruption', () => {
  const { get, window, parts, animations } = setup()
  assert.equal(new Set(animations.slice(0,6).map(a => a.timing.delay)).size, 6)
  assert.ok(parts.every(p => p.firstElementChild.children.length >= 8))
  animations.find(a => a.onfinish).onfinish()
  assert.ok(parts.every(p => p.children.length === 1 && !p.firstElementChild.children.length))
  assert.ok(animations.every(a => a.cancelled))
  get('.logo').click()
  assert.ok(get('.hero').classes.has('entering'))
  window.scrollY = 8
  window.dispatchEvent(new Event('scroll'))
  assert.ok(!get('.hero').classes.has('entering'))
  assert.ok(animations.every(a => a.cancelled))
})

test('skip the intro for reduced motion, deep links and keyboard navigation', () => {
  assert.equal(setup({reduced:true}).animations.length, 0)
  assert.equal(setup({hash:'#listen'}).animations.length, 0)
  const {document,animations} = setup()
  document.dispatchEvent(Object.assign(new Event('keydown'), {key:'Tab'}))
  assert.ok(animations.every(a => a.cancelled))
})

test('shared audio state, playback, seeking, wrapping, track end and waveform', () => {
  const { get, audio, calls } = setup()
  assert.equal(audio.paused,true)
  get('#play').click()
  assert.equal(get('#play').attrs['aria-label'],'Pause')
  get('.keys').children[1].click()
  assert.equal(get('#play').attrs['aria-label'],'Play')
  get('.keys').children[0].click()
  assert.equal(get('#mixtape').textContent,'Soft Focus')
  audio.dispatchEvent(new Event('ended'))
  assert.equal(get('#mixtape').textContent,'Window Seat')
  get('.keys').children[2].click()
  assert.equal(audio.src,'./assets/after-hours.mp3')
  const slider = get('.scrubber input')
  slider.value = 27
  slider.dispatchEvent(new Event('input'))
  assert.equal(audio.currentTime,27)
  assert.equal(get('#elapsed').textContent,'0:27')
  assert.ok(calls.length >= 100 && calls.flat().every(Number.isFinite))
})

test('the editorial layout keeps the hero and page free of promotional labels, status dots and navigation arrows', () => {
  const css = read('style.css')
  assert.doesNotMatch(html, /Scroll to explore|Portable Music Player|[↗↘↙↖↵↓↑→←]|class="(?:caption|explore|light|rule|micro)"/i)
  assert.doesNotMatch(css, /nav a\[aria-current\]::before|\.(?:light|explore|caption)\b|skewX\(/)
  assert.doesNotMatch(logic, /\$\('\.(?:caption|explore)'\)/)
  assert.match(html, /id="story"/)
  assert.equal(html.match(/data-key="/g).length, 3)
  assert.doesNotMatch(html, /id="sound-state"|>Play music<|>Pause music</)
  assert.equal(html.match(/<picture>/g).length,1)
})

test('the front-facing L-01 and its three controls fit each viewport model', () => {
  const { get } = setup()
  const photo = get('picture img')
  const keys = get('.keys')
  const name = 'upright.webp'
  assert.ok(html.includes('src="./assets/' + name + '"'))
  const webp = readFileSync('assets/' + name)
  assert.equal(webp.toString('ascii', 12, 16), 'VP8 ')
  const naturalWidth = webp.readUInt16LE(26) & 16383
  const naturalHeight = webp.readUInt16LE(28) & 16383
  assert.deepEqual([naturalWidth, naturalHeight], [2061,763])
  const sizes = [[320,568],[390,844],[430,932],[768,1024],[844,390],[1024,768],[1280,720],
    [1440,900],[1920,1080],[2560,1080],[3440,1440],[412,1050]]
  for (const [w,h] of sizes) {
    const wide = w/h >= 1.85
    const band = wide ? Math.min(.1598*w,.29*h) + Math.min(.041*w,.07*h)
      : w * (w<=540 ? .292 : w<=760 ? .27 : w<=h ? .25 : .2008)
    const width = wide ? Math.min(w,h * 1.99) : w
    const sceneHeight = Math.max(360,.38*w,h) - band
    const height = Math.min(sceneHeight,2.19*w)
    const py = wide ? .30 : .5
    const inset = (w - width)/2
    const top = (sceneHeight - height)/2
    Object.assign(photo.parentElement, {offsetLeft:inset, offsetTop:top})
    Object.assign(photo, { currentSrc:name, clientWidth:width, clientHeight:height, naturalWidth, naturalHeight })
    photo.style.objectPosition = '50% ' + (py*100) + '%'
    photo.dispatchEvent(new Event('load'))
    const k = Math.max(width/naturalWidth, height/naturalHeight)
    const dx = (width-naturalWidth*k)/2
    const dy = (height-naturalHeight*k)*py
    assert.equal(keys.hidden,false)
    const left = parseFloat(keys.style.left) - parseFloat(keys.style.width)/2
    const keyWidth = parseFloat(keys.style.width)
    const keyY = parseFloat(keys.style.top)
    const cssCenters = [39,121,202.5].map(n => left + keyWidth*n/241)
    const photoCenters = [946,1028,1109.5].map(x => inset + dx + x*k)
    cssCenters.forEach((x,i) => assert.ok(Math.abs(x-photoCenters[i]) < 1, 'key '+i+' at '+w))
    assert.ok(Math.abs(keyY - (top + dy + 574.5*k))<1)
    assert.ok(887*k+dx>=0 && 1178*k+dx<=width, 'device horizontal bounds at '+w)
    assert.ok(107*k+dy>=0 && 626*k+dy<=height, 'peak and device bounds at '+w)
  }
})

test('choose any row, pause the selection and turn the side dial', () => {
  const { get, audio } = setup()
  const list = get('#songs')
  assert.equal(list.children.length,3)
  list.children[1].click()
  assert.equal(list.children[1].attrs['aria-current'],'true')
  assert.equal(get('#now').textContent,'After Hours')
  assert.equal(audio.paused,false)
  list.children[1].click()
  assert.equal(audio.paused,true)
  get('#volume').value = '47'
  get('#volume').dispatchEvent(new Event('input'))
  assert.equal(audio.volume,.47)
  assert.equal(get('#level').textContent,'VOL 47')
})

function submit(get) {
  get('#online').click()
  get('#query').value = 'Guitar & strings'
  get('#search').dispatchEvent(new Event('submit'))
  return new Promise(resolve => setImmediate(resolve))
}
test('search filters gated music and preserves playback until selection', async () => {
  let url = ''
  const {get,audio} = setup({fetch:async input => {
    url = input
    return {ok:true, json: async () => ({data:[
      {id:'test1',title:'Track A',duration:71,user:{name:'Artist'}},
      {id:'test2',title:'Gated',is_stream_gated:true},
      {id:'test3',title:'Track B',duration:82},
      {id:'test4',title:'Hidden',access:{stream:false}},
      {id:'test5',title:'Blocked',is_streamable:false}
    ]})}
  }})
  get('#play').click()
  assert.equal(url,'')
  await submit(get)
  assert.match(url,/query=Guitar\+%26\+strings/)
  assert.equal(get('#songs').children.length,2)
  assert.equal(get('#now').textContent,'Window Seat')
  get('#songs').children[0].click()
  assert.equal(audio.src,'https://api.audius.co/v1/tracks/test1/stream?app_name=Lition')
  assert.equal(get('#counter').textContent,'01 / 02')
  assert.equal(get('#artist').textContent,'Artist')
  get('#next').click()
  assert.equal(get('#now').textContent,'Track B')
  get('#local').click()
  assert.equal(get('#songs').children.length,3)
  get('#songs').children[2].click()
  assert.equal(audio.src,'./assets/soft-focus.mp3')
})

test('offline search failure leaves the mixtape usable', async () => {
  const { get,audio } = setup()
  await submit(get)
  assert.match(get('#notice').textContent,/unavailable/)
  get('#local').click()
  get('#songs').children[1].click()
  assert.equal(audio.paused,false)
  assert.equal(get('#notice').textContent,'')
})
test('late search responses do not replace the local list', async () => {
  const pending = []
  const {get} = setup({fetch: (url, {signal}) => new Promise(resolve => { pending.push({signal,resolve}) })})
  await submit(get)
  get('#local').click()
  assert.equal(pending.length,2)
  assert.ok(pending.every(req => req.signal.aborted))
  for (const req of pending.reverse()) req.resolve({ok:true,json: async () => ({data:[{id:'late',title:'Too late'}]})})
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(get('#songs').children.length,3)
  assert.equal(get('#notice').textContent,'')
})

test('seven-bar header meter follows transport, pause and reduced motion', () => {
  const {get} = setup()
  assert.match(html, /id="sound" aria-label="Open cart, empty"[^>]*>\s*<span class="meter" aria-hidden="true">(<i><\/i>){7}/)
  const css=read('style.css')
  assert.match(css,/\.playing \.meter i \{ animation-name:dance/)
  assert.match(css,/prefers-reduced-motion: reduce[\s\S]*animation: none !important/)
  get('#play').click()
  assert.ok(get('body').classes.has('playing'))
  assert.match(get('#sound').attrs['aria-label'], /Open cart/)
  get('#play').click()
  assert.ok(!get('body').classes.has('playing'))
})

test('Files plays selected local audio through object URLs and ignores unrelated files', () => {
  const {get,audio} = setup()
  get('#files').click()
  const upload=get('#import')
  upload.files = [{type:'audio/mpeg',name:'Artist - Song.mp3'},{type:'text/plain',name:'notes.txt'}]
  upload.dispatchEvent(new Event('change'))
  assert.equal(get('#songs').children.length,1)
  get('#songs').children[0].click()
  assert.equal(get('#now').textContent,'Artist - Song')
  assert.equal(audio.src,'blob:Artist - Song.mp3')
  assert.equal(audio.paused,false)
  get('#local').click()
  get('#songs').children[0].click()
  assert.equal(audio.src,'./assets/window-seat.mp3')
})

test('three tabs, one native player and no outgoing video links', () => {
  const tabs = html.split('<div class="display-head">')[1].split('</div>')[0]
  assert.deepEqual(tabs.replace(/<[^>]*>/g,' ').trim().split(/\s+/), ['Mixtape','Files','Search'])
  assert.equal(html.match(/<audio\b/g).length, 1)
  assert.doesNotMatch(html + logic + read('style.css'), /youtube|youtu\.be|\bisVideo\b|#watch|id="pop"|_blank/i)
  const icon = html.match(/<button[^>]*id="sound"[^>]*>([\s\S]*?)<\/button>/)[1]
  assert.equal(icon.replace(/<[^>]+>/g,'').trim(),'')
})

test('Audius charts load on demand and share the mixtape controls', async () => {
  const urls = []
  const {get,audio}=setup({fetch:async url=>{
    urls.push(url)
    return {ok:true, json:async()=>({data:[
      {id:'rate1',title:'First',duration:125,user:{name:'A'}},
      {id:'rate2',title:'Second',duration:223},
      {id:'locked',title:'Locked',access:{stream:false}}
    ]})}
  }})
  assert.equal(urls.length,0)
  get('#online').click()
  await new Promise(resolve=>setImmediate(resolve))
  assert.match(urls[0], /^https:\/\/api\.audius\.co\/v1\/tracks\/trending\?/)
  assert.equal(audio.paused,true)
  const list=get('#songs').children
  assert.equal(list.length,2)
  list[0].click()
  assert.equal(audio.paused,false)
  assert.equal(audio.src,'https://api.audius.co/v1/tracks/rate1/stream?app_name=Lition')
  assert.equal(get('#duration').textContent,'2:05')
  get('#play').click()
  assert.equal(audio.paused,true)
  get('#play').click()
  get('.scrubber input').value='20'
  get('.scrubber input').dispatchEvent(new Event('input'))
  assert.equal(audio.currentTime,20)
  get('#volume').value='32'
  get('#volume').dispatchEvent(new Event('input'))
  assert.equal(audio.volume,.32)
  audio.dispatchEvent(new Event('ended'))
  assert.equal(get('#now').textContent,'Second')
  get('.keys').children[2].click()
  assert.equal(get('#now').textContent,'First')
  get('#search').dispatchEvent(new Event('submit'))
  await new Promise(resolve=>setImmediate(resolve))
  assert.match(urls.at(-1), /trending\?/)
  get('#songs').children[0].click()
  assert.equal(audio.paused,true)
  get('#play').click()
  assert.equal(audio.paused,false)
})

test('homepage pocket covers respond to click, focused keys and drag independently of music', () => {
  const {get, audio, document} = setup({hash:'#pocket'})
  assert.match(html,/href="#pocket"/)
  assert.ok(html.indexOf('id="home"')<html.indexOf('id="pocket"') && html.indexOf('id="pocket"')<html.indexOf('id="about"'))
  assert.match(read('pocket.html'),/index.html#pocket/)
  const deck=get('#deck'), items=deck.children
  assert.equal(items.length,7)
  const name=get('#item-name')
  assert.equal(name.textContent,'Lition L–01')
  get('#play').click()
  const key=(key,target=deck)=>target.dispatchEvent(Object.assign(new Event('keydown',{cancelable:true}),{key}))
  assert.equal(key('ArrowRight',document),true)
  assert.equal(key('ArrowRight',get('#volume')),true)
  assert.equal(key('ArrowRight',get('.scrubber input')),true)
  assert.equal(name.textContent,'Lition L–01')
  assert.equal(key('ArrowRight'),false)
  assert.equal(name.textContent,'No. 28')
  const event={target:items[4],button:0,isPrimary:true,clientX:200,pointerId:55}
  deck.onpointerdown(event)
  deck.onpointermove({...event,clientX:90})
  assert.ok(deck.classes.has('dragging'))
  deck.onpointerup({...event,clientX:90})
  items[4].onclick({detail:1})
  assert.equal(name.textContent,'Window seat')
  items[2].onclick({detail:0})
  assert.equal(name.textContent,'Wired earphones')
  assert.equal(get('#item-link').href,'#product-earphones')
  assert.equal(items.filter(x=>x.attrs['aria-pressed']==='true').length,1)
  assert.equal(items.filter(x=>x.tabIndex===0).length,1)
  key('Home')
  assert.equal(name.textContent,'Record cat')
  key('End')
  assert.equal(name.textContent,'Side B')
  assert.equal(audio.paused,false)
  for (const [,asset] of read('style.css').matchAll(/\.\/assets\/([\w.-]+)/g)) assert.ok(existsSync('assets/'+asset))
})

test('reduced motion skips drag interpolation and cancellation restores focus position', () => {
  const {get}=setup({reduced:true})
  const deck=get('#deck'), player=deck.children[3]
  const evt={target:player,pointerId:3,isPrimary:true,clientX:240,button:0}
  deck.onpointerdown(evt)
  deck.onpointermove({...evt,clientX:70})
  assert.equal(player.style['--x'],'0%')
  deck.onpointercancel(evt)
  deck.onpointerup({...evt,clientX:70})
  assert.equal(get('#item-name').textContent,'Lition L–01')
  assert.ok(!deck.classes.has('dragging'))
})

test('the animated meter opens the cart without pausing, cart math and storage survive reload', () => {
  const saved=new Map()
  const {get,audio,animations}=setup({saved,hash:'#pocket'})
  get('#play').click()
  assert.equal(get('#item-price').textContent,'₹7,990')
  get('#quick-add').click()
  assert.equal(get('#cart-count').textContent,'1')
  const fly=animations.find(x=>x.timing.duration===680)
  assert.ok(fly.frames[1].transform.includes('scale(.86,.55)'))
  fly.onfinish()
  get('#deck').children[4].click()
  assert.equal(get('#item-price').textContent,'₹399')
  get('#quick-add').click()
  assert.equal(get('#subtotal').textContent,'₹8,389')
  get('#sound').click()
  assert.ok(get('#cart').open)
  assert.equal(audio.paused,false)
  const lines=get('#cart-lines')
  assert.equal(lines.children.length,2)
  const controls = i => lines.children[i].children[1].children[1].children
  controls(1)[2].click()
  assert.equal(get('#cart-count').textContent,'3')
  assert.equal(get('#subtotal').textContent,'₹8,788')
  controls(0)[3].click()
  assert.equal(get('#subtotal').textContent,'₹798')
  controls(0)[0].click()
  const next=setup({saved})
  assert.equal(next.get('#subtotal').textContent,'₹399')
  controls(0)[0].click()
  assert.equal(get('#cart-count').textContent,'')
  assert.equal(get('#subtotal').textContent,'₹0')
  get('#cart-close').click()
  assert.equal(get('#cart').open,false)
})
test('product deep links, physical controls, alternate views and reduced-motion cart', () => {
  const {get,location,window,audio,animations}=setup({hash:'#product-l01',reduced:true})
  assert.ok(get('#homepage').hidden)
  assert.equal(get('#product').hidden,false)
  assert.equal(get('#product-title').textContent,'L–01')
  get('#face-controls').children[1].click()
  assert.equal(audio.paused,false)
  get('#face-controls').children[2].click()
  assert.equal(audio.src,'./assets/after-hours.mp3')
  get('#face-volume').value='27'
  get('#face-volume').oninput()
  assert.equal(audio.volume,.27)
  get('#product-views').children[2].click()
  assert.equal(get('#product-art').dataset.view,'close')
  assert.ok(get('#face-controls').hidden)
  get('#product-add').click()
  assert.equal(get('#cart-count').textContent,'1')
  assert.equal(animations.length,0)
  for (const link of get('#collection').children) {
    location.hash=link.href
    window.dispatchEvent(new Event('hashchange'))
    assert.equal(get('#product-name').textContent,link.attrs['aria-label'])
    assert.equal(get('#item-link').href,link.href)
    assert.equal(get('#product-price').textContent,get('#item-price').textContent)
  }
  assert.equal(get('#collection').children.length,7)
  location.hash='#pocket'
  window.dispatchEvent(new Event('hashchange'))
  assert.ok(get('#product').hidden)
  assert.ok(get('#pocket').scrolled)
  assert.equal(audio.paused,false)
})

test('three times of day respond to scroll and remain selectable without motion', () => {
  const {get,window}=setup()
  const active=()=>get('.day-tabs').children.find(b=>b.dataset.slot==='current').dataset.time
  assert.equal(active(),'07:12')
  get('#about').rect.top=-600
  window.dispatchEvent(new Event('scroll'))
  assert.equal(active(),'13:40')
  get('#about').rect.top=-1200
  window.dispatchEvent(new Event('scroll'))
  assert.equal(active(),'23:08')
  const still=setup({reduced:true})
  still.get('.day-tabs').children[1].click()
  assert.equal(still.get('.prints').children[1].attrs['aria-hidden'],'false')
  assert.equal(still.window.scrollY,0)
})
test('both theme switches live in scrolling navigation and only the cart is fixed', () => {
  assert.match(html,/<header>[^]*?id="theme-toggle"[^]*?<\/header>/)
  assert.match(html,/<nav class="product-nav"[^]*?id="product-theme"[^]*?<\/nav>/)
  const css=read('style.css')
  assert.doesNotMatch(css,/[^{}]*theme-toggle[^{}]*\{[^}]*position:\s*(fixed|sticky)/)
  assert.match(css,/#sound\s*\{[^}]*position:fixed/)
  const {get}=setup({hash:'#product-l01'})
  get('#product-theme').click()
  assert.equal(get('#theme-toggle').attrs['aria-pressed'],'true')
  get('#theme-toggle').click()
  assert.equal(get('#product-theme').attrs['aria-pressed'],'false')
})

test('file and HTTP search play selections immediately in the native queue', async () => {
  assert.doesNotMatch(html+logic+read('style.css'),/itunes\.apple|music\.apple|appleSelection|Apple Music|#catalog|<iframe|id="preview"/i)
  for(const protocol of ['file:','http:']) {
    const {get,audio}=setup({protocol,fetch:async url=>{
      assert.match(url,/^https:\/\/api\.audius\.co/)
      return {ok:true,json:async()=>({data:[{id:'abc',title:'First',duration:78},{id:'def',title:'Second',duration:80}]})}
    }})
    await submit(get)
    assert.equal(audio.paused,true)
    get('#songs').children[1].click()
    assert.equal(audio.paused,false)
    assert.equal(get('#now').textContent,'Second')
    assert.equal(audio.src,'https://api.audius.co/v1/tracks/def/stream?app_name=Lition')
    get('#play').click()
    assert.equal(audio.paused,true)
    get('#prev').click()
    assert.equal(get('#now').textContent,'First')
    assert.equal(audio.paused,false)
  }
})

test('the manual theme survives a reload and is independent of the cart and playback', () => {
  const saved=new Map()
  const {get,audio,window}=setup({saved})
  assert.equal(get('html').dataset.theme,'light')
  window.scrollY=800
  window.dispatchEvent(new Event('scroll'))
  get('#theme-toggle').click()
  assert.ok(get('body').classes.has('past-sky'))
  assert.equal(get('html').dataset.theme,'dark')
  assert.equal(get('#theme-toggle').attrs['aria-pressed'],'true')
  assert.equal(saved.get('lition.theme'),'dark')
  assert.equal(audio.paused,true)
  assert.equal(get('#cart').open,undefined)
  const reloaded=setup({saved})
  assert.equal(reloaded.get('html').dataset.theme,'dark')
  reloaded.get('#theme-toggle').click()
  assert.equal(saved.get('lition.theme'),'light')
})

test('the time wheel accounts for the sticky offset, supports direct jumps and wraps with arrows', () => {
  const {get,window}=setup()
  const tabs=get('.day-tabs').children
  assert.doesNotMatch(html,/day-line|>Morning<|>Afternoon<|>Night</)
  get('.day').style.top='180px'
  get('#about').rect.top=-280
  window.scrollY=2080
  window.dispatchEvent(new Event('scroll'))
  assert.equal(tabs[1].dataset.slot,'current')
  tabs[2].click()
  assert.equal(window.scrollY,2745)
  assert.equal(tabs[2].attrs['aria-pressed'],'true')
  assert.equal(get('.prints').children[2].attrs['aria-hidden'],'false')
  const still=setup({reduced:true})
  const buttons=still.get('.day-tabs').children
  buttons[0].dispatchEvent(Object.assign(new Event('keydown'),{key:'ArrowUp'}))
  assert.equal(buttons[2].focused,true)
  assert.equal(buttons[2].dataset.slot,'current')
  assert.equal(buttons[0].dataset.slot,'next')
  assert.equal(still.window.scrollY,0)
})

test('a fast wheel flick stops at the first time crossed in either direction, then releases', () => {
  const {get,window}=setup()
  const active=()=>get('.day-tabs').children.find(tab=>tab.dataset.slot==='current').dataset.time
  const scroll=(y,time)=>{
    window.scrollY=y
    get('#about').rect.top=1800-y
    window.dispatchEvent(Object.defineProperty(new Event('scroll'),'timeStamp',{value:time}))
    get('#about').rect.top=1800-window.scrollY
  }
  const flick=(dy,t)=>{
    const event=Object.assign(new Event('wheel'),{deltaX:0,deltaY:dy})
    window.dispatchEvent(Object.defineProperty(event,'timeStamp',{value:t}))
    scroll(window.scrollY+dy,t+8)
  }
  flick(3700,10)
  assert.equal(active(),'07:12')
  assert.equal(window.scrollY,2025)
  flick(1150,65) // momentum from the same flick
  assert.equal(window.scrollY,2025)
  flick(1300,320)
  assert.equal(active(),'13:40')
  assert.equal(window.scrollY,2475)
  flick(1200,610)
  assert.equal(active(),'23:08')
  assert.equal(window.scrollY,2925)
  flick(750,920)
  assert.equal(window.scrollY,3675)
  flick(-3000,1300)
  assert.equal(window.scrollY,2925)
  flick(-2300,1600)
  assert.equal(active(),'13:40')
  flick(-2200,1840)
  assert.equal(active(),'07:12')
  flick(-1600,2100)
  assert.equal(window.scrollY,425)
})

test('timer stops preserve normal scroll, navigation and reduced motion', () => {
  const css=read('style.css')
  assert.match(css,/prefers-reduced-motion:no-preference[\s\S]*scroll-snap-type:y proximity[\s\S]*scroll-snap-stop:always/)
  assert.match(html,/class="time-stops" aria-hidden="true">(<i><\/i>){3}/)
  for(const reduced of [false,true]) {
    const {get,window}=setup({reduced})
    const wheel=()=>window.dispatchEvent(Object.assign(new Event('wheel'),{deltaX:0,deltaY:42}))
    wheel()
    window.scrollY=42
    get('#about').rect.top=1758
    window.dispatchEvent(new Event('scroll'))
    assert.equal(window.scrollY,42)
    wheel()
    if (!reduced) window.dispatchEvent(new Event('pointerdown'))
    window.scrollY=3700
    get('#about').rect.top=-1900
    window.dispatchEvent(new Event('scroll'))
    assert.equal(window.scrollY,3700)
  }
})

test('a complete private tape replaces the three original tracks, preserves silence and wraps', () => {
  const tape=['L4FZjlxtNtE','iX_TFkut1PM','6InmFjIVAv0'].map((file,index)=>({
    title:'Example '+(index+1),
    artist:'Test artist',file,seconds:180+index,wave:Array(512).fill(42)
  }))
  const {get,audio}=setup({tape})
  assert.equal(audio.paused,true)
  assert.equal(audio.src,'./local-mixtape/L4FZjlxtNtE.mp3')
  assert.equal(get('#artist').textContent,'Test artist')
  assert.equal(get('#now').textContent,tape[0].title)
  assert.equal(get('#duration').textContent,'3:00')
  assert.equal(get('#songs').children.length,3)
  get('#next').click()
  assert.equal(audio.src,'./local-mixtape/iX_TFkut1PM.mp3')
  assert.equal(audio.paused,false)
  audio.dispatchEvent(new Event('ended'))
  assert.equal(audio.src,'./local-mixtape/6InmFjIVAv0.mp3')
  get('#next').click()
  assert.equal(get('#now').textContent,tape[0].title)
  assert.equal(setup({tape:tape.slice(0,2)}).get('#now').textContent,'Window Seat')
})

test('the tracked Mixtape manifest points to three playable tracks in the assets folder', () => {
  const source = read('assets/mixtape/playlist.js')
  const tape = JSON.parse(source.replace(/^window\.litionTape = /, '').replace(/;\s*$/, ''))
  assert.equal(tape.length, 3)
  for (const track of tape) {
    assert.equal(track.src, './assets/mixtape/' + track.file + '.mp3')
    assert.equal(track.wave.length, 512)
    assert.ok(existsSync('./assets/mixtape/' + track.file + '.mp3'))
  }
  const { get, audio } = setup({ tape })
  assert.equal(audio.paused, true)
  assert.equal(audio.src, './assets/mixtape/track-1.mp3')
  get('#songs').children[1].click()
  assert.equal(audio.src, './assets/mixtape/track-2.mp3')
})

test('both volume wheels start at the current level and respond only to vertical drag', () => {
  const {get,audio}=setup()
  for (const target of ['.dial','.face-dial']) {
    const wheel=get(target)
    const send=(type,y,id=1,x=0)=>wheel.dispatchEvent(Object.assign(new Event(type,{cancelable:true}),{
      clientY:y,clientX:x,pointerId:id,isPrimary:true,button:0
    }))
    get('#volume').value='47'
    get('#volume').dispatchEvent(new Event('input'))
    send('pointerdown',10)
    send('pointerup',10)
    wheel.click()
    assert.equal(audio.volume,.47)
    send('pointerdown',300)
    send('pointermove',300,1,170)
    send('pointermove',100,2)
    assert.equal(audio.volume,.47)
    send('pointermove',280)
    assert.equal(audio.volume,.57)
    send('pointermove',300)
    assert.equal(audio.volume,.47)
    send('pointermove',320)
    assert.equal(audio.volume,.37)
    assert.equal(get('#face-volume').value,'37')
    send('pointermove',500)
    assert.equal(audio.volume,0)
    send('pointermove',490)
    assert.equal(audio.volume,.05)
    send('pointermove',100)
    assert.equal(audio.volume,1)
    send('pointercancel',100)
    send('pointermove',140)
    assert.equal(audio.volume,1)
    send('pointerdown',80)
    send('pointermove',100)
    send('lostpointercapture',100)
    send('pointermove',150)
    assert.equal(audio.volume,.90)
  }
})

test('scene records play through the shared player and changing scenes leaves the queue alone', () => {
  const {get,audio,animations} = setup({reduced:true})
  const disc = get('#day-play')
  const times = get('.day-tabs').children
  assert.equal(disc.title, 'Play Window Seat')
  assert.equal(get('#day-artist').textContent, 'Lition Mixtape')
  times[1].click()
  assert.ok(audio.paused)
  disc.click()
  assert.equal(get('#now').textContent,'After Hours')
  assert.equal(disc.dataset.playing,'true')
  assert.equal(get('#play').attrs['aria-label'],'Pause')
  audio.currentTime = 12
  times[2].click()
  assert.equal(get('#day-title').textContent,'Soft Focus')
  assert.equal(disc.dataset.playing,'false')
  assert.equal(audio.src,'./assets/after-hours.mp3')
  assert.equal(audio.currentTime,12)
  assert.equal(audio.paused,false)
  times[1].click()
  disc.click()
  assert.ok(audio.paused)
  disc.click()
  assert.equal(audio.currentTime,12)
  get('#next').click()
  assert.equal(disc.dataset.playing,'false')
  times[2].click()
  assert.equal(disc.title, 'Pause Soft Focus')
  get('#play').click()
  assert.equal(disc.title, 'Play Soft Focus')
  assert.equal(animations.length,0)
})

test('the record label follows the installed tape when scrolling without starting playback', () => {
  const tape = [1,2,3].map(i => ({title:'Song '+i,artist:'Artist '+i,seconds:120,file:'song-'+i,wave:[.5]}))
  const {get,window,audio} = setup({tape})
  get('#about').rect.top = -1200
  window.dispatchEvent(new Event('scroll'))
  assert.equal(get('#day-play').title, 'Play Song 3 by Artist 3')
  assert.ok(audio.paused)
  get('#day-play').click()
  assert.equal(audio.src,'./local-mixtape/song-3.mp3')
  assert.equal(get('#day-play').title,'Pause Song 3 by Artist 3')
})

test('guide replaces the X-ray between Pocket and About and opens once on approach', () => {
  assert.match(html,/id="pocket-title">Get this for your pocket[\s\S]*id="inside"[\s\S]*id="connections"[\s\S]*id="manual"[\s\S]*id="about"/)
  const section = html.split('id="inside"')[1].split('</section>')[0]
  assert.doesNotMatch(section,/cutaway|X-ray/)
  for (const spec of ['128 GB','microSD','3.5 mm','Touchscreen','LDAC','36 hours','USB-C','CS43198','Li-OS','Snapdragon 680','Aluminium']) assert.ok(section.includes(spec))
  const {get,window,location} = setup({viewport:800})
  const manual = get('#manual')
  const open = get('#open-guide')
  assert.ok(manual.classes.has('closed'))
  assert.equal(get('.keys-leaf').inert,true)
  manual.rect.top = 560
  window.dispatchEvent(new Event('scroll'))
  assert.equal(open.inert,true)
  assert.equal(get('.keys-leaf').inert,false)
  get('#fold-guide').click()
  window.dispatchEvent(new Event('scroll'))
  assert.ok(manual.classes.has('closed'))
  assert.equal(open.inert,false)
  open.click()
  assert.ok(!manual.classes.has('closed'))
  location.hash = '#product-l01'
  window.dispatchEvent(new Event('hashchange'))
  location.hash = '#inside'
  window.dispatchEvent(new Event('hashchange'))
  assert.ok(get('#inside').scrolled)
  assert.equal(setup({viewport:800,reduced:true}).get('#open-guide').inert,true)
})

const guideTape = [210,517,367].map((seconds,i) => ({title:'Track '+i,file:'t'+i,seconds,wave:[.1]}))
test('manual touchscreen and physical keys share the playback queue and state', () => {
  const {get,audio} = setup({tape:guideTape})
  const choices = get('#guide-tracks').children
  assert.equal(choices.length,3)
  assert.equal(audio.paused,true)
  choices[1].click()
  assert.equal(audio.src,'./local-mixtape/t1.mp3')
  assert.equal(get('#guide-play').attrs['aria-label'],'Pause')
  assert.equal(choices[1].attrs['aria-current'],'true')
  get('#guide-next').click()
  assert.equal(get('#now').textContent,'Track 2')
  get('#guide-prev').click()
  assert.equal(get('#now').textContent,'Track 1')
  get('#guide-play').click()
  assert.equal(audio.paused,true)
  assert.equal(get('#play').attrs['aria-label'],'Play')
  get('#play').click()
  assert.equal(get('#guide-play').attrs['aria-label'],'Pause')
  choices[1].click()
  assert.equal(audio.paused,true)
})

test('both sections are on home and switching ports leaves the queue and guide alone', () => {
  const {get,audio} = setup({reduced:true})
  assert.ok(!get('#manual').hidden && !get('#connections').hidden)
  get('#play').click()
  audio.currentTime = 18
  for (const button of get('.actions').children) button.click()
  assert.equal(audio.currentTime,18)
  assert.equal(audio.paused,false)
  assert.equal(get('#guide-tracks').children[0].attrs['aria-current'],'true')
})

test('comparison offers all three views with the same in-page location', () => {
  for (const study of ['manual','details','charge']) {
    assert.ok(read('compare.html').includes('href="#'+study+'"'))
    const {get,audio} = setup({study,hash:'#inside'})
    assert.equal(get('#inside').dataset.study,study)
    assert.equal(get('#inside').scrolled,true)
    assert.equal(Boolean(get('#manual').hidden),study !== 'manual')
    assert.equal(Boolean(get('#connections').hidden),study !== 'details')
    assert.equal(audio.paused,true)
  }
})

test('close-ups change copy and accessory together and the poster works with four-digit counts', () => {
  const {get} = setup({study:'details'})
  const macro = get('#connections')
  for (const [i,state] of ['load','listen','charge'].entries()) {
    get('.actions').children[i].click()
    assert.equal(macro.dataset.state,state)
    assert.equal(get('.macro-copy h3').textContent,['128 GB','3.5 mm','36 hours'][i])
  }
  assert.equal(setup({study:'charge'}).get('.repetitions').children.length,4)
  const poster = setup({study:'charge',tape:guideTape,reduced:true})
  poster.get('.record-list').children[2].click()
  assert.equal(poster.get('.on-repeat h3').attrs['aria-label'],'353 plays of Track 2')
  assert.equal(poster.get('.repetitions').children.length,3)
  assert.equal(poster.audio.paused,true)
})

test('the light and stickers follow the clock and night cart contrast ends at Listen', () => {
  const {get,window,audio}=setup()
  const section=get('#about')
  const overNight=()=>get('body').classes.has('night-cart')
  assert.equal(section.dataset.time,'07:12')
  assert.match(html,/class="souvenirs" aria-hidden="true"/)
  assert.equal(html.match(/class="decal /g).length,9)
  for(const [top,time,night] of [[-600,'13:40',false],[-1200,'23:08',true],[-2500,'23:08',false],[-900,'23:08',true],[-100,'07:12',false]]) {
    section.rect.top=top
    window.dispatchEvent(new Event('scroll'))
    assert.equal(section.dataset.time,time)
    assert.equal(overNight(),night)
    assert.equal(audio.paused,true)
  }
  const still=setup({reduced:true})
  still.get('.day-tabs').children[2].click()
  assert.equal(still.get('#about').dataset.time,'23:08')
  assert.equal(still.window.scrollY,0)
})
