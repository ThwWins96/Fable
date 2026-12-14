(()=>{
'use strict'
const S=FableStudio,H=React.createElement,{ic,btn}=S
// The sky only receives the nodes and edges of the active diagram. Rebuild
// adjacency locally so hidden neighbours cannot affect counts or highlighting.
S.subgraph=(index,ids,links=index.edges)=>{
 const nodes=Array.from(new Set(ids),id=>index.by.get(id)).filter(Boolean)
 const by=new Map(nodes.map(n=>[n.id,n])),adj=new Map(nodes.map(n=>[n.id,[]]))
 const edges=links.filter(e=>by.has(e.u)&&by.has(e.v))
 for(const e of edges){
  adj.get(e.u).push({...e,to:e.v})
  adj.get(e.v).push({...e,to:e.u})
 }
 return {nodes,by,edges,adj}
}
S.skyToggle=(on,choose,label='Схема')=>H('div',{className:'scheme-toggle'},
 ...[[false,'workflow',label],[true,'orbit','Вселенная']].map(([value,icon,text])=>
  btn([ic(icon,15),text],()=>choose(value),value===on?'chosen':'',{'aria-pressed':value===on,key:text})))
function toggle(a,key,show){a.setState({[key]:show,peek:'',inspector:false})}
S.boardTools=a=>{
 const s=a.state,story=s.tab==='graph',key=story?'storySky':'sessionSky'
 const board=!story&&s.sessionSky&&S.board(a.world().id)
 return H('div',{className:'fx-row fx-sub scheme-bar'},
  S.skyToggle(!!s[key],on=>toggle(a,key,on),'Доска'),
  story?H(React.Fragment,null,btn('Кампания и арки',()=>S.go(a,'campaign')),btn([ic('plus'),'Создать'],()=>a.create('Квест'))):
  !s.sessionSky?S.sessionTools(a):board?.sessions.length?H('select',{'aria-label':'Сессия',value:board.activeId||board.sessions[0].id,onChange:e=>{
   const id=e.target.value
   // Use the editor's own switch to keep selection, export and undo in sync.
   Array.from(document.querySelectorAll('.sb-session')).find(b=>b.dataset.session===id)?.click()
   a.setState({inspector:false,peek:''})
  }},board.sessions.map(x=>H('option',{key:x.id,value:x.id},x.title))):null)
}
S.boardPage=(a,legacy)=>{
 const story=a.state.tab==='graph',show=!story&&a.state.sessionSky
 return H('div',{className:'fx-stack'},S.boardTools(a),
  H('div',{className:'fx-stack'+(show?' scheme-away':'')},legacy()),show&&sessionSky(a))
}
function sessionSky(a){
 const idx=S.index(a),b=idx.board
 const s=b?.sessions.find(v=>v.id===b.activeId)||b?.sessions[0]
 if(!s?.nodes.length)return empty(a,'sessionSky','Добавьте сцену на доске или импортируйте сессию.')
 const id=n=>S.sceneId(s.id,n)
 const links=s.edges.map(x=>({u:id(x.from),v:id(x.to),label:x.label}))
 return S.universe(a,'session:'+s.id,S.subgraph(idx,s.nodes.map(n=>id(n.id)),links))
}
function empty(a,key,text){
 return H('div',{className:'scheme-empty'},H('p',null,text),btn('К доске',()=>toggle(a,key,false),'chosen'))
}
S.storySky=(a,board,entities,edges)=>{
 if(!entities.length)return H('div',{className:'scheme-empty'},H('p',null,'На этой доске нет видимых карточек.'),
 btn('Весь мир',()=>a.setState({graphScope:'all',graphFilter:'all',graphFocus:'',graphFolder:'all',graphArc:''}),'chosen'))
 const links=edges.map(x=>({u:'e:'+x.source,v:'e:'+x.target,label:x.label}))
 return S.universe(a,'story:'+board,S.subgraph(S.index(a),entities.map(e=>'e:'+e.id),links))
}
S.relationSky=(a,rows)=>{
 const idx=S.index(a),ids=new Set(),edges=[]
 for(const r of rows){
  const rel=r.native?'edge:'+r.native:'rel:'+r.id
  const u=idx.names.get(S.norm(r.from)),v=idx.names.get(S.norm(r.to))
  if(u)ids.add(u)
  if(v)ids.add(v)
  if(u&&v)edges.push({u,v,label:r.label,auto:r.certainty!=='canon'})
  else if(idx.by.has(rel)){
   ids.add(rel)
   if(u||v)edges.push({u:u||v,v:rel,label:r.label})
  }
 }
 return S.universe(a,'relations',S.subgraph(idx,ids,edges))
}
S.planSky=(a,e,items,kind,classic)=>{
 const prefix=kind+':'+e.id,show=a.state.planSky===prefix
 if(!items.length)return classic
 const id=k=>'part:'+JSON.stringify(['e:'+e.id,k])
 const edges=items.flatMap(n=>(n.choices||[]).filter(c=>c.outcome==='continue'&&c.target).map(c=>({u:id(n.id),v:id(c.target),label:c.name})))
 const ids=items.map(n=>id(n.id))
 if(kind==='plan'){
  ids.push('e:'+e.id)
  for(const n of items)edges.push({u:'e:'+e.id,v:id(n.id),label:'План'})
 }
 return H('section',{className:'plan-scheme'},S.skyToggle(show,v=>toggle(a,'planSky',v?prefix:''),kind==='plan'?'Сцены':'Ветви'),
 show?H('div',{className:'embedded-sky'},S.universe(a,prefix,S.subgraph(S.index(a),ids,edges))):classic)
}
S.extraPage=(a,legacy)=>{
 const s=a.state,t=s.tab,show=s.extraSky===t
 const title={map:'Карта',timeline:'Хронология',npc:'Персонажи',notes:'Заметки',relations:'Список'}[t]
 let sky
 if(show){
  const idx=S.index(a)
  const ids=idx.nodes.filter(n=>t==='npc'?n.npc||n.type==='Персонаж':
   t==='notes'?n.type==='Заметка':t==='timeline'?n.type==='Событие'||n.date!=null:
   n.e&&(n.e.kind==='Локация'||n.e.pin||n.e.mapPins)).map(n=>n.id)
  sky=t==='relations'?S.relationSky(a,FableRelations.base(a.world())):S.universe(a,t,S.subgraph(idx,ids))
 }
 return H('div',{className:'fx-stack'},H('div',{className:'fx-row fx-sub'},S.skyToggle(show,v=>toggle(a,'extraSky',v?t:''),title)),
 H('div',{className:'fx-stack'+(show?' scheme-away':'')},legacy()),sky)
}
})()
