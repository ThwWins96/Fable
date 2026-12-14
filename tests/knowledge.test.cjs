const {test}=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
const vm=require('node:vm')

function setup(){
 const data=new Map()
 const storage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v),removeItem:k=>data.delete(k)}
 const context=vm.createContext({
  console,URLSearchParams,TextEncoder,location:{search:''},innerWidth:1200,
  localStorage:storage,sessionStorage:storage,document:{getElementById(){},documentElement:{style:{},dataset:{}}},
  React:{Component:class{},createElement:type=>type},ReactDOM:{render:App=>{context.App=App}}
 })
 context.window=context
 const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8')
 for(const [,file] of read('index.html').matchAll(/<script src="\.\/([^"?]+)/g)){
  if(!file.startsWith('react'))vm.runInContext(read(file),context,{filename:file})
 }
 const app=new context.App()
 return {app,S:context.FableStudio,B:context.FableSessionBoard,storage}
}

test('Explicit links, automatic mentions, aliases, typos and isolated nodes',()=>{
 const {app,S}=setup()
 const w=S.model.emptyWorld('World')
 const make=(id,title,text)=>({...S.model.entity('Заметка',title,'',id),summary:text})
 w.entities=[{...make('a','Север',''),aliases:['Північ']},make('b','Башня',''),make('c','Архив','Північ и [[Башня|b]]')]
 app.state.data={worlds:[w],active:w.id}
 const index=S.index(app)
 assert.equal(S.search(index,'Сеевр')[0]?.name,'Север')
 assert.equal(S.search(index,'Північ')[0]?.id,'e:a')
 assert.equal(index.edges.length,2)
 assert(index.edges.some(e=>e.u==='e:c'&&e.v==='e:a'&&e.auto))
 assert(index.edges.some(e=>e.u==='e:c'&&e.v==='e:b'&&!e.auto))
 assert(!index.edges.some(e=>e.u==='e:a'&&e.v==='e:b'))
})

test('Public projection never uses local text, NPC data, scene notes or hidden links',()=>{
 const {app,S,B,storage}=setup()
 const w=app.world(),sentinel='SYNTHETIC-PRIVATE-209'
 w.entities[0].summary=sentinel
 w.entities[1].secret=true
 w.entities[2].blocks.push({id:'b',type:'secret',text:sentinel})
 w.entities[3].publicExcerpt={enabled:true,title:'Approved',text:'Allowed'}
 w.npcCodex={records:[{id:'n',name:sentinel}]}
 w.insights={['e:'+w.entities[0].id]:{memo:sentinel}}
 w.notes=sentinel
 storage.setItem(B.key(w.id),JSON.stringify({format:'tarrus-sessions-v1',sessions:[{id:'s',title:sentinel,nodes:[],edges:[]}]}))
 assert(S.search(S.index(app),sentinel).length>0)
 app.state.safe=true
 const idx=S.index(app)
 assert(!idx.by.has('e:'+w.entities[1].id))
 assert.equal(S.search(idx,sentinel).length,0)
 assert(!JSON.stringify(idx.nodes).includes(sentinel))
 assert.equal(S.search(idx,'Approved')[0].text,'Allowed')
 assert.equal(idx.board,null)
})

test('Legacy session IDs, links and local journal survive normalization',()=>{
 const {B}=setup()
 const data={format:'tarrus-sessions-v1',sessions:[{id:'s1',nodes:[{id:'first'},{id:'end'}],edges:[{from:'first',to:'end'}]}]}
 const board=B.normalize(data)
 board.sessions[0].journal.decisions='A'
 const s=B.normalize(board).sessions[0]
 assert.equal(s.nodes[0].id,'first')
 assert.equal(s.edges[0].to,'end')
 assert.equal(s.journal.decisions,'A')
 assert.equal(B.key('tarrus-canon-v1'),'tarrus.session-board.v1')
 assert.notEqual(B.key('one'),B.key('two'))
})

test('Diagram neighbours respect the current selection and directed links',()=>{
 const {app,S}=setup()
 const idx=S.index(app),[a,b,c]=idx.nodes.slice(0,3).map(n=>n.id)
 const view=S.subgraph(idx,[a,b,b],[{u:a,v:b,label:'next'},{u:b,v:c}])
 assert.equal(view.nodes.length,2)
 assert.equal(view.edges.length,1)
 assert.equal(view.adj.get(a)[0].to,b)
 assert.equal(view.adj.get(b).length,1)
 assert.equal(view.by.has(c),false)
})

test('Positions remain private and do not modify map or story coordinates',()=>{
 const {app,S}=setup()
 const w=app.world(),e=w.entities.find(e=>e.pin)
 const original=JSON.stringify([e.pin,e.x,e.y])
 w.skyLayouts={'["world",0]':{['e:'+e.id]:[0.4,0.5,-0.2]}}
 const copy=app.normalizeBackup(w)
 assert.deepEqual(copy.skyLayouts,w.skyLayouts)
 assert.equal(JSON.stringify([e.pin,e.x,e.y]),original)
 app.state.safe=true
 assert.equal(app.world().skyLayouts,undefined)
})
