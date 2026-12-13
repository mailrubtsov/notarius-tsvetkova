// Reading position and optional movement, independent of the home page animation.
(() => {
  const links = [...document.querySelectorAll('.toc ol a')]
  const sections = links.map(a => document.getElementById(a.hash.slice(1)))
  const mast = document.querySelector('.mast')
  const book = document.querySelector('.book')
  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  let pending = false
  function update() {
    pending = false
    const active = sections.findLastIndex(el => el && el.getBoundingClientRect().top <= innerHeight * .35)
    links.forEach((link, index) => {
      if (index === active) link.setAttribute('aria-current','location')
      else link.removeAttribute('aria-current')
    })
    if (!motion.matches) return
    const top = mast.getBoundingClientRect()
    if (top.bottom > 0) {
      mast.style.setProperty('--drift', Math.min(42, -top.top * .09) + 'px')
      mast.style.setProperty('--shine', -top.top * .06 + '%')
    }
    const rect = book.getBoundingClientRect()
    if (rect.top < innerHeight && rect.bottom > 0) {
      const t = (innerHeight - rect.top) / (innerHeight + rect.height)
      book.style.setProperty('--turn', (t * 44 - 22) + 'deg')
      book.style.setProperty('--minute', t * 280 + 'deg')
    }
  }
  function queue() {
    if (!pending) requestAnimationFrame(update)
    pending = true
  }
  if ('IntersectionObserver' in window && motion.matches) {
    const observer = new IntersectionObserver(records => records.forEach(record => {
      if (record.isIntersecting) {
        record.target.classList.remove('waiting')
        observer.unobserve(record.target)
      }
    }), {rootMargin:'90px'})
    document.querySelectorAll('.entry,.related a').forEach(el => {
      if (el.getBoundingClientRect().top > innerHeight) {
        el.classList.add('waiting')
        observer.observe(el)
        el.addEventListener('focus', () => el.classList.remove('waiting'), {once:true})
      }
    })
  }
  addEventListener('scroll', queue, {passive:true})
  addEventListener('resize', queue)
  addEventListener('load', queue)
  motion.addEventListener('change', () => {
    mast.removeAttribute('style')
    book.removeAttribute('style')
    queue()
  })
  queue()
})()
