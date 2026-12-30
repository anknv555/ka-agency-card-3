// A perforated alpha mask and matching rain beads trace the glass as it dissolves.
function precipitation(){
 const layer=$('#drops'),ctx=layer.getContext('2d'),masks=['none'];
 const mask=document.createElement('canvas'),m=mask.getContext('2d');
 mask.width=mask.height=128;
 const seeds=Array.from({length:540},()=>[Math.random()*128,Math.random()*128,Math.random()]);
 for(let k=1;k<22;k++){
   m.clearRect(0,0,128,128);
   m.fillStyle='white';m.fillRect(0,0,128,128);
   m.globalCompositeOperation='destination-out';
   for(const [x,y,t] of seeds){
     const r=Math.max(0,k/21-t*.64)*13;
     for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
       if(x+i*128+r<0||x+i*128-r>128||y+j*128+r<0||y+j*128-r>128)continue;
       m.beginPath();m.arc(x+i*128,y+j*128,r,0,Math.PI*2);m.fill();
     }
   }
   m.globalCompositeOperation='source-over';masks.push('url('+mask.toDataURL()+')');
 }
 const bead=document.createElement('canvas');bead.width=bead.height=32;
 const c=bead.getContext('2d'),g=c.createRadialGradient(16,16,1,16,16,15);
 g.addColorStop(0,'#2665a329');g.addColorStop(.58,'#6dcbff5a');g.addColorStop(.82,'#a4eeffe6');g.addColorStop(.93,'#6088c9');g.addColorStop(1,'#30698600');
 c.fillStyle=g;c.fillRect(0,0,32,32);c.fillStyle='#edffff';c.beginPath();c.ellipse(10,9,4,2,-.68,0,7);c.fill();
 const drops=Array.from({length:460},()=>[Math.random(),Math.random(),Math.random()]);
 const fragments=[];
 let prev=0,last=0;
 function resize(){
   layer.width=innerWidth;layer.height=innerHeight;
 }
 addEventListener('resize',resize);resize();
 function loop(now){
   requestAnimationFrame(loop);
   if(now-last<30)return;
   const dt=Math.min(.07,(now-last)/1000);last=now;

   const p=window.routePosition||0;
   if(reduced.matches||p<.1){
     if(prev||fragments.length)ctx.clearRect(0,0,layer.width,layer.height);
     prev=0;fragments.length=0;return;
   }
   ctx.clearRect(0,0,layer.width,layer.height);
   const speed=p-prev;
   ctx.globalAlpha=clamp((p-.36)*1.6)*.5;
   for(const [x,y,r] of drops){
     const size=1+r**7*8;
     const v=(y+now*(.00002+r*.000044))%1;
     ctx.drawImage(bead,(x+.03*(1-v))%1*innerWidth,v*innerHeight,size,size*1.25);
   }
   for(let i=1;i<pages.length;i++){
     const dist=Math.abs(p-i);
     if(!speed||dist>.86||dist<.012)continue;
     const card=pages[i],rect=card.getBoundingClientRect();
     const out=dist>Math.abs(prev-i);
     const amount=Math.min(260,Math.ceil(Math.abs(speed)*3200));

     for(let j=0;j<amount;j++){
       const u=Math.random(),v=Math.random();
       const x=rect.left+u*rect.width,y=rect.top+v*rect.height;
       const t=out?1.06+Math.random()*.22:.23+Math.random()*.32;
       fragments.push({x,y,vx:(Math.random()-.5)*140,vy:70+Math.random()*260,r:1+Math.random()**2*5,age:0,t,out});
     }
   }
   if(fragments.length>4200)fragments.splice(0,fragments.length-4200);
   for(let j=fragments.length-1;j>=0;j--){
     const f=fragments[j];f.age+=dt;
     const a=f.age/f.t;
     if(a>1){fragments.splice(j,1);continue}
     const t=f.out?f.age:(1-a)*.53;
     const x=f.x+f.vx*t,y=f.y+(f.out?1:-1)*t*(f.vy+innerHeight*t);
     if(f.out&&p>8.7&&y>innerHeight*.82){
       if(!f.impact)f.impact=f.age;
       const life=(f.age-f.impact)*5;
       if(life>1){fragments.splice(j,1);continue}
       if(f.r>4){
         ctx.globalAlpha=(1-life)*.62;ctx.strokeStyle='#a5dfff';
         ctx.beginPath();ctx.ellipse(x,innerHeight*.82+f.vx*.6,life*13,life*3,0,0,Math.PI*2);ctx.stroke();
       }
       continue;
     }
     ctx.globalAlpha=f.out?Math.min(.83,2*(1-a)):Math.sin(Math.PI*a);
     ctx.drawImage(bead,x,y,f.r,f.r*(1+t*2));
   }
   prev=p;
 }
 requestAnimationFrame(loop);
 return (el,dist)=>{
   const idx=Math.round(clamp((dist-.03)/.74)*21);
   if(el.dataset.mask!==String(idx)){
     el.dataset.mask=idx;el.style.maskImage=masks[idx];el.style.webkitMaskImage=masks[idx];
   }
 };
}
