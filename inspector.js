(()=>{
const S=FableStudio,H=React.createElement,{btn,ic}=S
S.createNPC=()=>[...document.querySelectorAll('button')].find(x=>x.textContent==='＋ NPC')?.click()
S.panel=a=>{
 const s=a.state,index=S.index(a),n=index.by.get(s.peek)
 if(!n||s.detail)return s.safe?null:a.inspector()
 const {e,npc}=n,meta=a.world().insights?.[n.id]||{}
 const patch=p=>a.patchWorld({insights:{...a.world().insights,[n.id]:{...meta,...p}}})
 const hop=(k,j)=>a.setState({peek:s[k].at(-1),[k]:s[k].slice(0,-1),[j]:[...s[j],s.peek]})
 const links=index.adj.get(n.id)
 const body=s.safe&&e?[e.summary,...e.blocks.map(b=>b.text)].join('\n'):n.text
 // Split between paragraphs so an explicit link is never cut in two.
 let cut=body.indexOf('\n',250)
 if(cut<0||s.safe)cut=body.length
 const row=(id,sub)=>{const x=index.by.get(id);return x&&H('button',{className:'fx-line',onClick:()=>S.inspect(a,id)},H('span',null,x.name),H('small',null,sub))}
 return H('aside',{className:'fx-panel'},H('div',{className:'fx-row'},btn('←',()=>hop('trail','ahead'),'',{disabled:!s.trail.length,title:'Назад'}),btn('→',()=>hop('ahead','trail'),'',{disabled:!s.ahead.length,title:'Вперёд'}),H('small',{style:{flex:1}},n.type),!s.safe&&btn(meta.star?'★':'☆',()=>patch({star:!meta.star}),'',{title:'Избранное'}),btn(ic('x'),()=>a.setState({inspector:false,peek:''}),'',{title:'Закрыть'})),
 H('div',{className:'fx-body',key:n.id},n.image&&H('img',{src:n.image,style:{maxWidth:'100%'}}),
 H('h2',null,n.name),H('small',null,[n.source,n.status].filter(Boolean).join(' · ')),
 !s.safe&&H('div',{className:'fx-row'},
 s.tab!=='live'&&n.id!=='notes'&&btn(npc?'Статблок':n.rel?'Править отношение':n.glossary?'Открыть источник':'Открыть материал',()=>{a.setState({inspector:false});S.open(a,n)},'chosen'),
 e&&s.tab!=='live'&&btn('Свойства',()=>{a.select(e.id);a.setState({detail:true})})),
 npc&&H('p',null,'КД '+npc.ac+'   ·   ХП '+npc.currentHp+' / '+npc.hp+' · Скорость '+npc.speed),
 npc&&H('div',{className:'fx-abilities'},Object.values(npc.abilities).map((score,i)=>H('div',null,['СИЛ','ЛОВ','ТЕЛ','ИНТ','МДР','ХАР'][i],H('b',null,score)))),
 H('div',{className:'fx-copy'},S.rich(a,body.slice(0,cut))),
 body.length>cut&&H('details',null,H('summary',null,'Читать дальше'),H('div',{className:'fx-copy'},S.rich(a,body.slice(cut)))),
 !s.safe&&s.tab!=='live'&&e&&H('details',null,H('summary',null,'Правка и видимость'),
 H('label',null,'Краткое описание',H('textarea',{value:e.summary,onChange:ev=>a.edit(e.id,{summary:ev.target.value})})),
 H('label',null,'Псевдонимы через запятую',H('input',{value:typeof e.aliases==='string'?e.aliases:(e.aliases||[]).join(', '),onChange:ev=>a.edit(e.id,{aliases:ev.target.value})})),
 H('label',null,H('input',{type:'checkbox',checked:!!e.secret,onChange:ev=>a.edit(e.id,{secret:ev.target.checked})}),' Только мастер'),
 H('p',null,'Для показа доступны исходный публичный канон и одобренные выдержки.'),btn('Настроить выдержку',()=>S.go(a,'campaign',{campaignPane:'public'}))),
 n.id==='notes'&&!s.safe&&H('textarea',{value:a.world().notes,onChange:ev=>a.patchWorld({notes:ev.target.value})}),
 !s.safe&&H('label',null,'Личная заметка',H('textarea',{value:meta.memo||'',placeholder:'Только для мастера',onChange:ev=>patch({memo:ev.target.value})})),
 n.ends?.map(id=>row(id,'Участник')),
 [false,true].map(auto=>{const rows=links.filter(l=>l.auto===auto)
 return !!rows.length&&H('section',{key:String(auto)},H('h4',null,(auto?'Упоминания · авто':'Связи и ссылки')+' · '+rows.length),rows.map(l=>row(l.to,(l.v===n.id?'← ':'→ ')+l.label)))})))
}
})()
