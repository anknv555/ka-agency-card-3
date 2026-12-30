'use strict';
const $=q=>document.querySelector(q),all=q=>[...document.querySelectorAll(q)];
const pages=all('.panel'),buttons=all('.steps button'),menu=$('#menu'),n=pages.length-1;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lines=Array.from({length:26},()=>$('.sculpture').appendChild(document.createElement('i')));
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(v,b));
const links=all('a[href^="#"]');
let step,active=-1,pos=0,px=0,py=0,tx=0,ty=0,controller,lenis,ready=false;
const ticker=$('.ticker');ticker.textContent=ticker.textContent.repeat(12);
function resize(){
 step=(document.documentElement.scrollHeight-innerHeight)/n;
 if(ready)paint();
}
function navigate(i){
 clearTimeout(timer);
 origin=clamp(i,0,n);settled=false;
 const target=origin*step;
 if(lenis)lenis.scrollTo(target,{duration:Math.min(1.65,.53+Math.abs(i-pos)*.2),force:true});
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
 if(e.key==='Escape')closeMenu();
 if(e.altKey||e.metaKey||e.ctrlKey)return;
 if(['ArrowRight','ArrowLeft','ArrowUp','ArrowDown','PageUp','PageDown'].includes(e.key)){
   e.preventDefault();navigate(active+(['ArrowRight','ArrowDown','PageDown'].includes(e.key)?1:-1));
 }
});
let touch;
addEventListener('touchstart',e=>{origin=Math.round(pos);settled=false;touch=e.touches.length===1?e.touches[0]:null},{passive:true});
addEventListener('touchend',e=>{
 if(!touch)return;
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY;
 if(Math.abs(dx)>Math.max(46,Math.abs(dy)*1.5))navigate(active-Math.sign(dx));
 touch=null;
 syncPosition();
},{passive:true});
let timer,origin=0,settled=true,lastWheel=-1000,wheelDirection=0;
addEventListener('wheel',e=>{
 if(e.ctrlKey||!e.deltaY||e.target.closest('#sections')&&innerWidth<=800)return;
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
 window.routePosition=p;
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
   $('.steps span').textContent='0'+(active+1)+' / 09';
   buttons[0].disabled=active===0;buttons[1].disabled=active===n;
   $('.hint').hidden=active!==0;
   if(!reduced.matches){
     const label=pages[active].querySelector('small,.eyebrow');
     label?.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],{duration:480,easing:'ease-out'});
   }
 }
 const end=clamp(p-7);
 $('.track i').style.top=p/n*89+'%';
 pages.forEach((el,i)=>{
   const d=i-p,dist=Math.abs(d),sgn=Math.sign(d);
   if(dist>2.2||reduced.matches&&i!==selected){el.style.visibility='hidden';return}
   el.style.visibility='visible';
   const ang=Math.min(1,dist)*Math.PI/2;
   const shift=mobile?innerWidth*.71:innerWidth*.427;
   const x=sgn*Math.sin(ang)*shift-(i===n?(mobile?0:innerWidth*.095):0);
   const y=d*innerHeight*(mobile?.26:.17)-(i===n?innerHeight*(mobile?.166:.12):0);
   const z=-Math.pow(Math.sin(ang),2)*300-Math.max(0,dist-1)*480;
   const spin=sgn*Math.sin(ang)*(mobile?62:58);
   const opacity=clamp(1-dist*(mobile?.93:.49)-end*dist*.55);
   el.style.opacity=opacity;
   el.style.zIndex=String(100-Math.round(dist*40));
   el.style.transform='translate(-50%,-50%) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+(spin+px*6+(mobile||i===n||reduced.matches?0:-6))+'deg) rotateX('+(-py*5+sgn*Math.sin(ang)*6)+'deg) rotateZ('+(mobile||reduced.matches?0:1.6)+'deg)';
 });
 const amount=clamp((p-2)/4);
 $('.sculpture').style.opacity=clamp(Math.min(p-1.6,6.4-p)*2.5);
 lines.forEach((line,i)=>{
   line.style.transform='rotate('+(i*(.5+8.8*amount))+'deg) scale('+((1-i*.031)*(.77+.23*amount))+')';
 });
}
function setup(){
 controller?.abort();controller=new AbortController();
 lenis?.destroy();lenis=null;
 if(!reduced.matches){
   particleCard(controller.signal);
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
document.fonts.ready.then(()=>{
 setup();ready=true;requestAnimationFrame(tick);
 if(location.hash)dispatchEvent(new Event('hashchange'));
 $('.loading').style.opacity=0;
 if(!reduced.matches&&window.gsap)gsap.from('main',{opacity:0,scale:.91,duration:1.25,ease:'power3.out'});
});
