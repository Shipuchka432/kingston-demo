'use strict'
const $=id=>document.getElementById(id), modal=$('modal'),key='kingston:studio:3'
const halls=['Солнечный','2-я Дачная'],styles=['Hip-Hop','Jazz-Funk','High Heels','All Styles'],levels=['С нуля','С опытом'],ages=['5–11 лет','12–17 лет','18+'],teachers=['Алиса','Марк','Вера'],names=['Саша К.','Лера М.','Олег Б.','Маша А.','Даша Н.','Антон Д.','Лена В.','Павел Ю.','Женя П.','Ира Т.','Демо · Ника']
const range=n=>Array.from({length:n},(_,i)=>i),now=Date.now(),midnight=Math.floor((now+14400000)/86400000)*86400000-14400000
const dates=range(7).map(i=>new Date(midnight+(i+1)*86400000+43200000))
const dateStr=d=>dates[d].toLocaleDateString('ru-RU',{day:'numeric',month:'long'}),when=g=>dateStr(g.d)+' · '+g.time
const seed=()=>({start:midnight,profile:false,left:0,trial:true,log:[],groups:dates.flatMap((_,d)=>[
 [0,0,0,0,1,'12:00'],[1,3,1,0,0,'15:00'],[0,1,2,0,2,d%2?'16:30':'17:00'],[1,0,2,0,1,d%2?'18:30':'18:00'],[0,2,2,1,0,'19:00'],[1,1,2,1,2,'20:00']
].map(([h,s,a,l,t,time],i)=>({id:d*6+i,d,h,s,a,l,t,time,cap:10,people:range(4+(i+d)%7).map(j=>(j+d+i)%10),visited:[]})))})
let db,admin=false,tab=0,day=0,filters=[-1,-1,-1,-1],timer
try{db=JSON.parse(localStorage.getItem(key))}catch{}
if(db?.start!==midnight)db=seed()
const get=id=>db.groups.find(g=>g.id===id),mine=g=>g.people.includes(10),free=g=>g.cap-g.people.length,sorted=()=>db.groups.slice().sort((x,y)=>x.d-y.d||x.time.localeCompare(y.time))
const face=g=>'<span class="face" style="--x:'+g.t*50+'%"></span>',arrow='<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14"/></svg>'
const btn=(label,action,c='secondary')=>'<button class="'+c+'" onclick="'+action+'">'+label+'</button>'
const select=(id,options,value,action='',placeholder='')=>'<select aria-label="'+(placeholder||id)+'" id="'+id+'" onchange="'+action+'">'+(placeholder?'<option value="-1">'+placeholder+'</option>':'')+options.map((v,i)=>'<option value="'+i+'" '+(i===value?'selected':'')+'>'+v+'</option>').join('')+'</select>'
function show(title,html){
 $('modal').innerHTML='<div class="row"><small>Демо · учебные данные</small>'+btn('×','modal.close()','')+'</div><h2 id="modalTitle">'+title+'</h2>'+html
 if(!modal.open)modal.showModal()
 modal.scrollTop=0
}
function toast(text){clearTimeout(timer);$('toast').textContent=text;timer=setTimeout(()=>$('toast').textContent='',3200)}
function save(msg){
 modal.close()
 try{localStorage.setItem(key,JSON.stringify(db))}catch{msg='Изменения доступны до перезагрузки страницы'}
 render();if(msg)toast(msg)
}
function about(){show('Как проверить запись','<p>Выберите занятие и создайте демопрофиль. После записи переключитесь на «Администратор» и откройте список группы. Затем вернитесь к ученику и перенесите занятие.</p><p>Все имена, портреты, цены, группы и места вымышлены. Один браузер имитирует обе роли. Пример обновится в полночь по Саратову. Авторизации, оплаты и отправки уведомлений нет.</p>'+btn('Понятно','modal.close()','primary'))}
function resetDemo(){show('Начать заново?','<p>Изменения в этом демо будут сброшены.</p>'+btn('Сбросить','db=seed();day=0;switchRole(false);save()','primary'))}
function switchRole(a){admin=a;filters.fill(-1);tab=a&&db.groups.some(mine)?1:0;render()}
function lesson(g,action='detail',date=false){
 return '<button class="lesson" onclick="'+action+'('+g.id+')"><span><strong>'+g.time+'</strong><span class="muted">'+(date?dateStr(g.d):'55 мин')+'</span></span>'+face(g)+'<span class="grow"><strong>'+styles[g.s]+' · '+ages[g.a]+'</strong><span class="muted">'+halls[g.h]+' · '+teachers[g.t]+' · '+levels[g.l]+'</span></span><span class="tag">'+(admin?g.people.length+' / '+g.cap:mine(g)?(g.visited.includes(10)?'Был(а)':'Вы в группе'):free(g)?'Мест: '+free(g):'Мест нет')+'</span>'+arrow+'</button>'
}
function schedule(){
 const matches=g=>['h','s','a','l'].every((k,i)=>filters[i]<0||g[k]===filters[i])
 const list=sorted().filter(g=>g.d===day&&matches(g))
 return '<div class="row"><h2>Расписание</h2><small>'+dateStr(day)+'</small></div><p>На неделю с завтрашнего дня · Саратов, UTC+4</p><div class="days">'+dates.map((dt,i)=>btn(dt.toLocaleDateString('ru-RU',{weekday:'short'})+'<strong>'+dt.getDate()+'</strong>','day='+i+';render()',day===i?'on':'')).join('')+'</div><div class="filters">'+[halls,styles,ages,levels].map((v,i)=>select('filter'+i,v,filters[i],'filters['+i+']=+this.value;render()',['Оба зала','Все стили','Возраст','Уровень'][i])).join('')+'</div>'+(admin?btn('+ Добавить занятие','edit(-1)'):'')+(list.map(g=>lesson(g,admin?'roster':'detail')).join('')||'<p>Нет занятий по этим условиям.</p>'+btn('Сбросить фильтры','filters.fill(-1);render()'))
}
function render(){
 $('roles').innerHTML=['Ученик','Администратор'].map((v,i)=>btn(v,'switchRole('+!!i+')',!!i===admin?'on':'')).join('')
 $('tabs').innerHTML=(admin?['Группы','Записи','Клиенты','Сводка']:['Расписание','Мои занятия','Абонементы']).map((v,i)=>btn(v,'tab='+i+';render()',i===tab?'current':'')).join('')
 $('view').innerHTML=(admin?[schedule,requests,clients,stats]:[schedule,account,passes])[tab]()
}
const info=g=>'<div class="row panel">'+face(g)+'<div class="grow"><strong>'+when(g)+'</strong><p>'+halls[g.h]+' · '+teachers[g.t]+'<br>'+ages[g.a]+' · '+levels[g.l]+' · 55 мин</p></div></div>'
const title=g=>styles[g.s]+' · '+ages[g.a]
const conflict=(g,other)=>db.groups.some(x=>x!==other&&mine(x)&&x.d===g.d&&Math.abs(minutes(x)-minutes(g))<55)
function detail(id){
 let g=get(id)
 if(mine(g))return manage(id)
 let text=['Базовые шаги и работа с ритмом.','Разучим связку и поработаем над акцентами.','Техника шага, баланс и пластика.','Попробуем движения из разных уличных стилей.'][g.s]
 show(title(g),info(g)+'<p>'+text+' Возьмите воду и удобную форму.</p><h3>'+(db.trial?'Пробное · 400 ₽':db.left?'1 занятие из абонемента':'Разовое · 700 ₽')+'</h3><p>Условная цена. Деньги не списываются.</p>'+(!free(g)||conflict(g)?'<p>Группа заполнена или время занято.</p>'+alternatives(g,false):btn(db.profile?'Подтвердить демозапись':'Записаться','book('+id+')','primary')))
}
function register(next){show('Профиль ученика','<p>Вместо телефона и пароля используем учебный профиль. Личные данные не нужны.</p><div class="panel"><strong>Ника · демо</strong><p>Можно записать себя или ребёнка.</p></div>'+btn('Создать демопрофиль','db.profile=true;save();'+next,'primary'))}
function book(id){
 let g=get(id)
 if(!db.profile)return register('detail('+id+')')
 if(mine(g)||!free(g)||conflict(g))return detail(id)
 g.pass=db.trial?'Пробное':db.left?'Абонемент':'Разовое'
 if(db.trial)db.trial=false;else if(db.left)db.left--
 g.people.push(10);log(g,'Запись');tab=1;day=g.d;save();manage(id,'Вы в группе')
}
function log(g,msg){db.log.unshift(msg+' · '+styles[g.s]+' · '+when(g));db.log=db.log.slice(0,12)}
function manage(id,heading='Моя запись'){
 const g=get(id)
 show(heading,info(g)+'<h3>'+title(g)+'</h3><p>'+g.pass+' · Учебная запись, место в студии не занято.</p>'+(g.visited.includes(10)?'<p>Посещение отмечено</p>':btn('Перенести','move('+id+')','primary')+btn('Посмотреть напоминание','remind('+id+')')+btn('Отменить запись','cancelAsk('+id+')'))+btn('Открыть список администратора','modal.close();switchRole(true);roster('+id+')'))
}
function remind(id){let g=get(id);show('Пример напоминания','<small>За 2 часа · без отправки</small><div class="panel"><b>KINGSTON</b><p>Ника, ждём вас на '+styles[g.s]+' в '+g.time+'. Зал «'+halls[g.h]+'», преподаватель — '+teachers[g.t]+'. Возьмите воду и сменную обувь.</p></div>'+btn('К записи','manage('+id+')'))}
function alternatives(g,moving){
 const options=sorted().filter(x=>x!==g&&x.s===g.s&&x.a===g.a&&x.l===g.l&&free(x)&&!mine(x)&&!conflict(x,moving?g:null))
 return options.map(x=>lesson(x,moving?'confirmMove.bind(null,'+g.id+')':'detail',true)).join('')||'<p>На этой неделе свободных мест нет.</p>'
}
function move(id){let g=get(id);show('Выберите другое время','<p>Сейчас: '+when(g)+' · '+halls[g.h]+'</p>'+alternatives(g,true)+btn('Назад','manage('+id+')'))}
function confirmMove(id,to){show('Перенести занятие?',info(get(to))+btn('Подтвердить перенос','transfer('+id+','+to+')','primary')+btn('Назад','move('+id+')'))}
function transfer(id,to){
 let g=get(id),x=get(to)
 if(!mine(g)||!free(x)||conflict(x,g)||g.visited.includes(10))return
 g.people=g.people.filter(i=>i!==10);x.people.push(10);x.pass=g.pass;delete g.pass
 log(x,'Перенос с '+when(g));day=x.d;save();manage(to,'Запись перенесена')
}
function cancelAsk(id){show('Отменить запись?',info(get(id))+btn('Да, освободить место','cancelBooking('+id+')','primary')+btn('Сохранить запись','manage('+id+')'))}
function cancelBooking(id){let g=get(id);if(!mine(g)||g.visited.includes(10))return
 if(g.pass==='Пробное')db.trial=true
 if(g.pass==='Абонемент')db.left++
 g.people=g.people.filter(i=>i!==10);delete g.pass;log(g,'Отмена');save('Запись отменена')}
function account(){
 let list=sorted().filter(mine)
 return '<h2>Мои занятия</h2>'+(db.profile?'<div class="panel row"><strong>Ника · демо</strong><span>Остаток: '+db.left+'</span></div>':btn('Создать демопрофиль','register("render()")'))+(list.length?list.map(g=>lesson(g,'manage',true)).join(''):'<p>Записей пока нет.</p>')+btn('Выбрать занятие','tab=0;render()','primary')
}
function passes(){
 return '<h2>Абонементы</h2><p>Учебные цены. Без оплаты и привязки карты.</p><div class="panel"><h3>Осталось занятий: '+db.left+'</h3><p>'+(db.trial?'Первое занятие · 400 ₽':'Пробное уже использовано')+'<br>Разовое занятие · 700 ₽</p></div>'+[4,8].map(n=>'<div class="row line"><strong>'+n+' '+(n===4?'занятия':'занятий')+' · '+(n===4?'2 400':'4 000')+' ₽</strong>'+btn('Выбрать','buy('+n+')','')+'</div>').join('')+'<p>Сначала используется пробное занятие. При отмене занятие возвращается на баланс.</p>'
}
function buy(n){if(!db.profile)return register('buy('+n+')')
 show('Пополнить баланс?','<p>Добавим '+n+' зан. в демопрофиль. Списания денег не будет.</p>'+btn('Добавить без оплаты','db.left+='+n+';save("Баланс обновлён")','primary'))}
function requests(){
 let list=sorted().filter(mine)
 return '<h2>Записи с сайта</h2><p>Новые заявки из демопрофиля в этом браузере.</p>'+(list.length?list.map(g=>lesson(g,'roster',true)).join(''):'<p>Активных записей нет.</p>'+btn('Попробовать как ученик','switchRole(false)'))+'<h3>История</h3>'+db.log.map(t=>'<div class="line">Ника · '+t+'</div>').join('')
}
function clients(){return '<h2>Клиенты</h2><p>Учебные профили · нажмите на имя для просмотра</p>'+names.map((n,i)=>'<button class="lesson" onclick="client('+i+')"><strong>'+n+'</strong><span>'+db.groups.filter(x=>x.people.includes(i)).length+' зан.</span>'+arrow+'</button>').reverse().slice(db.profile?0:1).join('')}
function client(i){show(names[i],(i===10?'<p>На балансе: '+db.left+'</p>':'')+sorted().filter(g=>g.people.includes(i)).map(g=>'<div class="line">'+styles[g.s]+' · '+when(g)+(g.visited.includes(i)?' ✓':'')+'</div>').join(''))}
function stats(){
 const count=(arr,k)=>arr.reduce((s,g)=>s+(k==='cap'?g.cap:g[k].length),0)
 const summary=arr=>'<div class="stats">'+['people','visited','cap'].map((k,i)=>'<div><strong>'+count(arr,k)+'</strong>'+['Записей','Посещений','Всего мест'][i]+'</div>').join('')+'</div>'
 return '<h2>За неделю</h2><p>'+dateStr(0)+' — '+dateStr(6)+' · включая учебные группы</p>'+summary(db.groups)+halls.map((h,i)=>{let a=db.groups.filter(g=>g.h===i);return '<h3>'+h+' · '+Math.round(count(a,'people')*100/(count(a,'cap')||1))+'% мест занято</h3>'+summary(a)}).join('')
}
function roster(id){
 let g=get(id)
 show(title(g),info(g)+btn('Изменить занятие','edit('+id+')')+'<h3>В группе '+g.people.length+' из '+g.cap+'</h3><p>Тестовая отметка посещения</p>'+g.people.slice().reverse().map(i=>'<div class="row line"><strong>'+names[i]+'</strong>'+btn(g.visited.includes(i)?'✓ Был(а)':'Отметить','attendance('+id+','+i+')','')+'</div>').join('')+(mine(g)?btn('К записи ученика','modal.close();switchRole(false);tab=1;render();manage('+id+')'):''))
}
function attendance(id,i){let g=get(id);if(g.visited.includes(i))g.visited=g.visited.filter(n=>n!==i);else g.visited.push(i);save();roster(id)}
const minutes=g=>+g.time.slice(0,2)*60 + +g.time.slice(-2)
function edit(id){
 let g=get(id)||{d:day,h:0,t:1,s:0,l:0,a:2,time:'10:00',cap:12,people:[]}
 show(id<0?'Новое занятие':'Изменить занятие','<form id="editForm">'+['Дата','Филиал','Стиль','Возраст','Уровень','Преподаватель'].map((name,i)=>{let k='dhsalt'[i];return '<label>'+name+select(k,[dates.map((_,j)=>dateStr(j)),halls,styles,ages,levels,teachers][i],g[k])+'</label>'}).join('')+'<label>Начало<input required type="time" min="07:00" max="22:00" id="time" value="'+g.time+'"></label><label>Мест<input required type="number" id="cap" min="'+Math.max(1,g.people.length)+'" max="40" value="'+g.cap+'"></label><p class="tag" id="error"></p><button class="primary">Сохранить</button></form>')
 $('editForm').onsubmit=e=>{
 e.preventDefault()
 let x={...g,id:id<0?db.groups.length:id,time:$('time').value,cap:+$('cap').value,visited:g.visited||[]}
 for(let k of 'dhsalt')x[k]=+$(k).value
 if(x.a!==2&&x.s===2)return $('error').textContent='Это направление доступно только группе 18+.'
 if(db.groups.some(y=>y.id!==id&&y.d===x.d&&Math.abs(minutes(y)-minutes(x))<55&&(y.h===x.h||y.t===x.t||mine(x)&&mine(y))))return $('error').textContent='Время занято. Проверьте зал, преподавателя и записи ученика.'
 if(id<0)db.groups.push(x);else Object.assign(g,x)
 if(mine(x))log(x,'Изменено администратором')
 day=x.d;filters.fill(-1);tab=0;save('Расписание обновлено')
 }
}
render()
