// Paint a seamless rain pattern once. The compositor moves it independently of the city.
function precipitation(){
 const rain=$('#rain'),layer=$('#drops'),ctx=layer.getContext('2d');
 const lite=matchMedia('(pointer:coarse)').matches||innerWidth<=800;
 const tile=document.createElement('canvas'),c=tile.getContext('2d');
 tile.width=384;tile.height=480;
 for(let i=0;i<790;i++){
   const x=Math.random()*384,y=Math.random()*480,r=Math.random();
   const length=3+14*r*r;
   c.lineWidth=.55+r*.63;
   c.strokeStyle='rgba(190,224,255,'+(.11+.29*r)+')';
   for(const top of [y,y-480]){
     c.beginPath();c.moveTo(x,top);c.lineTo(x,top+length);c.stroke();
   }
   if(i%4===0){
     c.fillStyle='#ceeaff88';
     c.beginPath();c.ellipse(x,y, .6+r*.63,1.1+r,0,0,7);c.fill();
   }
 }
 rain.style.backgroundImage='url('+tile.toDataURL()+')';
 const seeds=Array.from({length:lite?230:520},()=>[Math.random()-.5,Math.random()-.5,Math.random(),Math.random()]);
 let w=0,h=0,painted=false;
 function resize(){
   w=innerWidth;h=innerHeight;
   layer.width=w;layer.height=h;
 }
 resize();addEventListener('resize',resize);
 function start(p){
   rain.style.opacity=Math.min(1,Math.max(0,(p-.22)*1.6));
   if(painted){ctx.clearRect(0,0,w,h);painted=false}
 }
 function spiral(dist,x,y,direction,leaving){
   if(dist<.012||dist>.86||reduced.matches)return;
   painted=true;
   const turn=dist/.86,span=Math.min(w,h);
   const cx=w*.5+x*.66,cy=h*.5+y*.64;
   const width=Math.min(w*.82,h*.82),height=Math.min(w*.65,h*.5);
   ctx.globalAlpha=Math.min(.91,dist*10,(.86-dist)*2.8);
   ctx.fillStyle='#c2edff';
   ctx.beginPath();
   for(const [u,v,r,seed] of seeds){
     const f=Math.min(1,turn*(.8+.4*seed));
     const angle=direction*f*7+Math.floor(seed*3)*2.0944+4.4*r+u*.36;
     const radius=f*span*(.06+.55*r),tight=(1-f)**3;
     const px=cx+u*width*tight+Math.cos(angle)*radius;
     const py=cy+v*height*tight+Math.sin(angle)*radius*.68+f*f*h*(leaving?.57:-.36);
     const size=.6+r*1.6;
     ctx.moveTo(px+size,py);ctx.ellipse(px,py,size,size*(1+f*.75),0,0,6.29);
   }
   ctx.fill();
 }
 return {start,spiral};
}
