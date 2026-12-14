(()=>{
'use strict'
const S=FableStudio,H=React.createElement,{ic,btn}=S
const views=[['gallery','layout-grid','Галерея'],['book','book-open','Книга'],['classic','align-left','Каталог'],['linked','link','Связанные карточки'],['sky','orbit','Вселенная']]
const clean=x=>String(x||'').replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g,'$1').replace(/\*\*/g,'')
const tones=[
 ['#111a41','#618bc7','#b4eaff'],['#2c143a','#a05481','#ffd1a4'],['#0a2939','#337875','#bcf0d6'],
 ['#1a1542','#775ec8','#e0cfff'],['#302137','#b2674c','#ffe2ac'],['#101d37','#395b93','#97dcff']
]
const scenes=['ridge','spire','grove','orbit','gate','sea']
const path=(d,fill,props)=>H('path',{d,fill,...props})
const circle=(cx,cy,r,fill,props)=>H('circle',{cx,cy,r,fill,...props})
const line=(d,stroke,opacity=1)=>path(d,'none',{stroke,strokeWidth:1,opacity})
function cover(n,seed){
 const {image}=n
 if(image)return H('img',{className:'folio-cover',src:image,alt:'',loading:'lazy'})
 let value=Math.imul(seed^(seed>>>15),2246822519)>>>0
 const rand=()=>{value=(Math.imul(1664525,value)+1013904223)>>>0;return value/4294967296}
 const kind=/моря|океаны|проливы/i.test(n.folder)?5:/владыки|мироздание|магия/i.test(n.folder)?3:/церков|орден/i.test(n.cluster)?4:seed%6
 const [dark,mid,light]=tones[(kind+Math.floor(rand()*3)*2)%6],id='art-'+seed
 const x=85+rand()*150,y=35+rand()*18
 const moon=kind===3?18:13+rand()*12
 const ridge=(level,amp,fill,opacity)=>{
  let d='M-25 150'
  for(let i=-25;i<365;i+=12)d+=' L'+i+' '+(level+rand()*amp+Math.sin(i*.037+seed)*7)
  return path(d+' V150Z',fill,{opacity})
 }
 function tower(tx,ty,size){
  return H('g',{transform:'translate('+tx+','+ty+') scale('+size+')'},
   path('M-7 90V7H-10L-3 -8 0 -23 3 -8 10 7H7V90Z',dark),
   path('M0 -23 3 -8 10 7H0Z',light,{opacity:.38}),
   path('M-2 16Q0 10 2 16V24H-2Z',light),line('M0 -30V-19',dark))
 }
 const prop={stroke:light,fill:'none',opacity:.52,strokeWidth:.8}
 return H('svg',{className:'folio-cover art-'+scenes[kind],viewBox:'0 0 320 128',preserveAspectRatio:'xMidYMid slice','aria-hidden':true},
  H('defs',null,H('linearGradient',{id,x1:0,x2:0,y1:0,y2:1},...[dark,mid,light].map((c,i)=>H('stop',{key:i,offset:[0,.69,1][i],stopColor:c}))),
   H('radialGradient',{id:id+'-halo'},H('stop',{stopColor:light,stopOpacity:.7}),H('stop',{offset:1,stopColor:light,stopOpacity:0}))),
  H('rect',{width:320,height:128,fill:'url(#'+id+')'}),
  circle(x,y,82,'url(#'+id+'-halo)'),
  H('g',{className:'folio-stars'},Array.from({length:40},(_,i)=>circle(rand()*320,rand()*88,rand()*.95+.18,light,{key:i,opacity:rand()*.62+.3}))),
  circle(x,y,moon,light),circle(x,y,moon+6,null,prop),
  kind===3&&H('g',{className:'folio-orbits'},[-28,28,65].map((r,i)=>H('ellipse',{...prop,key:i,cx:x,cy:y,rx:70+i*15,ry:18+i*4,transform:'rotate('+r+' '+x+' '+y+')'})),circle(x+53,y-33,3,light)),
  ridge(59,28,dark,.45),ridge(72,24,dark,.6),
  kind===1&&H('g',null,tower(x-30,68,.62),tower(x,50,1),tower(x+16,59,.86),tower(x+32,77,.52),tower(x-13,60,.7)),
  kind===4&&H('g',null,path('M117 120V64Q117 28 160 6Q203 28 203 64V120H189V66Q189 39 160 21Q131 39 131 66V120Z',dark),line('M124 120V64Q124 33 160 14Q196 33 196 64V120',light,.65),tower(102,63,.6),tower(218,63,.6)),
  kind===5&&H('g',null,path('M0 81H320V135H0Z',mid),Array.from({length:35},(_,i)=>line('M'+(x-21+rand()*42)+' '+(82+rand()*40)+'h'+(rand()*25),light,.55))),
  kind===0&&path('M0 119L55 63 75 84 112 26 123 42 128 38 175 92 218 67 268 109 320 74V140H0Z',dark,{opacity:.76}),
  kind===0&&path('M112 26L123 42 128 38 146 59 129 50 126 54 115 44 102 60Z',light,{opacity:.68}),
  H('g',{className:'folio-near'},ridge(97,19,dark,.92),
   (kind===2||kind===0)&&Array.from({length:34},(_,i)=>path('M0 0L-8 23H-5L-13 37H-7L-16 47H16L7 37H13L5 23H8Z',dark,{key:i,transform:'translate('+rand()*320+' '+(kind===2?54+rand()*41:83+rand()*22)+') scale(.5 '+(kind===2?1.35:.8)+')'}))),
  path('M49 20L51 26 57 28 51 30 49 36 47 30 41 28 47 26Z',light),line('M63 28H88',light,.7))
}
function seedFor(id){
 let seed=0
 for(const ch of id)seed=(Math.imul(seed,31)+ch.charCodeAt(0))>>>0
 return seed
}
const title=n=>n.folder||n.cluster||n.type
const selector=(label,value,options,update)=>H('select',{value,'aria-label':label,title:label,onChange:e=>update(e.target.value)},options.map(([k,v])=>H('option',{key:k,value:k},v)))
function body(a,n){
 if(!n.e)return H('p',null,S.rich(a,n.text))
 return H(React.Fragment,null,H('p',{className:'folio-lead'},S.rich(a,n.e.summary||'')),n.e.blocks.filter(b=>b.text).map(b=>{
  if(b.type==='image')return H('img',{key:b.id,src:b.text,alt:b.caption||''})
  const tag=({h1:'h2',h2:'h3',h3:'h4',quote:'blockquote',code:'pre',secret:'aside'})[b.type]||'p'
  return H(tag,{key:b.id},b.type==='secret'&&H('b',null,'Только мастер · '),S.rich(a,b.text))
 }))
}
S.Library=class Library extends React.Component{
 constructor(props){
  super(props)
  const a=props.app
  this.keyName='library.'+a.world().id+(a.state.safe?'.public':'')
  const view=S.read(this.keyName,'gallery')
  this.state={view:views.some(([v])=>v===view)?view:'gallery',q:'',type:'',folder:'*',order:'title',focus:S.read(this.keyName+'.page',''),limit:36,templates:false}
 }
 mode(view,focus){
  S.save(this.keyName,view);if(focus)S.save(this.keyName+'.page',focus)
  this.setState({view,focus:focus||this.state.focus,templates:false})
  this.props.app.setState({peek:'',inspector:false})
 }
 book(a,list){
  const i=Math.max(0,list.findIndex(n=>n.id===this.state.focus)),n=list[i]
  const turn=k=>{if(list[k]){S.save(this.keyName+'.page',list[k].id);this.setState({focus:list[k].id},()=>this.reader?.querySelector('.chosen')?.scrollIntoView({block:'nearest',inline:'nearest'}))}}
  return H('div',{className:'folio-reader'},
   H('div',{className:'folio-toc',ref:r=>this.reader=r},H('h3',null,'Оглавление'),list.map((x,k)=>btn(x.name,()=>turn(k),k===i?'chosen':'',{key:x.id}))),
   H('div',{className:'folio-leaf'},
    H('div',{className:'folio-turn'},btn('←',()=>turn(i-1),'',{disabled:i===0,title:'Предыдущая статья'}),
     H('small',null,(i+1)+' / '+list.length),btn('→',()=>turn(i+1),'',{disabled:i===list.length-1,title:'Следующая статья'}),
     btn([ic('panel-right'), 'Инспектор'],()=>S.inspect(a,n.id)),!a.state.safe&&n.e&&btn([ic('pencil'),'Править'],()=>a.open(n.e.id))),
    H('article',{className:'folio-page',key:n.id},cover(n,seedFor(n.id)),H('div',{className:'folio-text'},H('small',null,title(n)),H('h1',null,n.name),body(a,n),n.glossary&&btn('Источник · '+n.source,()=>{this.setState({q:'',type:'',folder:'*'});this.mode('book',n.parent)},'chosen')))))
 }
 render(){
  const a=this.props.app,s=this.state,safe=a.state.safe,idx=S.index(a)
  const all=idx.nodes.filter(n=>n.e||n.glossary)
  const set=patch=>this.setState({limit:36,...patch})
  const folders=new Map(all.map(n=>[n.e?.folder||'',n.folder||'Без папки']))
  const types=[...new Set(all.map(n=>n.e?.kind||n.type))]
  const list=(s.q?S.search(idx,s.q):all).filter(n=>(n.e||n.glossary)&&(!s.type||(n.e?.kind||n.type)===s.type)&&(s.folder==='*'||(n.e?.folder||'')===s.folder))
  const name=(x,y)=>x.name.localeCompare(y.name,'ru',{numeric:true})
  if(s.order==='links')list.sort((x,y)=>idx.adj.get(y.id).length-idx.adj.get(x.id).length||name(x,y))
  else if(s.order==='kind')list.sort((x,y)=>title(x).localeCompare(title(y),'ru')||name(x,y))
  else if(!s.q)list.sort(name)
  const entries=list.filter(n=>n.e)
  const show=n=>S.inspect(a,n.id)
  const excerpt=n=>clean(n.e?.summary||n.text).slice(0,135)
  const gallery=()=>H('div',{className:'folio-scroll',key:s.view},
   H('div',{className:s.view==='gallery'?'folio-gallery':'folio-list'},list.slice(0,s.limit).map((n,i)=>
    H('article',{key:n.id,className:'folio-card',style:{animationDelay:Math.min(12,i)*23+'ms'}},
     H('button',{className:'folio-enter',title:n.name,onClick:()=>this.mode('book',n.id)},
      s.view==='gallery'&&cover(n,seedFor(n.id)),
      H('div',{className:'folio-caption'},H('small',null,title(n)),H('strong',null,n.name),H('p',null,excerpt(n)))),
     btn([ic('link',13),idx.adj.get(n.id).length],()=>show(n),'folio-ref',{title:'Связи · '+n.name})))),
    s.limit<list.length&&btn('Показать ещё · '+(list.length-s.limit),()=>this.setState({limit:s.limit+36}),'chosen folio-more'))
  return H('section',{className:'fx-stack folio '+(S.read('motion',true)?'':'still')},
   H('header',{className:'folio-head'},H('h1',null,'Энциклопедия',H('small',null,list.length+' / '+all.length)),
    !safe&&H('div',{className:'fx-row'},btn('Шаблоны',()=>this.setState({templates:!s.templates}),s.templates?'chosen':''),S.libraryTools(a))),
   !safe&&s.templates&&H('div',{className:'fx-row folio-templates'},a.templates().map(t=>btn(t.name,()=>a.modal('create',{kind:t.kind,folder:'',name:'',template:t.id})))),
   H('nav',{className:'folio-views','aria-label':'Виды энциклопедии'},views.map(([id,icon,label])=>btn([ic(icon,16),H('span',null,label)],()=>this.mode(id),s.view===id?'chosen':'',{key:id,title:label,'aria-label':label,'data-library':id,'aria-pressed':s.view===id}))),
   H('div',{className:'folio-filters'},H('label',null,ic('search',15),H('input',{placeholder:'Поиск по энциклопедии',value:s.q,onChange:e=>set({q:e.target.value})})),
    selector('Тип',s.type,[['','Все типы'],...types.map(t=>[t,t])],type=>set({type})),
    selector('Папка',s.folder,[['*','Все папки'],...[...folders].sort((a,b)=>a[1].localeCompare(b[1],'ru'))],folder=>set({folder})),
    selector('Сортировка',s.order,[['title','По названию'],['kind','По разделу'],['links','По числу связей']],order=>set({order}))),
   !list.length?H('div',{className:'scheme-empty'},H('p',null,'Здесь пока нет статей'),btn('Сбросить фильтры',()=>set({q:'',type:'',folder:'*'}))):
   s.view==='sky'?S.universe(a,'wiki',S.subgraph(idx,list.map(n=>n.id))):
   s.view==='book'?this.book(a,list):
   s.view==='linked'?H('div',{className:'folio-scroll',key:'linked'},H(FableViews.LinkedWiki,{world:a.world(),entities:a.entities(),rows:entries.map(n=>({e:n.e,snippet:excerpt(n)})),safe,onOpen:id=>this.mode('book','e:'+id),onNPC:id=>S.inspect(a,'npc:'+id)}),list.filter(n=>n.glossary).map(n=>btn(n.name,()=>show(n)))):
   gallery())
 }
}
})()
