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
 const drops=Array.from({length:innerWidth<760?620:1380},()=>[Math.random(),Math.random(),Math.random()]);
 const streaks=Array.from({length:innerWidth<760?1000:2550},()=>[Math.random(),Math.random(),Math.random()]);
 // Each bead has its own resting place on the glass and orbital phase.
 const orbit=Array.from({length:innerWidth<760?1700:3100},()=>[Math.random()-.5,Math.random()-.5,Math.random(),Math.random()]);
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
   const strength=clamp((p-.22)*1.62);
   const w=layer.width,h=layer.height;
   ctx.strokeStyle='#c9e8ff';
   for(let j=0;j<3;j++){
     ctx.beginPath();ctx.globalAlpha=strength*(.16+.067*j);
     ctx.lineWidth=.57+.28*j;
     for(let q=j;q<streaks.length;q+=3){
       const [x,y,r]=streaks[q];
       const v=(y+now*(.00036+.00022*j+.00013*r))%1;
       const length=(4+2.6*j)*(1+r);
       const sx=((x+.104*(1-v))%1)*w,sy=v*(h+28)-24;
       ctx.moveTo(sx,sy);ctx.lineTo(sx-length*.145,sy+length);
     }
     ctx.stroke();
   }
   ctx.globalAlpha=strength*.56;
   for(const [x,y,r] of drops){
     const size=1+r**7*7;
     const v=(y+now*(.00005+r*.00017))%1;
     ctx.drawImage(bead,(x+.07*(1-v))%1*w,v*h,size,size*1.41);
   }
   for(let i=1;i<pages.length;i++){
     const dist=Math.abs(p-i);
     if(dist>.93||dist<.003)continue;
     const card=pages[i],rect=card.getBoundingClientRect();
     const out=dist>Math.abs(prev-i);
     const amount=Math.min(150,Math.ceil(Math.abs(speed)*1850));
     const turn=clamp(dist/.85),sign=Math.sign(i-p);
     ctx.globalAlpha=strength*.87*clamp(dist*13)*clamp((.9-dist)*2);
     const cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
     const span=Math.min(w,h);
     const cw=card.offsetWidth,ch=card.offsetHeight;
     for(const [u,v,r,seed] of orbit){
       const f=clamp(turn*(1.1+.36*seed)-.14*r);
       const a=f*(6.28+2.6*r)*sign;
       const radius=f*span*(.06+.55*r);
       const arm=a+Math.floor(seed*3)*2.0944+4.4*r+u*.36;
       const dx=u*cw*(1-f)**3,dy=v*ch*(1-f)**3;
       const x=cx+(w*.5-cx)*f*.63+Math.cos(a)*dx-Math.sin(a)*dy+Math.cos(arm)*radius;
       const y=cy+Math.sin(a)*dx+Math.cos(a)*dy+Math.sin(arm)*radius*.62-f*f*h*.32;
       const size=1.6+r*r*4.8;
       ctx.drawImage(bead,x,y,size,size*(1+f*.79));
     }
     if(!out)continue;
     for(let j=0;j<amount;j++){
       const x=rect.left+Math.random()*rect.width,y=rect.top+Math.random()*rect.height;
       fragments.push({x,y,vx:(Math.random()-.5)*140,vy:70+Math.random()*260,r:1+Math.random()**2*5,age:0,t:1.06+Math.random()*.22,out});
     }
   }
   if(fragments.length>4200)fragments.splice(0,fragments.length-4200);
   for(let j=fragments.length-1;j>=0;j--){
     const f=fragments[j];f.age+=dt;
     const a=f.age/f.t;
     if(a>1){fragments.splice(j,1);continue}
     const t=f.out?f.age:(1-a)*.53;
     const x=f.x+f.vx*t,y=f.y+(f.out?1:-1)*t*(f.vy+innerHeight*t);
     if(f.out&&p>pages.length-1.3&&y>innerHeight*.82){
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
