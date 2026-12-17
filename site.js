const el=id=>document.getElementById(id)
const walk=el('walk'), panel=el('panel'), movie=el('movie'), villa=el('villa'), drawing=el('drawing'), sphere=el('sphere')
const rooms=['Garden','Bedroom','Lounge','Bathroom'], cuts=[0,37,73,131]
let room=0,playing=false,mode='',previous=-1
const height=()=>document.documentElement.scrollHeight-innerHeight
function pause(){playing=false;walk.pause();el('play').textContent='▶ Play'}
function go(n){pause();menuClose();scrollTo(0,height()*(n?cuts[n]+1:0)/188)}
function togglePlay(){
 if(playing)return pause()
 if(walk.ended||walk.currentTime>12.49)walk.currentTime=0
 playing=true;el('play').textContent='Ⅱ Pause'
 walk.play().catch(pause)
 requestAnimationFrame(advance)
}
function advance(){if(!playing)return;scrollTo(0,height()*walk.currentTime/walk.duration);requestAnimationFrame(advance)}
walk.onended=()=>{pause();scrollTo(0,height())}
function buttons(id,names,action,selected){
 const box=el(id);box.replaceChildren()
 names.forEach((name,i)=>{const b=document.createElement('button');b.textContent=name;b.onclick=()=>action(i);b.classList.toggle('selected',i===selected);box.append(b)})
}
buttons('chapters',rooms,go,0)
function render(){
 const p=Math.min(1,Math.max(0,scrollY/height())),f=p*188
 if(!playing&&walk.readyState&&Math.abs(walk.currentTime-p*12.53)>.018)walk.currentTime=p*12.53
 walk.style.transform='scale('+(innerWidth>850?1+.31*Math.max(0,1-p*6):1)+')'
 el('progress').style.width=p*100+'vw'
 room=cuts.filter(v=>v<=f).length-1
 walk.style.objectPosition=innerWidth<=850?['50%','83%','53%','55%'][room]+' center':'';
 const current=f<2?-1:room
 if(current===previous)return
 previous=current
 document.body.classList.toggle('active',current>=0)
 document.querySelector('h1').innerHTML=current<0?'Inside Elegant<br>Cocoon':rooms[room]
 document.querySelector('small').textContent=current<0?'K-Club Ubud · Bali':'Elegant Cocoon  /  0'+(room+1)
 Array.from(el('chapters').children).forEach((b,i)=>b.classList.toggle('selected',i===room))
}
walk.onloadedmetadata=render
window.onscroll=render;window.onresize=()=>{render();if(panel.open&&mode==='pano')paint()}
window.onwheel=window.ontouchmove=pause
function menuClose(){el('nav').classList.remove('open');el('menu').setAttribute('aria-expanded','false')}
el('menu').onclick=()=>el('menu').setAttribute('aria-expanded',el('nav').classList.toggle('open'))
const sets=[['exterior','suite','lounge','bath'],['k-exterior','k-terrace','k-lounge','k-study','k-suite','k-bath']]
function views(n=0){
 const pano=mode==='pano', files=pano?sets[villa.selectedIndex]:mode==='plans'?['elegant-plan','kokoon-plan']:['map','wellness','w1b','w1a','w2b','w2a','w3b','w3a','w4b','w4a']
 const titles=pano?(villa.selectedIndex?['Garden','Terrace','Lounge','Study','Bedroom','Bathroom']:rooms):mode==='plans'?['Elegant Cocoon','Kokoon']:['Resort map','Gray Wellness',...Array.from({length:8},(_,i)=>'Level '+(1+(i>>1))+' · '+(i%2?'B':'A'))]
 buttons('options',titles,views,n)
 const src='media/'+files[n]+'.webp'
 if(pano)loadSphere(src)
 else{drawing.alt=titles[n];drawing.src=src}
}
villa.onchange=()=>views()
function openView(type){
 pause();menuClose();mode=type
 el('heading').textContent={film:'Kokoon  /  Villa film',pano:'360°  /  Drag to look around',plans:'Villa plans',resort:'K-Club Ubud'}[type]
 for(const id of ['sphere','zoom','villa'])el(id).hidden=type!=='pano'
 el('tools').hidden=type==='film';movie.hidden=type!=='film';drawing.hidden=['pano','film'].includes(type)
 el('status').textContent=''
 panel.showModal()
 if(type==='film'){movie.play().catch(()=>{});return}
 villa.selectedIndex=0;views(type==='pano'?room:0)
}
panel.onclose=()=>{movie.pause();mode=''}
window.onkeydown=e=>{
 if(panel.open){if(mode==='pano'&&e.target!==villa&&e.key.startsWith('Arrow')){e.preventDefault();turn(({ArrowRight:1,ArrowLeft:-1}[e.key]||0)*.12,({ArrowUp:1,ArrowDown:-1}[e.key]||0)*.12)}return}
 if(e.key==='Escape')menuClose()
 if(e.key==='ArrowRight'||e.key==='ArrowLeft')go((room+(e.key==='ArrowRight'?1:3))%4)
 if(['PageDown','PageUp','ArrowDown','ArrowUp','Home','End'].includes(e.key))pause()
}
render()

