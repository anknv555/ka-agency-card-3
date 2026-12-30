'use strict';
const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
const canvas=$('#print'), ctx=canvas.getContext('2d'), tau=2*Math.PI;
// A stack of elliptical ink impressions. Draw back to front around a tilted axis.
function ink(open=1){
 ctx.setTransform(2,0,0,2,600,600);
 ctx.clearRect(-300,-300,600,600);
 ctx.rotate(-.64);
 const phase=(1-open)*1.3;
 for(let j=0;j<68;j++){
   const a=tau*(j+1)/68;
   ctx.save();
   ctx.translate(open*158*Math.cos(a),open*116*Math.sin(a));
   ctx.rotate(a*open+.54+.46*Math.sin(phase+2*a));
   ctx.beginPath();
   ctx.ellipse(0,0,127+12*Math.sin(a*3+phase),51+23*Math.cos(a*2+phase),0,0,tau);
   ctx.fillStyle='#000';ctx.fill();
   ctx.lineWidth=1.5;ctx.strokeStyle='#fff';ctx.stroke();
   ctx.restore();
 }
}
ink();
const panels=all('.rail article');
panels.forEach((p,k)=>{
 for(let j=0;j<15;j++){
   const line=document.createElement('i');
   line.style.transform='rotate('+j*(3+k*2)+'deg) scale('+(1-j*(k%2?.06:.035))+')';
   p.querySelector('.glyph').append(line);
 }
});
all('.strip div').forEach(el=>el.append(el.firstElementChild.cloneNode(true)));
all('.label').forEach(el=>el.insertAdjacentHTML('beforeend','<i class="rule"></i>'));
const titles=all('h1,h2');
const manifesto=$('#manifest h2');
const originalRows=[...manifesto.children].map(row=>row.textContent);
const narrow=matchMedia('(max-width:800px) and (orientation:portrait)');
function arrangeManifest(){
 const rows=narrow.matches?['Сначала','выясняю,','зачем вам','сайт. Затем','собираю','прототип','и вместе','с вами','проверяю,','как он','работает.']:originalRows;
 manifesto.classList.toggle('compact',narrow.matches);
 manifesto.replaceChildren(...rows.map(text=>{
   const row=document.createElement('span');
   row.textContent=text;
   return row;
 }));
 fit();
}
arrangeManifest();
narrow.addEventListener('change',arrangeManifest);
// Fit each title to its column after the local Cyrillic face is ready.
function fit(){
 titles.forEach(t=>{
   t.style.fontSize='';
   const width=t.matches('h1')?innerWidth*(innerWidth<=800?.889:.548):
     t.closest('.bio')?t.clientWidth:t.parentElement.clientWidth-2*parseFloat(getComputedStyle(t.parentElement).paddingLeft);
   const max=Math.max(...[...t.children].map(s=>{const r=document.createRange();r.selectNodeContents(s);return r.getBoundingClientRect().width}));
   if(max>0)t.style.fontSize=Math.min(t.closest(".rail")?innerHeight*.19:t.matches(".compact")?innerHeight*.062:Infinity,parseFloat(getComputedStyle(t).fontSize)*width/max*(t.closest('#manifest')?.99:.985))+'px';
 });
}
let lenis;
all('a[href^="#"]').forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();
 const target=$(a.hash);
 if(lenis)lenis.scrollTo(target,{duration:1});
 else target.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
const rail=$('.rail'), buttons=all('.controls button');
const services=$('#services'), stage=$('.stage'), count=panels.length-1;
const lines=Array.from({length:28},()=>$('.sculpture').appendChild(document.createElement('i')));
const notes=panels.map(panel=>$('.descriptions').appendChild(panel.querySelector('p').cloneNode(true)));
let current=0, lastProgress;
function renderServices(progress){
 if(lastProgress===progress)return;
 lastProgress=progress;
 current=progress*count;
 const index=Math.round(current);
 $('.controls span').textContent='0'+(index+1)+' / 05';
 buttons[0].disabled=current<.001;
 buttons[1].disabled=current>count-.001;
 if(!services.classList.contains('flow'))return;
 rail.style.transform='translate3d('+(-100*current)+'%,0,0)';
 lines.forEach((line,i)=>{
   const depth=i/(lines.length-1);
   const angle=depth*(12+214*progress);
   const scale=(1-depth*.79)*(.73+.27*progress);
   line.style.transform='rotate('+angle+'deg) scale('+scale+')';
 });
 notes.forEach((note,i)=>{
   const d=i-current;
   const blend=Math.max(0,Math.min(1,(.5-Math.abs(d))/.32));
   note.style.opacity=blend*blend*(3-2*blend);
   note.style.transform='translateY('+d*1.1+'em)';
 });
}
function syncServices(){
 if(services.classList.contains('flow')){
   const distance=services.offsetHeight-stage.offsetHeight;
   renderServices(Math.min(1,Math.max(0,-services.getBoundingClientRect().top/distance)));
 }else renderServices(rail.scrollLeft/(rail.clientWidth*count));
}
function moveService(step){
 const target=Math.max(0,Math.min(count,Math.round(current)+step));
 if(!services.classList.contains('flow')){
   rail.scrollLeft=target*rail.clientWidth;
   return;
 }
 const y=scrollY+services.getBoundingClientRect().top+(services.offsetHeight-stage.offsetHeight)*target/count;
 if(lenis)lenis.scrollTo(y,{duration:.8});
 else window.scrollTo({top:y,behavior:'smooth'});
}
buttons.forEach((button,i)=>button.onclick=()=>moveService(i?1:-1));
rail.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight'].includes(e.key)){
   e.preventDefault();moveService(e.key==='ArrowRight'?1:-1);
 }
};
let touch;
stage.addEventListener('touchstart',e=>touch=e.touches[0],{passive:true});
stage.addEventListener('touchend',e=>{
 if(!touch||!services.classList.contains('flow'))return;
 const dx=e.changedTouches[0].clientX-touch.clientX;
 if(Math.abs(dx)>Math.max(45,Math.abs(e.changedTouches[0].clientY-touch.clientY)*1.5))moveService(-Math.sign(dx));
 touch=null;
},{passive:true});
const motion=matchMedia('(prefers-reduced-motion:no-preference)');
function layoutServices(){
 services.classList.toggle('flow',motion.matches);
 services.classList.toggle('slider',!motion.matches);
 lastProgress=undefined;
 rail.style.transform='';
 rail.scrollLeft=0;
 fit();syncServices();
}
motion.addEventListener('change',layoutServices);
layoutServices();
rail.addEventListener('scroll',syncServices);
window.addEventListener('scroll',syncServices,{passive:true});
window.addEventListener('resize',syncServices);
function split(t){
 t.setAttribute('aria-label',t.innerText.replace(/\s+/g,' '));
 for(const s of t.children){
   s.setAttribute('aria-hidden','true');
   s.replaceChildren(...Array.from(s.textContent,c=>{const i=document.createElement('i');i.textContent=c;return i}));
 }
}
// Entrance: 0.8 seconds per character with a 35ms offset.
function letters(t){
 return gsap.fromTo(t.querySelectorAll('i'),{yPercent:126},{yPercent:0,duration:.8,stagger:t.closest('#manifest')?.009:.035,ease:'power4.out',paused:true});
}
function scramble(el){
 const value=el.dataset.original||(el.dataset.original=el.textContent);
 const chars='0123456789/<>*+#';
 clearInterval(el.timer);
 let frame=0;
 el.timer=setInterval(()=>{
  frame++;
  el.textContent=Array.from(value,(c,i)=>i<frame*value.length/15||c===' '?c:chars[Math.floor(Math.random()*chars.length)]).join('');
  if(frame>=15)clearInterval(el.timer);
 },36);
}
function loader(done){
 const intro=$('#intro'),out=$('output'),v={n:0};
 const tl=gsap.timeline({onComplete:()=>intro.style.display='none'});
 tl.set(intro,{display:'grid'})
 .fromTo('#intro .logo',{scale:.93},{scale:1,duration:.52,yoyo:true,repeat:1,ease:'power2.inOut'},0)
 .fromTo('#intro i',{scaleX:0},{scaleX:1,duration:1.1,ease:'power3.inOut'},0)
 .fromTo(v,{n:0},{n:100,duration:1.1,ease:'power3.inOut',onUpdate:()=>{
   out.textContent=String(v.n===100?100:Math.min(99,Math.floor(v.n+Math.random()*4))).padStart(3,'0')+'%';
 }},0).call(done,[],1.32).fromTo(intro,{yPercent:0},{yPercent:-101,duration:.68,ease:'power4.inOut'},1.18);
}
function pointer(signal){
 const cursor=$('#cursor');
 const move=axis=>gsap.quickTo($('.links .cta'),axis,{duration:.35,ease:'power3.out'});
 const x=move('x'),y=move('y');
 document.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   document.body.classList.add('custom');
   cursor.style.transform='translate3d('+e.clientX+'px,'+e.clientY+'px,0) scale('+(e.target.closest('#team article')?1.67:1)+')';
   const label=e.target.closest('a,button')?'CLICK':'';
   if(cursor.textContent!==label)cursor.textContent=label;
   const a=e.target.closest('.links .cta');
   if(a){const b=a.getBoundingClientRect();x((e.clientX-b.left-b.width/2)*.16);y((e.clientY-b.top-b.height/2)*.16)}
 },{signal});
 $('.links .cta').addEventListener('pointerleave',()=>{x(0);y(0)},{signal});
 document.documentElement.addEventListener('pointerleave',()=>document.body.classList.remove('custom'),{signal});
}
function burst(e){
 const b=document.createElement('div');b.className='burst';
 b.style.transform='translate('+e.clientX+'px,'+e.clientY+'px)';
 document.body.append(b);
 for(let i=0;i<14;i++){
   const r=document.createElement('i');b.append(r);
   const a='rotate('+i*360/14+'deg) ';
   r.animate([{transform:a+'translateY(4px)'},{transform:a+'translateY(54px)',opacity:0}],{duration:400,fill:'forwards',easing:'ease-out'});
 }
 setTimeout(()=>b.remove(),410);
}
function startAtTop(){
 if(location.hash)return;
 window.scrollTo(0,0);
 lenis?.scrollTo(0,{immediate:true,force:true});
}
window.addEventListener('pageshow',startAtTop);
document.fonts.ready.then(()=>{
 startAtTop();
 fit();syncServices();window.addEventListener('resize',fit);
 if(!window.gsap||!window.ScrollTrigger)return;
 gsap.registerPlugin(ScrollTrigger);gsap.ticker.lagSmoothing(0);
 ScrollTrigger.config({ignoreMobileResize:true});
 let first=true;
 gsap.matchMedia().add({motion:'(prefers-reduced-motion:no-preference)',tall:'(min-height:520px)',compact:'(max-width:800px)',desktop:'(min-width:801px) and (hover:hover) and (pointer:fine)'},context=>{
   if(!context.conditions.motion)return;
   const desk=context.conditions.desktop,ctrl=new AbortController(),signal=ctrl.signal;
   document.body.classList.add('motion');
   titles.filter(t=>t!==manifesto&&!t.closest('#team')).forEach(split);
   fit();
   if(desk)pointer(signal);
   // The portrait and biography enter separately on narrow screens.
   gsap.timeline({scrollTrigger:{trigger:'.portrait',start:'top 89%',once:true}})
     .from('.portrait',{clipPath:'inset(16% 12% 65% 12%)',y:48,duration:1.1,ease:'power3.out'})
     .from('.portrait img',{scale:1.16,yPercent:5,duration:1.45,ease:'power3.out'},0);
   gsap.timeline({scrollTrigger:{trigger:'.bio',start:'top 91%',once:true}})
     .from('.bio',{y:46,duration:1,ease:'power3.out'})
     .from('.bio small',{opacity:0,y:14,duration:.5},.06)
     .from('.bio h2 span',{opacity:0,yPercent:60,clipPath:'inset(0 0 100% 0)',duration:.85,stagger:.11,ease:'power3.out'},.12)
     .from('.bio .role,.bio p',{opacity:0,y:24,duration:.68,stagger:.12,ease:'power3.out'},.4);
   gsap.from(manifesto.children,{opacity:0,y:28,duration:.6,stagger:.045,ease:'power3.out',
     scrollTrigger:{trigger:manifesto,start:'top 92%',once:true}});
   titles.filter(t=>t.closest('footer')).forEach(t=>{
     ScrollTrigger.create({trigger:t,start:'top 94%',animation:letters(t),once:true});
   });
   syncServices();
   const hero=letters($('h1'));
   if(first){
     first=false;
     const shape={open:0};
     ink(0);
     const unfold=gsap.to(shape,{open:1,duration:1.55,ease:'power3.inOut',paused:true,onUpdate:()=>ink(shape.open)});
     loader(()=>{hero.play();unfold.play()});
   }else{hero.progress(1);ink()}
   all('.rule').forEach(el=>gsap.fromTo(el,{scaleX:0},{scaleX:1,duration:.9,ease:'power4.out',scrollTrigger:{trigger:el,start:'top 93%',once:true}}));
   all('[data-code]').forEach(el=>{
     el.addEventListener('pointerenter',()=>scramble(el),{signal});
     if(!el.closest('#services'))ScrollTrigger.create({trigger:el,start:'top 89%',once:true,onEnter:()=>scramble(el)});
   });
   const loops=all('.strip div').map(el=>gsap.fromTo(el,{xPercent:0},{xPercent:-50,ease:'none',duration:49,repeat:-1}));
   if(desk&&window.Lenis){
     lenis=new Lenis({lerp:.07,wheelMultiplier:.7,smoothWheel:true,syncTouch:true});
     lenis.on('scroll',ScrollTrigger.update);
   }

   function tick(t){
     lenis?.raf(t*1000);
     const speed=1+Math.min(3,Math.abs(lenis?.velocity||0)/13);
     loops.forEach(a=>a.timeScale(a.timeScale()+(speed-a.timeScale())*.1));
   }
   gsap.ticker.add(tick);
   document.addEventListener('click',burst,{signal});
   ScrollTrigger.refresh();
   return ()=>{
     ctrl.abort();gsap.ticker.remove(tick);lenis?.destroy();lenis=null;ink();$('#intro').style.display='none';
     document.body.classList.remove('motion','custom');
     all('h1 span,h2 span').forEach(s=>s.textContent=s.textContent);

     all('[data-code]').forEach(el=>{clearInterval(el.timer);if(el.dataset.original)el.textContent=el.dataset.original});
   };
 });
});
