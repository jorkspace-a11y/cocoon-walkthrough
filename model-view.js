/* Offline 3D study of Elegant Cocoon. Geometry and camera data are loaded on demand. */
(() => {
  'use strict';
  const base = new URL('assets/model/', document.currentScript?.src || document.baseURI);
  const locations = [
    ['exterior', 'Exterior', 0], ['ground', 'Ground floor', 1], ['upper', 'Upper floor', 2],
    ['lounge', 'Lounge', 3], ['bedroom', 'Bedroom', 7], ['bathroom', 'Bathroom', 9]
  ];
  const indexOf = key => Math.max(0, locations.findIndex(l=>l[0]===key));
  const icons = {
    close: 'M4 4 20 20 M20 4 4 20', plus:'M4 12H20 M12 4V20', minus:'M4 12H20',
    reset:'M4 4v7h7 M4 11a8 8 0 1 1 1.4 6'
  };
  function tool(key,label) {
    return '<button class="model-'+key+'" type="button" title="'+label+'" aria-label="'+label+'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[key]+'"/></svg></button>';
  }
  let dialog, canvas, renderer, area, requested, generation=0, timeout, controller;
  const $=selector=>dialog.querySelector(selector);
  const all=selector=>Array.from(dialog.querySelectorAll(selector));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));
  function create() {
    dialog=document.createElement('dialog');
    dialog.className='model-dialog';
    dialog.setAttribute('aria-label','Elegant Cocoon 3D concept model');
    dialog.innerHTML='<div class="model-header"><div class="model-heading"><h2>Elegant Cocoon</h2><span>3D concept model</span></div>'+tool('close','Close model')+'</div>'+
      '<div class="model-area"><canvas class="model-canvas" tabindex="0" aria-label="Interactive 3D model. Drag or use the arrow keys to rotate. Pinch, scroll or use plus and minus to zoom."></canvas>'+
      '<div class="model-pins"></div><div class="model-tools">'+tool('plus','Zoom in')+tool('minus','Zoom out')+tool('reset','Reset view')+'</div>'+
      '<div class="model-state" role="status"><span></span><progress max="100" value="0"></progress><button type="button" hidden>Try again</button></div></div>'+
      '<div class="model-bottom"><nav aria-label="Model views" class="model-presets">'+
      locations.map(([key,label])=>'<button type="button" data-view="'+key+'">'+label+'</button>').join('')+
      '</nav><span class="model-hint" aria-live="polite"></span></div>';
    document.body.appendChild(dialog);
    canvas=$('.model-canvas');
    area=$('.model-area');
    $('.model-close').onclick=close;
    $('.model-plus').onclick=()=>controller?.scale(1.2);
    $('.model-minus').onclick=()=>controller?.scale(1/1.2);
    $('.model-reset').onclick=()=>controller?.select(requested);
    $('.model-state button').onclick=()=>open(requested);
    for(const btn of all('.model-presets button'))btn.onclick=()=>controller?.select(btn.dataset.view);
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()});
    dialog.addEventListener('keydown',e=>{
      if(!controller||e.metaKey||e.altKey||e.ctrlKey)return;
      switch(e.key){
        case 'ArrowLeft': controller.rotate(-.12,0);break;
        case 'ArrowRight':controller.rotate(.12,0);break;
        case 'ArrowUp':controller.rotate(0,.10);break;
        case 'ArrowDown':controller.rotate(0,-.10);break;
        case '=':case '+':controller.scale(1.2);break;
        case '-':controller.scale(1/1.2);break;
        case '0':controller.select(requested);break;
        default:return;
      }
      e.preventDefault();e.stopPropagation();
    });
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();
      if(dialog.open)failed('3D rendering stopped. You can reload the model.');
    });
  }
  // A pair of classic scripts works in file:// previews without fetching local URLs.
  function load(file){
    return new Promise((resolve,reject)=>{
      const script=document.createElement('script');
      script.src=new URL(file,base);
      script.acceptModel=data=>{resolve(data);script.acceptModel=null};
      script.onerror=()=>{script.remove();reject(new Error('Missing '+file))};
      script.onload=()=>{script.remove();if(script.acceptModel)reject(new Error('No data in '+file))};
      document.head.append(script);
    });
  }
  function unpack(text){
    if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text).buffer;
    const binary=atob(text),bytes=new Uint8Array(binary.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=binary.charCodeAt(i);
    return bytes.buffer;
  }
  function status(message,percent){
    $('.model-state').hidden=false;
    $('.model-state span').textContent=message;
    const bar=$('.model-state progress');
    bar.hidden=percent===undefined;
    bar.value=percent||0;
    $('.model-state button').hidden=percent!==undefined;
  }
  function stop(){
    generation++;
    clearTimeout(timeout);
    controller?.dispose();
    controller=null;
    renderer?.dispose();
    renderer=null;
    dialog.removeAttribute('data-loaded');
    $('.model-pins').replaceChildren();
    $('.model-hint').textContent='';
    all('.model-presets button').forEach(b=>{b.disabled=true;b.removeAttribute('aria-pressed')});
  }
  function close(){
    if(!dialog?.open)return;
    dialog.close();stop();
  }
  function failed(message){
    stop();
    status(message);
  }
  async function open(key='exterior'){
    if(!dialog)create();
    requested=locations[indexOf(key)][0];
    if(dialog.open&&controller){controller.select(requested);return}
    stop();
    const version=generation;
    status('Loading model…',5);
    if(!dialog.open)dialog.showModal();
    timeout=setTimeout(()=>{if(generation===version)failed('The model took too long to load.')},45000);
    try {
      const [THREE,data]=await Promise.all([load('engine.js'),load('villa.js')]);
      if(version!==generation)return;
      if(!window.WebAssembly||!canvas.getContext('webgl2',{antialias:true, alpha:true})){
        return failed('3D requires WebGL 2 and WebAssembly. Close this panel to see the floor plans.');
      }
      renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
      const active=await viewer(THREE,data,renderer,version);
      if(version!==generation)return;
      controller=active;clearTimeout(timeout);
      dialog.dataset.loaded='true';
      $('.model-state').hidden=true;
      all('.model-presets button').forEach(b=>b.disabled=false);
      controller.select(requested);
    }catch(err){
      if(generation!==version)return;
      console.warn('Elegant Cocoon 3D viewer',err);
      failed('The 3D model could not load. Close this panel to see the floor plans.');
    }
  }
  window.CocoonModel={open,close};

  // Keep the landing page alive during a visit. The same URL also works as a
  // standalone page for shared links, reloads and opening in a separate tab.
  if (document.currentScript?.hasAttribute('data-model-route')) {
    const title = document.title;
    const route = new URL('./model/', document.baseURI);
    const assets = document.createElement('base');
    assets.href = new URL('./', document.baseURI).href;
    const icon = document.querySelector('link[rel="icon"]');
    if (icon) icon.href = new URL(icon.href, document.baseURI).href;
    function syncRoute() {
      if (location.href === route.href && history.state?.cocoonModel) {
        // Preserve relative media URLs while the address bar points into /model/.
        if (!assets.isConnected) document.head.prepend(assets);
        document.title = 'Elegant Cocoon in 3D | K-Club Ubud';
        open();
        dialog.onclose = () => {
          if (history.state?.cocoonModel) history.back();
        };
      } else if (assets.isConnected) {
        assets.remove();
        document.title = title;
        dialog.onclose = null;
        close();
      }
    }
    document.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
          event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target.closest('a');
      if (link?.href !== route.href || link.target) return;
      event.preventDefault();
      document.head.prepend(assets);
      history.pushState({cocoonModel:true}, '', route);
      syncRoute();
    });
    window.addEventListener('popstate', syncRoute);
  }
  async function viewer(T, data, webgl, version){
    const scene=new T.Scene(), building=new T.Group();
    scene.add(building);
    const manager=new T.LoadingManager();
    manager.setURLModifier(uri=>data.textures[uri]||uri);
    const draco=new T.DRACOLoader();
    draco._loadLibrary=async (url,type)=>type==='arraybuffer'?unpack(data.decoder[url]):atob(data.decoder[url]);
    draco.setWorkerLimit(2);
    const loader=new T.GLTFLoader(manager);
    loader.setDRACOLoader(draco);
    const resources=new Set(), bitmaps=new Set();
    const signal=new AbortController();
    let raf,resizeObserver, animation;
    function dispose(){
      cancelAnimationFrame(raf);
      signal.abort();
      animation?.cancel();
      resizeObserver?.disconnect();
      for(const item of resources)item.dispose();
      for(const image of bitmaps)image.close();
      resources.clear();bitmaps.clear();
      scene.clear();
    }
    try {
      let i=0;
      for(const [key, encoded] of data.geometry){
        const {scene:part}=await loader.parseAsync(unpack(encoded),'');
        part.name=key;
        part.traverse(mesh=>{
          if(!mesh.isMesh)return;
          const m=mesh.material;
          resources.add(mesh.geometry);resources.add(m);
          for(const value of Object.values(m)){
            if(!value?.isTexture)continue;
            resources.add(value);
            if(value.image?.close)bitmaps.add(value.image);
          }
          if(m.map)m.map.anisotropy=2;
          if(m.transparent){m.depthWrite=false;m.forceSinglePass=true}
          mesh.castShadow=!m.transparent;
          mesh.receiveShadow=true;
        });
        building.add(part);
        if(version!==generation){dispose();return}
        status('Loading model…',10+75*++i/data.geometry.length);
      }
    }catch(error){dispose();throw error}
    finally{draco.dispose()}
    const cameras=data.cameras;
    data=null;
    // Rebuild the shadow map only when the displayed floor changes.
    webgl.outputColorSpace=T.SRGBColorSpace;
    webgl.toneMapping=T.ACESFilmicToneMapping;
    webgl.toneMappingExposure=1.12;
    webgl.shadowMap.enabled=true;
    webgl.shadowMap.type=T.PCFSoftShadowMap;
    webgl.shadowMap.autoUpdate=false;
    const sun=new T.DirectionalLight(0xffe4c8,3.2);
    sun.position.set(-8,15,8);
    sun.target.position.set(0,2,-3.8);
    sun.castShadow=true;
    const mobile=matchMedia('(pointer:coarse)').matches;
    sun.shadow.mapSize.setScalar(mobile?1024:2048);
    Object.assign(sun.shadow.camera,{left:-11,right:11,bottom:-11,top:11,near:1,far:48});
    sun.shadow.bias=-.00025;
    sun.shadow.normalBias=.014;
    resources.add(sun.shadow);
    const hemi=new T.HemisphereLight(0xfff7e1,0xc0aa92,1.9);
    scene.add(hemi,sun,sun.target);
    const world=new T.RoomEnvironment(),pmrem=new T.PMREMGenerator(webgl);
    const environment=pmrem.fromScene(world,.05);
    pmrem.dispose();world.dispose();
    scene.environment=environment.texture;
    resources.add(environment);
    scene.environmentIntensity=.65;
    const shadow=new T.Mesh(new T.PlaneGeometry(48,48),new T.ShadowMaterial({color:0x413628,opacity:.23}));
    shadow.rotation.x=-Math.PI/2;
    shadow.position.set(0,-.6,-3.8);
    shadow.receiveShadow=true;
    resources.add(shadow.geometry);resources.add(shadow.material);
    scene.add(shadow);
    const orbit=new T.PerspectiveCamera(40,1,.045,125);
    const plan=new T.OrthographicCamera(-7,7,7,-7,.02,130);
    const spherical=new T.Spherical(), pivot=new T.Vector3();
    const overlays=new Map();
    const excluded={
      ground:['Upper_Slab','Upper_Envelope','Upper_Furniture','Bathroom','Roof','GF_Envelope'],
      upper:['GF_Slab','GF_Envelope','GF_Furniture','Deck','Upper_Envelope','Roof']
    };
    let camera, preset, indoors=false, groundPlan=false, magnification=1, baseRadius=24;
    let yaw=0,pitch=0;
    const current=()=>dialog.open&&version===generation;
    function draw() {
      raf=0;
      if(!current())return;
      const w=area.clientWidth,h=area.clientHeight;
      if(w<1||h<1)return;
      const aspect=w/h;
      if(indoors){
        camera.fov=Math.min(95,preset.fov*Math.max(1,Math.sqrt(1.55/aspect)));
        camera.aspect=aspect;
        camera.zoom=magnification;
        camera.rotation.set(pitch,yaw,0,'YXZ');
      } else {
        const height=(preset.ortho_scale||16)*.5*Math.max(1,1/aspect);
        if(groundPlan){
          Object.assign(camera,{left:-aspect*height,right:aspect*height,top:height,bottom:-height,zoom:magnification});
          spherical.radius=32;
        }else{
          camera.aspect=aspect;
          camera.fov=preset.fov;
          camera.zoom=1;
          spherical.radius=clamp(baseRadius*Math.max(1,1/aspect)/magnification,8.7,100);
        }
        camera.position.setFromSpherical(spherical).add(pivot);
        camera.lookAt(pivot);
      }
      camera.updateProjectionMatrix();
      webgl.render(scene,camera);
      let lastPin;
      for(const [button,where] of overlays){
        const point=where.clone().project(camera);
        const x=(point.x+1)*w*.5;
        let y=(1-point.y)*h*.5;
        // At shallow angles the upper floor's two labels can coincide.
        if(lastPin&&Math.abs(lastPin.x-x)<110&&Math.abs(lastPin.y-y)<42){
          const step=y>lastPin.y?42:-42;
          y=lastPin.y+step;
          if(y<19||y>h-19)y=lastPin.y-step;
        }
        button.style.left=x+'px';
        button.style.top=y+'px';
        button.hidden=x<54||x>w-54||y<19||y>h-19;
        if(!button.hidden)lastPin={x,y};
      }
    }
    function queue(){if(!raf)raf=requestAnimationFrame(draw)}
    function resize(){
      if(!current())return;
      const w=area.clientWidth,h=area.clientHeight;
      if(w<1||h<1)return;
      webgl.setPixelRatio(Math.min(mobile?1.35:1.6,window.devicePixelRatio||1,1700/Math.max(w,h)));
      webgl.setSize(w,h,false);
      queue();
    }
    function pin(name,x,y,z){
      const link=document.createElement('button');
      link.textContent=locations[indexOf(name)][1];
      link.type='button';
      link.onclick=()=>{select(name);canvas.focus({preventScroll:true})};
      overlays.set(link,new T.Vector3(x,y,z));
      $('.model-pins').append(link);
    }
    function select(key) {
      const index=indexOf(key);
      requested=locations[index][0];
      preset=cameras[locations[index][2]];
      indoors=preset.mode==='free';
      groundPlan=preset.type==='ORTHO';
      camera=groundPlan?plan:orbit;
      dialog.dataset.mode=indoors?'room':'orbit';
      camera.position.fromArray(preset.eye);
      pivot.fromArray(preset.target);
      camera.lookAt(pivot);
      const orientation=new T.Euler().setFromQuaternion(camera.quaternion,'YXZ');
      yaw=orientation.y;pitch=orientation.x;
      spherical.setFromVector3(camera.position.clone().sub(pivot));
      if(index===0){
        // The exported exterior camera aims at a near point. Orbit the building centre.
        pivot.set(0,3.65,-3.15);
        spherical.setFromVector3(camera.position.clone().sub(pivot));
        spherical.phi=1.31;
        baseRadius=24.6;
      }
      magnification=1;
      shadow.visible=index===0;
      hemi.intensity=indoors?1.55:1.3;
      scene.environmentIntensity=indoors?.34:.29;
      webgl.toneMappingExposure=indoors?.85:.81;
      sun.position.set(...(indoors?[-4,10,13]:[-8,15,8]));
      sun.intensity=indoors?1.3:2.0;
      for (const part of building.children){
        part.visible=!(excluded[requested]||[]).includes(part.name);
        // Light the exposed portion of each interior separately, as in a sectional drawing.
        const shade=!(indoors && /Envelope|Roof|Slab/.test(part.name));
        part.traverse(node=>{if(node.isMesh)node.castShadow=shade&&!node.material.transparent});
      }
      webgl.shadowMap.needsUpdate=true;
      overlays.clear();
      $('.model-pins').replaceChildren();
      if(requested==='ground')pin('lounge',1.1,1,-4.35);
      if(requested==='upper'){
        pin('bedroom',-.7,4.2,-2.1);
        pin('bathroom',0,4.2,-7.6);
      }
      for(const btn of all('.model-presets button'))btn.setAttribute('aria-pressed',String(btn.dataset.view===requested));
      $('.model-hint').textContent=(indoors?'Drag to look around':'Drag to rotate')+(mobile?' · Pinch to zoom':' · Scroll to zoom');
      resize();
      if(!reduced.matches&&canvas.animate){
        animation?.cancel();
        animation=canvas.animate([{opacity:.45},{opacity:1}],{duration:360,easing:'ease-out'});
      }
    }
    function rotate(x,y){
      if(indoors){
        yaw-=x;pitch=clamp(pitch+y,-1.42,1.42);
      }else{
        spherical.theta+=x;
        spherical.phi=clamp(spherical.phi-y,.04,1.56);
      }
      queue();
    }
    function scale(factor){
      magnification=clamp(magnification*factor,indoors?.86:.58,groundPlan?3.4:indoors?2.6:Math.max(2.4,2.4*area.clientHeight/area.clientWidth));
      queue();
    }
    const points=new Map();
    const options={signal:signal.signal};
    function pinch(){
      const [a,b]=points.values();
      return Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY));
    }
    canvas.addEventListener('pointerdown',e=>{
      if(e.button!==0)return;
      canvas.setPointerCapture(e.pointerId);
      points.set(e.pointerId,e);
    },options);
    canvas.addEventListener('pointermove',e=>{
      const old=points.get(e.pointerId);
      if(!old)return;
      const before=points.size===2?pinch():0;
      points.set(e.pointerId,e);
      if(before)return scale(pinch()/before);
      const amount=(indoors?1.6:4)/Math.max(1,area.clientHeight);
      rotate((old.clientX-e.clientX)*amount,(e.clientY-old.clientY)*amount);
    },options);
    for(const event of ['pointercancel','pointerup','lostpointercapture'])canvas.addEventListener(event,e=>points.delete(e.pointerId),options);
    canvas.addEventListener('wheel',e=>{
      e.preventDefault();e.stopPropagation();
      scale(Math.exp(clamp(-e.deltaY*(e.deltaMode?16:1)*.0015,-.4,.4)));
    },{...options,passive:false});
    resizeObserver=new ResizeObserver(resize);
    resizeObserver.observe(area);
    return {select,scale,rotate,dispose};
  }
})();
