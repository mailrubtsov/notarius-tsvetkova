const menu=document.querySelector('.menu')
document.addEventListener('click',e=>{
 if(!menu.contains(e.target)||e.target.closest('a'))menu.open=false
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&menu.open){menu.open=false;menu.querySelector('summary').focus()}
})
const tabs=[...document.querySelectorAll('.tabs a')]
function show(id){
 for(const tab of tabs){
  const active=tab.hash===id
  tab.setAttribute('aria-current',String(active))
  document.querySelector(tab.hash).hidden=!active
 }
}
function route(){
 const target=document.getElementById(location.hash.slice(1))
 const panel=target?.closest('.list')
 if(!panel)return
 show('#'+panel.id)
 if(target.matches('details'))target.open=true
 target.scrollIntoView({block:'start'})
}
tabs.forEach(tab=>tab.onclick=e=>{
 e.preventDefault()
 history.replaceState(null,'',tab.hash)
 show(tab.hash)
})
show('#body1')
route()
window.addEventListener('hashchange',route)
document.querySelectorAll('footer a[href^="#group"]').forEach(a=>a.onclick=()=>{if(location.hash===a.hash)route()})
const form=document.querySelector('form')
const field=form.querySelector('input[type=tel]')
const message=form.querySelector('output')
form.onsubmit=e=>{
 e.preventDefault()
 message.textContent=/^(7|8)?[0-9]{10}$/.test(field.value.replace(/\D/g,''))?'Номер проверен. Заявка не отправлена. Для записи позвоните или выберите время в YCLIENTS.':'Проверьте количество цифр в номере.'
}
form.oninput=()=>message.textContent='Макет формы. Данные не отправляются.'
