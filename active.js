// Only non-content cut-outs are deferred. Keep links, photographs and text in HTML.
(() => {
  const art = document.querySelectorAll('img[data-art]')
  if (!art.length) return
  function load(el) {
    if (el.dataset.candidates) el.srcset = el.dataset.candidates
    el.src = el.dataset.art
    el.removeAttribute('data-art')
    el.removeAttribute('data-candidates')
  }
  if (!('IntersectionObserver' in window)) return art.forEach(load)
  const near = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      near.unobserve(target)
      load(target)
    }
  }, {rootMargin:'420px 0px'})
  art.forEach(el => near.observe(el))
  window.addEventListener('beforeprint', () => {
    near.disconnect()
    document.querySelectorAll('img[data-art]').forEach(load)
  }, {once:true})
})();

// Native iframe lazy loading can contact Yandex several screens too early.
// Keep the address link usable even if the embedded map is blocked.
(() => {
  const map = document.querySelector('.map')
  const frame = map?.querySelector('template')
  if (!frame) return
  const show = () => frame.replaceWith(frame.content)
  if (!('IntersectionObserver' in window)) return show()
  const observer = new IntersectionObserver(entries => {
    if (!entries.some(entry => entry.isIntersecting)) return
    observer.disconnect()
    show()
  })
  observer.observe(map)
})();

// The reading experience and lists work without clipboard access or JavaScript.
(() => {
  if (!navigator.clipboard?.writeText) return
  for (const list of document.querySelectorAll('.prose:has(.law) > ul')) {
    const title = list.closest('main').querySelector('h1').textContent.trim()
    let heading = list.previousElementSibling
    while (heading && heading.tagName !== 'H2') heading = heading.previousElementSibling
    if (!heading) continue
    const copy = document.createElement('button')
    copy.type = 'button'
    copy.className = 'copy-list'
    copy.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h11a1 1 0 0 1 1 1v1"/></svg>Скопировать список'
    copy.setAttribute('aria-label', 'Скопировать список. ' + heading.textContent)
    const result = document.createElement('span')
    result.setAttribute('role','status')
    let timer
    copy.addEventListener('click', async () => {
      clearTimeout(timer)
      const lines = [...list.children].map(item => '• ' + item.textContent.trim())
      try {
        await navigator.clipboard.writeText([title, heading.textContent.trim(), ...lines].join('\n'))
        result.textContent = 'Список скопирован'
      } catch {
        result.textContent = 'Браузер ограничил копирование. Выделите текст списка и скопируйте вручную.'
      }
      timer = setTimeout(() => { result.textContent = '' }, 4500)
    })
    list.after(copy, result)
  }
})()
