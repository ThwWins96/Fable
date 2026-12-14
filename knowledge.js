(()=>{
'use strict'
const S=FableStudio,H=React.createElement,{btn,go,ic}=S
const norm=S.norm=x=>String(x??'').toLowerCase().replace(/ё/g,'е').replace(/ґ/g,'г').replace(/[ії]/g,'и').replace(/[’ʼ]/g,"'")
const parts=x=>Array.isArray(x)?x:String(x||'').split(/[,;|]/).map(v=>v.trim()).filter(Boolean)
const plain=x=>String(x||'').replace(/\[\[([^\]|]+)(?:\|[^\]]+)?\]\]/g,'$1')
const values=o=>!o?'':typeof o==='string'?o:typeof o==='object'?Object.values(o).map(values).join(' '):''
const cache=new WeakMap(),pub=new WeakMap()
S.publicWorld=a=>{
 const d=a.state.data,w=d.worlds.find(x=>x.id===d.active)||d.worlds[0]
 if(pub.has(w))return pub.get(w)
 // Build an independent snapshot. Never spread local documents, NPCs or campaign data into it.
 const {model}=S,tar=w.id==='tarrus-canon-v1'
 const out=tar?TarrusAtlas.migrate(FableTarrus.build(model),model):model.emptyWorld('Материалы для игроков')
 out.id=w.id
 const original=new Map(out.entities.map(e=>[e.id,e]))
 out.entities=[]
 for(const e of w.entities){
  if(model.isHidden(e))continue
  const p=e.publicExcerpt,b=original.get(e.id)
  if(p?.enabled&&p.title?.trim()&&p.text?.trim()){
   const entry=model.entity(e.kind,p.title,'',e.id)
   entry.summary=p.text;out.entities.push(entry)
  }else if(b&&b.tarrusKey&&b.tarrusKey===e.tarrusKey)out.entities.push(b)
 }
 const ids=new Set(out.entities.map(e=>e.id)),names=new Set(out.entities.map(e=>e.name))
 out.edges=out.edges.filter(e=>ids.has(e.source)&&ids.has(e.target)&&e.type!=='secret')
 out.relationshipAtlas={records:FableRelations.base(w).filter(r=>FableRelations.safeRecord(r)&&names.has(r.from)&&names.has(r.to)).map(r=>({...r,notes:'',source:''}))}
 pub.set(w,out);return out
}
function group(e,folder){
 if(e.cluster)return e.cluster
 if(['Столпы','Апостолы','Ордена','Священные писания'].includes(folder)||/Завет|Церковь Неугасимого Света|Инквизиция/.test(e.name))return 'Церковь Неугасимого Света'
 if(['Владыки','Мироздание'].includes(folder))return 'Владыки и космология'
 if(['Народы','Магия'].includes(folder))return folder
 if(folder==='История')return 'История мира'
 return ({Персонаж:'Персонажи',Сессия:'Игровые сессии',Событие:'Сюжетные события',Квест:'Сюжетные события',Локация:'Государства и география',Фракция:'Организации'})[e.kind]||folder||'Заметки'
}
const pair=(a,b)=>JSON.stringify([a,b])
S.sceneId=(sid,nid)=>'scene:'+pair(sid,nid)
S.index=a=>{
 const w=a.world(),safe=a.state.safe,board=safe?null:S.board?.(w.id),old=cache.get(w)
 if(old&&old.board===board)return old
 const nodes=[],by=new Map(),names=new Map(),edges=[],adj=new Map(),seen=new Set(),pending=[]
 function add(id,name,type,cluster,text,props={}){
  if(by.has(id))return
  const n={id,name,type,cluster,text:String(text||'').trim(),aliases:[],...props}
  nodes.push(n);by.set(id,n);adj.set(id,[])
  if(!n.skip)for(const word of [name,...n.aliases])if(word)names.set(norm(word),id)
 }
 function link(u,v,label,auto=false){
  if(!by.has(u)||!by.has(v)||u===v)return
  const key=pair(u,v)
  if(seen.has(key)&&(auto||label==='Ссылка'))return
  if(seen.has(key+label))return
  seen.add(key);seen.add(key+label)
  const edge={u,v,label,auto}
  edges.push(edge);adj.get(u).push({...edge,to:v});adj.get(v).push({...edge,to:u})
 }
 const folders=new Map(w.folders.map(f=>[f.id,f.name]))
 for(const e of w.entities){
  const folder=folders.get(e.folder),id='e:'+e.id
  const txt=[e.summary,...e.blocks.filter(b=>b.type!=='image').map(b=>b.text),values(e.fields),values(e.tasks),e.tags,e.arc,values(e.sessionPlan),values(e.questPlan),e.privateMemo].filter(Boolean).join('\n')
  const aliases=[...(e.tarrusKey?S.glossary.aliases[e.tarrusKey]||[]:[]),...parts(e.aliases),...parts(e.fields?.['Псевдонимы']),...parts(e.fields?.['Другие названия'])]
  const category=e.kind==='Заметка'?(/заклинани/i.test(e.tags)?'Заклинание':/способност/i.test(e.tags)?'Способность':e.tarrusKey?'Статья':e.kind):e.kind
  add(id,e.name,category,group(e,folder),txt,{e,aliases,folder,source:e.source||(e.tarrusKey?'Энциклопедия Тарруса · '+folder:'Мир Fable'),status:e.canon||(e.tarrusKey?'Публичный источник':e.status),image:e.image,date:e.kind==='Событие'?a.dateNumber(e):null})
  for(const r of [...(e.refs||[]),...(e.sessionPlan?.materials||[])])pending.push([id,'e:'+(r.id||r),'Материал'])
  for(const [k,m] of Object.entries(e.fieldMeta||{}))if(m.type==='relation')pending.push([id,'e:'+e.fields[k],k])
  for(const b of e.blocks)if(b.type==='quote'){
   const q='quote:'+pair(e.id,b.id)
   add(q,'Цитата · '+e.name,'Цитата',group(e,folder),b.text,{parent:id,skip:true});pending.push([id,q,'Цитата'])
  }
  for(const n of [...(e.sessionPlan?.scenes||[]),...(e.questPlan?.nodes||[])]){
   const key='part:'+pair(id,n.id)
   add(key,n.name,e.sessionPlan?'Сцена':'Сюжетный блок','Сюжетные события',values(n),{parent:id,skip:true})
   pending.push([id,key,'Часть плана'])
   for(const r of n.refs||[])pending.push([key,'e:'+r,'Материал'])
  }
 }
 if(w.id==='tarrus-canon-v1'){
  for(const [source,title,summary,aliases=[],type='Локация'] of S.glossary.terms){
   const parent=nodes.find(n=>n.e?.tarrusKey===source)
   if(!parent)continue
   const existing=[title,...aliases].map(t=>names.get(norm(t))).find(Boolean)
   if(existing){
    const n=by.get(existing)
    for(const alias of [title,...aliases]){names.set(norm(alias),existing);if(n.name!==alias&&!n.aliases.includes(alias))n.aliases.push(alias)}
    continue
   }
   const id='term:'+title
   add(id,title,type,type==='Локация'?'Государства и география':'Церковь Неугасимого Света',summary,{parent:parent.id,aliases,source:parent.name,status:'Публичная энциклопедия',glossary:true})
   pending.push([parent.id,id,'Источник'])
  }
 }
 if(!safe){
  for(const n of FableNPC.base(w)){
   const text=Object.entries(FableNPC.fields).filter(([k])=>n[k]).map(([k,label])=>label+' · '+n[k]).join('\n')
   add('npc:'+n.id,n.name,'NPC','Персонажи',text,{npc:n,aliases:n.aliases,source:n.source||n.session||'Статблок NPC'})
   if(n.quote){const id='voice:'+n.id;add(id,'Реплика · '+n.name,'Цитата','Персонажи',n.quote,{parent:'npc:'+n.id,skip:true});pending.push(['npc:'+n.id,id,'Реплика'])}
   pending.push(['npc:'+n.id,'e:'+n.entityId,'Карточка'])
  }
  for(const arc of a.campArcData()){
   const id='arc:'+arc.name
   add(id,arc.name,'Арка','Сюжетные события',arc.notes,{arc})
   for(const e of arc.entities)pending.push([id,'e:'+e.id,'Сюжетная арка'])
  }
  if(w.notes)add('notes','Заметки мастера','Заметка','Заметки',w.notes)
  for(const b of board?.sessions||[]){
   const id='session:'+b.id
   add(id,b.title,'Сессия','Игровые сессии',[b.description,b.notes,values(b.journal)].join('\n'),{session:b,source:'Доска сессий'})
   for(const n of b.nodes){
    const key=S.sceneId(b.id,n.id)
    add(key,n.title,'Сцена','Сюжетные события',[n.text,n.notes,...b.edges.filter(e=>e.from===n.id).map(e=>e.label+' '+e.notes)].join('\n'),{scene:n,session:b,skip:true,source:b.title})
    pending.push([id,key,'План сессии'])
   }
   for(const e of b.edges)pending.push([S.sceneId(b.id,e.from),S.sceneId(b.id,e.to),e.label||'Переход'])
  }
 }
 for(const e of w.edges){
  const u='e:'+e.source,v='e:'+e.target
  link(u,v,e.label||'Связь')
  if(!safe&&e.label!=='Упоминание'&&by.has(u)&&by.has(v))add('edge:'+e.id,by.get(u).name+' → '+by.get(v).name,'Связь','Отношения',[e.label,e.notes,e.type].join(' '),{native:e,ends:[u,v],skip:true})
 }
 for(const r of FableRelations.base(w)){
  for(const name of [r.from,r.to])if(!safe&&!names.has(norm(name))){
   add('participant:'+norm(name),name,'Участник','Отношения','',{participant:true,source:'Атлас отношений'})
  }
  const u=names.get(norm(r.from)),v=names.get(norm(r.to))
  const id='rel:'+r.id
  add(id,r.from+' → '+r.to,'Отношение','Отношения',[r.label,r.notes,r.source].join('\n'),{rel:r,skip:true,source:r.source,status:r.certainty,ends:[u,v]})
  if(r.certainty==='canon')link(u,v,r.label||'Отношение')
 }
 for(const p of pending)link(...p)
 // Match the longest term at a word boundary, without scanning the full directory for each paragraph.
 const starts=new Map()
 for(const [word,id] of names){
  if(word.length<3)continue
  const head=word.match(/^[\p{L}\p{N}]+/u)?.[0]
  if(head){if(!starts.has(head))starts.set(head,[]);starts.get(head).push([word,id])}
 }
 for(const arr of starts.values())arr.sort((x,y)=>y[0].length-x[0].length)
 function tokens(text){
  const out=[],lower=norm(text)
  let end=0
  for(const m of lower.matchAll(/\[\[[^\]]+\]\]|[\p{L}\p{N}]+/gu)){
   const i=m.index
   if(i<end)continue
   if(m[0].startsWith('[[')){
    const [title,target]=text.slice(i+2,i+m[0].length-2).split('|')
    const id=by.has('e:'+target)?'e:'+target:by.has('npc:'+target)?'npc:'+target:names.get(norm(target||title))
    out.push({i,end:end=i+m[0].length,id,title,explicit:true});continue
   }
   for(const [word,id] of starts.get(m[0])||[]){
    const j=i+word.length
    if(lower.startsWith(word,i)&&!/[\p{L}\p{N}]/u.test(lower[j]||'')){
     out.push({i,end:end=j,id,title:text.slice(i,j)});break
    }
   }
  }
  return out
 }
 for(const n of nodes){
  n.search=norm([safe?'':w.insights?.[n.id]?.memo,n.name,...n.aliases,n.type,n.folder,n.npc?.session,n.npc?.role,n.text].join(' '))
  if(n.ends)continue
  for(const m of tokens(n.text))if(m.id)link(n.id,m.id,m.explicit?'Ссылка':'Упоминание',!m.explicit)
 }
 const index={nodes,edges,by,adj,tokens,names,board}
 cache.set(w,index);return index
}
function near(x,y){
 if(x.length<4||Math.abs(x.length-y.length)>1)return false
 let i=0;while(i<x.length&&x[i]===y[i])i++
 return x.length===y.length?(x.slice(i+1)===y.slice(i+1)||x[i]===y[i+1]&&x[i+1]===y[i]&&x.slice(i+2)===y.slice(i+2)):x.length>y.length?x.slice(i+1)===y.slice(i):y.slice(i+1)===x.slice(i)
}
S.search=(index,q)=>{
 const query=norm(q).trim(),words=query.split(/\s+/),results=new Map()
 for(const n of index.nodes){
  const title=norm(n.name)
  if(words.every(t=>n.search.includes(t)))results.set(n,title===query?100:n.aliases.some(v=>norm(v)===query)?95:title.includes(query)?80:n.aliases.some(v=>norm(v).includes(query))?65:35)
  else if(words.every(t=>n.search.includes(t)||t.length>=4&&(n.words??=n.search.split(/[^\p{L}\p{N}]+/u)).some(v=>near(t,v))))results.set(n,near(title,query)?75:20)
 }
 if(query.length>=3)for(const [n,score] of [...results])if(score>=65)for(const x of index.adj.get(n.id))if(!results.has(index.by.get(x.to)))results.set(index.by.get(x.to),10)
 return [...results].sort((a,b)=>b[1]-a[1]).map(([n])=>n)
}
const mark=(t,q)=>{
 const term=norm(q.trim().split(/\s+/)[0]),i=norm(t).indexOf(term)
 return i<0||!term?t:[t.slice(Math.max(0,i-45),i),H('mark',null,t.slice(i,i+term.length)),t.slice(i+term.length,i+term.length+80)]
}
S.inspect=(a,id)=>{
 if(!S.index(a).by.has(id))return
 const s=a.state
 a.setState({peek:id,inspector:true,palette:false,detail:false,trail:s.inspector&&s.peek&&s.peek!==id?[...s.trail,s.peek].slice(-35):[],ahead:[]})
}
S.open=(a,n)=>{
 if(a.state.safe||a.state.tab==='live')return S.inspect(a,n.id)
 if(n.e)return a.open(n.e.id)
 if(n.npc)return a.npcOpen(n.npc.id)
 if(n.session)return S.openScene(a,n.session,n.scene)
 if(n.parent)return S.open(a,S.index(a).by.get(n.parent))
 if(n.native)return a.edgeModal(n.native.id)
 if(n.rel)return go(a,'relations',{relationId:n.rel.id,relationRevision:(a.state.relationRevision||0)+1})
 if(n.participant)return go(a,'relations')
 if(n.arc)return go(a,'campaign',{campaignPane:'arcs'})
 S.inspect(a,n.id)
}
S.rich=(a,text)=>{
 const index=S.index(a)
 return H('span',null,text.split(/(\*\*[^*]+\*\*|\x60[^\x60]+\x60)/g).map((t,i)=>{
  if(t.startsWith('**'))return H('strong',{key:i},S.rich(a,t.slice(2,-2)))
  if(t.trim().startsWith('\x60'))return H('code',{key:i},t.trim().slice(1,-1))
  let last=0,out=[]
  for(const m of index.tokens(t)){
   out.push(t.slice(last,m.i));last=m.end
   const n=index.by.get(m.id)
   if(!n){out.push(m.title);continue}
   const refs=index.adj.get(n.id).slice(0,3).map(x=>index.by.get(x.to).name)
   out.push(H('span',{className:'link-wrap',key:m.i},btn(m.title,e=>{e.stopPropagation();S.open(a,n)},'fx-term'+(m.explicit?' explicit':'')),H('span',{className:'hover-card'},n.image&&H('img',{src:n.image}),H('strong',null,n.name),H('small',null,n.type),plain(n.text).slice(0,155),H('small',null,refs.join(' · ')))))
  }
  return H('span',{key:i},out,t.slice(last))
 }))
}
S.backlinks=(a,e)=>{
 const idx=S.index(a),id='e:'+e.id
 return (idx.adj.get(id)||[]).map((x,i)=>{const n=idx.by.get(x.to);return {v:{id:n.id,name:n.name,kind:n.e?.kind||'Заметка'},b:{id:i,text:(x.auto?'Авто · ':'')+x.label+' · '+plain(n.text)}}})
}
S.palette=a=>{
 const s=a.state,q=s.paletteQuery,idx=S.index(a),recent=s.safe?[]:S.read('queries:'+a.world().id,[])
 const hits=S.search(idx,q),groups=new Map()
 if(!s.safe&&s.paletteScope==='all'&&s.tab!=='live')for(const world of s.data.worlds){
  if(world===a.world())continue
  const view=Object.create(a);view.world=()=>world
  for(const item of S.search(S.index(view),q))hits.push({...item,world})
 }
 for(const n of hits){if(!groups.has(n.type))groups.set(n.type,[]);groups.get(n.type).push(n)}
 function pick(n){
  if(!n)return
  if(!s.safe&&q.trim())S.save('queries:'+a.world().id,[q,...recent.filter(t=>t!==q)].slice(0,5))
  if(n.world){a.switchWorld(n.world.id);setTimeout(()=>{if(!a.state.safe&&a.world()===n.world)S.inspect(a,n.id)},0)}else S.inspect(a,n.id)
 }
 return H('div',{className:'fx-shade',onClick:e=>{if(e.target===e.currentTarget)a.setState({palette:false})}},H('section',{className:'fx-search'},
 H('div',{className:'fx-row'},ic('search'),H('input',{autoFocus:true,value:q,placeholder:'Название, псевдоним или фрагмент текста',onChange:e=>a.setState({paletteQuery:e.target.value}),onKeyDown:e=>{if(e.key==='Enter')pick(hits[0])}}),!s.safe&&s.tab!=='live'&&s.data.worlds.length>1&&btn(s.paletteScope==='all'?'Все миры':'Этот мир',()=>a.setState({paletteScope:s.paletteScope==='all'?'world':'all'})),btn('Esc',()=>a.setState({palette:false}))),
 !q&&H('div',{className:'fx-row'},recent.map(t=>btn(t,()=>a.setState({paletteQuery:t})))),
 H('div',{className:'fx-hits',key:q},!hits.length&&'Совпадений нет',[...groups].map(([t,list])=>H('section',{key:t},H('h4',null,t+' · '+list.length),list.slice(0,s.more===q?list.length:6).map(n=>H('button',{key:pair(n.world?.id,n.id),onClick:()=>pick(n)},H('b',null,n.world&&n.world.name+' / ',mark(n.name,q)),H('small',null,mark(plain(n.text),q)))),list.length>6&&s.more!==q&&btn('Показать все',()=>a.setState({more:q})))))))
}
S.publicView=a=>{
 switch(a.state.tab){
 case 'universe':return S.universe(a)
 case 'home':return S.overview(a)
 case 'map':return H('div',{className:'fx-scroll'},a.world().map?H('img',{style:{width:'100%'},src:a.world().map,alt:'Атлас'}):'Нет публичной карты')
 default:return S.list(a)
 }
}
S.list=a=>{
 const s=a.state,idx=S.index(a),tab=s.tab
 let list=idx.nodes.filter(n=>tab==='notes'?n.type==='Заметка'&&!n.e?.tarrusKey:tab==='npc'?n.type==='Персонаж'&&(s.people!=='pc'||!idx.nodes.some(x=>x.npc?.entityId===n.e.id))||s.people==='all'&&n.npc:tab==='relations'?n.rel:tab==='timeline'?n.type==='Событие':n.e||n.glossary)
 return H('div',{className:'fx-scroll'},H('h1',null,({npc:'Персонажи',notes:'Заметки',relations:'Отношения',timeline:'История'})[tab]||'Энциклопедия'),H('div',{className:'fx-grid'},list.map(n=>S.card(a,n))),!list.length&&H('p',null,'Здесь пока нет материалов.'))
}
S.card=(a,n)=>H('button',{key:n.id,className:'fx-card',onClick:()=>S.inspect(a,n.id)},H('small',null,n.type+'  /  '+n.cluster),H('b',null,n.name),H('p',null,plain(n.text).slice(0,135)))
})()
