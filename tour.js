(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const clamp = (x, lo=0, hi=1) => Math.max(lo, Math.min(hi, x));
  const ease = t => t*t*(3-2*t);
  const pad = n => String(n).padStart(2, '0');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const portrait = matchMedia('(max-aspect-ratio: 9/10)');
  // Each row is one chapter. Shots keep their native framing and use the indicated focus point.
  const rooms = [
    {key:'exterior', name:'Exterior', shots:[['approach',98,.51,.40],['entry',56,.53,.65]]},
    {key:'lounge', name:'Lounge', shots:[['lounge',87,.47,.57],['stairs',44,.53,.5,true]]},
    {key:'suite', name:'Bedroom', shots:[['bedroom',75,.51,.64],['weave',34,.5,.5,true]]},
    {key:'bath', name:'Bathroom', shots:[['light',43,.5,.5,true],['water',52,.5,.5,true]]},
    {key:'view', name:'Balcony', shots:[['balcony',106,.57,.32]]}
  ];
  const elegantRooms=rooms.slice(0,4);
  const kokoonRooms=['Exterior','Terrace','Lounge','Study','Bedroom','Bathroom'].map((name,i)=>({
    name, key:'k-'+['exterior','terrace','lounge','study','suite','bath'][i]
  }));
  let panoramaRooms=elegantRooms;
  const frames = [];
  rooms.forEach((room,index)=>{
    room.first=frames.length;
    for(const [shot,length,x,y,hasTall] of room.shots){
      for(let n=0;n<length;n++)frames.push({index,n,shot,x,y,hasTall});
    }
    room.last=frames.length-1;
    room.count=frames.length-room.first;
  });
  const last = frames.length-1;
  const stage = $('#stage'), canvas = $('#film'), ctx = canvas.getContext('2d');
  const dissolve = $('#dissolve'), blend = dissolve.getContext('2d');
  const pano = $('#pano'), details = $('#details'), menu = $('#menu');
  const viewer = window.CocoonPanorama;
  let target=0, pos=0, start=0, distance=1, playing=false, chapter=-1, frame=-1, drawn=-1;
  let raf, previousTime, animator, dissolveAnimation, topLayer=null;
  let started=false, lastLabel='', activeRoom=0, depth=0;
  function navigation(parent, go, list=rooms) {
    parent.replaceChildren();
    return list.map((room,i) => {
      const btn=document.createElement('button');
      btn.innerHTML='<span class="ordinal">'+pad(i+1)+'</span><span class="name">'+room.name+'</span><span class="track"></span>';
      btn.setAttribute('aria-label',room.name);
      btn.addEventListener('click',()=>go(i));
      parent.append(btn);
      return btn;
    });
  }
  const chapters=navigation($('#chapters'), gotoScene);
  const timecode=$('#film-time');
  chapters.forEach((btn,i)=>{
    const thumbnail=new Image();
    thumbnail.alt='';
    thumbnail.src='assets/index/'+rooms[i].key+'.webp';
    btn.prepend(thumbnail);
  });
  let views=[];
  const setCurrent=(buttons, current)=>buttons.forEach((b,i)=>{
    if(i===current) b.setAttribute('aria-current','step');
    else b.removeAttribute('aria-current');
  });

  // Keep a short window of decoded frames instead of retaining hundreds of full-size bitmaps.
  // The first frame in each room is prefetched so a jump always has a nearby preview.
  let images=new Map(), wanted=[], version=0, pending=0, direction=1, retryTimer;
  const slow=navigator.connection?.saveData;
  function requestWindow(i) {
    const queue=new Set([i]);
    const add=n=>{if(n>=0 && n<=last) queue.add(n)};
    add(i+direction); add(i-direction);
    for(const room of rooms) add(room.first);
    const ahead=started ? (slow?5:portrait.matches?10:14) : (slow?1:5);
    for(let j=2;j<=ahead;j++){
      add(i+j*direction);
      if(j<=Math.ceil(ahead/2)) add(i-j*direction);
    }
    wanted=Array.from(queue);
    for(const [k, item] of images){
      if(!queue.has(k) && item.status!=='loading' && Math.abs(i-k)>ahead+2) images.delete(k);
    }
    load();
  }
  function load(){
    for(const i of wanted) {
      if(pending>=(playing&&!slow?6:4)) break;
      if(images.has(i)) continue;
      const generation=version, image=new Image();
      const item={image,status:'loading'};
      images.set(i,item);
      pending++;
      image.decoding='async';
      image.fetchPriority=(i===frame?'high':'low');
      const done=ok=>{
        if(generation!==version || item.status!=='loading') return;
        pending--;
        item.status=ok?'ready':'failed';
        if(!wanted.includes(i)) images.delete(i);
        else if(frame!==drawn) schedule();
        if(!ok && i===frame){
          clearTimeout(retryTimer);
          retryTimer=setTimeout(()=>{
            if(i===frame && images.get(i)===item && navigator.onLine){
              images.delete(i); load();
            }
          },3000);
        }
        load();
      };
      image.onload=()=>image.decode().then(()=>done(true),()=>done(image.naturalWidth>0));
      image.onerror=()=>done(false);
      const {shot,hasTall,n}=frames[i];
      image.src='assets/journey/'+shot+(hasTall&&portrait.matches?'-t':'')+'-'+String(n).padStart(3,'0')+'.webp';
    }
  }
  function draw(force=false) {
    let index=frame;
    if(images.get(index)?.status!=='ready'){
      let min=Infinity;
      for(const [k,v] of images){
        if(v.status!=='ready'||frames[k].index!==chapter) continue;
        if(Math.abs(k-frame)<min){ index=k; min=Math.abs(k-frame); }
      }
      if(min===Infinity || (!force && drawn>=0 && frames[drawn].index===chapter && Math.abs(drawn-frame)<=min)) return;
    }
    if(index===drawn && !force) return;
    if(drawn!==-1 && frames[drawn].shot!==frames[index].shot && !reduced.matches){
      dissolveAnimation?.cancel();
      if(dissolve.width!==canvas.width||dissolve.height!==canvas.height) {
        dissolve.width=canvas.width; dissolve.height=canvas.height;
      }
      blend.drawImage(canvas,0,0);
      dissolveAnimation=dissolve.animate([{opacity:1},{opacity:0}],{duration:Math.abs(drawn-index)>12?220:380,easing:'ease-in-out'});
    }
    const img=images.get(index).image;
    const w=canvas.width,h=canvas.height;
    const {shot,n,x,y}=frames[index];
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const dw=img.naturalWidth*scale,dh=img.naturalHeight*scale;
    const focus=shot==='balcony' ? .64-.13*ease(clamp((n-50)/52)) : x;
    const offsetX=(w-dw)*focus;
    const offsetY=(h-dh)*y;
    ctx.drawImage(img,offsetX,offsetY,dw,dh);
    drawn=index;
    $('#cover').style.visibility='hidden';
  }
  // Keep the chapter boundaries fixed. Ease through the central view of each room.
  const threshold=$('#threshold'), reveal=$('#room-reveal');
  const stops=[
    {center:65, span:31, side:'right'},
    {center:199, span:40, side:'left'},
    {center:324, span:34, side:'right'},
    {center:459, span:28, side:'left'}
  ];
  const ramp=(n,a,b)=>ease(clamp((n-a)/(b-a)));
  function transitionAt(clock){
    const still=reduced.matches;
    const door=ramp(clock,112,130)*(1-ramp(clock,158,174));
    threshold.style.opacity=still?0:door;
    if(door&&!still){
      const open=ramp(clock,133,171);
      threshold.style.setProperty('--part',open*40+'vw');
      threshold.style.setProperty('--grow',1+open*.45);
    }
    const i=stops.findIndex(s=>Math.abs(clock-s.center)<s.span);
    if(i<0||still){reveal.style.opacity=0;return clock}
    const {center,span,side}=stops[i];
    const t=(clock-center)/span;
    const enter=ramp(t,-1,-.43),leave=ramp(t,.38,1);
    if(reveal.dataset.room!==rooms[i].name){
      reveal.dataset.room=rooms[i].name;
      reveal.dataset.side=side;
      reveal.firstElementChild.textContent=rooms[i].name;
    }
    reveal.style.opacity=enter*(1-leave);
    reveal.style.setProperty('--lift',(1-enter-leave)*105+'%');
    // A smooth slowdown at the title, with normal speed at both boundaries.
    return clock-.72*span*t*(1-t*t)**2;
  }
  function setProgress(t){
    pos=clamp(t);
    const next=clamp(Math.round(transitionAt(pos*last)),0,last);
    const current='00:'+pad(Math.round(pos*last/24));
    if(timecode.textContent!==current) timecode.textContent=current;
    if(frame!==next){
      direction=next<frame?-1:1;
      if(next>0) started=true;
      frame=next;requestWindow(frame);
    }
    const room=frames[next].index;
    if(room!==chapter){
      chapter=room;setCurrent(chapters,chapter);
      $('#scenes').ariaLabel='Scenes: '+rooms[room].name+' ('+(room+1)+' of '+rooms.length+')';
      $('#status').textContent='Scene '+(room+1)+' of '+rooms.length+'. '+rooms[room].name;
    }
    draw();
    chapters.forEach((btn,i)=>{
      const fill=clamp((pos*last-rooms[i].first)/Math.max(1,rooms[i].count-1));
      btn.style.setProperty('--fill',i===chapter ? Math.max(.08,fill):fill);
    });
    const hero=1-ease(clamp(pos/.068)), finish=ease(clamp((pos-.936)/.064));
    stage.style.setProperty('--hero',hero);
    stage.style.setProperty('--position',pos);
    $('#enter').inert=hero<.4;
    stage.style.setProperty('--finish',finish);
    $('#intro').inert=hero<.4;
    $('#arrival').hidden=finish===0;
    $('#arrival').inert=finish<.45;
    updatePlayer();
  }
  function resize(){
    const prev=pos, rect=stage.getBoundingClientRect();
    const dpr=Math.min(devicePixelRatio||1,1.75,2400/Math.max(rect.width,rect.height));
    const w=Math.round(rect.width*dpr), h=Math.round(rect.height*dpr);
    const wrap=$('#journey').getBoundingClientRect();
    start=wrap.top+scrollY;
    distance=Math.max(1,wrap.height-rect.height);
    if(canvas.width!==w||canvas.height!==h){
      const prior=drawn;
      if(prior>=0){
        const copy=document.createElement('canvas');
        copy.width=canvas.width;copy.height=canvas.height;
        copy.getContext('2d').drawImage(canvas,0,0);
        canvas.width=w;canvas.height=h;ctx.drawImage(copy,0,0,w,h);
      }else{ canvas.width=w;canvas.height=h; }
      dissolveAnimation?.cancel();
      ctx.imageSmoothingQuality='medium';
      if(frame>=0) draw(true);
    }
    if(frame<0) target=clamp((scrollY-start)/distance);
    else if(scrollY<=start+distance+1 && Math.abs(target-prev)<.002)scrollTo(0,start+target*distance);
    setProgress(frame<0?target:prev);
  }
  portrait.addEventListener('change',()=>{
    version++;pending=0;images.clear();drawn=-1;
    requestWindow(frame);resize();
  });
  function schedule(){
    if(!raf) raf=requestAnimationFrame(step);
  }
  function step(now){
    raf=0;
    const dt=Math.min(64,Math.max(1,now-(previousTime||now-16)));
    previousTime=now;
    if(animator){
      const a=animator;
      a.elapsed+=dt;
      const t=clamp(a.elapsed/a.duration);
      const value=a.from+(a.to-a.from)*(a.linear?t:ease(t));
      target=value;scrollTo(0,start+target*distance);
      setProgress(target);
      if(t>=1) stop();
    }else{
      const delta=target-pos;
      setProgress(reduced.matches||Math.abs(delta)<.0006?target:pos+delta*(1-Math.exp(-dt/72)));
    }
    if(animator||Math.abs(target-pos)>.00001) schedule();
    else previousTime=0;
  }
  function stop(){
    animator=null;playing=false;updatePlayer();
  }
  function seek(to,duration=0,linear=false){
    stop();to=clamp(to);
    if(duration>0 && (linear||!reduced.matches)){
      playing=linear;
      animator={from:pos,to,duration,linear,elapsed:0};
      updatePlayer();schedule();
    }else{
      target=to;scrollTo(0,start+distance*to);setProgress(to);
    }
  }
  function gotoScene(i) {
    const into=rooms[clamp(i,0,rooms.length-1)].first/last;
    seek(into);
  }
  function togglePlay(){
    if(playing) return stop();
    if(pos>=.999)seek(0);
    seek(1,Math.max(240,frames.length/24*1000*(1-pos)),true);
  }
  function updatePlayer(){
    const label=playing?'Pause tour':pos>=.999?'Replay tour':pos<.001?'Play tour':'Resume tour';
    if(lastLabel===label) return;
    lastLabel=label;
    $('#player').setAttribute('aria-label',label);
    $('#play-label').textContent=label;
    $('#player use').setAttribute('href',playing?'#pause':pos>=.999?'#restart':'#play');
  }
  $('#player').onclick=togglePlay;
  $('#home').onclick=()=>location.assign('./');
  $('#tour-tab').onclick=()=>seek(0);
  const scenes=$('#scenes'), strip=$('#chapters');
  function showScenes(open){
    scenes.setAttribute('aria-expanded',String(open));
    strip.hidden=!open;
  }
  scenes.addEventListener('focusout',e=>{
    if(e.relatedTarget&&!strip.contains(e.relatedTarget))showScenes(false);
  });
  strip.addEventListener('focusout',e=>{
    if(e.relatedTarget!==scenes&&!strip.contains(e.relatedTarget))showScenes(false);
  });
  scenes.onclick=()=>showScenes(strip.hidden);
  strip.addEventListener('click',e=>{
    if(e.target.closest('button')){showScenes(false);scenes.focus({preventScroll:true})}
  });
  document.addEventListener('pointerdown',e=>{
    if(!strip.hidden&&!e.target.closest('#scenes,#chapters'))showScenes(false);
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!strip.hidden){
      e.stopImmediatePropagation();showScenes(false);scenes.focus({preventScroll:true});
    }
  },true);
  $('#enter').onclick=()=>seek(stops[1].center/last,7200);
  window.addEventListener('projectnavigation',e=>{
    stop();closeLayer();
    if(e.detail==='journey'||e.detail==='play'){
      seek(0);$('#home').focus({preventScroll:true});
      if(e.detail==='play')togglePlay();
    }
  });
  window.addEventListener('scroll',()=>{
    if(topLayer||animator)return;
    const next=clamp((scrollY-start)/distance);
    if(target===next && pos===next)return;
    target=next;
    if(scrollY>=start+distance+48 && target===1){setProgress(1);return}
    schedule();
  },{passive:true});
  for(const action of ['wheel','touchmove']) window.addEventListener(action,()=>{if(!topLayer)stop()}, {passive:true});
  window.addEventListener('resize',resize);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
  const full=$('#fullscreen');
  const inFull=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function syncScreen(){
    const text=inFull()?'Exit fullscreen':'Enter fullscreen';
    full.title=text;full.setAttribute('aria-label',text);
    $('use[href="#expand"], use[href="#shrink"]').setAttribute('href',inFull()?'#shrink':'#expand');
  }
  if(!document.fullscreenEnabled&&!document.webkitFullscreenEnabled) full.style.display='none';
  full.onclick=async()=>{
    try{
      if(inFull()) await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
      else await (document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen).call(document.documentElement);
    }catch{full.style.display='none'}
  };
  document.addEventListener('fullscreenchange',syncScreen);
  document.addEventListener('webkitfullscreenchange',syncScreen);

  // A room opens in a modal, leaving the walkthrough beneath it in place.
  let tipTimer;
  const tip=$('#tip');
  function showRoom(i){
    activeRoom=(i+panoramaRooms.length)%panoramaRooms.length;
    const room=panoramaRooms[activeRoom];
    clearTimeout(tipTimer);
    pano.classList.remove('ready');
    tip.classList.remove('fade');
    tip.textContent='Loading view…';
    $('#pano-name').textContent=room.name;
    $('#pano-cover').src='assets/'+(panoramaRooms===kokoonRooms?'pano/':'stills/')+room.key+'.webp';
    $('#pano-cover').alt=room.name+' visualisation';
    setCurrent(views,activeRoom);
    views.forEach((v,j)=>v.style.setProperty('--fill',Number(activeRoom===j)));
    const failure=()=>{
      tip.textContent='Still view · 360° unavailable in this browser';
    };
    if(!viewer)return failure();
    viewer.open($('#sphere'),room.key,()=>{
      pano.classList.add('ready');
      tip.textContent=matchMedia('(pointer:coarse)').matches?'Drag to look around · Pinch to zoom':'Drag to look around · Scroll to zoom';
      tipTimer=setTimeout(()=>tip.classList.add('fade'),4700);
    },failure);
  }
  const pictures=[
    ['exterior','Garden approach'],['lounge','Lounge and staircase'],['suite','Upstairs bedroom'],['bath','Bathroom'],['view','Jungle view']
  ];
  function gallery(i){
    depth=(i+pictures.length)%pictures.length;
    const [file,label]=pictures[depth];
    $('#still').src='assets/stills/'+file+'.webp';
    $('#still').alt=label;
    $('#still-title').textContent=pad(depth+1)+' / '+pad(pictures.length)+'  ·  '+label;
  }
  $('.prev').onclick=()=>gallery(depth-1);
  $('.next').onclick=()=>gallery(depth+1);
  function closeLayer(){
    if(!topLayer)return;
    if(topLayer===pano){
      clearTimeout(tipTimer);
      viewer?.close();pano.classList.remove('ready');
    }
    topLayer.close();topLayer=null;
  }
  function openLayer(layer,villa){
    const scene=topLayer===details?depth:chapter;
    const room=villa?0:scene===4?2:scene;
    stop();closeLayer();
    if(layer==='tour')return;
    topLayer=$('#'+layer);
    topLayer.showModal();
    if(layer==='pano'){
      const single=villa==='kokoon';
      panoramaRooms=single?kokoonRooms:elegantRooms;
      $('#which-pano').textContent=(single?'Kokoon':'Elegant Cocoon')+' · 360°';
      $('#views').classList.toggle('six',single);
      views=navigation($('#views'),showRoom,panoramaRooms);
      showRoom(room);
    }
    if(layer==='details'){
      details.scrollTop=0;
      gallery(chapter);
    }
  }
  $('#menu-launch').onclick=()=>openLayer('menu');
  $$('[data-model]').forEach(b=>b.onclick=()=>{
    stop();
    closeLayer();
    window.CocoonModel.open(b.dataset.model);
  });
  $('#back-to-tour').onclick=closeLayer;
  $$('[data-open]').forEach(button=>button.onclick=()=>openLayer(button.dataset.open,button.dataset.villa));
  for(const d of [pano,details,menu]){
    d.querySelector('.dismiss').onclick=closeLayer;
    d.addEventListener('cancel',e=>{e.preventDefault();closeLayer()});
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const b=d.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)closeLayer();
    });
  }
  const tools=$$('#pano-tools button');
  tools[0].onclick=()=>viewer.zoom(1);
  tools[1].onclick=()=>viewer.zoom(-1);
  tools[2].onclick=()=>viewer.reset();
  const range=$('#lens-range'), ratio=$('#magnify');
  range.oninput=()=>viewer.magnification(Number(range.value)/100);
  $('#sphere').addEventListener('magnification',e=>{
    const raw=e.detail;
    range.value=Math.round(raw*100);
    const text=raw.toFixed(1)+'×';
    if(ratio.textContent!==text)ratio.textContent=text;
    range.setAttribute('aria-valuetext', text);
    range.parentElement.style.setProperty('--amount', ((raw-.78)/2.62).toFixed(4));
  });
  document.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey||e.defaultPrevented)return;
    if(e.target.closest('input,textarea,select,[contenteditable=true]'))return;
    if(!topLayer && (document.querySelector('dialog[open]')||scrollY>distance+1||e.target.closest('#project')))return;
    const k=e.key;
    if(topLayer===pano && viewer){
      const moves={ArrowUp:[0,6],ArrowDown:[0,-6],ArrowRight:[6,0],ArrowLeft:[-6,0]};
      if(Object.hasOwn(moves,k))viewer.pan(...moves[k]);
      else if(k==='+'||k==='=')viewer.zoom(1);
      else if(k==='-')viewer.zoom(-1);
      else if(k==='0')viewer.reset();
      else if(k==='PageUp'||k==='PageDown')showRoom(activeRoom+(k==='PageUp'?-1:1));
      else return;
    }else if(topLayer===details && (k==='ArrowLeft'||k==='ArrowRight')){
      gallery(depth+(k==='ArrowLeft'?-1:1));
    }else if(!topLayer){
      if(k==='ArrowRight') chapter===rooms.length-1?seek(1):gotoScene(chapter+1);
      else if(k==='ArrowLeft')gotoScene(chapter-1);
      else if(k==='End')seek(1);
      else if(k==='Home')seek(0);
      else if(k===' '&&!e.target.closest('button,a'))togglePlay();
      else if(['ArrowUp','ArrowDown','PageUp','PageDown'].includes(k)){stop();return}
      else return;
    }else return;
    e.preventDefault();
  });
  resize();
})();
