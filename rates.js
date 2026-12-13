(() => {
  const root = document.querySelector('.rates')
  if (!root) return
  const tools = root.querySelector('.rates-tools')
  const field = tools.querySelector('input')
  const reset = tools.querySelector('.rates-reset')
  const jump = tools.querySelector('select')
  const status = root.querySelector('.rates-status')
  const fold = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е')
    .replace(/(\d)\s+(?=\d)/g, '$1').replace(/купл[яи]\s*[-–—]?\s*продаж/g, 'купли продаж')
    .replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim()
  // Headings are often plural and actions use the genitive, e.g.
  // «Доверенности», «удостоверение доверенности», «брачного договора».
  function term(word) {
    if (!/^[а-я]{6,}$/.test(word)) return word
    return word.replace(/^([а-я]{4,}?)(?:иями|ями|ами|ого|его|ому|ему|ыми|ими|ый|ий|ой|ая|яя|ое|ее|ые|ие|ию|ия|ых|их|ым|им|ую|юю|ом|ем|ам|ям|ах|ях|ов|ев|ей|[аеиоуыьяю])$/, '$1')
  }
  const index = [...root.querySelectorAll('[data-rates-block]')].map(block => ({
    block,
    title: fold(block.querySelector('h2,h3').textContent + ' ' +
      (jump.querySelector('option[value="' + block.firstElementChild.id + '"]')?.textContent || '')),
    notes: [...block.querySelectorAll(':scope > p:not(.rates-notice)')].map(p => fold(p.textContent)),
    rows: [...block.querySelectorAll('tbody tr')].map(row => ({
      row, action: fold(row.cells[1].textContent),
      text: fold([...row.cells].map(cell => cell.textContent).join(' | '))
    }))
  }))
  const moveTo = node => {
    node.focus({preventScroll:true})
    node.scrollIntoView({block:'start', behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'})
  }
  let bestMatch
  function filter() {
    const query = fold(field.value)
    const words = query.split(' ').map(term)
    const matches = text => words.every(word => text.includes(word))
    let sections = 0, count = 0, partTitle = '', bestScore = -1
    bestMatch = null
    for (const {block, title, notes, rows} of index) {
      if (block.querySelector('h2')) partTitle = title
      const context = partTitle + ' ' + title
      const whole = !query || matches(context) || notes.some(matches)
      let visible = whole
      for (const {row, text, action} of rows) {
        row.hidden = !whole && !matches(context + ' ' + text)
        if (!row.hidden) {
          visible = true
          count++
          // Prefer the actual service over an incidental mention in a note.
          const score = matches(title) ? 3 : matches(action) ? 2 : 1
          if (score > bestScore) {
            bestMatch = score === 3 ? block.firstElementChild : row
            bestScore = score
          }
        }
      }
      block.hidden = !visible
      if (visible) sections++
    }
    // Keep the heading of a matching group, especially for remote transactions.
    let parent
    for (const {block} of index) {
      if (block.querySelector('h2')) parent = block
      else if (!block.hidden && parent) parent.hidden = false
    }
    status.textContent = !query ? '' : !sections ? 'Ничего не найдено. Попробуйте другое слово или очистите поиск.'
      : count ? 'Найдено строк в таблицах — ' + count : 'Найдены пояснения к тарифам'
    reset.hidden = !field.value
    if (tools.getBoundingClientRect().top <= 1 && root.getBoundingClientRect().top < 0) {
      root.scrollIntoView({block:'start',behavior:'instant'})
    }
  }
  field.addEventListener('input', filter)
  reset.addEventListener('click', () => {
    field.value = ''
    filter()
    field.focus({preventScroll:true})
  })
  field.addEventListener('keydown', event => {
    if (event.key === 'Escape' && field.value) {
      event.preventDefault()
      reset.click()
    }
    if (event.key === 'Enter') {
      const target = bestMatch || root.querySelector('.rates-block:not([hidden]) :is(h2,h3)')
      if (target) {
        target.tabIndex = -1
        moveTo(target)
      }
    }
  })
  jump.addEventListener('change', () => {
    const target = document.getElementById(jump.value)
    if (!target) return
    field.value = ''
    filter()
    jump.selectedIndex = 0
    moveTo(target)
  })
  tools.hidden = false
  if (field.value) filter()
})()
