const head = document.querySelector('.site-head')
const nav = head.querySelector('nav')
const menu = head.querySelector('.head-burger')
const info = head.querySelector('.head-toggle')
const mobile = matchMedia('(max-width:1099px)')
const expanded = button => button.getAttribute('aria-expanded') === 'true'
function setOpen(button, value) {
  button.setAttribute('aria-expanded', String(value))
  if (button === menu) head.classList.toggle('nav-open', value)
  if (button === info) head.classList.toggle('info-open', value)
}
function collapse(parent = head) {
  parent.querySelectorAll('[aria-expanded="true"]').forEach(button => setOpen(button, false))
}
function toggleSection(button, value) {
  const panel = button.closest('.head-panel')
  if (panel) collapse(panel)
  else collapse(nav)
  setOpen(button, value)
}
for (const button of [menu, info]) {
  button.addEventListener('click', event => {
    const next = !expanded(button)
    collapse()
    setOpen(button, next)
    if (button === info && next && event.detail === 0) {
      head.querySelector('.head-hours').focus({preventScroll:true})
    }
  })
}
for (const button of head.querySelectorAll('.head-arrow')) {
  button.addEventListener('click', () => toggleSection(button, !expanded(button)))
}
let hoverTimer
for (const item of nav.querySelectorAll('.head-item')) {
  const link = item.querySelector('.head-link')
  const arrow = item.querySelector('.head-arrow')
  if (!arrow) continue
  link.addEventListener('pointerenter', event => {
    if (mobile.matches || event.pointerType !== 'mouse') return
    clearTimeout(hoverTimer)
    hoverTimer = setTimeout(() => {
      if (!expanded(arrow)) toggleSection(arrow, true)
    }, 140)
  })
  item.addEventListener('pointerleave', event => {
    clearTimeout(hoverTimer)
    if (!mobile.matches && event.pointerType === 'mouse' && !item.querySelector(':focus-visible')) {
      collapse(item)
    }
  })
}
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return
  clearTimeout(hoverTimer)
  const open = head.querySelectorAll('[aria-expanded="true"]')
  const button = open[open.length - 1]
  if (button) {
    setOpen(button, false)
    button.focus({preventScroll: true})
  }
})
document.addEventListener('click', event => {
  clearTimeout(hoverTimer)
  if (!head.contains(event.target) || event.target.closest('a')) collapse()
})
head.addEventListener('focusout', event => {
  if (event.relatedTarget && !head.contains(event.relatedTarget)) collapse()
})
mobile.addEventListener('change', () => collapse())

if (document.querySelector('.tabs')) {
  const tabs = [...document.querySelectorAll('.tabs a[href^="#body"]')]
  const search = document.querySelector('input[type=search]')
  const results = document.querySelector('.results')
  const normalize = text => text.trim().toLowerCase().replaceAll('ё', 'е')
  const groups = [...document.querySelectorAll('.list details')].map(element => ({
    element,
    heading: normalize(element.querySelector('summary').textContent),
    items: [...element.querySelectorAll('li')].map(li => [li, normalize(li.textContent)])
  }))
  let searching = false
  function filterServices() {
    const terms = normalize(search.value).split(/\s+/).filter(Boolean)
    const active = terms.length > 0
    let count = 0
    for (const {element, heading, items} of groups) {
      if (active && !searching) element.dataset.wasOpen = String(element.open)
      let match = terms.every(term => heading.includes(term))
      for (const [li, title] of items) {
        li.hidden = !terms.every(term => (heading + ' ' + title).includes(term))
        if (!li.hidden) match = true
      }
      element.hidden = !match
      if (active) element.open = match
      else if (searching) element.open = element.dataset.wasOpen === 'true'
      if (match && !element.closest('.list').hidden) count++
    }
    searching = active
    results.textContent = !active ? '' : count ? 'Найдено разделов — ' + count :
      'В этой категории совпадений нет. Измените запрос или выберите другую категорию.'
  }
  function show(id) {
    for (const tab of tabs) {
      const active = tab.hash === id
      tab.setAttribute('aria-current', String(active))
      document.querySelector(tab.hash).hidden = !active
    }
    filterServices()
  }
  function route() {
    const target = document.getElementById(location.hash.slice(1))
    const panel = target?.closest('.list')
    if (!panel) return
    search.value = ''
    show('#' + panel.id)
    if (target.matches('details')) target.open = true
    target.scrollIntoView({block:'start'})
  }
  search.addEventListener('input', filterServices)
  tabs.forEach(tab => tab.addEventListener('click', event => {
    event.preventDefault()
    history.replaceState(null, '', tab.hash)
    show(tab.hash)
  }))
  show('#' + (document.querySelector('.tabs').dataset.start || 'body1'))
  route()
  window.addEventListener('hashchange', route)
  document.querySelectorAll('a[href^="#group"]').forEach(link => link.addEventListener('click', () => {
    if (location.hash === link.hash) requestAnimationFrame(route)
  }))
}

const form = document.querySelector('.banner form')
if (form) {
  const field = form.querySelector('input[type=tel]')
  const message = form.querySelector('output')
  form.onsubmit = event => {
    event.preventDefault()
    message.textContent = /^(7|8)?[0-9]{10}$/.test(field.value.replace(/\D/g,'')) ?
      'Номер проверен. Заявка не отправлена. Для записи позвоните или выберите время в YCLIENTS.' :
      'Проверьте количество цифр в номере.'
    message.classList.add('checked')
  }
  form.oninput = () => {
    message.classList.remove('checked')
    message.textContent = 'Макет формы. Данные не отправляются.'
  }
}
