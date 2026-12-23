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
    face.hidden = dial.hidden = !front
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
      const target = ['#home','#listen','#pocket','#about'].includes(location.hash) ? $(location.hash) : home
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

// Native scroll controls the three prints. The text links also work without motion.
;(() => {
  const about = $('#about')
  const tabs = Array.from($('.day-tabs').children)
  const prints = Array.from($('.prints').children)
  let active = -1
  let scheduled = false
  function show(index) {
    if (index === active) return
    active = index
    $('.day-time').textContent = tabs[index].dataset.time
    $('#day-line').textContent = tabs[index].dataset.line
    tabs.forEach((tab,i) => {
      tab.setAttribute('aria-pressed', i === index)
      prints[i].setAttribute('aria-hidden', i !== index)
      prints[i].classList.toggle('past', i < index)
    })
  }
  function update() {
    scheduled = false
    if (reduceMotion.matches || $('#homepage').hidden) return
    const rect = about.getBoundingClientRect()
    const span = rect.height - $('.day').offsetHeight
    if (span <= 0) return
    show(Math.min(2,Math.max(0,Math.floor(-rect.top / span * 3))))
  }
  function schedule() {
    if (!scheduled) {
      scheduled = true
      requestAnimationFrame(update)
    }
  }
  tabs.forEach((tab,i) => {
    tab.onclick = () => {
      if (reduceMotion.matches) return show(i)
      const rect = about.getBoundingClientRect()
      const span = rect.height - $('.day').offsetHeight
      if (span <= 0) return show(i)
      window.scrollTo({top:window.scrollY + rect.top + span * (i + .5) / 3,behavior:'smooth'})
    }
  })
  window.addEventListener('scroll',schedule,{passive:true})
  window.addEventListener('resize',schedule)
  window.addEventListener('hashchange',schedule)
  reduceMotion.addEventListener('change',schedule)
  update()
})()
