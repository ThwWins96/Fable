(()=>{'use strict';
const layouts=[['horizontal','Ветвление слева направо'],['vertical','Дерево сверху вниз'],['grid','Ровная сетка'],['radial','Круг вокруг центра'],['groups','Группы по типам'],['snake','Последовательность змейкой']];
const text=x=>String(x??'');
function arrange(nodes,edges,mode='horizontal',opt={}){
 const W=opt.width||176,H=opt.height||76,dx=W+64,dy=H+52,margin=55;
 const ids=new Set(nodes.map(n=>n.id)),out=new Map(nodes.map(n=>[n.id,[]])),incoming=new Map(nodes.map(n=>[n.id,0])),positions=new Map();
 for(const e of edges){const a=e.source??e.from,b=e.target??e.to;if(a===b||!ids.has(a)||!ids.has(b))continue;out.get(a).push(b);incoming.set(b,incoming.get(b)+1);}
 const order=nodes.slice(),put=(n,x,y)=>positions.set(n.id,{x:Math.round(x+margin),y:Math.round(y+margin)});
 if(!order.length)return positions;
 const byId=new Map(order.map(n=>[n.id,n]));
 const rank=new Map(),sequence=[],queue=[];
 const walk=start=>{rank.set(start,0);queue.push(start);for(let i=0;i<queue.length;i++){const id=queue[i];sequence.push(byId.get(id));for(const b of out.get(id)||[])if(!rank.has(b)){rank.set(b,rank.get(id)+1);queue.push(b);}}queue.length=0;};
 for(const n of order)if(incoming.get(n.id)===0&&!rank.has(n.id))walk(n.id);
 for(const n of order)if(!rank.has(n.id))walk(n.id);
 if(mode==='horizontal'||mode==='vertical'){
  const layers=new Map();for(const n of sequence){const l=rank.get(n.id);if(!layers.has(l))layers.set(l,[]);layers.get(l).push(n);}
  const max=Math.max(...Array.from(layers.values(),a=>a.length));
  for(const [l,layer] of layers)layer.forEach((n,i)=>mode==='horizontal'?put(n,l*dx,(i+(max-layer.length)/2)*dy):put(n,(i+(max-layer.length)/2)*dx,l*dy));
 }else if(mode==='radial'){
  const root=byId.get(opt.focus)||order.reduce((a,b)=>(out.get(b.id).length+incoming.get(b.id))>(out.get(a.id).length+incoming.get(a.id))?b:a);
  const rest=sequence.filter(n=>n.id!==root.id),step=Math.hypot(W,H)+70,rings=[];let left=rest.length,level=1;
  while(left){const radius=step*level,capacity=Math.max(1,Math.floor(Math.PI/Math.asin(Math.min(1,step/(2*radius))))),count=Math.min(left,capacity);rings.push({radius,count});left-=count;level++;}
  const center=(rings.at(-1)?.radius||0)+W;put(root,center-W/2,center-H/2);let index=0;
  for(const ring of rings){for(let i=0;i<ring.count;i++){const a=-Math.PI/2+i*2*Math.PI/ring.count;put(rest[index++],center+Math.cos(a)*ring.radius-W/2,center+Math.sin(a)*ring.radius-H/2);}}
 }else if(mode==='groups'){
  const groups=new Map();for(const n of order){const k=text(n.arc||n.kind||n.type||'Другое');if(!groups.has(k))groups.set(k,[]);groups.get(k).push(n);}
  let y=0;for(const group of groups.values()){const cols=Math.max(1,Math.min(5,Math.ceil(Math.sqrt(group.length))));group.forEach((n,i)=>put(n,(i%cols)*dx,y+Math.floor(i/cols)*dy));y+=Math.ceil(group.length/cols)*dy+54;}
 }else{
  const list=mode==='snake'?sequence:order,cols=Math.max(1,Math.min(8,Math.ceil(Math.sqrt(list.length*1.35))));
  list.forEach((n,i)=>{const row=Math.floor(i/cols),col=i%cols;put(n,(mode==='snake'&&row%2?cols-col-1:col)*dx,row*dy);});
 }
 return positions;
}
function route(a,b,W,H,straight=false){
 const dx=b.x-a.x,dy=b.y-a.y,vertical=Math.abs(dy)/(H+25)>Math.abs(dx)/(W+25);
 let x,y,X,Y,c1x,c1y,c2x,c2y;
 if(vertical){const sign=dy>=0?1:-1;x=a.x+W/2;y=a.y+(sign>0?H:0);X=b.x+W/2;Y=b.y+(sign>0?0:H);const d=Math.max(28,Math.abs(Y-y)*.48);c1x=x;c1y=y+sign*d;c2x=X;c2y=Y-sign*d;}
 else{const sign=dx>=0?1:-1;x=a.x+(sign>0?W:0);y=a.y+H/2;X=b.x+(sign>0?0:W);Y=b.y+H/2;const d=Math.max(28,Math.abs(X-x)*.48);c1x=x+sign*d;c1y=y;c2x=X-sign*d;c2y=Y;}
 return {path:straight?'M'+x+' '+y+' L'+X+' '+Y:'M'+x+' '+y+' C'+c1x+' '+c1y+' '+c2x+' '+c2y+' '+X+' '+Y,mx:(x+X)/2,my:(y+Y)/2};
}
function index(world,entities,safe){
 const by=new Map(entities.map(e=>[e.id,e])),names=new Map(),ambiguous=new Set(),links=new Map(entities.map(e=>[e.id,[]])),seen=new Set();
 for(const e of entities){const k=text(e.name).trim().toLocaleLowerCase('ru');if(names.has(k))ambiguous.add(k);else names.set(k,e.id);}
 const resolve=n=>by.has(n)?n:ambiguous.has(text(n).trim().toLocaleLowerCase('ru'))?undefined:names.get(text(n).trim().toLocaleLowerCase('ru'));
 const add=(a,b,label,both=false,source='')=>{if(a===b||!by.has(a)||!by.has(b))return;const k=[a,b,label,both].join('|');if(seen.has(k))return;seen.add(k);links.get(a).push({id:b,label,direction:both?'both':'out',source});links.get(b).push({id:a,label,direction:both?'both':'in',source});};
 for(const e of world.edges||[]){if(safe&&e.type==='secret')continue;add(e.source,e.target,text(e.label||'Связь'),false,'Граф мира');}
 for(const e of entities){const texts=[e.summary,...(e.blocks||[]).filter(b=>b.type!=='image'&&(!safe||b.type!=='secret')).map(b=>b.text)];for(const t of texts)for(const m of text(t).matchAll(/\[\[([^\]]+)\]\]/g)){const b=resolve(m[1].split('|').pop());if(b&&b!==e.id&&!links.get(e.id).some(l=>l.id===b&&(l.direction==='out'||l.direction==='both')))add(e.id,b,'Упоминание',false,'Текст статьи');}}
 const relation=window.FableRelations;for(const r of relation?relation.base(world):[]){if(safe&&!relation.safeRecord(r))continue;const a=resolve(r.from),b=resolve(r.to);if(a&&b)add(a,b,text(r.label||'Отношение'),r.direction==='both','Атлас отношений');}
 for(const list of links.values())list.sort((a,b)=>text(by.get(a.id)?.name).localeCompare(text(by.get(b.id)?.name),'ru')||a.direction.localeCompare(b.direction));
 return {by,links};
}
const H=window.React.createElement,btn=(label,fn,cls='')=>H('button',{type:'button',className:'btn '+(cls||'outline'),onClick:fn},label),plain=s=>text(s).replace(/\[\[([^\]]+)\]\]/g,(_,v)=>v.split('|')[0]).replace(/\s+/g,' ').trim(),arrow=d=>d==='in'?'←':d==='both'?'↔':'→';
class LinkedWiki extends window.React.Component{
 constructor(p){super(p);this.state={focus:'',direction:'all',limit:36,expanded:{}};}
 focus(id){this.setState({focus:id,direction:'all'},()=>this.focusPanel?.scrollIntoView({block:'nearest',behavior:'smooth'}));this.props.onFocus?.(id);}
 render(){const p=this.props,s=this.state,{by,links}=index(p.world,p.entities,p.safe),focus=by.get(s.focus),rows=p.rows.map(r=>r.e).filter(e=>by.has(e.id)),counts=id=>new Set((links.get(id)||[]).map(l=>l.id)).size;
 const chip=(l,k)=>H('button',{key:k,type:'button',className:'lw-chip',title:l.label+' · '+l.source,onClick:()=>this.focus(l.id)},H('span',{className:'lw-arrow'},arrow(l.direction)),H('span',null,by.get(l.id).name),H('small',null,l.label));
 const card=e=>{const ls=links.get(e.id)||[],unique=new Map();for(const l of ls){const old=unique.get(l.id);if(!old||old.label==='Упоминание'&&l.label!=='Упоминание')unique.set(l.id,l);}const ns=[...unique.values()],expanded=!!s.expanded[e.id];return H('article',{key:e.id,className:'lw-card'+(s.focus===e.id?' focused':'')},H('div',{className:'lw-card-top'},H('span',{className:'lw-category'},e.fields?.['Категория']||e.kind),H('span',{className:'lw-count'},counts(e.id)+' связ.')),H('button',{type:'button',className:'lw-title',onClick:()=>this.focus(e.id)},e.name),H('p',{className:'lw-summary'},plain(e.summary)||'Описание в статье'),H('div',{className:'lw-links'},ns.slice(0,expanded?ns.length:4).map((l,i)=>chip(l,e.id+'-'+i)),!ns.length&&H('span',{className:'lw-empty'},'Связи пока не указаны')),ns.length>4&&btn(expanded?'Свернуть':'Ещё '+(ns.length-4),()=>this.setState(t=>({expanded:{...t.expanded,[e.id]:!expanded}})),'subtle'),H('div',{className:'lw-card-foot'},btn('Открыть статью',()=>p.onOpen(e.id)),!p.safe&&p.onNPC&&window.FableNPC&&(()=>{const n=window.FableNPC.lookup(window.FableNPC.base(p.world),e.id)||window.FableNPC.lookup(window.FableNPC.base(p.world),e.name);return n?btn('Статблок NPC',()=>p.onNPC(n.id),'subtle'):null;})(),btn('Схема связей',()=>this.focus(e.id),'subtle')));};
 const all=focus?(links.get(focus.id)||[]):[],filtered=all.filter(l=>s.direction==='all'||l.direction===s.direction||l.direction==='both');
 const neighborGroup=(title,list)=>H('section',{className:'lw-neighbors'},H('h3',null,title+' · '+list.length),list.length?list.map((l,i)=>chip(l,title+'-'+i)):H('span',{className:'lw-empty'},'Нет связей'));
 return H('div',{className:'lw-view'},H('div',{className:'lw-note'},'Карточки используют существующие статьи, связи мира и ссылки внутри текста. Нажмите связанную статью, чтобы открыть её окружение.'),focus&&H('div',{className:'lw-focus',ref:el=>this.focusPanel=el},H('div',{className:'lw-focus-head'},H('div',null,H('small',null,'СВЯЗИ СТАТЬИ'),H('h2',null,focus.name),H('p',null,counts(focus.id)+' связанных статей')),H('div',{className:'lw-actions'},btn('Открыть документ',()=>p.onOpen(focus.id),'primary'),btn('Закрыть схему',()=>this.setState({focus:''})))),H('div',{className:'lw-actions'},[['all','Все'],['in','Входящие'],['out','Исходящие']].map(([v,l])=>H('button',{key:v,className:'btn '+(s.direction===v?'primary':'outline'),onClick:()=>this.setState({direction:v})},l))),H('div',{className:'lw-network'},neighborGroup('Входящие',filtered.filter(l=>l.direction==='in')),H('div',{className:'lw-center'},H('strong',null,focus.name),H('small',null,focus.kind),H('p',null,plain(focus.summary).slice(0,180))),neighborGroup('Исходящие и взаимные',filtered.filter(l=>l.direction!=='in')))),H('div',{className:'lw-list-head'},H('h3',null,'Карточки · '+rows.length),H('small',null,'Показано '+Math.min(s.limit,rows.length))),H('div',{className:'lw-grid'},rows.slice(0,s.limit).map(card)),!rows.length&&H('p',{className:'lw-empty'},'Нет подходящих статей'),rows.length>s.limit&&btn('Показать ещё '+Math.min(36,rows.length-s.limit),()=>this.setState({limit:s.limit+36}))); }
}
window.FableViews={layouts,arrange,route,index,LinkedWiki};
})();