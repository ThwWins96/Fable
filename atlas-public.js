/* Player map is built exclusively from the public seed and reviewed overrides. */
(() => {
  const bridge=window.FableTarrus,atlas=window.TarrusAtlas;
  const model={
    emptyWorld:()=>({entities:[],edges:[]}),
    entity:(kind,name,folder,id)=>({kind,name,folder,id,fields:{},blocks:[],refs:[]}),
    block:(type="text",text="")=>({type,text})
  };
  const base=atlas.migrate(bridge.build(model),model), root=document.querySelector('#public-atlas');
  let published=bridge.empty();
  function draw(){
    const world=bridge.updateWorld(base,bridge.merge(published,bridge.read()));
    const app={state:{safe:true},world:()=>world,entities:()=>world.entities.filter(e=>!e.secret),
      activeMap:()=>({id:'',name:'Карта мира',image:world.map}),atlasMaps:()=>[],mapPin:e=>e.pin,
      open:id=>{const e=world.entities.find(e=>e.id===id);if(e)location.href='../tarrus-crown-of-the-jailer/#history?'+new URLSearchParams({article:e.tarrusKey});},
      notify:message=>window.alert(message)};
    ReactDOM.render(React.createElement(atlas.View,{app}),root);
  }
  draw();bridge.remote().then(patch=>{published=patch;draw();}).catch(()=>{});
  addEventListener('storage',e=>{if(e.key===bridge.KEY||e.key===null)draw();});
})();
