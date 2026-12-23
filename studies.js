// Comparison mode isolates each homepage section and retains the battery poster.
;(() => {
  const mode = new URLSearchParams(location.search).get('study')
  if (!['manual','details','charge'].includes(mode)) return
  const inside = $('#inside')
  inside.dataset.study = mode
  $('#connections').hidden = mode !== 'details'
  $('#manual').hidden = mode !== 'manual'
  if (mode === 'manual') $('#inside-title').textContent = 'Lition listening guide'
  if (mode === 'charge') {
    const view = document.createElement('div')
    inside.append(view)
    batteryStudy(view)
  }
  function align() {
    if (location.hash === '#inside') inside.scrollIntoView({block:'start',behavior:'instant'})
  }
  window.addEventListener('load',align,{once:true})
  align()

  function playCount(track) {
    return Math.floor(36 * 60 * 60 / track.seconds)
  }

  function batteryStudy(view) {
    $('#inside-title').textContent = 'One charge'
    view.className = 'charge-print'
    view.innerHTML = `
      <div class="press-line"><b>Lition</b><span>36 hours of listening</span><span>L–01</span></div>
      <div class="poster">
        <div class="repetitions" aria-hidden="true"></div>
        <div class="on-repeat">
          <h3 aria-live="polite"></h3>
          <p>on a single charge.</p>
          <div class="record-list" role="group" aria-label="Calculate plays by song"></div>
        </div>
      </div>
      <div class="foot-line"><span>128 GB + microSD</span><span>Touchscreen</span><span>3.5 mm on top</span><span>Bluetooth LDAC</span><span>USB-C at the base</span></div>
      <p class="fineprint">Estimated full plays at 36 hours of continuous playback.</p>`
    const digits = $('.repetitions')
    const headline = $('.on-repeat h3')
    let active = -1
    function choose(index) {
      if (active === index) return
      const song = mixtape[index]
      const number = String(playCount(song))
      headline.textContent = 'plays of ' + song.title
      headline.setAttribute('aria-label',number + ' ' + headline.textContent)
      digits.classList.toggle('long', number.length > 3)
      digits.replaceChildren()
      for (const [i,digit] of [...number].entries()) {
        const roll = document.createElement('span')
        const values = [digit, ...Array.from({length:5+i},(_,j) => (Number(digit) + 9 - j) % 10), digit]
        roll.textContent = values.join('\n')
        digits.append(roll)
        if (active !== -1 && !document.hidden && !reduceMotion.matches && roll.animate) roll.animate([
          {transform:'translateY(0)'},{transform:'translateY(-' + (values.length-1) + 'em)'}
        ],{duration:630+i*108,easing:'cubic-bezier(.21,.62,.18,1)'})
        roll.style.transform = 'translateY(-' + (values.length-1) + 'em)'
      }
      Array.from($('.record-list').children).forEach((b,i) => b.setAttribute('aria-pressed',i===index))
      active = index
    }
    mixtape.forEach((track,i) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = track.title
      b.onclick = () => choose(i)
      $('.record-list').append(b)
    })
    choose(1)
  }
})()
