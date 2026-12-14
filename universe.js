(()=>{
'use strict'
const S=FableStudio,H=React.createElement,{btn,ic}=S,TAU=2*Math.PI
const colors=['#86bcff','#f3ca87','#af99ff','#60dfd7','#dc94fd','#ff979e','#a1d692','#7790ff','#eba780','#a5b5db','#87d2ed']
const modes=['Вселенная','Созвездия','Мозг','Классический граф','Дерево','Карточки']
const limit=(n,a,b)=>Math.max(a,Math.min(n,b))
function hash(s){let h=42;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return (h>>>0)/4294967296}
const empty=()=>({x:0,y:0,z:0,p:0,q:0,zoom:1,rx:0,ry:0})
let webgl
function capable(){
 if(webgl==null){let gl=document.createElement('canvas').getContext('webgl');webgl=!!gl;gl?.getExtension('WEBGL_lose_context')?.loseContext()}
 return webgl
}
const field=(title,value,opts,onChange)=>H('select',{title,'aria-label':title,value,onChange:e=>onChange(e.target.value)},opts.map(([k,v])=>H('option',{key:k,value:k},v)))
window.FableSky=class extends React.Component{
 constructor(p){
  super(p)
  const weak=(navigator.hardwareConcurrency||4)<=4
  this.undo=[];this.redo=[];this.state={move:false,mode:p.preview||capable()?0:3,hidden:[],query:'',depth:1,density:100,important:false,quality:S.read('quality',weak?'low':'high'),animate:S.read('motion',!matchMedia('(prefers-reduced-motion: reduce)').matches),until:'',controls:false}
  this.cam=empty();this.setCanvas=c=>this.canvas=c
  this.setHost=c=>this.host=c
 }

 key(){return JSON.stringify([this.props.scope||'world',this.state.mode])}
 positions(){
  const {app,preview}=this.props
  if(app.state.safe)return {}
  return app.world().skyLayouts?.[preview?'["world",0]':this.key()]||{}
 }
 savePositions(next){
  const {app}=this.props
  if(app.state.safe||this.props.preview)return
  const layouts={...app.world().skyLayouts}
  if(Object.keys(next).length)layouts[this.key()]=next
  else delete layouts[this.key()]
  // Coordinates belong to this view alone, never to canonical pins or the board editor.
  S.store.change(data=>({...data,worlds:data.worlds.map(w=>w.id===app.world().id?{...w,skyLayouts:layouts}:w)}),true)
  if(S.store.storageError())app.notify('Раскладка не сохранена. Проверьте место в браузере.')
 }
 commit(next){
  this.undo.push(this.positions());if(this.undo.length>30)this.undo.shift()
  this.redo=[];this.savePositions(next)
 }
 history(redo){
  const [from,to]=redo?[this.redo,this.undo]:[this.undo,this.redo]
  if(!from.length)return
  to.push(this.positions());this.savePositions(from.pop())
 }
 componentDidMount(){
  this.shortcuts=e=>{
   if(!this.state.move||this.props.preview||this.props.app.state.safe||this.props.app.state.modal||this.props.app.state.palette||e.target.closest?.('input,textarea,select,[contenteditable]'))return
   if((e.ctrlKey||e.metaKey)&&['KeyZ','KeyY'].includes(e.code)){
    e.preventDefault();e.stopPropagation();this.history(e.shiftKey||e.code==='KeyY')
   }
  }
  document.addEventListener('keydown',this.shortcuts,true)
  this.resize=new ResizeObserver(()=>this.redraw());this.resize.observe(this.host)
  this.wheel=e=>{if(this.drag||!this.canvas||this.props.preview||e.target!==this.canvas)return;e.preventDefault();this.zoom(Math.exp(-e.deltaY*.0015))}
  this.host.addEventListener('wheel',this.wheel,{passive:false})
  this.down=e=>{
   if(e.target!==this.canvas||this.props.preview)return
   if(this.drag)return
   const point=this.state.move&&e.button===0&&!e.shiftKey&&this.hit(e)
   this.drag={point,origin:point&&[point.x,point.y,point.z],pointer:e.pointerId,x:e.clientX,y:e.clientY,cam:{...this.cam},pan:this.state.mode===3||e.shiftKey||e.button!==0};this.cancel();this.canvas.setPointerCapture(e.pointerId)
  }
  this.up=e=>{
   const d=this.drag
   if(!d||d.pointer!==e.pointerId)return
   this.drag=null
   if(d.point&&d.moved){
    const {id,x,y,z}=d.point
    this.commit({...this.positions(),[id]:[x,y,z]});return
   }
   if(d&&Math.hypot(d.x-e.clientX,d.y-e.clientY)<5){
    const n=this.hit(e)
    if(n){if(this.state.move)S.inspect(this.props.app,n.id);else this.focus(n.id)}
    else this.props.app.setState({peek:'',inspector:false})
   }
  }
  this.move=e=>{
   if(!this.canvas||this.props.preview)return
   const d=this.drag
   if(d){
    const dx=e.clientX-d.x,dy=e.clientY-d.y
    if(d.pointer!==e.pointerId)return
    if(d.point){
     if(!d.moved&&Math.hypot(dx,dy)<5)return
     d.moved=true
     // Invert camera yaw and pitch at fixed camera depth, including perspective.
     const {rx,ry}=d.cam,scale=this.scale*d.point.k
     const X=dx/scale,Y=dy/scale
     const [x,y,z]=d.origin
     d.point.x=x+X*Math.cos(rx)+Y*Math.sin(rx)*Math.sin(ry)
     d.point.y=y+Y*Math.cos(ry)
     d.point.z=z+X*Math.sin(rx)-Y*Math.cos(rx)*Math.sin(ry)
    }else if(d.pan)Object.assign(this.cam,{p:d.cam.p+dx,q:d.cam.q+dy})
    else Object.assign(this.cam,{rx:d.cam.rx+dx*.007,ry:d.cam.ry+dy*.007})
    this.tip.hidden=true;this.redraw()
   }else{
    const n=this.hit(e);this.tip.hidden=!n
    this.canvas.style.cursor=n?(this.state.move?'move':'pointer'):'grab'
    if(n){this.tip.textContent=n.name+' · '+n.type;this.tip.style.left=limit(n.X+10,0,this.canvas.clientWidth-210)+'px';this.tip.style.top=Math.max(0,n.Y-60)+'px'}
   }
  }
  for(const [k,f] of [['pointerdown',this.down],['pointermove',this.move],['pointerup',this.up],['pointercancel',()=>{this.drag=null;this.config=null;this.redraw()}],['pointerleave',()=>{if(this.tip)this.tip.hidden=true}]])this.host.addEventListener(k,f)
  this.redraw()
 }
 componentDidUpdate(){this.redraw()}
 componentWillUnmount(){document.removeEventListener("keydown",this.shortcuts,true);clearInterval(this.playback);this.resize.disconnect();cancelAnimationFrame(this.frame);this.cancel()}
 cancel(){cancelAnimationFrame(this.tween)}
 redraw(){if(this.frame)return;this.frame=requestAnimationFrame(()=>{this.frame=0;if(this.canvas)this.draw()})}
 hit(e){let r=this.canvas.getBoundingClientRect(),best=13,result
  for(const n of this.points||[]){const d=Math.hypot(n.X+r.left-e.clientX,n.Y+r.top-e.clientY);if(d<best){best=d;result=n}}
  return result
 }
 zoom(f){this.cancel();this.cam.zoom=limit(this.cam.zoom*f,.18,14);this.redraw()}
 focus(id){
  const n=this.points?.find(n=>n.id===id)
  S.inspect(this.props.app,id);this.setState({query:'',controls:false})
  if(!n)return
  this.cancel()
  const start=performance.now(),from={...this.cam},to={x:n.x,y:n.y,z:n.z,p:innerWidth>800?-150:0,q:0,zoom:Math.max(1.42,this.cam.zoom)}
  const step=now=>{
   const t=this.state.animate?limit((now-start)/480,0,1):1
   for(const k in to)this.cam[k]=from[k]+(to[k]-from[k])*(1-(1-t)**3)
   this.redraw();if(t<1)this.tween=requestAnimationFrame(step)
  };step(start)
 }
 reset(mode=this.state.mode){this.cancel();if(mode!==this.state.mode){this.undo=[];this.redo=[]}this.cam=empty();this.setState({mode,move:this.state.move&&mode<4,query:''});this.props.app.setState({inspector:false,peek:''})}
 layout(){
  const {index}=this.props,s=this.state
  if(this.index===index&&this.config===s)return
  this.index=index;this.config=s
  const nodes=this.filtered,groups=this.groups
  const by=new Map(),centers=[],counts=new Map(),at=new Map()
  const active=groups.filter(g=>!s.hidden.includes(g))
  for(const n of nodes)counts.set(n.cluster,(counts.get(n.cluster)||0)+1)
  for(const [i,g] of active.entries()){
   const t=i/active.length*TAU-.5,r=active.length===1?0:active.length>6&&i%2===0?.43:.8
   const center={name:g,x:r*Math.cos(t)*1.28,y:r*Math.sin(t),z:Math.sin(t*3)*.32,color:colors[groups.indexOf(g)%colors.length]}
   centers.push(center);at.set(g,center)
  }
  const sequence=new Map()
  this.points=nodes.map((n,j)=>{
   const c=at.get(n.cluster),i=sequence.get(c)||0,total=counts.get(n.cluster)
   sequence.set(c,i+1)
   const u=hash(n.id),v=hash(n.id+'vortex'),angle=i*2.39996+u*.27
   const radial=Math.sqrt(i/total)*(s.mode===1?.22:.34)*(active.length===1?2.6:1)
   let x=c.x+Math.cos(angle)*radial,y=c.y+Math.sin(angle)*radial,z=c.z+(u-.5)*.6
   if(s.mode===2){
    const theta=j*2.4,h=1-2*(j+.5)/nodes.length,r=Math.sqrt(1-h*h),side=j%2?1:-1
    x=side*(.5+.45*r*Math.cos(theta));y=h*.69+.09*Math.sin(5*x);z=r*Math.sin(theta)*.83
   }
   if(s.mode===3)z=0
   const size=n.folder==='Государства'||n.type==='Фракция'?4:n.npc||n.type==='Персонаж'?3.5:n.type==='Сессия'||n.arc?5:2.2+v
   const point={...n,x,y,z,color:c.color,size}
   by.set(n.id,point);return point
  })
  this.lines=index.edges.filter(e=>by.has(e.u)&&by.has(e.v)).map(e=>[by.get(e.u),by.get(e.v),e.auto])
  if(s.mode===3){
   // Relax long links toward their neighbours while retaining the cluster anchors.
   for(let step=0;step<7;step++)for(const [a,b] of this.lines){
    const dx=b.x-a.x,dy=b.y-a.y
    if(dx*dx+dy*dy<.12)continue
    const k=.07/Math.sqrt(1+index.adj.get(a.id).length+index.adj.get(b.id).length)
    a.x+=dx*k;a.y+=dy*k;b.x-=dx*k;b.y-=dy*k
   }
  }
  const positions=this.positions()
  for(const p of this.points){
   const xyz=positions[p.id]
   if(Array.isArray(xyz)&&xyz.length===3&&xyz.every(Number.isFinite))[p.x,p.y,p.z]=xyz
  }
  this.centers=centers
 }
 draw(){
  this.layout()
  const canvas=this.canvas,c=canvas.getContext('2d'),W=canvas.clientWidth,D=canvas.clientHeight,s=this.state,cam=this.cam,{preview,selected,index}=this.props
  if(!W||!D)return
  const low=s.quality==='low',ratio=low?1:Math.min(devicePixelRatio,2)
  if(canvas.width!==Math.round(W*ratio)||canvas.height!==Math.round(D*ratio)){canvas.width=Math.round(W*ratio);canvas.height=Math.round(D*ratio)}
  c.setTransform(ratio,0,0,ratio,0,0);c.clearRect(0,0,W,D)
  const cx=W*(preview?.72:.5)+cam.p,cy=D*.5+cam.q,scale=(preview?Math.min(W*.235,D*.81):Math.min(W*.34,D*.44))*cam.zoom*s.density/100
  this.scale=scale;const ax=Math.sin(cam.rx),bx=Math.cos(cam.rx),ay=Math.sin(cam.ry),by=Math.cos(cam.ry)
  const project=n=>{
   let x=n.x-cam.x,y=n.y-cam.y,z=n.z-cam.z,u=z*bx-x*ax,h=y*ay+u*by
   const k=s.mode===3?1:3.6/Math.max(.4,3.6-h)
   n.X=cx+(x*bx+z*ax)*k*scale;n.Y=cy+(y*by-u*ay)*k*scale;n.k=k
  }
  const glow=(x,y,r,color,alpha)=>{
   const fill=c.createRadialGradient(x,y,0,x,y,r);fill.addColorStop(0,color);fill.addColorStop(1,color+'00');c.globalAlpha=alpha;c.fillStyle=fill;c.fillRect(x-r,y-r,2*r,2*r)
  }
  if(!low){
   c.fillStyle='#c6ceff'
   for(let i=0;i<(preview?390:940);i++){c.globalAlpha=.12+(i%6)*.09;c.fillRect((i*.61803399%1)*W,(i*i*.071265%1)*D,i%11?1:1.8,1)}
  }
  for(const g of this.centers){
   project(g)
   if(!low&&s.mode<2)glow(g.X,g.Y,Math.min(280,scale*.72),g.color,.14)
  }
  const near=new Set(selected?[selected]:[])
  for(let i=0;i<s.depth;i++)for(const id of [...near])for(const e of index.adj.get(id)||[])near.add(e.to)
  for(const p of this.points)project(p)
  c.lineWidth=1
  const stride=Math.ceil(this.lines.length/(low?2200:9500))
  for(let i=0;i<this.lines.length;i++){
   const [a,b,auto]=this.lines[i],lit=near.has(a.id)&&near.has(b.id)
   if(!lit&&(i%stride||s.mode===1&&a.cluster!==b.cluster))continue
   c.globalAlpha=lit?.82:selected?.022:auto?.105:.23;c.strokeStyle=lit?'#d6dfff':a.color
   c.beginPath();c.moveTo(a.X,a.Y);c.lineTo(b.X,b.Y);c.stroke()
  }
  const labels=[]
  for(const p of this.points){
   const {X:x,Y:y,color}=p,lit=near.has(p.id),focus=selected===p.id
   if(x<0||x>W||y<0||y>D)continue
   const r=p.size*p.k*(preview?.72:1)*(lit?1.5:1),opacity=selected&&!lit?.19:1
   if(!low&&(this.points.length<700||lit||r>4))glow(x,y,r*5,color,.55*opacity)
   c.globalAlpha=opacity;c.fillStyle=color;c.strokeStyle=color
   c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
   if(p.type==='Событие'||p.type==='Персонаж'||p.npc){c.beginPath();c.moveTo(x-r*2,y);c.lineTo(x+r*2,y);c.moveTo(x,y-r*2);c.lineTo(x,y+r*2);c.stroke()}
   if(focus||p.type==='Сессия'||p.arc){c.beginPath();c.arc(x,y,r+4,0,TAU);c.stroke()}
   c.fillStyle='#fff';c.beginPath();c.arc(x,y,r*.51,0,TAU);c.fill()
   if(!preview&&(lit||!selected&&s.mode!==1))labels.push(p)
  }
  c.globalAlpha=1
  if(preview)return
  const used=[]
  const caption=(p,text,color)=>{
   const x=p.X+8,y=p.Y+4,w=c.measureText(text).width+10
   if(x+w>W||y<12||y>D-12||used.some(b=>Math.abs(y-b.y)<20&&x<b.x+b.w&&x+w>b.x))return
   used.push({x,y,w});c.fillStyle='#0b1022cd';c.fillRect(x-4,y-13,w,18);c.fillStyle=color;c.fillText(text,x,y)
  }
  c.font='600 12px Segoe UI'
  if(s.mode===1&&!selected)for(const g of this.centers)caption(g,g.name,g.color)
  c.font='12px Segoe UI'
  for(const p of labels.sort((a,b)=>Number(b.id===selected)-Number(a.id===selected)||index.adj.get(b.id).length-index.adj.get(a.id).length)){
   if(used.length>=(low||W<600?9:19))break
   caption(p,p.name.slice(0,37),'#ecedff')
  }
  if(W>580){
   c.fillStyle='#101429cc';c.fillRect(16,D-104,128,86)
   for(const p of this.points){c.fillStyle=p.color;c.fillRect(80+p.x*39,D-61+p.y*34,2,2)}
   c.save();c.beginPath();c.rect(16,D-104,128,86);c.clip();c.strokeStyle='#d9d4ff';c.strokeRect(80+cam.x*39-53/cam.zoom,D-61+cam.y*34-36/cam.zoom,106/cam.zoom,72/cam.zoom);c.restore()
  }
 }
 render(){
  const {index,preview,app}=this.props,s=this.state
  const all=index.nodes.filter(n=>!n.ends)
  const dates=[...new Set(all.map(n=>n.date).filter(Number.isFinite))].sort((a,b)=>a-b)
  this.groups=[...new Set(all.map(n=>n.cluster))]
  this.filtered=all.filter(n=>!s.hidden.includes(n.cluster)&&(!s.important||index.adj.get(n.id).length>=2)&&(s.until===''||Number.isFinite(n.date)&&n.date<=+s.until))
  const canMove=!preview&&!app.state.safe&&s.mode<4
  const stage=H('div',{className:'sky-stage',ref:this.setHost,onContextMenu:e=>e.preventDefault()},s.mode<4&&H('canvas',{ref:this.setCanvas,'aria-label':'Пространство знаний'}),
   !preview&&H('div',{className:'sky-tip',hidden:true,ref:t=>this.tip=t}),
   !preview&&s.mode<4&&H('div',{className:'sky-dock'},btn('−',()=>this.zoom(.78)),btn('+',()=>this.zoom(1.28)),btn(ic('maximize'),()=>this.reset(),'',{title:'Вписать'}),btn(ic('orbit'),()=>{if(this.props.selected)this.focus(this.props.selected);else this.reset()},'',{title:'Центрировать'})),
   !preview&&s.mode>=4&&H('div',{className:'fx-scroll'},s.mode===4?this.groups.map(g=>H('details',{key:g,open:true},H('summary',null,g),this.filtered.filter(n=>n.cluster===g).map(n=>btn(n.name,()=>S.inspect(app,n.id))))):H('div',{className:'fx-grid'},this.filtered.map(n=>S.card(app,n)))),
   !preview&&!this.filtered.length&&H('p',{className:'sky-empty'},'Нет объектов для показа'))
  if(preview)return stage
  return H('section',{className:'fx-stack sky'},
   H('div',{className:'sky-tools fx-row'},
    field('Вид',s.mode,modes.map((m,i)=>[i,m]),v=>this.reset(+v)),
    canMove&&H('div',{className:'sky-move'},
     btn('Камера',()=>this.setState({move:false}),!s.move?'chosen':'',{'aria-pressed':!s.move}),
     btn('Двигать точки',()=>this.setState({move:true}),s.move?'chosen':'',{'aria-pressed':s.move})),
    canMove&&s.move&&H('div',{className:'sky-move'},
     btn('↶',()=>this.history(false),'',{disabled:!this.undo.length,title:'Отменить перемещение'}),
     btn('↷',()=>this.history(true),'',{disabled:!this.redo.length,title:'Повторить перемещение'}),
     btn('Авто',()=>this.commit({}),'',{disabled:!Object.keys(this.positions()).length,title:'Вернуть автоматическую раскладку'})),
    H('input',{value:s.query,placeholder:'Найти объект',onChange:e=>this.setState({query:e.target.value,controls:false}),onKeyDown:e=>{if(e.key==='Enter'&&this.hits.length)this.focus(this.hits[0].id)}}),
    btn(ic('sliders-horizontal'),()=>this.setState({controls:!s.controls,query:''}),s.controls?'chosen':'',{title:'Параметры графа'}),
    btn(ic('maximize'),()=>document.fullscreenElement?document.exitFullscreen():document.querySelector('.workspace').requestFullscreen().catch(()=>app.setState({zen:true})),'',{title:'Полный экран'}),
    H('small',null,'Объекты · '+this.filtered.length)),
   s.query&&H('div',{className:'sky-settings'},(this.hits=S.search(index,s.query).filter(n=>this.filtered.includes(n)).slice(0,12)).map(n=>btn(n.name,()=>this.focus(n.id))),!this.hits.length&&'Нет совпадений'),
   s.controls&&H('div',{className:'sky-settings'},
    H('label',null,'Глубина ',field('Глубина',s.depth,[1,2,3,4].map(v=>[v,v]),v=>this.setState({depth:+v}))),
    H('label',null,'Разброс ',H('input',{type:'range',min:55,max:175,value:s.density,onChange:e=>this.setState({density:+e.target.value})})),
    field('Качество',s.quality,[['high','Полное свечение'],['low','Экономный режим']],quality=>{S.save('quality',quality);this.setState({quality})}),
    dates.length>0&&field('События до даты',s.until,[['','Все даты'],...dates.map(v=>[v,'До '+app.dateLabel(all.find(n=>n.date===v).e)])],until=>{clearInterval(this.playback);this.setState({until,playing:false})}),
    ...[['animate','Плавная камера'],['important','От двух связей']].map(([k,l])=>H('label',null,H('input',{type:'checkbox',checked:s[k],onChange:()=>{if(k==='animate')S.save('motion',!s[k]);this.setState({[k]:!s[k]})}}),l)),
    H('h4',null,'Скопления'),this.groups.map((g,i)=>H('label',{key:g},H('input',{type:'checkbox',checked:!s.hidden.includes(g),onChange:e=>this.setState({hidden:e.target.checked?s.hidden.filter(x=>x!==g):[...s.hidden,g]})}),H('span',{style:{color:colors[i%colors.length]}},'● '),g))),
   stage,dates.length>1&&s.until!==''&&H('div',{className:'fx-row fx-sub'},
    btn(s.playing?'Пауза':'По времени',()=>{
     clearInterval(this.playback)
     if(s.playing)return this.setState({playing:false})
     let i=dates.indexOf(+s.until)
     if(i===dates.length-1)i=0
     this.setState({playing:true,until:String(dates[i]),controls:false})
     this.playback=setInterval(()=>{
      if(++i>=dates.length){clearInterval(this.playback);this.setState({playing:false});return}
      this.setState({until:String(dates[i])})
     },950)
    },'',{disabled:!s.animate&&!s.playing}),
    H('input',{type:'range',min:0,max:dates.length-1,value:dates.indexOf(+s.until),'aria-label':'События до даты',onChange:e=>this.setState({until:String(dates[e.target.value])})}),
    H('small',null,app.dateLabel(all.find(n=>n.date===+s.until)?.e||{})),
    btn('Все даты',()=>{clearInterval(this.playback);this.setState({until:'',playing:false})})),
   s.mode<4&&H('small',{className:'sky-hint'},s.move?'Перетащите звезду · Фон управляет камерой · Ctrl+Z отменяет сдвиг':s.mode===3?'Перетаскивание — сдвиг · Колесо — масштаб':'Вращайте мышью · Shift — сдвиг · Колесо — масштаб · Выберите звезду'))
 }
}
})()
