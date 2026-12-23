// The product URL is an in-page route so listening continues while browsing.
(() => {
  const deck = $('#deck')
  const covers = Array.from(deck.children)
  // Local demo prices in INR. Order follows the seven covers.
  const products = [
    ['record-cat', 149, 'Cat', 'A die-cut sticker of a cat guarding a stack of records. Sized for the back of the player.'],
    ['knit', 699, 'Knit', 'A ribbed sleeve in espresso and cream. The orange pull tab stays just outside the opening.'],
    ['earphones', 1299, 'Wired', 'A pair of hard-shell ivory buds with a 3.5 mm plug and a cord that reaches your back pocket.'],
    ['l01', 7990, 'L–01', 'A pocket music player with three keys. Find the wide play key by touch, or roll the wheel on the right to change the volume.'],
    ['no-28', 399, 'No. 28', 'An orange acrylic charm with a mountain ridge and a split ring. The number comes from the 28 seconds on the display.'],
    ['window-seat', 149, 'Seat', 'A red train, one passenger and a window seat. A die-cut sticker for the back of your Lition.'],
    ['side-b', 349, 'Side B', 'A translucent cassette charm. Thread the black loop through a zipper pull or the tab on your knit sleeve.']
  ].map(([id, price, title, copy], i) => ({
    id, price, title, copy, cover:covers[i], name:covers[i].getAttribute('aria-label'), href:'#product-' + id
  }))
  const money = value => '₹' + value.toLocaleString('en-IN')
  const selected = () => products.find(item => item.cover.getAttribute('aria-pressed') === 'true')
  const trigger = $('#sound')
  const cart = $('#cart')
  const lines = $('#cart-lines')
  const storeKey = 'lition.cart.v1'
  const counts = new Map()
  try {
    const saved = JSON.parse(localStorage.getItem(storeKey) || '{}')
    for (const item of products) {
      if (Number.isSafeInteger(saved[item.id]) && saved[item.id] > 0 && saved[item.id] <= 99) counts.set(item, saved[item.id])
    }
  } catch { /* The session cart works when local storage is disabled. */ }

  function picture(node, item) {
    node.dataset.art = item.id
    node.classList.add('art')
  }
  function element(type, text) {
    const node = document.createElement(type)
    if (text !== undefined) node.textContent = text
    return node
  }
  function summary() {
    let count = 0, total = 0
    for (const [item, quantity] of counts) {
      count += quantity
      total += quantity * item.price
    }
    $('#cart-count').textContent = count ? String(count) : ''
    trigger.setAttribute('aria-label', 'Open cart, ' + (count ? count + (count === 1 ? ' item' : ' items') : 'empty'))
    $('#subtotal').textContent = money(total)
  }
  function change(item, next) {
    if (next > 99) return false
    if (next > 0) counts.set(item, next)
    else counts.delete(item)
    try {
      const saved = Object.fromEntries(Array.from(counts, ([product, qty]) => [product.id, qty]))
      localStorage.setItem(storeKey, JSON.stringify(saved))
    } catch { /* Session only. */ }
    summary()
    return true
  }
  function fillCart(focusId) {
    lines.replaceChildren()
    if (!counts.size) lines.append(element('p', 'Your cart is empty.'))
    for (const [item, qty] of counts) {
      const row = element('div')
      row.className = 'cart-row'
      const image = element('a')
      image.href = item.href
      image.setAttribute('aria-label', item.name)
      image.onclick = () => cart.close()
      picture(image, item)
      const info = element('div')
      const controls = element('div')
      controls.className = 'quantity'
      function step(label, action, next) {
        const button = element('button', label)
        button.id = action + '-' + item.id
        button.disabled = next > 99
        button.setAttribute('aria-label', action + ' ' + item.name)
        button.onclick = () => {
          change(item, next)
          fillCart(next === 99 ? 'Decrease-' + item.id : button.id)
        }
        return button
      }
      controls.append(step('−','Decrease',qty - 1),element('span',qty),step('+','Increase',qty + 1),step('Remove','Remove',0))
      info.append(element('strong',item.name),controls)
      row.append(image,info,element('span',money(item.price * qty)))
      lines.append(row)
    }
    if (focusId) (document.getElementById(focusId) || $('#cart-close')).focus({preventScroll:true})
  }
  trigger.onclick = () => { fillCart(); cart.showModal() }
  $('#cart-close').onclick = $('#continue').onclick = () => cart.close()
  cart.addEventListener('click', event => {
    if (event.target === cart && event.clientX < cart.getBoundingClientRect().left) cart.close()
  })
  summary()

  function fly(item, source) {
    if (reduceMotion.matches || !source.animate) return
    const from = source.getBoundingClientRect()
    const end = trigger.getBoundingClientRect()
    if (!from.width || !end.width) return
    const tile = element('div')
    tile.className = 'flying'
    if (source === $('#product-art')) {
      tile.classList.add('product-flight')
      tile.dataset.view = source.dataset.view
    }
    picture(tile,item)
    tile.setAttribute('aria-hidden','true')
    const size = Math.min(from.width,from.height)
    const x = from.left + from.width/2
    const y = from.top + from.height/2
    const dx = end.left + end.width/2 - x
    const dy = end.top + end.height/2 - y
    Object.assign(tile.style,{left:x-size/2+'px',top:y-size/2+'px',width:size+'px',height:size+'px'})
    document.body.append(tile)
    source.animate([
      {scale:'1',opacity:1},
      {scale:'.86 .55',opacity:.14,offset:.22},
      {scale:'.94 .93',opacity:.55,offset:.54},
      {scale:'1',opacity:1}
    ],{duration:600,easing:'ease-out'})
    const motion = tile.animate([
      {transform:'scale(1)',easing:'ease-out'},
      {transform:'translateY(8px) scale(.86,.55)',offset:.19,easing:'cubic-bezier(.34,0,.22,1)'},
      {transform:'translate(' + dx*.45 + 'px,' + (dy*.75-26) + 'px) rotate(9deg) scale(.24,.27)',offset:.62,easing:'ease-in'},
      {transform:'translate(' + dx + 'px,' + dy + 'px) scale(.025)',opacity:.15}
    ],{duration:680,fill:'forwards'})
    motion.oncancel = () => tile.remove()
    motion.onfinish = () => {
      tile.remove()
      trigger.animate([{transform:'scale(1)'},{transform:'scale(1.32)'},{transform:'scale(1)'}],{duration:300})
    }
  }
  const getPlayer = $('#get-player')
  getPlayer.onclick = () => add(products.find(item => item.id === 'l01'), $('.device'), getPlayer)
  function add(item, source, button) {
    if (!change(item,(counts.get(item) || 0) + 1)) return trigger.click()
    $('#cart-status').textContent = item.name + ' added. ' + counts.get(item) + ' in cart.'
    fly(item, source)
    button.classList.add('added')
    clearTimeout(button.feedback)
    button.feedback = setTimeout(() => button.classList.remove('added'), 750)
  }
  function strip() {
    const item = selected()
    $('#item-link').href = item.href
    $('#item-price').textContent = money(item.price)
    $('#item-detail').textContent = 'View details'
    picture($('#strip-art'),item)
    $('#quick-add').setAttribute('aria-label','Add ' + item.name + ' to cart')
  }
  deck.addEventListener('pocketchange',strip)
  strip()
  $('#quick-add').onclick = () => {
    const item = selected()
    add(item,item.cover,$('#quick-add'))
  }

  const page = $('#product')
  const home = $('#homepage')
  const art = $('#product-art')
  const face = $('#face-controls')
  const dial = $('#face-volume')
  const views = $('#product-views')
  const homeTitle = document.title
  const collection = $('#collection')
  let currentProduct
  for (const item of products) {
    const link = element('a')
    link.href = item.href
    link.setAttribute('aria-label',item.name)
    link.title = item.name
    picture(link,item)
    collection.append(link)
  }
  function showView(view) {
    const front = view === 0 && currentProduct.id === 'l01'
    art.dataset.view = ['front','hand','close'][view]
    art.setAttribute('aria-label',currentProduct.name + (view === 1 ? ' in hand' : view === 2 ? ' keys up close' : ''))
    face.hidden = $('.face-dial').hidden = !front
    dial.disabled = volume.disabled
    Array.from(views.children).forEach((button,i) => button.setAttribute('aria-pressed',i === view))
  }
  Array.from(views.children).forEach((button,i) => {button.onclick = () => showView(i)})
  Array.from(face.children).forEach((button,i) => {button.onclick = () => $(['#prev','#play','#next'][i]).click()})
  dial.oninput = () => { volume.value = dial.value; setVolume() }
  $('#product-add').onclick = () => add(currentProduct,art,$('#product-add'))
  function route() {
    const item = products.find(product => product.href === location.hash)
    const previous = currentProduct
    currentProduct = item
    if (cart.open) cart.close()
    if (!item && !previous) return
    finishIntro()
    home.hidden = Boolean(item)
    $('footer').hidden = Boolean(item)
    page.hidden = !item
    document.title = item ? item.name + ' — Lition' : homeTitle
    if (!item) {
      const target = ['#home','#listen','#pocket','#inside','#manual','#about'].includes(location.hash) ? $(location.hash) : home
      target.scrollIntoView({behavior:'instant'})
      return
    }
    if (item !== selected()) item.cover.click()
    const title = $('#product-title')
    title.textContent = item.title
    title.classList.toggle('long-name',item.title.length > 4)
    $('#product-name').textContent = item.name
    $('#product-description').textContent = item.copy
    $('#product-price').textContent = money(item.price)
    picture(art,item)
    views.hidden = item.id !== 'l01'
    showView(0)
    Array.from(collection.children).forEach((link,i) => link.setAttribute('aria-current',products[i] === item ? 'page' : 'false'))
    window.scrollTo({top:0,behavior:'instant'})
    title.focus({preventScroll:true})
    if (!reduceMotion.matches && art.animate) art.animate([
      {opacity:0, transform:'translateY(26px) rotate(-7deg) scale(.95)'},
      {opacity:1, transform:'translateY(0) rotate(0deg) scale(1)'}
    ], {duration:550,easing:'cubic-bezier(.22,.7,.2,1)'})
  }
  window.addEventListener('hashchange',route)
  route()
})()

// One manual palette applies across the homepage and all product routes.
;(() => {
  const switches = [$('#theme-toggle'), $('#product-theme')]
  const root = document.documentElement
  function apply(dark) {
    root.dataset.theme = dark ? 'dark' : 'light'
    for (const button of switches) {
      button.setAttribute('aria-pressed', dark)
      button.title = dark ? 'Light mode' : 'Dark mode'
    }
    $('meta[name="theme-color"]').content = dark ? '#191816' : '#f5f3ea'
    waveform()
  }
  apply(root.dataset.theme === 'dark')
  for (const button of switches) button.onclick = () => {
    apply(root.dataset.theme !== 'dark')
    try { localStorage.setItem('lition.theme', root.dataset.theme) } catch { /* This tab still works. */ }
  }
})()

// The hardware detail selector is independent of the playing queue.
;(() => {
  const connections = $('#connections')
  const buttons = Array.from($('.actions').children)
  for (const button of buttons) button.onclick = () => {
    const {detail,title,copy} = button.dataset
    connections.dataset.state = detail
    for (const option of buttons) option.setAttribute('aria-pressed', option === button)
    $('.macro-copy h3').textContent = title
    $('.macro-copy p').textContent = copy
  }
  const activity = () => $('#inside').classList.toggle('study-paused',document.hidden)
  activity()
  document.addEventListener('visibilitychange',activity)
})()

// The printed screen and keys share the same player as the hero and Listen.
;(() => {
  const list = $('#guide-tracks')
  mixtape.forEach((track,i) => {
    const button = document.createElement('button')
    button.type = 'button'
    const title = document.createElement('span')
    title.textContent = track.title
    const duration = document.createElement('span')
    duration.textContent = time(track.seconds)
    button.append(title,duration)
    button.onclick = () => isCurrent(track) ? togglePlayback() : selectTrack(mixtape,i)
    list.append(button)
  })
  for (const id of ['prev','play','next']) $('#guide-' + id).onclick = () => $('#' + id).click()
  function syncGuide() {
    const playing = !audio.paused && !audio.error
    $('#guide-play').setAttribute('aria-label',playing ? 'Pause' : 'Play')
    Array.from(list.children).forEach((button,i) => {
      const selected = isCurrent(mixtape[i])
      button.setAttribute('aria-current',selected)
      button.setAttribute('aria-label',(playing && selected ? 'Pause ' : 'Play ') + mixtape[i].title)
    })
  }
  for (const event of ['play','pause','error','emptied','loadedmetadata']) audio.addEventListener(event,syncGuide)
  syncGuide()
})()

;(() => {
  const manual = $('#manual')
  const open = $('#open-guide')
  const fold = $('#fold-guide')
  const pages = ['.audio-leaf .paper','.os-leaf','.keys-leaf'].map($)
  let waiting = false
  const compact = matchMedia('(max-width:760px)')
  function setOpen(expanded, focus = false) {
    manual.classList.toggle('closed', !expanded)
    open.setAttribute('aria-expanded', expanded)
    open.inert = expanded
    for (const page of pages) page.inert = !expanded
    if (focus) (expanded ? fold : open).focus({preventScroll:true})
  }
  function change(expanded, event) {
    waiting = false
    setOpen(expanded, event.detail === 0)
  }
  open.onclick = event => change(true,event)
  fold.onclick = event => change(false,event)
  // Reserve the full sheet from the beginning so opening it cannot move About.
  setOpen(true)
  function visibility() {
    manual.classList.toggle('suspended',document.hidden)
  }
  visibility()
  document.addEventListener('visibilitychange',visibility)
  function enter() {
    if (!waiting) return
    if (compact.matches || reduceMotion.matches || manual.getBoundingClientRect().top < window.innerHeight * .72) {
      waiting = false
      setOpen(true)
    }
  }
  compact.addEventListener('change', () => {
    if (compact.matches) {
      waiting = false
      setOpen(true)
    }
  })
  if (!reduceMotion.matches && !compact.matches && window.innerHeight) {
    manual.classList.add('preparing')
    setOpen(false)
    manual.getBoundingClientRect()
    manual.classList.remove('preparing')
    waiting = true
    window.addEventListener('scroll',enter,{passive:true})
    window.addEventListener('resize',enter)
    window.addEventListener('pageshow',enter)
    enter()
  }
})()

// Three real buttons rotate through the same positions as a clock wheel.
;(() => {
  const about = $('#about')
  const day = $('.day')
  const tabs = Array.from($('.day-tabs').children)
  const prints = Array.from($('.prints').children)
  let active = 0
  about.dataset.time = tabs[active].dataset.time
  const disc = $('#day-play')
  function syncDisc() {
    const track = mixtape[active]
    const playing = queue === mixtape && current === active && !audio.paused && !audio.error
    disc.dataset.playing = String(playing)
    disc.title = (playing ? 'Pause ' : 'Play ') + track.title + (track.artist ? ' by ' + track.artist : '')
    disc.setAttribute('aria-label', disc.title)
    $('#day-title').textContent = track.title
    $('#day-artist').textContent = track.artist || 'Lition Mixtape'
  }
  disc.onclick = () => {
    if (queue === mixtape && current === active) togglePlayback()
    else selectTrack(mixtape, active)
  }
  for (const event of ['play','pause','error','emptied']) audio.addEventListener(event, syncDisc)
  syncDisc()
  // A suspended tab should resume on the current photo, without replaying
  // a transition from a scroll position the visitor has already left.
  function syncVisibility() {
    day.classList.toggle('suspended',document.hidden)
  }
  document.addEventListener('visibilitychange',syncVisibility)
  syncVisibility()
  function cartContrast() {
    // The record sleeve can be leaving the viewport while the night sky is still behind the cart.
    const bounds = active === 2 && !$('#homepage').hidden && about.getBoundingClientRect()
    document.body.classList.toggle('night-cart', !!bounds && bounds.top < 50 && bounds.top + bounds.height > 0)
  }
  function show(index) {
    if (index === active) return
    active = index
    about.dataset.time = tabs[active].dataset.time
    cartContrast()
    syncDisc()
    if (!reduceMotion.matches && !document.hidden) {
      disc.animate([{transform:'rotate(-26deg) scale(.92)'},{transform:'none'}],{duration:520,easing:'ease-out'})
    }
    tabs.forEach((tab,i) => {
      const slot = ['current','next','previous'][(i - index + 3) % 3]
      const wrapped = tab.dataset.slot !== 'current' && slot !== 'current' && tab.dataset.slot !== slot
      tab.classList.toggle('returning', wrapped)
      tab.dataset.slot = slot
      tab.setAttribute('aria-pressed', i === index)
      prints[i].setAttribute('aria-hidden', i !== index)
      prints[i].classList.toggle('past', i < index)
    })
  }
  function measurements() {
    const rect = about.getBoundingClientRect()
    const pin = parseFloat(getComputedStyle(day).top) || 0
    return {progress:pin - rect.top, travel:rect.height - day.offsetHeight}
  }
  function updateSky() {
    const onHome = !$('#homepage').hidden
    const sky = onHome && window.scrollY < Math.min(75, scene.offsetHeight * .08)
    document.body.classList.toggle('over-sky',sky)
    document.body.classList.toggle('past-sky',!sky)
    cartContrast()
  }
  // Some trackpads send a long sequence of wheel events in a single flick.
  // Native snap stops handle kinetic touch scrolling. Keep a short-lived
  // limit for wheel bursts that the browser splits into separate scrolls.
  let burst
  function resetBurst() { burst = null }
  function wheel(event) {
    if (reduceMotion.matches || $('#homepage').hidden || $('#cart').open ||
        event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX) ||
        event.target.closest?.('#songs')) return resetBurst()
    const direction = Math.sign(event.deltaY)
    if (burst && direction === burst.direction && event.timeStamp - burst.last < 145 &&
        event.timeStamp - burst.start < 620) {
      burst.last = event.timeStamp
      return
    }
    const {progress,travel} = measurements()
    if (travel <= 0) return resetBurst()
    const step = travel / tabs.length
    // Ignore the stop we already occupy, including fractional scroll positions.
    const position = progress / step - .5
    const next = direction > 0 ? Math.ceil(position + .08) : Math.floor(position - .08)
    const index = direction > 0 ? Math.max(0,next) : Math.min(tabs.length - 1,next)
    if (!tabs[index]) return resetBurst()
    burst = {direction,index,start:event.timeStamp,last:event.timeStamp}
  }
  function update(event) {
    updateSky()
    if (reduceMotion.matches || $('#homepage').hidden) return
    const {progress,travel} = measurements()
    if (event?.type !== 'scroll' || (burst && event.timeStamp - burst.last > 160)) resetBurst()
    if (travel <= 0) return
    const step = travel / tabs.length
    if (burst) {
      const center = (burst.index + .5) * step
      // Let fine scrolling move freely. Correct only a burst that would
      // leave the target scene before the wheel transition has settled.
      if ((progress - center) * burst.direction >= step / 2 - 1) {
        show(burst.index)
        window.scrollTo({top:window.scrollY - progress + center,behavior:'instant'})
        return
      }
    }
    show(Math.min(tabs.length - 1,Math.max(0,Math.floor(progress / step))))
  }
  function choose(i) {
    resetBurst()
    show(i)
    if (reduceMotion.matches) return
    const {progress,travel} = measurements()
    if (travel <= 0) return
    // Move within the pinned area in one step. The wheel animates to the
    // requested time without briefly selecting the photo between them.
    const top = window.scrollY - progress + travel * (i + .5) / tabs.length
    window.scrollTo({top,behavior:'instant'})
    updateSky()
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => choose(i)
    tab.addEventListener('keydown', event => {
      if (event.altKey || event.ctrlKey || event.metaKey) return
      const choices = {ArrowUp:(i + 2) % 3, ArrowDown:(i + 1) % 3, Home:0, End:2}
      if (!Object.hasOwn(choices,event.key)) return
      event.preventDefault()
      const next = choices[event.key]
      tabs[next].focus({preventScroll:true})
      choose(next)
    })
  })
  window.addEventListener('wheel',wheel,{passive:true})
  window.addEventListener('pointerdown',resetBurst,{passive:true})
  window.addEventListener('keydown',resetBurst)
  window.addEventListener('scroll',update,{passive:true})
  window.addEventListener('resize',update)
  window.addEventListener('hashchange',update)
  window.addEventListener('pageshow',update)
  reduceMotion.addEventListener('change',update)
  update()
})()
