// The default HTML is the static, readable final frame of every scene.
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const hero = document.querySelector('.hero')
  const cameraToggle = hero.querySelector('.camera-toggle')
  const button = document.querySelector('.replay')
  const stampStage = document.querySelector('.impression')
  const pen = document.querySelector('.pen-track')
  const stroke = document.querySelector('.ink')
  const curves = new Set()
  const ease = 'cubic-bezier(.18,.79,.19,1)'
  const visible = new Set()
  const played = new WeakSet()
  let observer, penFrame, scrollFrame

  function setCameraLabel() {
    const verb = hero.classList.contains('paused') ? 'Возобновить' : 'Приостановить'
    cameraToggle.title = verb + ' движение фотографии'
    cameraToggle.setAttribute('aria-label', cameraToggle.title)
  }
  function toggleCamera() {
    const paused = hero.classList.toggle('paused')
    // Freeze even the easing of a pointer gesture still in progress.
    for (const effect of hero.getAnimations({subtree:true})) {
      if (effect.transitionProperty === 'translate') paused ? effect.pause() : effect.play()
    }
    setCameraLabel()
    onScroll()
  }
  function followLight(event) {
    if (event.pointerType !== 'mouse' || hero.classList.contains('paused')) return
    const rect = hero.getBoundingClientRect()
    hero.style.setProperty('--pan', (event.clientX - rect.left) / rect.width * 2 - 1)
    hero.style.setProperty('--tilt', (event.clientY - rect.top) / rect.height * 2 - 1)
  }
  function centerLight() {
    if (hero.classList.contains('paused')) return
    hero.style.removeProperty('--pan')
    hero.style.removeProperty('--tilt')
  }

  function animate(element, frames, duration, delay = 0, easing = ease) {
    const animation = element.animate(frames, {duration, delay, easing, fill:'backwards'})
    curves.add(animation)
    animation.oncancel = animation.onfinish = () => curves.delete(animation)
    return animation
  }

  function seal() {
    if (preference.matches) return
    const handle = stampStage.querySelector('.stamp')
    const wax = stampStage.querySelector('.wax')
    for (const art of [handle, wax]) art.getAnimations().forEach(a => a.cancel())
    const rest = 'translateY(0%) rotate(0deg)'
    const hit = 'translateY(20%) rotate(-24deg)'
    animate(handle, [
      {transform:rest, offset:0, easing:'ease-in-out'},
      {transform:'translateY(-3%) rotate(-22deg)',offset:.28, easing:'cubic-bezier(.4,0,.91,.65)'},
      {transform:hit,offset:.46},
      {transform:hit,offset:.57, easing:ease},
      {transform:'translateY(-2%) rotate(2deg)',offset:.88, easing:'ease-out'},
      {transform:rest,offset:1}
    ], 1450, 0, 'linear')
    animate(wax, [
      {transform:'scale(0.65,.45) rotate(-12deg)',opacity:0},
      {transform:'scale(1.055,.70) rotate(-12deg)',opacity:1,offset:.55},
      {transform:'scale(1,.66) rotate(-12deg)',opacity:1}
    ], 440, 590)
  }
  function finishPen() {
    cancelAnimationFrame(penFrame)
    stroke.style.removeProperty('stroke-dashoffset')
    pen.removeAttribute('style')
    pen.setAttribute('transform', 'translate(498 129)')
  }
  function drawLine() {
    const length = stroke.getTotalLength()
    const start = performance.now()
    const draw = now => {
      const t = Math.min(1, Math.max(0, (now - start) / 1850))
      if (t >= 1 || preference.matches) return finishPen()
      const progress = t * t * (3 - 2 * t)
      const point = stroke.getPointAtLength(length * progress)
      stroke.style.strokeDashoffset = String(1 - progress)
      pen.style.setProperty('--lift', Math.max(0, (progress - .82) / .18))
      pen.setAttribute('transform', 'translate(' + point.x + ' ' + point.y + ')')
      penFrame = requestAnimationFrame(draw)
    }
    draw(start)
  }
  function enter(element) {
    if (played.has(element)) return
    played.add(element)
    if (element === stampStage) seal()
    else if (element.dataset.scene === 'pen') drawLine()
    else if (element.dataset.scene === 'press') {
      element.querySelectorAll('.typescript path').forEach((line,i) => {
        animate(line,[{clipPath:'inset(0 100% 0 0) view-box'},{clipPath:'inset(0) view-box'}],310,i*320,'steps(14)')
      })
    } else if (element.dataset.scene === 'atlas') {
      animate(element.querySelector('.compass'),[{rotate:'-55deg'},{rotate:'7deg',offset:.72},{rotate:'0deg'}],1350,0,'ease-in-out')
    } else if (element.matches('.benefits,.cards,.refs,.tabs')) {
      Array.from(element.children).forEach((item,index) => {
        animate(item, [{opacity:.4,translate:'0 22px'},{opacity:1,translate:'0 0'}],650,index * 72)
      })
    } else if (element.matches('h2,.large,.skyline')) {
      animate(element, [{opacity:.3,translate:'0 24px'},{opacity:1,translate:'0 0'}],720)
    }
  }

  // Read only visible scenes. Coalesce wheel, touch and resize events into one frame.
  function update() {
    scrollFrame = 0
    const items = Array.from(visible, el => {
      const rect = el.getBoundingClientRect()
      const range = innerHeight + rect.height
      return [el, Math.max(-1, Math.min(1, 2 * (innerHeight - rect.top) / range - 1))]
    })
    for (const [el, fraction] of items) {
      const set = (key, value) => el.style.setProperty('--' + key, value)
      switch (el.dataset.scene) {
        case 'hero':
          if (!hero.classList.contains('paused')) set('photo-zoom', 1 + .038 * Math.max(0, fraction))
          break
        case 'press':
          set('shift', fraction * -14 + 'px')
          break
        case 'atlas':
          set('turn', fraction * -35 + 'deg')
          break
        case 'impression':
          set('turn', fraction * 38 + 'deg')
          break
        case 'audience':
          set('shift', fraction * -10 + 'px')
          break
        case 'time':
          set('shift', fraction * -38 + 'px')
          set('turn', fraction * -19 + 'deg')
          set('minute', 25 + fraction * 160 + 'deg')
          break
        case 'lens':
          set('delta', fraction * 13 + 'px')
          set('turn', -9 + fraction * 20 + 'deg')
          break
      }
    }
  }
  function onScroll() {
    if (!scrollFrame && visible.size) scrollFrame = requestAnimationFrame(update)
  }
  function drift(event) {
    if (event.pointerType !== 'mouse') return
    const r = stampStage.getBoundingClientRect()
    stampStage.style.setProperty('--dx', (event.clientX - r.left - r.width/2) * .04 + 'px')
    stampStage.style.setProperty('--dy', (event.clientY - r.top - r.height/2) * .04 + 'px')
  }
  function resetPointer() {
    stampStage.style.removeProperty('--dx')
    stampStage.style.removeProperty('--dy')
  }
  function enable() {
    hero.classList.add('is-live')
    setCameraLabel()
    cameraToggle.hidden = false
    cameraToggle.addEventListener('click',toggleCamera)
    hero.addEventListener('pointermove',followLight)
    hero.addEventListener('pointerleave',centerLight)
    button.hidden = false
    button.addEventListener('click', seal)
    stampStage.addEventListener('pointermove', drift)
    stampStage.addEventListener('pointerleave', resetPointer)
    observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (target === hero) hero.classList.toggle('in-frame',isIntersecting)
        if (isIntersecting) {
          if (target.dataset.scene) visible.add(target)
          const threshold = target.matches('.impression,.flourish,.still') ? .6 : .12
          if (intersectionRatio >= threshold) enter(target)
        } else {
          visible.delete(target)
          if (target.dataset.scene === 'pen') finishPen()
        }
      }
      onScroll()
    }, {threshold:[0,.12,.6]})
    document.querySelectorAll('[data-scene],.benefits,.cards,.refs,h2,.large,.skyline').forEach(el => observer.observe(el))
    window.addEventListener('scroll',onScroll,{passive:true})
    window.addEventListener('resize',onScroll)
  }
  function disable() {
    observer?.disconnect()
    visible.clear()
    hero.classList.remove('in-frame','is-live')
    cameraToggle.hidden = true
    cameraToggle.removeEventListener('click',toggleCamera)
    hero.removeEventListener('pointermove',followLight)
    hero.removeEventListener('pointerleave',centerLight)
    button.hidden = true
    button.removeEventListener('click',seal)
    stampStage.removeEventListener('pointermove',drift)
    stampStage.removeEventListener('pointerleave',resetPointer)
    window.removeEventListener('scroll',onScroll)
    window.removeEventListener('resize',onScroll)
    cancelAnimationFrame(scrollFrame)
    scrollFrame = 0
    finishPen()
    resetPointer()
    for (const a of curves) a.cancel()
    document.querySelectorAll('[data-scene]').forEach(el => el.removeAttribute('style'))
  }
  if ('IntersectionObserver' in window && Element.prototype.animate) {
    if (!preference.matches) enable()
    preference.addEventListener('change', () => preference.matches ? disable() : enable())
  }
})()
