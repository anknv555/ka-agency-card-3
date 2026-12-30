'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const pages=all('.panel'),buttons=all('.steps button'),menu=$('#menu'),n=pages.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const weatherFX=precipitation();
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const links=all('a[href^="#"]');
let step,active=-1,pos=0,px=0,py=0,tx=0,ty=0,controller,lenis,ready=false;
serviceDemos();
let zoomed=false,returnTimer;
function lockScroll(e){if(!e.ctrlKey&&(!e.touches||e.touches.length===1))e.preventDefault()}
function focusCard(on){
 clearTimeout(returnTimer);
 document.body.classList.toggle('returning',!on);
 if(!on)returnTimer=setTimeout(()=>document.body.classList.remove('returning'),360);
 zoomed=on;
 for(const type of ['touchmove','wheel']){
   if(on)addEventListener(type,lockScroll,{passive:false});
   else removeEventListener(type,lockScroll);
 }
 document.body.classList.toggle('zoomed',on);
 if(on){
   clearTimeout(timer);
   if(lenis){lenis.scrollTo(active*step,{immediate:true,force:true});lenis.stop()}
   else window.scrollTo(0,active*step);
   closeMenu();
 }else lenis?.start();
 pages.slice(1).forEach(panel=>{
   const button=panel.querySelector('.zoom');
   const big=on&&panel.classList.contains('active');
   button.textContent=big?'↙':'↗';
   button.setAttribute('aria-label',big?'Вернуться к прокрутке':'Приблизить карточку');
   button.setAttribute('aria-pressed',String(big));
 });
}
for(const panel of pages.slice(1)){
 panel.insertAdjacentHTML('beforeend','<button class="zoom" aria-label="Приблизить карточку" aria-pressed="false">↗</button>');
 panel.addEventListener('click',e=>{
   if(!panel.classList.contains('active')||e.target.closest('a,input,label,select,button:not(.zoom)'))return;
   focusCard(!zoomed);
 });
}
document.addEventListener('click',e=>{if(zoomed&&!e.target.closest('.panel'))focusCard(false)});


function resize(){
 step=(document.documentElement.scrollHeight-innerHeight)/n;
 if(ready)paint();
}
function navigate(i){
 if(zoomed)focusCard(false);
 clearTimeout(timer);
 origin=clamp(i,0,n);settled=false;
 const target=origin*step;
 if(lenis)lenis.scrollTo(target,{duration:Math.min(2.2,(pos<.9&&i===1?1.64:.73)+Math.abs(i-pos)*.18),force:true});
 else window.scrollTo({top:target,behavior:reduced.matches?'instant':'smooth'});
}
function closeMenu(){
 menu.setAttribute('aria-expanded','false');menu.lastElementChild.textContent='+';
}
menu.onclick=()=>{
 if(menu.getAttribute('aria-expanded')==='true')return closeMenu();
 menu.setAttribute('aria-expanded','true');menu.lastElementChild.textContent='−';
};
document.addEventListener('click',e=>{if(!e.target.closest('aside')||e.target.closest('a'))closeMenu()});
links.forEach(a=>a.onclick=e=>{
 if(e.ctrlKey||e.metaKey)return;
 e.preventDefault();navigate(pages.indexOf($(a.hash)));
});
buttons.forEach((b,i)=>b.onclick=()=>navigate(active+(i?1:-1)));
addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeMenu();if(zoomed)focusCard(false);return}
 if(zoomed){if(['ArrowDown','ArrowUp','PageDown','PageUp','Home','End'].includes(e.key))e.preventDefault();return}
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
   e.preventDefault();navigate(active+(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1));
 }
});
let touch;
addEventListener('touchstart',e=>{origin=Math.round(pos);settled=false;touch=e.touches.length===1?e.touches[0]:null},{passive:true});
addEventListener('touchend',e=>{
 if(zoomed){touch=null;return}
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))navigate(active-Math.sign(dx));
 touch=null;
 syncPosition();
},{passive:true});
let timer,origin=0,settled=true,lastWheel=-1000,wheelDirection=0;
addEventListener('wheel',e=>{
 if(zoomed||e.ctrlKey||!e.deltaY||e.target.closest('#sections')&&innerWidth<=800)return;
 const direction=Math.sign(e.deltaY);
 if(direction!==wheelDirection||performance.now()-lastWheel>210){
   origin=Math.round(pos);
   settled=false;
   if(lenis&&lenis.isScrolling)lenis.scrollTo(scrollY,{immediate:true,force:true});
 }
 wheelDirection=direction;lastWheel=performance.now();
},{passive:true,capture:true});
addEventListener('touchcancel',()=>touch=null);

function syncPosition(){
 if(!step)return;
 if(Math.abs(scrollY/step-active)>.035)document.body.classList.remove('returning');
 if(zoomed){pos=active;paint();return}
 if(settled){origin=Math.round(pos);settled=false}
 pos=clamp(scrollY/step,0,n);
 clearTimeout(timer);
 timer=setTimeout(()=>{
   if(touch)return;
   settled=true;
   let dest=Math.round(pos);
   if(dest===origin&&Math.abs(pos-origin)>.075)dest+=Math.sign(pos-origin);
   if(Math.abs(pos-dest)>.008)navigate(dest);
 },240);
 paint();
}
function paint(){
 const selected=Math.round(pos),mobile=innerWidth<=800, p=reduced.matches?selected:pos;
 document.body.classList.toggle('street',selected===n);
 const prev=window.routePosition??p;
 window.routePosition=p;
 weatherFX.start(p);
 if(selected!==active){
   active=selected;
   pages.forEach((el,i)=>{
     el.classList.toggle('active',i===active);
     el.inert=i!==active;
   });
   for(const a of links){
     if(a.hash==='#'+pages[active].id)a.setAttribute('aria-current','page');
     else a.removeAttribute('aria-current');
   }
   $('.steps span').textContent=String(active+1).padStart(2,'0')+' / 08';
   buttons[0].disabled=active===0;buttons[1].disabled=active===n;
   $('.hint').hidden=active!==0;
   if(!reduced.matches){
     const label=pages[active].querySelector('small,.eyebrow');
     label?.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
   }
 }
 const entry=clamp(p);
 document.body.classList.toggle('above',p<.48);
 $('#sky').style.opacity=1-clamp((entry-.13)/.68);
 $('#sky').style.transform='scale('+(1+entry*.58)+') translateY('+(-entry*10)+'%)';
 $('.hint').style.opacity=1-clamp(entry*4);
 $('.light').style.opacity=.42+entry*.58;
 $('.track i').style.transform='translateY('+p/n*809+'%)';
 pages.forEach((el,i)=>{
   const d=i-p,dist=Math.abs(d),sgn=Math.sign(d);
   if(i===0){
     el.style.visibility=p<1?'visible':'hidden';
     el.style.opacity=1-clamp(entry*2.7);
     el.style.transform='translate(-50%,-50%) translateY('+(-entry*55)+'vh) scale('+(1+entry*.19)+')';
     return;
   }
   if(dist>=.97||reduced.matches&&i!==selected){el.style.visibility='hidden';return}
   el.style.visibility='visible';
   const ang=d*4.15;
   const shift=mobile?innerWidth*.46:innerWidth*.34;
   const x=Math.sin(ang)*shift-(i===n?(mobile?0:innerWidth*.095):0);
   const y=d*innerHeight*.55-Math.sin(d*3.14)*innerHeight*.09-(i===n?innerHeight*(mobile?.166:.12):0);
   const z=(Math.cos(ang)-1)*(mobile?310:410);
   const spin=ang*41;
   el.style.opacity=clamp(1.13-dist*2.35);
   el.style.setProperty('--ink',clamp(1.35-dist*5));
   el.style.zIndex=String(100-Math.round(dist*40));
   el.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+(spin+px*6+(mobile||i===n||reduced.matches?0:-5))+'deg) rotateX('+(-py*5+sgn*Math.sin(ang)*6)+'deg) rotateZ('+(mobile||reduced.matches?0:1.6)+'deg)';
   weatherFX.spiral(dist,x,y,sgn,dist>Math.abs(prev-i));
 });
}
function setup(){
 controller?.abort();controller=new AbortController();
 lenis?.destroy();lenis=null;
 if(!reduced.matches){

   if(matchMedia('(pointer:fine)').matches&&window.Lenis)lenis=new Lenis({lerp:.115,wheelMultiplier:1.45});
 }
 resize();syncPosition();
}
addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse'&&!reduced.matches){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}
});
function tick(t){
 lenis?.raf(t);
 if(Math.abs(tx-px)+Math.abs(ty-py)>.002&&!reduced.matches){
   px+=(tx-px)*.09;py+=(ty-py)*.09;paint();
 }
 requestAnimationFrame(tick);
}
addEventListener('resize',()=>{resize();syncPosition()});
addEventListener('scroll',syncPosition,{passive:true});
reduced.addEventListener('change',setup);
addEventListener('hashchange',()=>{const id=pages.findIndex(e=>'#'+e.id===location.hash);if(id>=0)navigate(id)});
Promise.all([document.fonts.ready, Promise.race([document.querySelector('#sky img').decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,3000))])]).then(()=>{
 setup();ready=true;if(matchMedia("(pointer:fine)").matches)requestAnimationFrame(tick);
 if(location.hash)dispatchEvent(new Event('hashchange'));
 const splash=$('.loading');
 const start=performance.now();
 function boot(now){
   const ratio=reduced.matches?1:clamp((now-start)/1550);
   splash.querySelector('output').textContent='/'+String(Math.round(100*ratio)).padStart(2,'0');
   splash.style.setProperty('--percent',ratio*100+'%');
   if(ratio<1){requestAnimationFrame(boot);return}
   splash.classList.add('done');
   if(!reduced.matches&&window.gsap)gsap.from('.hello',{opacity:0,y:22,filter:'blur(8px)',duration:1.1,delay:.25,ease:'power3.out'});
 }
 requestAnimationFrame(boot);
});
