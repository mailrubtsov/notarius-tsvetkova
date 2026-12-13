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
