// Service names in the old menu without a current page open contact options.
(() => {
  const panel = document.getElementById('service-inquiry')
  if (!panel?.showModal) return
  const heading = panel.querySelector('#inquiry-topic')
  const close = panel.querySelector('button')
  let opener
  document.querySelectorAll('.head-option[href="#contacts"],.list li a[href="#contacts"]').forEach(link => {
    link.title = 'Уточнить возможность приёма'
    link.setAttribute('aria-haspopup', 'dialog')
    link.setAttribute('aria-controls', panel.id)
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      opener = link
      heading.textContent = link.textContent.trim()
      panel.showModal()
      panel.scrollTop = 0
    })
  })
  close.addEventListener('click', () => panel.close())
  panel.addEventListener('click', event => {
    if (event.target !== panel) return
    const box = panel.getBoundingClientRect()
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) panel.close()
  })
  panel.addEventListener('close', () => {
    if (!opener || opener.getClientRects().length) return
    const menuButton = document.querySelector('.head-burger')
    const visibleLink = menuButton.getClientRects().length ? menuButton : document.querySelector('.head-link')
    visibleLink.focus({preventScroll:true})
  })
})()
