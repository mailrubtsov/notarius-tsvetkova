// The default HTML is the static, readable final frame of every scene.
(() => {
  const preference = matchMedia('(prefers-reduced-motion: reduce)')
  const button = document.querySelector('.replay')
  const stampStage = document.querySelector('.impression')
  const pen = document.querySelector('.pen-track')
  const stroke = document.querySelector('.ink')
  const curves = new Set()
  const ease = 'cubic-bezier(.18,.79,.19,1)'
  const visible = new Set()
  const played = new WeakSet()
  let observer, penFrame, scrollFrame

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
    else if (element.matches('.benefits,.cards,.refs,.tabs')) {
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
          set('photo-zoom', 1 + .048 * Math.max(0, fraction))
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
    button.hidden = false
    button.addEventListener('click', seal)
    stampStage.addEventListener('pointermove', drift)
    stampStage.addEventListener('pointerleave', resetPointer)
    observer = new IntersectionObserver(entries => {
      for (const {target, isIntersecting, intersectionRatio} of entries) {
        if (isIntersecting) {
          if (target.dataset.scene) visible.add(target)
          const threshold = target.matches('.impression,.flourish') ? .6 : .12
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
