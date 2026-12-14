(()=>{
'use strict'
const H=React.createElement, S=window.FableStudio={}, mobile=()=>innerWidth<=760
let model,store,Icon,button,iconButton
S.install=d=>{Object.assign(S,d);return ({model,store,Icon,button,iconButton}=d)}
const routes=[
 ['home','layout-grid','Обзор'],['universe','orbit','Вселенная'],['wiki','book-open','Энциклопедия'],
 ['graph','workflow','Сюжет'],['sessions','calendar','Сессии'],['npc','user','Персонажи'],
 ['relations','link','Отношения'],['map','map','Атлас'],['timeline','calendar-days','Хронология'],
 ['notes','file-text','Заметки'],['data','settings','Настройки']]
const inner={doc:'wiki',table:'wiki',campaign:'graph',live:'sessions'}
const label=id=>routes.find(x=>x[0]===id)?.[2]||({doc:'Статья',table:'Таблица',campaign:'Кампания',live:'За столом'})[id]
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('fable.ui.'+k))??d}catch{return d}}
const save=(k,v)=>{try{localStorage.setItem('fable.ui.'+k,JSON.stringify(v))}catch{}}
const ic=(name,size=17)=>name==='orbit'?H('svg',{width:size,height:size,viewBox:'0 0 24 24',fill:'none',stroke:'currentColor',strokeWidth:1.7},H('circle',{cx:12,cy:12,r:4}),H('ellipse',{cx:12,cy:12,rx:12,ry:4,transform:'rotate(-38 12 12)'})):H(Icon,{name,size})
const btn=(text,onClick,cls='',extra={})=>H('button',{type:'button',className:'fx-btn '+cls,onClick,...extra},text)
Object.assign(S,{ic,btn,read,save})
S.initial=()=>{let safe=false;try{safe=sessionStorage.getItem('fable.display')==='players'}catch{}
 const v=new URLSearchParams(location.search).get('view')
 return {safe,tab:safe?'home':routes.some(x=>x[0]===v)||['doc','campaign','table'].includes(v)?v:'home',people:v==='npc'?'npc':'all',rail:read('rail',false),density:read('density','normal'),drawer:false,peek:'',trail:[],ahead:[]}}
const position=s=>({tab:s.tab,id:s.tab==='doc'?s.data.selected:'',people:s.people,graphBoard:s.graphBoard})
S.mount=a=>{
 a.past=[];a.next=[]
 a.resize=()=>a.setState({drawer:false})
 window.addEventListener('resize',a.resize)
}
S.unmount=a=>window.removeEventListener('resize',a.resize)
S.track=(a,old)=>{
 const s=a.state
 if(old.safe!==s.safe||old.data.active!==s.data.active){
   a.past=[];a.next=[];a.tarrusToken=''
   a.setState({storySky:false,sessionSky:false,extraSky:'',planSky:'',trail:[],ahead:[],peek:'',inspector:false,drawer:false,folders:false,detail:false,toast:'',palette:false,paletteQuery:'',form:{},modal:'',liveId:'',npcFocus:'',npcReturn:'',zen:false})
 }else if(JSON.stringify(position(old))!==JSON.stringify(position(s))){
   if(!a.travelling){a.past.push(position(old));a.past=a.past.slice(-80);a.next=[]}
   a.travelling=false
   a.setState({drawer:false,folders:false,inspector:false,peek:'',trail:[],ahead:[],detail:false})
 }
}
function travel(a,back){
 const to=(back?a.past:a.next).pop()
 if(!to)return
 ;(back?a.next:a.past).push(position(a.state))
 a.travelling=true
 if(to.id&&!a.state.safe)store.change(d=>({...d,selected:to.id}))
 a.setState({tab:to.tab,zen:to.tab==='live',people:to.people,graphBoard:to.graphBoard})
}
const go=S.go=(a,tab,extra={})=>a.setState({tab,log:false,drawer:false,folders:false,inspector:false,peek:'',palette:false,relationId:'',...extra})
function create(a){
 const s=a.state
 if(s.safe)return
 if(s.tab==='live'){a.create('Заметка');return}
 if(s.tab==='sessions'&&document.querySelector('[data-act="add"]'))return a.setState({sessionSky:false},()=>document.querySelector('[data-act="add"]')?.click())
 if(s.tab==='npc'&&s.people==='npc')return S.createNPC(a)
 if(s.tab==='relations')return document.querySelector('.ra-actions .primary')?.click()
 a.create(({npc:'Персонаж',graph:'Квест',timeline:'Событие',map:'Локация',campaign:'Сессия'})[s.tab]||'Заметка',s.tab==='wiki'&&s.wikiFolder!=='all'?s.wikiFolder:'')
}
S.key=(a,e)=>{
 const s=a.state
 if((e.ctrlKey||e.metaKey)&&['KeyN','KeyK'].includes(e.code)){
  e.preventDefault()
  if(e.code==='KeyN'){if(!s.modal&&!s.palette)create(a)}
  else a.setState({palette:!s.palette,paletteQuery:'',modal:'',drawer:false})
  return true
 }
 if(e.key==='Escape'){
  a.setState(s.palette?{palette:false}:s.modal?{modal:''}:s.inspector?{inspector:false,peek:'',detail:false}:s.folders||s.drawer?{folders:false,drawer:false}:s.tab==='live'?{tab:'sessions',zen:false,log:false}:{zen:false,addMenu:false})
  return true
 }
 return false
}
S.sidebar=a=>{
 const s=a.state,w=a.world(),mini=!mobile()&&s.rail
 if(mobile()&&!s.drawer)return null
 const active=inner[s.tab]||s.tab
 return H('nav',{className:'fx-nav'+(mini?' mini':'')},
 H('div',{className:'fx-brand'},H('svg',{width:30,height:32,viewBox:'0 0 32 34',fill:'none',stroke:'currentColor',strokeWidth:1.4},
 H('path',{d:'M16 1 29 17 16 33 3 17Z M16 5V29 M7 17H25 M11 12Q16 17 21 12Q16 17 21 22Q16 17 11 22Q16 17 11 12Z'})),!mini&&H('b',null,'Fable'),!mini&&iconButton('Свернуть','panel-left-close',()=>{save('rail',true);a.setState({rail:true,drawer:false})})),
 mini&&iconButton('Развернуть','panel-left-open',()=>{save('rail',false);a.setState({rail:false})}),
 !s.safe&&H('div',{className:'fx-world',title:w.name},ic('layers'),H('select',{'aria-label':'Мир',value:w.id,onChange:e=>e.target.value==='new'?a.modal('world',{name:''}):a.switchWorld(e.target.value)},s.data.worlds.map(x=>H('option',{key:x.id,value:x.id},x.name)),H('option',{value:'new'},'+ Новый мир'))),
 routes.filter(([id])=>!s.safe||['home','wiki','universe','npc','relations','map','timeline','notes'].includes(id)).map(([id,icon,title],i)=>H('button',{key:id,'data-route':id,title,className:'fx-route '+(active===id?'chosen ':'')+([3,10].includes(i)?'split':''),onClick:()=>go(a,id,id==='npc'?{people:'all'}:{})},ic(icon),!mini&&title)),
 !mini&&H('small',{className:'fx-status'},s.safe?'Только показ':'●   Локальное пространство'))
}
const toggleSafe=a=>{
 try{sessionStorage.setItem('fable.display',a.state.safe?'master':'players')}catch{}
 go(a,'home',{safe:!a.state.safe,modal:'',tool:false,running:false,session:false,zen:false,atlasId:'',mapAdd:false,timeEpoch:'all',relFocus:'',paletteQuery:'',search:'',tagFilter:'',filter:'all',statusFilter:'all',addMenu:false,toast:'',inspector:false,paletteScope:'world',more:null})
}
S.header=a=>{
 const s=a.state,w=a.world()
 if(s.tab==='live')return null
 return H('header',{className:'fx-head'},
 (mobile()||s.zen)&&iconButton('Меню','panel-left-open',()=>a.setState({drawer:true,zen:false})),
 ...[true,false].map(back=>btn(ic('chevron-right'),()=>travel(a,back),back?'rev':'',{title:back?'Назад':'Вперёд',disabled:!(back?a.past:a.next)?.length})),
 H('div',{className:'fx-crumb'},H('span',null,w.name.split(' · ')[0]),ic('chevron-right',13),label(s.tab),s.tab==='doc'&&H('strong',null,' / '+(a.selected()?.name||''))),
 btn([ic('search'),H('span',null,'Поиск'),H('kbd',null,'Ctrl K')],()=>a.setState({palette:true,paletteQuery:''}),'finder',{title:'Поиск'}),
 !s.safe&&!['wiki','sessions','npc','data','graph','map','timeline','campaign','relations'].includes(s.tab)&&button('Создать','plus',()=>create(a),'primary'),
 !s.safe&&store.storageError()&&btn('Не сохранено',()=>go(a,'data'),'warn',{title:store.storageError()}),
 iconButton('Сменить тему',s.theme==='dark'?'sparkles':'eye-off',()=>a.setState({theme:FableTheme.toggle()})),
 btn([ic(s.safe?'eye-off':'eye'),H('span',null,s.safe?'Вернуться к мастеру':'Показ игрокам')],()=>toggleSafe(a),s.safe?'chosen mode':'mode',{title:s.safe?'Вернуться к мастеру':'Показ игрокам'}),
 iconButton('Фокус','maximize',()=>a.setState({zen:!s.zen})),
 !s.safe&&s.tab!=='sessions'&&iconButton('Инспектор','panel-right',()=>a.setState({inspector:!s.inspector,peek:'e:'+s.data.selected,detail:false})))
}
S.libraryTools=a=>H('div',{className:'fx-row'},button('Папки','folder',()=>a.setState({folders:true})),button('Таблица','table-2',()=>go(a,'table')),button('Новая статья','plus',()=>create(a),'primary'))
S.settings=a=>a.campCard(H('h3',null,'Мастерская'),H('div',{className:'fx-row'},
 button('Мир','settings',()=>a.modal('settings',{name:a.world().name,description:a.world().description})),
 btn(a.state.density==='compact'?'Обычная плотность':'Уплотнить интерфейс',()=>{let density=a.state.density==='compact'?'normal':'compact';save('density',density);a.setState({density})}),
 button('Импорт мира','upload',()=>a.fileInput.click()),button('Экспорт мира','download',()=>a.exportWorld()),button('Печать','printer',()=>a.printBook()),S.pack?.(a)))
S.page=(a,legacy)=>{
 const s=a.state
 if(s.tab==='wiki')return a.wiki()
 if(['map','timeline','notes','npc'].includes(s.tab)||s.safe&&s.tab==='relations')return S.extraPage(a,()=>S.normalPage(a,legacy))
 return S.normalPage(a,legacy)
}
S.normalPage=(a,legacy)=>{
 const s=a.state
 if(s.safe)return S.publicView?.(a)||H('div',null,'Показ игрокам')
 if(s.tab==='home')return S.overview(a)
 if(s.tab==='universe')return S.universe(a)
 if(s.tab==='live')return S.live(a)
 if(s.tab==='notes')return S.list(a)
 if(s.tab==='npc')return H('div',{className:'fx-stack'},H('div',{className:'fx-row fx-sub'},[['all','Все'],['pc','Игровые'],['npc','Статблоки NPC']].map(([v,t])=>btn(t,()=>a.setState({people:v,npcFocus:''}),s.people===v?'chosen':'')),s.people!=='npc'&&button('Персонаж','plus',()=>create(a))),s.people==='npc'||!S.list?legacy():S.list(a))
 if(['graph','sessions'].includes(s.tab))return S.boardPage(a,legacy)
 return legacy()
}
S.overlay=a=>a.state.folders?H('div',{className:'fx-shade',onClick:e=>{if(e.target===e.currentTarget)a.setState({folders:false})}},a.folders()):a.state.inspector?(S.panel?.(a)||(!a.state.safe&&a.inspector())):null
})()
