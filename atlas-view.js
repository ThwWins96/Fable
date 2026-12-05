(() => {
  const h=React.createElement, atlas=window.TarrusAtlas, rows=new Map(atlas.rows.map(r=>[r.name,r]));
  const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
  const btn=(label,fn,props={})=>h('button',{type:'button',className:'btn outline',onClick:fn,...props},label);
  const select=(label,value,options,change)=>h('select',{'aria-label':label,value,onChange:e=>change(e.target.value)},h('option',{value:''},label),options.map(x=>h('option',{key:x},x)));
  class Atlas extends React.Component {
    constructor(props){
      super(props);
      this.state={zoom:1,x:.5,y:.5,width:1,height:1,iw:750,ih:563,q:'',continent:'',country:'',category:'',layers:[],edit:false,placing:false,id:'',draft:null};
      this.contacts=new Map();
    }
    componentDidMount(){
      this.observer=new ResizeObserver(([entry])=>this.setState({width:entry.contentRect.width,height:entry.contentRect.height}));
      this.observer.observe(this.stage);
      this.stage.onpointerdown=this.down;this.stage.onpointermove=this.move;this.stage.onpointerup=e=>this.end(e);this.stage.onpointercancel=e=>this.end(e,true);
      this.stage.addEventListener('wheel',this.wheel,{passive:false});
    }
    componentWillUnmount(){this.observer.disconnect();this.stage.removeEventListener('wheel',this.wheel);}
    size(){
      const s=this.state,f=Math.min(s.width/s.iw,s.height/s.ih)*s.zoom;
      return {w:s.iw*f,h:s.ih*f};
    }
    local(e){const r=this.stage.getBoundingClientRect();return {x:e.clientX-r.left-this.state.width/2,y:e.clientY-r.top-this.state.height/2};}
    point(p){const s=this.state,{w,h}=this.size();return {x:s.x+p.x/w,y:s.y+p.y/h};}
    zoomAt(p,f,anchor=this.point(p)){
      const s=this.state,z=clamp(s.zoom*f,.5,12),size=this.size();
      this.setState({zoom:z,x:anchor.x-p.x*s.zoom/(size.w*z),y:anchor.y-p.y*s.zoom/(size.h*z)});
    }
    wheel=e=>{e.preventDefault();this.zoomAt(this.local(e),Math.exp(-clamp(e.deltaY,-300,300)*.002));};
    pair(){const [a,b]=[...this.contacts.values()];return {mid:{x:(a.x+b.x)/2,y:(a.y+b.y)/2},d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};}
    down=e=>{
      if(e.button!==0)return;
      const p=this.local(e);this.stage.setPointerCapture(e.pointerId);this.contacts.set(e.pointerId,p);
      if(this.contacts.size===2){const v=this.pair();this.gesture={pinch:true,...v,anchor:this.point(v.mid),zoom:this.state.zoom};return;}
      const id=e.target.closest('[data-marker]')?.dataset.marker;
      this.gesture={p,id,x:this.state.x,y:this.state.y,drag:false};
    };
    move=e=>{
      if(!this.contacts.has(e.pointerId)||!this.gesture)return;
      const g=this.gesture,p=this.local(e);this.contacts.set(e.pointerId,p);
      if(g.pinch){if(this.contacts.size===2){const v=this.pair();this.zoomAt(v.mid,g.zoom*v.d/g.d/this.state.zoom,g.anchor);}return;}
      const dx=p.x-g.p.x,dy=p.y-g.p.y,{w,h}=this.size();
      if(Math.hypot(dx,dy)>3)g.drag=true;
      if(!g.drag)return;
      if(g.id&&this.state.edit&&!this.props.app.state.safe)this.setState({moving:{id:g.id,...this.point(p)}});
      else this.setState({x:g.x-dx/w,y:g.y-dy/h});
    };
    end=(e,cancel=false)=>{
      if(!this.contacts.has(e.pointerId))return;
      this.contacts.delete(e.pointerId);
      const g=this.gesture,p=this.point(this.local(e)),app=this.props.app;
      if(g&&!cancel&&!g.pinch){
        if(g.id&&g.drag&&this.state.edit&&!app.state.safe)app.saveMapPin(g.id,clamp(p.x,0,1),clamp(p.y,0,1));
        else if(!g.drag&&this.state.placing&&!app.state.safe&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1){
          app.modal('pin',{...p,mapId:app.activeMap().id,id:this.state.id});this.setState({placing:false});
        }else if(!g.drag&&g.id)this.choose(g.id);
      }
      this.gesture=null;this.setState({moving:null});
    };
    choose(id,focus=false){const app=this.props.app,e=app.entities().find(x=>x.id===id);if(!e)return;
      const p=app.mapPin(e);this.setState({id,draft:null,...(focus&&p?{zoom:Math.max(2,this.state.zoom),x:p.x,y:p.y}:{})});}
    render(){
      const app=this.props.app,s=this.state,map=app.activeMap(),editable=!app.state.safe,edit=editable&&s.edit;
      const all=app.entities(),maps=app.atlasMaps(),children=maps.filter(m=>m.parent===map.id);
      const points=all.filter(e=>app.mapPin(e)||(!map.id&&e.atlasKey)).map(e=>{
        const r=rows.get(e.atlasKey)||{},g=e.atlasStyle||{},p=s.moving?.id===e.id?s.moving:app.mapPin(e);
        const type=g.type||r.type||'Особое место',uncertain=g.uncertain??r.uncertain;
        return {e,r,g,p,type,color:g.color||atlas.colors[uncertain||!p?'Не уточнено':type],uncertain};
      });
      const types=Object.keys(atlas.colors),unique=k=>[...new Set(points.map(v=>v.r[k]).filter(Boolean))].sort();
      const visible=points.filter(({e,r,type})=>(!s.q||[e.name,r.continent,r.state,e.summary].join(' ').toLowerCase().includes(s.q.toLowerCase()))&&(!s.continent||r.continent===s.continent)&&(!s.country||r.state===s.country)&&(!s.category||type===s.category)&&!s.layers.includes(type)&&!(s.layers.includes('Не уточнено')&&((e.atlasStyle?.uncertain??r.uncertain)||!app.mapPin(e))));
      const selected=visible.find(v=>v.e.id===s.id), {w,h:height}=this.size(),left=s.width/2-s.x*w,top=s.height/2-s.y*height;
      const occupied=[],markers=[];
      for(const v of [...visible].sort((a,b)=>Number(b===selected)-Number(a===selected))){
        if(!v.p)continue;
        const x=left+v.p.x*w,y=top+v.p.y*height,tw=v.e.name.length*7.5+16;
        const show=(v===selected||s.zoom>=1.6||v.type==='Материк')&&x+tw+14<s.width&&y>12&&y<s.height-12&&!occupied.some(b=>x+tw+14>b.x&&x+10<b.end&&Math.abs(y-b.y)<24);
        if(show)occupied.push({x:x+10,end:x+tw+14,y});
        markers.push(h('button',{key:v.e.id,'data-marker':v.e.id,title:v.e.name,'aria-label':v.e.name,className:'ta-marker'+(v===selected?' active':''),style:{left:x,top:y,background:v.color},onClick:e=>{if(e.detail===0)this.choose(v.e.id);}},v.g.icon||'•',show&&h('span',null,v.e.name)));
      }
      const file=async ev=>{const f=ev.target.files[0];if(!f)return;
        if(!['image/jpeg','image/png','image/webp','image/gif'].includes(f.type)){app.notify('Выберите PNG, WebP, JPEG или GIF');return;}
        if(f.size>2*1024*1024){app.notify('Карта должна быть до 2 МБ');return;}
        const wid=app.world().id,reader=new FileReader();reader.onload=()=>{if(app.world().id===wid&&!app.state.safe)app.saveMapImage(map.id,reader.result);};reader.onerror=()=>app.notify('Не удалось прочитать изображение');reader.readAsDataURL(f);};
      const related=selected?new Set([...(selected.e.refs||[]),...(selected.g.article?[selected.g.article]:[]),...app.world().edges.filter(edge=>(editable||edge.type!=='secret')&&(edge.source===selected.e.id||edge.target===selected.e.id)).map(edge=>edge.source===selected.e.id?edge.target:edge.source)]):new Set();
      const card=selected&&h('section',{className:'ta-card'},h('small',null,selected.type),h('h2',null,selected.e.name),
        h('p',null,[selected.r.continent,selected.r.state].filter(Boolean).join(' · ')),h('p',null,selected.e.summary),
        (!selected.p||selected.uncertain)&&h('p',null,selected.p?'Примерная позиция · требуется сверка':'Позиция не задана'),
        selected.e.image&&h('img',{src:selected.e.image,alt:selected.e.name}),
        btn('Открыть статью',()=>app.open(selected.e.id)),
        all.filter(e=>selected.r.parent&&(e.tarrusKey||e.name)===selected.r.parent||related.has(e.id)).map(e=>btn(e.name,()=>app.open(e.id),{key:e.id})),
        children.filter(m=>m.anchor===selected.e.id).map(m=>btn(m.name,()=>app.openMap(m.id),{key:m.id})),
        edit&&selected.p&&btn('Убрать с карты',()=>app.removeMapPin(selected.e,map.id)),
        edit&&btn('Изменить метку',()=>this.setState({draft:{name:selected.e.name,summary:selected.e.summary,type:selected.type,color:selected.color,icon:selected.g.icon||'',secret:!!selected.e.secret,article:selected.g.article||'',uncertain:!!selected.uncertain}})));
      const d=s.draft,field=(k,val)=>this.setState({draft:{...d,[k]:val}});
      const form=edit&&selected&&d&&h('form',{className:'ta-editor',onSubmit:ev=>{ev.preventDefault();const {name,summary,secret,...style}=d;if(!name.trim())return;app.edit(selected.e.id,{name:name.trim(),summary,secret,atlasStyle:style});this.setState({draft:null});}},
        h('label',null,'Название',h('input',{value:d.name,required:true,onChange:e=>field('name',e.target.value)})),
        h('label',null,'Описание',h('textarea',{value:d.summary,onChange:e=>field('summary',e.target.value)})),select('Категория',d.type,types,v=>field('type',v)),
        h('label',null,'Связанная статья',h('select',{value:d.article,onChange:e=>field('article',e.target.value)},h('option',{value:''},'Выбрать статью'),all.filter(e=>e.id!==selected.e.id).map(e=>h('option',{key:e.id,value:e.id},e.name)))),
        h('label',null,'Цвет',h('input',{type:'color',value:d.color,onChange:e=>field('color',e.target.value)})),
        h('label',null,'Значок',h('input',{maxLength:3,value:d.icon,onChange:e=>field('icon',e.target.value)})),
        ...[['secret','Только мастеру'],['uncertain','Примерная позиция']].map(([k,t])=>h('label',{key:k},h('input',{type:'checkbox',checked:d[k],onChange:e=>field(k,e.target.checked)}),t)),
        h('button',{className:'btn primary'},'Сохранить'),btn('Отмена',()=>this.setState({draft:null})));
      return h('section',{className:'view ta',ref:el=>this.root=el},
        h('header',{className:'ta-head'},h('div',null,h('small',null,'ТАРРУС · АТЛАС'),h('h1',null,map.id?map.name:'Карта мира')),
          map.id&&btn('↑ На уровень выше',()=>app.openMap(map.parent)),
          maps.length>0&&h('select',{'aria-label':'Карта атласа',value:map.id,onChange:e=>app.openMap(e.target.value)},h('option',{value:''},'Карта мира'),maps.map(m=>h('option',{key:m.id,value:m.id},m.name))),
          editable&&btn(edit?'Завершить правку':'Редактор',()=>this.setState({edit:!edit,draft:null,placing:false})),
          btn('Полный экран',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await this.root.requestFullscreen();}catch{app.notify('Полный экран недоступен');}})),
        edit&&h('nav',{className:'ta-tools'},btn(s.placing?'Отменить выбор точки':'Поставить метку',()=>this.setState({placing:!s.placing})),
          btn('Вложенная карта',()=>app.modal('atlas',{name:'',description:'',parent:map.id,anchor:selected?.e.id||'',secret:'no'})),
          map.id&&btn('Настройки карты',()=>app.modal('atlas',{...map,secret:map.secret?'yes':'no'})),
          map.id&&map.image&&btn('Сделать основной картой',()=>{if(confirm('Использовать эту подложку для локальной карты мира?')){app.saveMapImage('',map.image);app.openMap('');}}),
          h('label',{className:'btn outline'},'Подложка',h('input',{type:'file',hidden:true,accept:'image/png,image/jpeg,image/webp,image/gif',onChange:file})),
          btn('Отменить',()=>app.canvasUndo(),{disabled:!app.history().past.length}),btn('Повторить',()=>app.canvasUndo(true),{disabled:!app.history().future.length})),
        h('div',{className:'ta-layout'},h('div',{className:'ta-map'},
          h('div',{className:'ta-stage',ref:el=>this.stage=el},
          map.image?h('img',{className:'ta-image',draggable:false,src:map.image,alt:map.name,style:{width:w,height,left,top},onLoad:e=>this.setState({iw:e.target.naturalWidth,ih:e.target.naturalHeight})}):h('p',null,'Подложка ещё не добавлена'),...markers),
          h('div',{className:'ta-zoom'},btn('−',()=>this.zoomAt({x:0,y:0},1/1.4)),btn(Math.round(s.zoom*100)+' %',()=>this.setState({zoom:1,x:.5,y:.5}),{title:'Вся карта'}),btn('+',()=>this.zoomAt({x:0,y:0},1.4))),
          map.image&&h('button',{className:'ta-mini',title:'Перейти к точке на мини-карте',onClick:e=>{const r=e.currentTarget.getBoundingClientRect();this.setState({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height});}},h('img',{src:map.image,alt:'Мини-карта'}),h('i',{style:{left:(s.x-s.width/w/2)*100+'%',top:(s.y-s.height/height/2)*100+'%',width:s.width/w*100+'%',height:s.height/height*100+'%'}}))),
          h('aside',{className:'ta-side'},h('input',{type:'search',placeholder:'Поиск по атласу','aria-label':'Поиск по атласу',value:s.q,onChange:e=>this.setState({q:e.target.value})}),
          select('Все материки',s.continent,unique('continent'),continent=>this.setState({continent,country:''})),select('Все государства',s.country,unique('state'),country=>this.setState({country})),select('Все категории',s.category,types,category=>this.setState({category})),
          h('details',null,h('summary',null,'Слои и условные знаки'),types.map(t=>h('label',{className:'ta-layer',key:t},h('input',{type:'checkbox',checked:!s.layers.includes(t),onChange:()=>this.setState({layers:s.layers.includes(t)?s.layers.filter(x=>x!==t):[...s.layers,t]})}),h('i',{style:{background:atlas.colors[t]}}),t))),
          form||card,h('small',null,'Объекты · '+visible.length),visible.map(({e,p,color})=>btn(e.name,()=>this.choose(e.id,true),{key:e.id,className:'ta-result',style:{borderLeftColor:color},title:p?'Показать на карте':'Координаты не заданы'})))));
    }
  }
  window.TarrusAtlas.View=Atlas;
})();
