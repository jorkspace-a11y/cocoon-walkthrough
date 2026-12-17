(() => {
  const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const root='assets/project/';
  function navigate(id) {
    window.dispatchEvent(new CustomEvent('projectnavigation',{detail:id}));
    if(id==='journey'||id==='play')return;
    const to=document.getElementById(id);
    if(!to)return;
    const dest= Math.max(0,to.getBoundingClientRect().top+scrollY-(id==='project'?0:$('.section-nav').offsetHeight));
    // A direct jump out of the film avoids forcing the whole route to play at high speed.
    const nearby=Math.abs(dest-scrollY)<innerHeight*1.8;
    window.scrollTo({top:dest,behavior:nearby&&!reduced.matches?'smooth':'instant'});
    to.tabIndex=-1;
    to.focus({preventScroll:true});
  }
  all('[data-go]').forEach(b=>b.onclick=()=>navigate(b.dataset.go));
  $('[data-play-elegant]').onclick=()=>navigate('play');
  const links=all('.section-nav a[href^="#"]');
  for(const a of links){
    a.onclick=e=>{e.preventDefault();navigate(a.hash.slice(1))};
  }
  const blocks=links.map(a=>$(a.hash));
  function highlight(){
    const n=blocks.reduce((current,el,i)=>el.getBoundingClientRect().top<innerHeight*.38?i:current,0);
    links.forEach((link,i)=>{
      if(i===n)link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    });
  }
  let observer;
  function watchSections(){
    observer?.disconnect();
    // Use a narrow band at 38% of the viewport height, independent of its width.
    const cut=Math.round(innerHeight*.38);
    observer=new IntersectionObserver(highlight,{rootMargin:'-'+(cut-1)+'px 0px -'+(innerHeight-cut)+'px 0px'});
    blocks.forEach(b=>observer.observe(b));
    highlight();
  }
  window.addEventListener('resize',watchSections);
  watchSections();

  const places=[
    ['Cocoon villas',92,20,'cocoon','The proposed site for Elegant Cocoon and Kokoon.'],
    ['Gray Wellness',70,47,'wellness','The planned four-storey wellness club and pool deck.'],
    ['Villa area',56,20,'villas','The existing villa accommodation at K-Club Ubud.'],
    ['Kraton',81,22,'kraton','Kraton, near the proposed Cocoon villa site.'],
    ['Akar Restaurant',65,38,'akar','The resort restaurant overlooks the forest.'],
    ['Mekar Jungle Spa',73,66,'mekar','Spa treatment spaces among the trees.'],
    ['Kanva Luxury Lodge',47,75,'kanva','The resort’s tented lodges.'],
    ['Invisible Villa',8,90,'invisible','A mirrored façade reflects the surrounding greenery.']
  ];
  let selected=0;
  const pins=places.map(([label,x,y],i)=>{
    const b=document.createElement('button');
    b.setAttribute('aria-label',label);b.title=label;
    b.style.left=x+'%';b.style.top=y+'%';
    b.setAttribute('aria-pressed',String(!i));
    b.textContent=i+1;b.onclick=()=>showPlace(i);
    $('#markers').append(b);return b;
  });
  function showPlace(i){
    selected=(i+places.length)%places.length;
    const [label,,,file,note]=places[selected];
    pins.forEach((b,j)=>b.setAttribute('aria-pressed',String(selected===j)));
    $('#place-number').textContent='0'+(selected+1)+' / 08';
    $('#place-img').src=root+file+'.webp';
    $('#place-img').alt=label+(selected<2?' visualisation':'');
    $('#place-name').textContent=label;
    $('#place-description').textContent=note;
  }
  $('.travel .left').onclick=()=>showPlace(selected-1);
  $('.travel .right').onclick=()=>showPlace(selected+1);

  const floors=[
    ['Thermal circuit & pool deck','Saunas, a steam room, plunge pools and hot pools surround a relaxation lounge.','ba'],
    ['Nourishment & vitality','The Vitality Bar shares this floor with an oxygen bar, an IV station and consultation rooms.','ab'],
    ['Performance & recovery','Plans include a cryotherapy cabin, a hyperbaric chamber and massage rooms.','ba'],
    ['Diagnostics & aesthetics','The proposed treatment spaces include thermal mapping, red light therapy, dry flotation and facial treatments.','ba']
  ];
  let floor=0;
  let photo=0;
  const choices=floors.map(([label],i)=>{
    const btn=document.createElement('button');
    btn.innerHTML='<span>0'+(i+1)+'</span>'+label+'<svg aria-hidden="true"><use href="#arrow"/></svg>';
    btn.onclick=()=>setFloor(i,0);
    $('#levels').append(btn);
    return btn;
  });
  function setFloor(i,j){
    floor=i;photo=j;
    const [name,facilities,order]=floors[i];
    choices.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)));
    $('#floor-count').textContent='Level '+(i+1)+' · View '+(j+1)+' / 2';
    $('#floor-info').textContent=facilities;
    $('#level-img').src=root+'w'+(i+1)+order[j]+'.webp';
    $('#level-img').alt=name+' concept rendering, view '+(j+1);
  }
  $('#level-view').onclick=()=>setFloor(floor,1-photo);
  setFloor(0,0);

  const dialog=$('#project-view'), film=$('#kokoon-film'), plan=$('#plan-image');
  function feature(key){
    const video=key==='film', name=key==='elegant'?'Elegant Cocoon':'Kokoon';
    $('#feature-title').textContent=name+(video?'':' · Floor plan');
    $('#feature-caption').textContent=video?'Architectural visualisation · Single-storey villa':(key==='elegant'?'The plan shows 70 m² downstairs and 91 m² upstairs. K-Club’s sales page lists approximately 165 m².':'The plan gives a total area of 158.4 m².')+' Select the drawing to zoom.';
    $('#plan-scroll').hidden=video;film.hidden=!video;
    if(!video){
      plan.src=root+key+'-plan.webp';plan.alt=name+' floor plan';
      plan.classList.remove('large');plan.setAttribute('tabindex','0');plan.setAttribute('role','button');plan.setAttribute('aria-pressed','false');
    }
    dialog.showModal();
    if(video){
      if(!film.src)film.src=root+'kokoon.mp4';
      film.currentTime=0;
      film.play().catch(()=>{});
    }
  }
  plan.onclick=()=>plan.setAttribute('aria-pressed',String(plan.classList.toggle('large')));
  plan.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();plan.click()}};
  all('[data-plan]').forEach(b=>b.onclick=()=>feature(b.dataset.plan));
  $('[data-kokoon-film]').onclick=()=>feature('film');
  dialog.querySelector('.dismiss').onclick=()=>dialog.close();
  dialog.onclose=()=>film.pause();
  document.addEventListener('visibilitychange',()=>{if(document.hidden)film.pause()});
})();
