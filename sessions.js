(()=>{
'use strict'
const S=FableStudio,H=React.createElement,{btn,ic,go}=S,B=FableSessionBoard,boards=new Map()
S.board=wid=>{
 const key=B.key(wid)
 let raw
 try{raw=localStorage.getItem(key)}catch{return null}
 if(boards.has(key)&&boards.get(key).raw===raw)return boards.get(key).data
 const data=raw?B.read(wid):{format:'tarrus-sessions-v1',sessions:[],activeId:null}
 boards.set(key,{raw,data});return data
}
S.boardsForBackup=worlds=>worlds.map(w=>{
 const raw=localStorage.getItem(B.key(w.id))
 if(!raw)return null
 try{return B.normalize(JSON.parse(raw))}catch{return {recovery:raw}}
})
S.restoreBoards=(boards,worlds)=>{
 if(!Array.isArray(boards))return
 const entries=worlds.map((w,i)=>[B.key(w.id),boards[i]?.recovery?null:boards[i]?JSON.stringify(B.normalize(boards[i])):null])
 const written=[]
 try{
  for(const [key,value] of entries)if(value&&localStorage.getItem(key)===null){
   localStorage.setItem(key,value);written.push(key)
  }
 }catch(err){for(const key of written)localStorage.removeItem(key);throw err}
}
function save(a,b){
 if(a.state.safe||!b||b.loadError)return false
 try{localStorage.setItem(B.key(a.world().id),JSON.stringify(b));return true}
 catch{a.notify('Доска не сохранена. Проверьте свободное место.');return false}
}
S.openScene=(a,session,n)=>{const focus={sid:session.id,nid:n?.id||''};go(a,'sessions',{sessionSky:false,focus,boardRevision:(a.state.boardRevision||0)+1,zen:false})}
function current(a){
 const b=S.board(a.world().id)
 return b?.sessions.find(s=>s.id===b.activeId)||b?.sessions[0]
}
S.start=(a,s=current(a),n)=>{
 if(a.state.safe||!s)return a.notify('Сначала добавьте сессию на доске')
 const b=S.board(a.world().id)
 const scene=n||s.nodes.find(n=>n.id===s.current)||s.nodes[0]
 if(scene)s.current=scene.id
 b.activeId=s.id
 if(scene)b.last=S.sceneId(s.id,scene.id)
 if(save(a,b))go(a,'live',{zen:true,log:false})
}
S.sessionTools=a=>H(React.Fragment,null,
 btn([ic('play'),'Вести сессию'],()=>S.start(a),'chosen'),
 btn('Журнал и итоги',()=>current(a)?go(a,'live',{zen:true,log:true}):a.notify('Сначала создайте или выберите сессию')),
 btn('Планы из карточек',()=>go(a,'campaign',{campaignPane:'sessions'})))
function update(a,patch,nid,done){
 const b=S.board(a.world().id),s=current(a)
 if(!s)return
 if(patch)s.journal={...s.journal,...patch}
 if(nid){s.current=nid;b.last=S.sceneId(s.id,nid)}
 if(done)done.status=done.status==='done'?'active':'done'
 if(save(a,b))a.forceUpdate()
}
S.live=a=>{
 const s=current(a),idx=S.index(a)
 const back=()=>go(a,'sessions',{zen:false,log:false})
 if(!s)return btn('Вернуться на доску',back)
 const n=s.nodes.find(n=>n.id===s.current)||s.nodes[0],j=s.journal
 const change=(key,value)=>update(a,{[key]:value})
 const field=(k,t)=>H('label',{key:k},t,H('textarea',{className:'fx-field',value:j[k]||'',onChange:e=>change(k,e.target.value)}))
 const log=a.state.log
 const linked=new Set((idx.adj.get(S.sceneId(s.id,n?.id))||[]).map(x=>x.to))
 const items=idx.nodes.filter(x=>(x.e||x.npc)&&(linked.has(x.id)||j.pins.includes(x.id)))
 const toggle=id=>change('pins',j.pins.includes(id)?j.pins.filter(x=>x!==id):[...j.pins,id])
 const item=x=>H('div',{key:x.id,className:'fx-row'},btn(j.pins.includes(x.id)?'★':'☆',()=>toggle(x.id),'',{title:'Закрепить'}),btn(x.name,()=>S.inspect(a,x.id)))
 const edges=s.edges.filter(e=>e.from===n?.id)
 const next=s.nodes[s.nodes.indexOf(n)+1]
 return H('div',{className:'fx-stack live'},
 H('div',{className:'fx-row fx-sub'},btn('← Доска',back),H('strong',null,s.title),btn(log?'Сцена':'Журнал и итоги',()=>a.setState({log:!log}),'chosen'),btn([ic('search'),'Материалы'],()=>a.setState({palette:true,paletteQuery:''}))),
 log?H('div',{className:'fx-scroll log'},H('h2',null,'Подготовка'),H('p',null,s.description),H('div',{className:'fx-grid'},...Object.entries({participants:'Участники',npcs:'NPC',locations:'Локации',terms:'Термины',documents:'Документы',tasks:'Текущие задачи'}).map(([k,t])=>field(k,t))),
 H('h2',null,'Сыграно'),H('p',null,j.source),H('div',{className:'fx-grid'},...Object.entries({events:'События',decisions:'Решения игроков',effects:'Последствия',recap:'Итоги',threads:'Открытые линии',feedback:'Отзывы игроков'}).map(([k,t])=>field(k,t))),
 H('label',null,H('input',{type:'checkbox',checked:j.finished,onChange:e=>change('finished',e.target.checked)}),' Сессия проведена')):
 H('div',{className:'live-grid'},
 H('section',null,H('h3',null,'Закреплено'),items.filter(x=>j.pins.includes(x.id)).map(item),
 H('select',{className:'fx-field',value:'',onChange:e=>e.target.value&&toggle(e.target.value)},H('option',{value:''},'+ Добавить материал'),idx.nodes.filter(x=>(x.e||x.npc)&&!j.pins.includes(x.id)).map(x=>H('option',{key:x.id,value:x.id},x.name))),
 H('h4',null,'Активные NPC'),items.filter(x=>x.npc&&!j.pins.includes(x.id)).map(item),
 H('h4',null,'Термины и документы'),items.filter(x=>x.e&&!j.pins.includes(x.id)).map(item),S.rich(a,j.documents)),
 H('section',null,H('small',null,'ПЛАН СЦЕНЫ'),
 n?H('div',null,H('select',{className:'fx-field',value:n.id,onChange:e=>update(a,null,e.target.value)},s.nodes.map(x=>H('option',{key:x.id,value:x.id},(x.status==='done'?'✓ ':'')+x.title))),
 H('h1',null,n.title),H('div',{className:'fx-copy'},S.rich(a,n.text)),
 n.notes&&H('div',{className:'fx-box'},H('small',null,'ЗАМЕТКИ ВЕДУЩЕГО'),H('div',{className:'fx-copy'},S.rich(a,n.notes))),
 btn(n.status==='done'?'✓ Пройдено':'Отметить пройденной',()=>update(a,null,n.id,n),'chosen'),
 H('h4',null,'Переходы'),edges.map(e=>btn((e.label?e.label+' → ':'')+s.nodes.find(x=>x.id===e.to)?.title,()=>update(a,null,e.to))),
 !edges.length&&next&&btn('Далее · '+next.title,()=>update(a,null,next.id))):'Добавьте блок на доске.'),
 H('section',null,field('tasks','Текущие задачи'),field('notes','Быстрые заметки'),field('decisions','Решения игроков'),field('events','Сыгранные события'),field('effects','Последствия'))))
}
// A private import is additive, local, and never sent through the public canon bridge.
function install(a,raw){
 if(a.state.safe||raw.format!=='fable-local-session-v1'||!Array.isArray(raw.cards)||!Array.isArray(raw.npcs))throw Error('Неверный формат')
 const w=a.world(),b=S.board(w.id)
 if(w.id!=='tarrus-canon-v1'||!b||b.loadError||S.store.storageError())throw Error('Проверьте выбранный мир и локальное сохранение')
 const imported=B.normalize(raw.board)
 const existing=FableNPC.base(w),ids=new Set(w.entities.map(x=>x.id)),more=[]
 for(const r of raw.cards){
  if(!/^local-[a-z0-9-]+$/.test(r.id)||!S.model.kinds.includes(r.kind)||typeof r.name!=='string'||typeof r.summary!=='string')throw Error('Карточка повреждена')
  if(ids.has(r.id)||w.entities.some(x=>S.norm(x.name)===S.norm(r.name)))continue
  const e=S.model.entity(r.kind,r.name,'local-campaign',r.id)
  Object.assign(e,{summary:r.summary,aliases:r.aliases?.map(String)||[],source:String(r.source),canon:String(r.canon),secret:true,tags:String(r.tags),cluster:String(r.cluster),modifiedAt:Date.now(),x:100+more.length%5*310,y:100+Math.floor(more.length/5)*230,boardId:'local-campaign'})
  if(e.kind==='Событие')e.status='Произошло'
  ids.add(r.id);more.push(e)
 }
 for(const npc of raw.npcs.map(FableNPC.clean))if(!existing.some(x=>x.id===npc.id||x.name===npc.name))existing.push(npc)
 const sessions=b.sessions.slice()
 for(const s of imported.sessions)if(!sessions.some(x=>x.id===s.id))sessions.push(s)
 if(sessions.length>100)throw Error('Лимит сессий')
 const attach=list=>(list||[]).some(f=>f.id==='local-campaign')?list:[...(list||[]),{id:'local-campaign',name:'Архив мастера',parent:''}]
 const next={...w,entities:[...w.entities,...more],folders:attach(w.folders),boards:attach(w.boards),npcCodex:{version:1,records:existing}}
 const data=S.store.store.getState()
 const updated={...data,worlds:data.worlds.map(x=>x.id===w.id?next:x)}
 const key=B.key(w.id),before=localStorage.getItem(key)
 localStorage.setItem(key,JSON.stringify({...b,sessions,activeId:imported.activeId}))
 try{localStorage.setItem('fable-workspace-v1',JSON.stringify(updated))}
 catch(err){if(before===null)localStorage.removeItem(key);else localStorage.setItem(key,before);throw err}
 S.store.change(()=>updated,true)
 go(a,'sessions');a.notify('Добавлено карточек: '+more.length)
}
S.pack=a=>a.world().id==='tarrus-canon-v1'&&H('label',{className:'btn outline'},'Локальная сессия Тарруса',H('input',{type:'file',hidden:true,accept:'.json',onChange:async e=>{
 const file=e.target.files[0];e.target.value=''
 try{if(!file)return;if(file.size>12000000)throw Error('Слишком большой файл');install(a,JSON.parse(await file.text()))}catch(err){a.notify('Ошибка импорта: '+err.message)}
}}))
})()
