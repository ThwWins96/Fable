(() => {
'use strict';
const app=window.FableSessionBoard={};
const KEY='tarrus.session-board.v1', FORMAT='tarrus-sessions-v1', W=250, H=144, LIMIT=20000;
const types={start:'Начало',scene:'Сцена',choice:'Выбор',npc:'NPC',location:'Локация',encounter:'Столкновение',clue:'Улика',note:'Заметка',end:'Финал'};
const statuses={draft:'Черновик',ready:'Готово',active:'В процессе',done:'Пройдено',skipped:'Пропущено'};
const uid=()=>globalThis.crypto?.randomUUID?.()||'n-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const str=(x,n=30000)=>typeof x==='string'?x.slice(0,n):'';
const num=(x,def,min,max)=>typeof x==='number'&&Number.isFinite(x)?Math.min(max,Math.max(min,x)):def;
const opts=(obj,val)=>Object.entries(obj).map(([k,v])=>'<option value="'+esc(k)+'"'+(k===val?' selected':'')+'>'+esc(v)+'</option>').join('');
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const clone=x=>JSON.parse(JSON.stringify(x));

const storageKey=world=>!world||world==='tarrus-canon-v1'?KEY:'fable.board.'+world;
const journalKeys=['participants','locations','npcs','terms','documents','tasks','events','decisions','effects','recap','threads','feedback','notes','source'];
const journal=j=>({...Object.fromEntries(journalKeys.map(k=>[k,str(j?.[k])])),finished:j?.finished===true,pins:Array.isArray(j?.pins)?j.pins.filter(x=>typeof x==='string').slice(0,200):[]});
function normalize(data){
 if(!data||data.format!==FORMAT||!Array.isArray(data.sessions)||data.sessions.length>100)throw Error('Неверный формат: ожидается tarrus-sessions-v1 (до 100 сессий).');
 const sessionIds=new Set();
 const sessions=data.sessions.map(s=>{
  if(!s||typeof s!=='object'||!Array.isArray(s.nodes)||!Array.isArray(s.edges)||s.nodes.length>500||s.edges.length>2000)throw Error('Неверная структура сессии или превышен предел блоков/связей.');
  const ids=new Map(), used=new Set();
  const nodes=s.nodes.map(n=>{
   if(!n||typeof n.id!=='string'||!n.id||ids.has(n.id))throw Error('Блоки должны иметь уникальные идентификаторы.');
   const id=/^[a-zA-Z0-9_-]{1,140}$/.test(n.id)?n.id:uid();ids.set(n.id,id);
   return {id,title:str(n.title,160)||'Новый блок',type:own(types,n.type)?n.type:'scene',status:own(statuses,n.status)?n.status:'draft',text:str(n.text),notes:str(n.notes),x:num(n.x,100,-LIMIT,LIMIT),y:num(n.y,100,-LIMIT,LIMIT)};
  });
  const edges=[];
  for(const e of s.edges){
   if(!e||!ids.has(e.from)||!ids.has(e.to)||e.from===e.to)throw Error('Связь ссылается на отсутствующий блок или на себя.');
   const from=ids.get(e.from),to=ids.get(e.to), label=str(e.label,160),pair=from+'|'+to+'|'+label;
   if(used.has(pair))continue;used.add(pair);
   const edgeId=/^[a-zA-Z0-9_-]{1,140}$/.test(e.id||'')&&!edges.some(edge=>edge.id===e.id)?e.id:uid();
    edges.push({id:edgeId,from,to,label,notes:str(e.notes)});
  }
  let id=typeof s.id==='string'&&/^[a-zA-Z0-9_-]{1,100}$/.test(s.id)&&!sessionIds.has(s.id)?s.id:uid();sessionIds.add(id);
  return {id,journal:journal(s.journal),current:ids.get(s.current)||'',title:str(s.title,160)||'Новая сессия',description:str(s.description),notes:str(s.notes),nodes,edges,view:{x:num(s.view?.x,60,-100000,100000),y:num(s.view?.y,60,-100000,100000),z:num(s.view?.z,1,.12,2.5)}};
 });
 return {format:FORMAT,sessions,last:str(data.last,500),activeId:sessions.some(s=>s.id===data.activeId)?data.activeId:sessions[0]?.id||null};
}
function blank(title='Новая сессия'){return{id:uid(),title,journal:journal(),description:'',notes:'',nodes:[],edges:[],view:{x:60,y:60,z:1}}}
function load(world){
 try{const raw=localStorage.getItem(storageKey(world));if(!raw)return{format:FORMAT,sessions:[],activeId:null};return normalize(JSON.parse(raw));}
 catch(e){return{format:FORMAT,sessions:[],activeId:null,loadError:'Не удалось прочитать сохранение. Импортируйте резервную копию; старое сохранение не перезаписано.'}}
}
app.normalize=normalize;app.key=storageKey;app.read=load;
let destroy=()=>{},resume=null;
app.disposeSessions=()=>destroy();
app.renderSessions=(root,options={})=>{
 destroy();
 let state=load(options.worldId), selected=null, edgeId=null, connectFrom=null, query='', history=[], future=[], mode='board', dirty=false, storageBlocked=!!state.loadError;
 if(!state.activeId)state.activeId=state.sessions[0]?.id||null;
 const current=()=>state.sessions.find(s=>s.id===state.activeId);
 if(options.focus&&state.sessions.some(s=>s.id===options.focus.sid)){state.activeId=options.focus.sid;selected=options.focus.nid||null;options.onFocused?.();}else if(current()?.current)selected=current().current;
 if(resume&&current()?.id===resume.session){selected=current().nodes[resume.index]?.id||null;}resume=null;
 const getNode=id=>current()?.nodes.find(n=>n.id===id);
 const getEdge=id=>current()?.edges.find(e=>e.id===id);
 const controller=new AbortController(), signal=controller.signal;
 const listen=(el,name,fn,options={})=>el.addEventListener(name,fn,{...options,signal});
 root.innerHTML='<section class="sb" aria-label="Редактор сессий"><header class="sb-head"><div><div class="sb-kicker">FABLE / ИНСТРУМЕНТ МАСТЕРА</div><h1>Сессии</h1><p>Свободная доска сцен, решений и сюжетных переходов.</p></div><div class="sb-head-actions"><button type="button" data-act="inspect">Инспектор</button><button type="button" data-act="import">Импорт JSON</button><button type="button" data-act="exportAll">Резервная копия</button><span class="sb-save" role="status" id="sb-save"></span></div></header><div class="sb-warning">Локальная мастерская: данные хранятся в этом браузере, не в GitHub и не в облаке. Это не парольная защита — не пользуйтесь общим профилем браузера для закрытых заметок. Регулярно сохраняйте резервную копию.</div><div class="sb-shell"><aside class="sb-sidebar"><div class="sb-panel-heading"><h2>Сессии</h2><button type="button" class="sb-primary" data-act="newSession" aria-label="Создать сессию">＋</button></div><div id="sb-sessions"></div><div class="sb-session-tools"><button type="button" data-act="sessionUp" title="Переместить сессию вверх">↑</button><button type="button" data-act="sessionDown" title="Переместить сессию вниз">↓</button><button type="button" data-act="duplicateSession">Копия</button><button type="button" data-act="exportSession">Экспорт</button><button type="button" data-act="deleteSession" class="sb-danger">Удалить</button></div><div class="sb-panel-heading"><h2>Блоки</h2><span id="sb-count"></span></div><input id="sb-search" placeholder="Поиск по блокам" aria-label="Поиск по блокам"><div id="sb-outline"></div></aside><div class="sb-center"><div class="sb-titlebar"><input id="sb-title" aria-label="Название текущей сессии" placeholder="Название сессии" maxlength="160"><div id="sb-meta"></div></div><div class="sb-toolbar"><select id="sb-type" aria-label="Тип нового блока">'+opts(types,'scene')+'</select><button type="button" class="sb-primary" data-act="add">＋ Блок</button><button type="button" data-act="connect" id="sb-connect">↗ Связь</button><button type="button" data-act="undo" title="Отменить (Ctrl+Z)">↶</button><button type="button" data-act="redo" title="Повторить">↷</button><select id="sb-layout" aria-label="Вариант расположения блоков">'+window.FableViews.layouts.map(([v,n])=>'<option value="'+esc(v)+'">'+esc(n)+'</option>').join('')+'</select><button type="button" data-act="layout">Упорядочить</button><button type="button" data-act="fit">Вписать</button><button type="button" data-act="toggleMode" id="sb-mode">Список</button></div><div class="sb-canvas" id="sb-canvas" tabindex="0" aria-label="Сюжетная доска. Перетаскивайте заголовки блоков, свободную область — для перемещения камеры."><div id="sb-world" class="sb-world"><svg id="sb-lines" class="sb-lines" xmlns="http://www.w3.org/2000/svg" aria-label="Связи блоков"><defs><marker id="sb-arrow" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto" markerUnits="userSpaceOnUse"><path d="M0 0L8 4L0 8Z" fill="currentColor"/></marker></defs><g id="sb-edges"></g></svg><div id="sb-nodes"></div></div><div class="sb-empty" id="sb-empty"><strong>Начните с первого блока</strong><p>Создайте сцену или импортируйте готовую сессию.</p></div><div class="sb-zoom"><button type="button" data-act="zoomOut" aria-label="Уменьшить">−</button><output id="sb-zoom">100%</output><button type="button" data-act="zoomIn" aria-label="Увеличить">＋</button></div></div><div id="sb-list" class="sb-list" hidden></div><div class="sb-footer" id="sb-hint">Перетаскивайте блоки за заголовок · Пустое поле — перемещение · Колесо — масштаб · ↗ — связь</div></div><aside class="sb-inspector"><div class="sb-panel-heading"><h2>Свойства</h2><button type="button" data-act="sessionInfo">Сессия</button></div><div id="sb-inspector"></div></aside></div><input hidden type="file" id="sb-file" accept=".json,application/json"></section>';
 const $=id=>root.querySelector('#sb-'+id);
 const board=$('canvas'),world=$('world'),nodeLayer=$('nodes'),edgeLayer=$('edges');
 function info(msg){$('save').textContent=msg;}
 function save(){
  if(storageBlocked){info('Старое сохранение защищено. Экспортируйте новый план.');return;}
  try{if(selected&&getNode(selected)){current().current=selected;state.last=FableStudio.sceneId(current().id,selected);}
   localStorage.setItem(storageKey(options.worldId),JSON.stringify(state));dirty=false;info('Сохранено в браузере');}
  catch(e){dirty=true;info('Не сохранено — экспортируйте JSON');}
 }
 function snapshot(){history.push(clone(state));if(history.length>60)history.shift();future=[];dirty=true;}
 function undo(redo=false){const from=redo?future:history,to=redo?history:future;if(!from.length)return;to.push(clone(state));state=from.pop();selected=edgeId=connectFrom=null;render();save();}
 function change(fn){snapshot();fn();render();save();}
 function setView(){const s=current();if(!s)return;const {x,y,z}=s.view;world.style.transform='translate('+x+'px,'+y+'px) scale('+z+')';board.style.backgroundSize=(24*z)+'px '+(24*z)+'px';board.style.backgroundPosition=x+'px '+y+'px';$('zoom').textContent=Math.round(z*100)+'%';}
 function zoom(f,cx=board.clientWidth/2,cy=board.clientHeight/2){const s=current();if(!s)return;const v=s.view,n=num(v.z*f,1,.12,2.5);v.x=cx-(cx-v.x)*n/v.z;v.y=cy-(cy-v.y)*n/v.z;v.z=n;setView();save();}
 function fit(){const s=current();if(!s||!s.nodes.length)return;const minX=Math.min(...s.nodes.map(n=>n.x)),minY=Math.min(...s.nodes.map(n=>n.y)),maxX=Math.max(...s.nodes.map(n=>n.x+W)),maxY=Math.max(...s.nodes.map(n=>n.y+H));const z=Math.max(.12,Math.min(1.2,(board.clientWidth-70)/Math.max(1,maxX-minX),(board.clientHeight-70)/Math.max(1,maxY-minY)));s.view={z,x:(board.clientWidth-(maxX-minX)*z)/2-minX*z,y:(board.clientHeight-(maxY-minY)*z)/2-minY*z};setView();save();}
 function center(id){const s=current(),n=getNode(id);if(!s||!n)return;s.view.x=board.clientWidth/2-(n.x+W/2)*s.view.z;s.view.y=board.clientHeight/2-(n.y+H/2)*s.view.z;setView();save();}
 function drawEdges(){
  const s=current();if(!s){edgeLayer.innerHTML='';return;}
  const map=new Map(s.nodes.map(n=>[n.id,n]));
  edgeLayer.innerHTML=s.edges.map(e=>{
   const a=map.get(e.from),b=map.get(e.to);if(!a||!b)return '';
   const {path,mx,my}=window.FableViews.route(a,b,W,H);
   return '<g class="sb-edge'+(edgeId===e.id?' selected':'')+'" data-edge="'+esc(e.id)+'"><path class="sb-edge-hit" d="'+path+'"/><path class="sb-edge-path" d="'+path+'" marker-end="url(#sb-arrow)"/>'+(e.label?'<text x="'+mx+'" y="'+(my-10)+'" text-anchor="middle">'+esc(e.label.length>32?e.label.slice(0,30)+'…':e.label)+'</text>':'')+'</g>';
  }).join('');
 }
 function matches(n){return !query||[n.title,n.text,n.notes,types[n.type]].join(' ').toLocaleLowerCase('ru').includes(query.toLocaleLowerCase('ru'));}
 function drawNodes(){
  const s=current();
  nodeLayer.innerHTML=(s?.nodes||[]).map(n=>'<article class="sb-node sb-t-'+esc(n.type)+(n.id===selected?' selected':'')+(n.id===connectFrom?' connecting':'')+(!matches(n)?' dim':'')+'" data-node="'+esc(n.id)+'" style="left:'+n.x+'px;top:'+n.y+'px"><button class="sb-node-head" type="button" data-pick="'+esc(n.id)+'" title="Выбрать; перетаскивайте за заголовок"><span>'+esc(types[n.type])+'</span><strong>'+esc(n.title)+'</strong></button><div class="sb-node-body">'+esc(n.text||n.notes||'Добавьте описание в свойствах.')+'</div><footer><small>'+esc(statuses[n.status])+'</small><button type="button" class="sb-port" data-port="'+esc(n.id)+'" title="Начать связь" aria-label="Связать блок '+esc(n.title)+'">↗</button></footer></article>').join('');
  $('empty').hidden=!!s?.nodes.length;
  drawEdges();
 }
 function renderSide(){
  const s=current();
  $('sessions').innerHTML=state.sessions.map((a,i)=>'<button type="button" class="sb-session'+(a.id===state.activeId?' selected':'')+'" data-session="'+esc(a.id)+'"><span class="sb-number">'+String(i+1).padStart(2,'0')+'</span><span><strong>'+esc(a.title)+'</strong><small>'+a.nodes.length+' блоков · '+a.edges.length+' связей</small></span></button>').join('')||'<p class="sb-muted">Нет сессий</p>';
  $('count').textContent=String(s?.nodes.length||0);
  $('outline').innerHTML=(s?.nodes||[]).filter(matches).map(n=>'<button type="button" class="sb-outline-item'+(selected===n.id?' selected':'')+'" data-jump="'+esc(n.id)+'"><span class="sb-dot sb-t-'+n.type+'"></span><span>'+esc(n.title)+'</span><small>'+esc(statuses[n.status])+'</small></button>').join('')||'<p class="sb-muted">Нет блоков</p>';
  $('meta').textContent=s?s.nodes.length+' блоков · '+s.edges.length+' связей · '+s.nodes.filter(n=>n.status==='done').length+' пройдено':'Нет активной сессии';
 }
 function renderList(){
  const s=current();
  $('list').innerHTML=(s?.nodes||[]).filter(matches).map(n=>'<button type="button" data-jump="'+esc(n.id)+'" class="sb-list-item'+(selected===n.id?' selected':'')+'"><span class="sb-dot sb-t-'+n.type+'"></span><div><strong>'+esc(n.title)+'</strong><small>'+esc(types[n.type])+' · '+esc(statuses[n.status])+'</small><p>'+esc(n.text.slice(0,240))+'</p><small>Переходы: '+esc(s.edges.filter(e=>e.from===n.id).map(e=>getNode(e.to)?.title||'').join(' · ')||'нет')+'</small></div></button>').join('')||'<p class="sb-muted">Блоков пока нет.</p>';
 }
 const field=(label,key,value,textarea=false)=>'<label class="sb-field">'+label+(textarea?'<textarea data-field="'+key+'" rows="5">'+esc(value)+'</textarea>':'<input maxlength="160" data-field="'+key+'" value="'+esc(value)+'">')+'</label>';
 function inspector(){
  const s=current(),n=getNode(selected),e=getEdge(edgeId),el=$('inspector');if(!s){el.innerHTML='<p class="sb-muted">Создайте сессию.</p>';return;}
  if(e){el.innerHTML='<div class="sb-kicker">ПЕРЕХОД</div><p class="sb-route">'+esc(getNode(e.from)?.title)+' → '+esc(getNode(e.to)?.title)+'</p>'+field('Условие / название ветки','label',e.label)+field('Заметки к переходу','notes',e.notes,true)+'<button type="button" class="sb-danger" data-act="deleteEdge">Удалить связь</button>';return;}
  if(!n){el.innerHTML='<div class="sb-kicker">ПЛАН СЕССИИ</div>'+field('Краткое описание','description',s.description,true)+field('Общие заметки мастера','notes',s.notes,true)+'<p class="sb-muted">Выберите блок или линию на доске, чтобы редактировать их свойства.</p>';return;}
  const links=s.edges.filter(e=>e.from===n.id||e.to===n.id);const npcs=window.FableNPC?window.FableNPC.mentions(options.npcRecords||[],[n.title,n.text,n.notes].join(' ')):[];
  el.innerHTML='<div class="sb-kicker">БЛОК / '+esc(types[n.type])+'</div>'+field('Название','title',n.title)+'<label class="sb-field">Тип<select data-field="type">'+opts(types,n.type)+'</select></label><label class="sb-field">Статус<select data-field="status">'+opts(statuses,n.status)+'</select></label>'+field('Текст сцены / описание','text',n.text,true)+field('Заметки мастера','notes',n.notes,true)+'<div class="sb-inspector-actions"><button type="button" data-act="connect">＋ Исходящая связь</button><button type="button" data-act="copyNode">Копия</button><button type="button" data-act="deleteNode" class="sb-danger">Удалить блок</button></div>'+(npcs.length?'<div class="npc-mention-box"><small>NPC в сцене</small>'+npcs.map(n=>'<button type="button" data-npc="'+esc(n.id)+'">'+esc(n.name)+' ↗</button>').join('')+'</div>':'')+'<h3>Связи</h3><div class="sb-connections">'+links.map(e=>'<button type="button" data-edit-edge="'+esc(e.id)+'">'+(e.from===n.id?'→ ':'← ')+esc(getNode(e.from===n.id?e.to:e.from)?.title||'')+'<small>'+esc(e.label||'Без условия')+'</small></button>').join('')+'</div><label class="sb-field">Добавить переход к<select id="sb-target"><option value="">Выберите блок</option>'+s.nodes.filter(x=>x.id!==n.id).map(x=>'<option value="'+esc(x.id)+'">'+esc(x.title)+'</option>').join('')+'</select></label><button type="button" data-act="targetConnect">Соединить</button>';
 }
 function render(){
  const s=current();$('title').value=s?.title||'';$('title').disabled=!s;
  board.hidden=mode==='list';$('list').hidden=mode!=='list';$('mode').textContent=mode==='list'?'Доска':'Список';
  renderSide();drawNodes();renderList();inspector();setView();
  $('connect').classList.toggle('selected',!!connectFrom);
  $('hint').textContent=connectFrom?'Выберите целевой блок. Esc — отменить связь.':'Перетаскивайте заголовок · Пустое поле — камера · Колесо — масштаб · ↗ — связь';
  root.querySelectorAll('[data-act="undo"]').forEach(b=>b.disabled=!history.length);
  root.querySelectorAll('[data-act="redo"]').forEach(b=>b.disabled=!future.length);
 }
 function selectNode(id,jump=false){
  if(connectFrom&&connectFrom!==id){createEdge(connectFrom,id);return;}
  selected=id;edgeId=null;render();save();if(jump&&mode==='board')center(id);
 }
 function createEdge(from,to){
  const s=current();if(!s||!getNode(from)||!getNode(to)||from===to)return;
  const existing=s.edges.find(e=>e.from===from&&e.to===to&&!e.label);
  if(existing){edgeId=existing.id;selected=null;connectFrom=null;render();return;}
  change(()=>{const e={id:uid(),from,to,label:'',notes:''};s.edges.push(e);edgeId=e.id;selected=null;connectFrom=null;});
 }
 function addNode(){
  if(!current()){const s=blank();change(()=>{state.sessions.push(s);state.activeId=s.id;});}
  const s=current(),z=s.view.z, n={id:uid(),title:'Новый блок',type:$('type').value,status:'draft',text:'',notes:'',x:Math.round((board.clientWidth/2-s.view.x)/z-W/2),y:Math.round((board.clientHeight/2-s.view.y)/z-H/2)};
  if(selected&&getNode(selected)){const a=getNode(selected);n.x=a.x+W+100;n.y=a.y;}
  while(s.nodes.some(a=>Math.abs(a.x-n.x)<W&&Math.abs(a.y-n.y)<H))n.y+=H+32;
  n.x=num(n.x,0,-LIMIT,LIMIT);n.y=num(n.y,0,-LIMIT,LIMIT);
  if(s.nodes.length>=500){info('Достигнут предел 500 блоков.');return;}
  change(()=>{s.nodes.push(n);selected=n.id;edgeId=null;});if(mode==='board')center(n.id);$('inspector').querySelector('[data-field="title"]')?.focus();
 }
 function exportJSON(all){
  const s=current();if(!all&&!s)return;const data=all?state:{format:FORMAT,sessions:[s],activeId:s.id};const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=(all?'tarrus-sessions':s.title.replace(/[\\/:*?"<>|]/g,'-'))+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);
 }
 function autoLayout(){
  const s=current();if(!s||!s.nodes.length)return;
  const positions=window.FableViews.arrange(s.nodes,s.edges,$('layout').value,{width:W,height:H,focus:selected});
  change(()=>{for(const n of s.nodes){const p=positions.get(n.id);if(p){n.x=p.x;n.y=p.y;}}});fit();
 }
 function act(a){
  const s=current(),n=getNode(selected),e=getEdge(edgeId);
  if(a==='inspect'&&s){save();options.onInspect?.(n?FableStudio.sceneId(s.id,n.id):'session:'+s.id);}
  if(a==='newSession'){if(state.sessions.length>=100)return info('Достигнут предел 100 сессий.');const fresh=blank('Сессия '+(state.sessions.length+1));change(()=>{state.sessions.push(fresh);state.activeId=fresh.id;selected=edgeId=connectFrom=null;});$('title').focus();$('title').select();}
  if(a==='duplicateSession'&&s){if(state.sessions.length>=100)return info('Достигнут предел 100 сессий.');const copy=clone(s);copy.id=uid();copy.title=(s.title+' — копия').slice(0,160);change(()=>{state.sessions.push(copy);state.activeId=copy.id;selected=edgeId=connectFrom=null;});}
  if(a==='deleteSession'&&s&&confirm('Удалить сессию «'+s.title+'»? Экспортируйте резервную копию при необходимости.'))change(()=>{state.sessions=state.sessions.filter(x=>x.id!==s.id);state.activeId=state.sessions[0]?.id||null;selected=edgeId=connectFrom=null;});
  if(['sessionUp','sessionDown'].includes(a)&&s){const i=state.sessions.indexOf(s),j=i+(a==='sessionUp'?-1:1);if(j>=0&&j<state.sessions.length)change(()=>{[state.sessions[i],state.sessions[j]]=[state.sessions[j],state.sessions[i]];});}
  if(a==='add')addNode();
  if(a==='copyNode'&&n){if(s.nodes.length>=500)return info('Достигнут предел 500 блоков.');change(()=>{const copy={...clone(n),id:uid(),title:(n.title+' — копия').slice(0,160),x:num(n.x+35,0,-LIMIT,LIMIT),y:num(n.y+35,0,-LIMIT,LIMIT)};s.nodes.push(copy);selected=copy.id;});}
  if(a==='deleteNode'&&n&&confirm('Удалить блок и его связи?'))change(()=>{s.nodes=s.nodes.filter(x=>x.id!==n.id);s.edges=s.edges.filter(x=>x.from!==n.id&&x.to!==n.id);selected=connectFrom=null;});
  if(a==='deleteEdge'&&e&&confirm('Удалить переход?'))change(()=>{s.edges=s.edges.filter(x=>x.id!==e.id);edgeId=null;});
  if(a==='connect'){if(connectFrom){connectFrom=null;render();}else if(n){connectFrom=n.id;render();}else{$('hint').textContent='Сначала выберите исходящий блок или нажмите ↗ на его карточке.';}}
  if(a==='targetConnect'&&n&&$('target')?.value)createEdge(n.id,$('target').value);
  if(a==='sessionInfo'){selected=edgeId=connectFrom=null;render();}
  if(a==='layout')autoLayout();
  if(a==='fit')fit();
  if(a==='zoomIn')zoom(1.22);
  if(a==='zoomOut')zoom(1/1.22);
  if(a==='undo')undo();
  if(a==='redo')undo(true);
  if(a==='toggleMode'){mode=mode==='board'?'list':'board';render();}
  if(a==='import')$('file').click();
  if(a==='exportAll')exportJSON(true);
  if(a==='exportSession')exportJSON(false);
 }
 listen(root,'click',ev=>{
  const npc=ev.target.closest('[data-npc]');if(npc){const s=current();resume=s?{session:s.id,index:s.nodes.findIndex(n=>n.id===selected)}:null;save();options.onNPC?.(npc.dataset.npc);return;}
  const target=ev.target.closest('[data-act],[data-session],[data-port],[data-pick],[data-jump],[data-edit-edge],[data-edge]');if(!target||!root.contains(target))return;
  if(target.dataset.act){act(target.dataset.act);return;}
  if(target.dataset.session){state.activeId=target.dataset.session;selected=edgeId=connectFrom=null;render();save();return;}
  if(target.dataset.port){if(connectFrom&&connectFrom!==target.dataset.port){createEdge(connectFrom,target.dataset.port);return;}selected=target.dataset.port;edgeId=null;connectFrom=connectFrom===selected?null:selected;render();return;}
  if(target.dataset.pick){selectNode(target.dataset.pick);return;}
  if(target.dataset.jump){selectNode(target.dataset.jump,true);return;}
  const id=target.dataset.editEdge||target.dataset.edge;
  if(id&&getEdge(id)){edgeId=id;selected=connectFrom=null;render();}
 });
 listen($('search'),'input',()=>{query=$('search').value;renderSide();drawNodes();renderList();});
 let fieldHistory=null;
 listen(root,'focusin',ev=>{if(ev.target.matches('#sb-title,[data-field]'))fieldHistory=clone(state);});
 listen(root,'input',ev=>{
  const target=ev.target,s=current();if(!s)return;
  if(target.id==='sb-title'){s.title=target.value.slice(0,160);renderSide();save();return;}
  if(!target.dataset.field)return;
  const item=getEdge(edgeId)||getNode(selected)||s,key=target.dataset.field;
  if(!own(item,key))return;
  if(key==='type'&&!own(types,target.value)||key==='status'&&!own(statuses,target.value))return;
  item[key]=str(target.value,['title','label'].includes(key)?160:30000);
  renderSide();drawNodes();renderList();save();
 });
 listen(root,'focusout',ev=>{if(ev.target.matches('#sb-title,[data-field]')&&fieldHistory){if(JSON.stringify(fieldHistory)!==JSON.stringify(state)){history.push(fieldHistory);if(history.length>60)history.shift();future=[];root.querySelector('[data-act="undo"]').disabled=false;}fieldHistory=null;}});
 listen($('file'),'change',async()=>{
  const input=$('file'),file=input.files?.[0];input.value='';if(!file)return;
  try{if(file.size>12*1024*1024)throw Error('Файл больше 12 МБ.');const imported=normalize(JSON.parse(await file.text()));if(state.sessions.length+imported.sessions.length>100)throw Error('Слишком много сессий.');
   if(!imported.sessions.length)throw Error('В файле нет сессий.');
   change(()=>{for(const s of imported.sessions){s.id=uid();state.sessions.push(s);}state.activeId=imported.sessions[0].id;selected=edgeId=connectFrom=null;});
   if(mode==='board')fit();info(storageBlocked?'Импортировано, но локальное сохранение защищено. Экспортируйте копию.':'Импортировано: '+imported.sessions.length+' · сохранено');
  }catch(err){info('Ошибка импорта: '+err.message);}
 });
 let drag=null;
 listen(board,'pointerdown',ev=>{
  if(ev.button!==0&&ev.button!==1)return;
  if(ev.target.closest('[data-act],[data-port],[data-edge]'))return;
  const s=current();if(!s)return;
  const head=ev.target.closest('[data-pick]'),n=head&&getNode(head.dataset.pick);
  if(!n&&ev.target.closest('[data-node]'))return;
  drag={pointer:ev.pointerId,x:ev.clientX,y:ev.clientY,kind:n?'node':'pan',id:n?.id,oldX:n?n.x:s.view.x,oldY:n?n.y:s.view.y,moved:false,old:clone(state)};
  if(n&&connectFrom)return drag=null;
  board.setPointerCapture(ev.pointerId);
 });
 listen(board,'pointermove',ev=>{
  if(!drag||ev.pointerId!==drag.pointer)return;const s=current();if(!s)return;
  const dx=ev.clientX-drag.x,dy=ev.clientY-drag.y;
  if(!drag.moved&&Math.hypot(dx,dy)<5)return;
  drag.moved=true;
  if(drag.kind==='pan'){s.view.x=drag.oldX+dx;s.view.y=drag.oldY+dy;setView();}
  else{const n=getNode(drag.id);if(!n)return;n.x=num(drag.oldX+dx/s.view.z,0,-LIMIT,LIMIT);n.y=num(drag.oldY+dy/s.view.z,0,-LIMIT,LIMIT);const el=nodeLayer.querySelector('[data-node="'+n.id+'"]');if(el){el.style.left=n.x+'px';el.style.top=n.y+'px';}drawEdges();}
 });
 const finish=ev=>{
  if(!drag||ev.pointerId!==drag.pointer)return;
  const d=drag;drag=null;
  if(board.hasPointerCapture(ev.pointerId))board.releasePointerCapture(ev.pointerId);
  if(d.kind==='node'){
   if(d.moved){history.push(d.old);if(history.length>60)history.shift();future=[];selected=d.id;edgeId=null;render();save();}
   else if(ev.type==='pointerup')selectNode(d.id);
  }else if(d.moved)save();else if(ev.type==='pointerup'){selected=edgeId=connectFrom=null;render();}
 };
 listen(board,'pointerup',finish);listen(board,'pointercancel',finish);
 listen(board,'wheel',ev=>{if(!current())return;ev.preventDefault();const r=board.getBoundingClientRect();zoom(Math.exp(-ev.deltaY*.0013),ev.clientX-r.left,ev.clientY-r.top);},{passive:false});
 listen(root,'keydown',ev=>{
  if(ev.key==='Escape'){connectFrom=null;render();return;}
  if(ev.target.matches('input,textarea,select'))return;
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='z'){ev.preventDefault();undo(ev.shiftKey);return;}
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='y'){ev.preventDefault();undo(true);return;}
  if(ev.altKey&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(ev.key)&&getNode(selected)){ev.preventDefault();const n=getNode(selected);change(()=>{n.x=num(n.x+(ev.key==='ArrowRight'?20:ev.key==='ArrowLeft'?-20:0),0,-LIMIT,LIMIT);n.y=num(n.y+(ev.key==='ArrowDown'?20:ev.key==='ArrowUp'?-20:0),0,-LIMIT,LIMIT);});}
 });
 render();if(options.focus?.nid&&selected)center(selected);info(state.loadError||'Локальное сохранение готово');if(!storageBlocked&&options.focus)save();
 destroy=()=>{controller.abort();if(dirty)save();destroy=()=>{};};
};
app.View=class extends window.React.Component{
 constructor(props){super(props);this.attach=el=>{this.host=el;};}
 componentDidMount(){app.renderSessions(this.host,this.props);}
 componentWillUnmount(){app.disposeSessions();}
 render(){return window.React.createElement('div',{className:'fable-session-host',ref:this.attach});}
};
})();
