// Navigation, fluted imagery and a short introduction gated on the first frame.
(()=>{
  const $=s=>document.querySelector(s);
  const reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const nav=$('#tour-nav'), rule=$('.moving-rule'), toggle=$('#projects-toggle'), panel=$('#projects-list');
  const marker=button=>{
    rule.style.setProperty('--x',button.offsetLeft+'px');
    rule.style.setProperty('--w',button.offsetWidth+'px');
  };
  function rest(){marker(panel.hidden?$('#tour-tab'):toggle)}
  const links=Array.from(panel.querySelectorAll('button'));
  function setOpen(b){
    panel.hidden=!b;
    toggle.setAttribute('aria-expanded',String(b));
    if(!b&&panel.contains(document.activeElement))toggle.focus({preventScroll:true});
    rest();
  }
  const preview=$('#preview-img');
  for(const link of links) {
    function swap(){
      const src='assets/project/'+link.dataset.preview+'.webp';
      if(preview.getAttribute('src')===src)return;
      preview.src=src;
      if(!reduce.matches)preview.animate([{opacity:.25,transform:'scale(1.08)'},{opacity:1,transform:'none'}],{duration:370,easing:'ease-out'});
    }
    link.addEventListener('focus',swap);
    link.addEventListener('pointerenter',swap);
    link.addEventListener('click',()=>setOpen(false),{capture:true});
  }
  nav.querySelectorAll(':scope>button').forEach(b=>{
    for(const type of ['pointerenter','focus'])b.addEventListener(type,()=>marker(b));
    if(b!==toggle)b.addEventListener('click',()=>setOpen(false),{capture:true});
  });
  nav.addEventListener('pointerleave',rest);
  nav.addEventListener('focusout',e=>{if(!nav.contains(e.relatedTarget))setOpen(false)});
  toggle.onclick=()=>setOpen(panel.hidden);
  nav.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&!panel.hidden){e.preventDefault();setOpen(false);toggle.focus();return}
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      if(panel.hidden&&e.target!==toggle)return;
      e.preventDefault();setOpen(true);
      const k=links.indexOf(document.activeElement), inc=e.key==='ArrowDown'?1:-1;
      links[k<0?(inc>0?0:links.length-1):(k+inc+links.length)%links.length].focus();
    }
  });
  document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!nav.contains(e.target))setOpen(false)});
  window.addEventListener('resize',()=>{if(nav.offsetWidth)rest();else if(!panel.hidden)setOpen(false)});
  new ResizeObserver(rest).observe(nav);
  document.fonts.ready.then(rest);
  const cover=$('#cover img'), curtain=$('#curtain');
  const delay=t=>new Promise(r=>setTimeout(r,t));

  // Each flute samples a wider interval near its edges. Use a real project
  // photograph and only redraw on pointer movement or a change of size.
  function glass(canvas,source,pointer){
    if(!source.naturalWidth||!canvas.clientWidth)return;
    const w=Math.min(1800,canvas.clientWidth*1.25)|0;
    const h=Math.round(w*canvas.clientHeight/canvas.clientWidth);
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
    const c=canvas.getContext('2d'), sw=source.naturalWidth, sh=source.naturalHeight;
    const scale=Math.max(w/sw,h/sh), rib=Math.max(12,Math.round(w/55));
    const dx=(sw-w/scale)*.5,dy=(sh-h/scale)*.5;
    for(let x=0;x<w;x++){
      const centre=Math.floor(x/rib)*rib+rib/2;
      const n=(x-centre)*2/rib;
      const focus=pointer==null?0:Math.exp(-Math.pow((x/w-pointer)/.14,2));
      const sx=dx+(centre+n*(.45+.32*n*n+focus*.73)*rib)/scale;
      const z=1+(1-n*n)*(.55+focus*1.8);
      const cropH=h/(scale*z);
      c.drawImage(source,Math.max(0,Math.min(sw-2,sx)),dy+(h/scale-cropH)*.5,1.6/scale,cropH,x,0,1,h);
    }
    for(let i=0;i<w;i+=rib){
      const g=c.createLinearGradient(i,0,i+rib,0);
      g.addColorStop(0,'#0005');g.addColorStop(.1,'#fff2');g.addColorStop(.5,'transparent');g.addColorStop(.96,'#0006');g.addColorStop(1,'#fff3');
      c.fillStyle=g;c.fillRect(i,0,rib,h);
    }
  }
  const footer=$('#footer-glass'), menu=$('#menu-glass');
  const source=new Image();
  source.src='assets/index/lounge.webp';
  let frame;
  function paint(e){
    const r=footer.getBoundingClientRect();
    const x=e&&!reduce.matches?(e.clientX-r.x)/r.width:null;
    cancelAnimationFrame(frame);
    frame=requestAnimationFrame(()=>glass(footer,source,x));
  }
  source.onload=()=>paint();
  new ResizeObserver(()=>paint()).observe(footer);
  new ResizeObserver(()=>glass(menu,cover)).observe(menu);
  for(const t of ['pointermove','pointerleave'])footer.parentElement.addEventListener(t,e=>paint(t==='pointerleave'?null:e));
  let closing=false;
  function skip(){
    curtain.remove();closing=true;
    for(const action of ['wheel','touchstart','pointerdown','keydown'])window.removeEventListener(action,skip);
  }
  async function intro(){
    if(reduce.matches||scrollY>0||location.hash||document.hidden)return skip();
    curtain.hidden=false;
    for(const action of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(action,skip,{passive:true});
    const imageReady=cover.decode().then(()=>{
      if(closing)return;
      const [left,right]=curtain.querySelectorAll('canvas');
      glass(left,cover);
      right.width=left.width;right.height=left.height;
      right.getContext('2d').drawImage(left,0,0);
    }).catch(()=>{});
    await Promise.race([Promise.all([imageReady,document.fonts.ready,delay(420)]),delay(2000)]);
    if(closing)return;
    curtain.classList.add('open');
    const title=$('#intro h1');
    if(!reduce.matches)title.querySelectorAll('span').forEach((word,i)=>{
      word.animate([{opacity:0,transform:'translateY(.35em)',clipPath:'inset(0 0 93%)'},{opacity:1,transform:'none',clipPath:'inset(-10%)'}],{duration:620,delay:185+65*i,easing:'cubic-bezier(.18,.76,.19,1)',fill:'backwards'});
    });
    await delay(670);
    skip();
  }
  intro().catch(skip);
})();
