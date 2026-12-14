(()=>{
const S=FableStudio,H=React.createElement,{btn,ic,go}=S
let loading
class Loader extends React.Component{
 componentDidMount(){
  if(window.FableSky)return
  loading??=new Promise((ok,no)=>{let s=document.createElement('script');s.src='./universe.js?v=schemes2';s.onload=ok;s.onerror=no;document.head.append(s)})
  loading.then(()=>{if(!this.gone)this.forceUpdate()},()=>{if(!this.gone)this.setState({failed:true})})
 }
 componentWillUnmount(){this.gone=true}
 render(){return window.FableSky?H(FableSky,this.props):H('p',null,this.state?.failed?'Не удалось открыть граф':'Загрузка звёздной карты…')}
}
S.universe=(a,scope='world',index=S.index(a))=>H(Loader,{key:scope,scope,app:a,index,selected:a.state.inspector&&index.by.has(a.state.peek)?a.state.peek:''})
S.overview=a=>{
 const w=a.world(),idx=S.index(a),safe=a.state.safe,all=idx.nodes.filter(n=>!n.ends)
 const people=all.filter(n=>n.type==='Персонаж'||n.npc&&!idx.by.has('e:'+n.npc.entityId))
 const done=all.filter(n=>n.e?.kind==='Сессия'&&n.e.status==='Завершена'||n.type==='Сессия'&&n.session?.journal?.finished)
 const stats=[[all.length,'Объекты'],[idx.edges.length,'Связи и упоминания'],[people.length,'Персонажи'],[done.length,'Сыграно сессий']]
 const label={popular:'Центры знаний',recent:'Недавние изменения',stars:'Избранное',quests:'Открытые линии',tasks:'Задачи'}
 const rows={popular:all.slice().sort((a,b)=>idx.adj.get(b.id).length-idx.adj.get(a.id).length).slice(0,5).map(n=>[n,'Связи · '+idx.adj.get(n.id).length]),
 recent:all.filter(n=>n.e?.modifiedAt).sort((a,b)=>b.e.modifiedAt-a.e.modifiedAt).slice(0,6).map(n=>[n,new Date(n.e.modifiedAt).toLocaleDateString('ru')]),
 stars:all.filter(n=>w.insights?.[n.id]?.star).map(n=>[n,n.type]),
 quests:all.filter(n=>n.type==='Квест'&&!['Завершён','Провален'].includes(n.status)||n.arc&&n.arc.status!=='Завершена'||n.type==='Сессия'&&n.session?.journal?.threads).map(n=>[n,n.session?.journal?.threads||n.status]),
 tasks:all.flatMap(n=>[...(n.e?.tasks||[]),...(n.e?.sessionPlan?.goals||[])].filter(t=>!t.done).map(t=>[n,t.text]).concat(n.type==='Сессия'&&n.session?.journal?.tasks?[[n,n.session.journal.tasks]]:[]))}
 const order=safe?['popular']:w.dashboard||Object.keys(label)
 const last=idx.by.get(idx.board?.last)
 return H('div',{className:'fx-scroll dashboard'},
 H('div',{className:'sky-hero'},H(Loader,{index:idx,app:a,preview:true}),
 H('div',{className:'sky-caption'},H('small',null,safe?'ПОКАЗ ИГРОКАМ':'ОБЗОР МИРА'),H('h1',null,w.name.split(' · ')[0]),H('p',null,w.name.split(' · ').slice(1).join(' · ')),
 btn(['Во вселенную',ic('arrow-right')],()=>go(a,'universe'),'hero-link'))),
 H('div',{className:'fx-stats'},stats.map(([value,name])=>H('div',{key:name},H('b',null,value),name))),
 last&&btn([ic('play'),'Продолжить · '+last.name],()=>S.start(a,last.session,last.scene),'chosen resume'),
 !safe&&H('div',{className:'fx-row dash-tools'},H('h2',null,'Рабочий стол'),btn(ic('sliders-horizontal'),()=>a.setState({custom:!a.state.custom}),a.state.custom?'chosen':'',{title:'Расположение блоков'})),
 H('div',{className:'fx-dash'},order.filter(k=>Array.isArray(rows[k])).map((key,i)=>H('div',{className:'fx-box',key},
 H('div',{className:'fx-row'},H('h3',null,label[key]),!safe&&a.state.custom&&[-1,1].map(d=>btn(d===1?'→':'←',()=>{let next=order.slice();next.splice(i,1);next.splice(i+d,0,key);a.patchWorld({dashboard:next})},'',{disabled:!order[i+d]}))),
 rows[key].length?rows[key].map(([n,x])=>H('button',{className:'fx-line',onClick:()=>S.inspect(a,n.id)},ic(S.model.icons[n.type]||'sparkles',15),H('span',null,n.name),H('small',null,x))):H('p',null,({stars:'Нажмите ☆ в инспекторе, чтобы закрепить материал.',recent:'Здесь появятся отредактированные статьи.',quests:'Нет открытых линий',tasks:'Все задачи закрыты'})[key]||'Нет материалов')))))
}
})()
