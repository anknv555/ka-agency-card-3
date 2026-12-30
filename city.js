import * as T from './assets/vendor/three.module.min.js';
const canvas=document.querySelector('#city');
const gpu=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(gpu) build();
function build(){
 const renderer=new T.WebGLRenderer({canvas,context:gpu,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.08,110);
 scene.fog=new T.FogExp2(0x0b1123,.022);
 const sun=new T.DirectionalLight(0xb9edff,2.25);
 sun.position.set(6,14,9);
 const rim=new T.DirectionalLight(0xa186ff,2);rim.position.set(-7,8,-2);
 scene.add(sun,rim,new T.HemisphereLight(0xc3ebff,0x563079,1.3));
 let seed=127;
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const block=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,1);
 const light=new T.MeshBasicMaterial(),metal=new T.MeshStandardMaterial({roughness:.36,metalness:.18});
 const batches=new Map(),tmp=new T.Object3D();
 function item(x,y,z,w,h,d,c,lit=false,rot=0,geo=block){
   const key=geo===leaf?'leaf':lit?'lit':'box';
   if(!batches.has(key))batches.set(key,[]);
   tmp.position.set(x,y,z);tmp.rotation.set(0,rot,0);tmp.scale.set(w,h,d);tmp.updateMatrix();
   batches.get(key).push([tmp.matrix.clone(),new T.Color(c)]);
 }
 const box=item;
 function flush(parent){
   for(const [key,items] of batches){
     const m=new T.InstancedMesh(key==='leaf'?leaf:block,key==='lit'?light:metal,items.length);
     items.forEach(([matrix,color],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,color)});
     parent.add(m);
   }
   batches.clear();
 }
 // Curtain wall, recessed offices, luminous floor seams and rooftop plant.
 const glazing=[0x0a1422,0x0b2232,0x0a1524,0x0f1226,0x171933,0x0a1a2e];
 const lamps=[0xa4fcff,0x76d5ff,0x377cba,0xb7baff,0x79bffb,0xddacf7,0xffdcca];
 box(0,25.9,0,4.92,51.8,4.08,0x060b19);
 for(let f=0;f<38;f++){
   const y=f*1.35+.68;
   box(0,y-.61,0,5.24,.115,4.42,0x15253a);
   box(0,y-.54,0,5.22,.024,4.41,f%5===0?0x68eaff:0x33557e,true);
   for(let side=0;side<4;side++){
     const n=side%2?8:10, a=side*Math.PI/2;
     const wall=(u,v,offset,w,h,d,color,lit=false)=>{
       const r=(side%2?2.5:2.09)+offset;
       box(Math.cos(a)*u+Math.sin(a)*r,y+v,-Math.sin(a)*u+Math.cos(a)*r,w,h,d,color,lit,a);
     };
     const bright=rnd()>.58;
     for(let k=0;k<n;k++){
       const u=(k-(n-1)/2)*.5;
       wall(u,0,0,.485,1.12,.06,pick(glazing),true);
       wall(u-.245,0,.061,.033,1.23,.09,0x28425b);
       if(rnd()<(bright?.72:.16)){
         const hue=pick(lamps);
         wall(u,.36,.038,.415,.038,.025,hue,true);
         wall(u,.12,.04,.405,.42,.015,new T.Color(hue).multiplyScalar(.19),true);
         wall(u,-.19,.041,.42,.04,.02,new T.Color(hue).multiplyScalar(.4),true);
         wall(u+.12,-.12,.06,.085,.09,.024,hue,true);
         if(rnd()>.45)wall(u-.06,.07,.057,.12,.32,.018,0x101628);
       }
       if(k%4===0)wall(u-.245,.03,.105,.017,1.32,.018,side%2?0xa38ded:0x49cefa,true);
     }
   }
 }
 for(const sx of [-1,1])for(const sz of [-1,1]){
   box(sx*2.56,26,sz*2.15,.095,52,.095,0x559ac0);
   box(sx*2.59,26,sz*2.19,.027,52,.027,0x8bfaff,true);
 }
 box(0,51.8,0,5.3,.14,4.48,0x82e9fc,true);
 box(0,52.3,0,4.5,.9,3.8,0x152338);
 for(let i=0;i<5;i++)box(0,52+i*.18,0,4.57,.026,3.85,0x5388ad,true);
 box(.7,54,0,.055,3,.055,0x85e2ff,true);
 box(.7,55.55,0,.09,.09,.09,0xff7c99,true);
 flush(scene);const neighbours=new T.Group();scene.add(neighbours);
 // Neighbouring buildings form a recessed street canyon.
 for(let i=-6;i<=6;i++)for(let row=0;row<2;row++){
   const x=i*6.4,z=row?-17:-6,h=4+rnd()*17;
   if(!row&&Math.abs(i)<1)continue;
   box(x,h/2,z,5.5,h,5,0x0c142a);
   for(let j=1;j<h-.4;j+=1.25){
     box(x,j,z+2.52,5.5,.12,.07,0x26415c);
     for(let k=-2;k<=2;k++)if(rnd()>.45)box(x+k,j+.45,z+2.54,.74,.38,.04,pick([0x4d6096,0x315170,0x6799ab,0xb38588]),true);
   }
 }
 flush(neighbours);
 // Kerbs, lane markings, crossing, pools of light, tree pits.
 box(0,-.17,0,100,.27,48,0x0e1221);
 box(0,.01,1.9,100,.16,5.5,0x2a3445);
 box(0,.01,12.85,100,.16,4.8,0x263344);
 for(let i=-30;i<=30;i++){
   box(i*1.5,.096,2, .014,.01,5.28,0x111828);
   box(i*1.5,.096,12,.014,.01,3,0x111828);
   if(i%2===0)box(i*1.5,.005,7.54,1.48,.01,.054,0x82acb8);
 }
 for(let i=0;i<11;i++)box(3.9,.012,4.95+i*.51,2,.014,.26,0x92adbc);
 for(const z of [4.71,10.38])box(0,.003,z,92,.012,.05,0xbfa283);
 const tex=document.createElement('canvas');tex.width=tex.height=128;
 const ctx=tex.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64);
 g.addColorStop(0,'white');g.addColorStop(.28,'#ffffff60');g.addColorStop(1,'#ffffff00');
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);
 const glow=new T.CanvasTexture(tex),plane=new T.PlaneGeometry();
 function pool(parent,x,y,z,w,h,color,opacity=.6){
   const m=new T.Mesh(plane,new T.MeshBasicMaterial({map:glow,color,transparent:true,opacity,depthWrite:false,blending:color?T.AdditiveBlending:T.NormalBlending}));
   m.rotation.x=-Math.PI/2;m.position.set(x,y,z);m.scale.set(w,h,1);parent.add(m);
 }
 function halo(parent,x,y,z,w,color){
   const s=new T.Sprite(new T.SpriteMaterial({map:glow,color,blending:T.AdditiveBlending,opacity:.73,depthWrite:false}));
   s.position.set(x,y,z);s.scale.set(w,w,1);parent.add(s);
 }
 for(let i=-7;i<=7;i++){
   const x=4.8*i-1.6;
   for(const z of [3.65,11.44]){
     if((z>8&&Math.abs(x)<6)||(z<8&&Math.abs(x-4)<1.9))continue;
     box(x,.19,z,1.12,.22,1.12,0x152836);
     box(x,1.23,z,.13,2.2,.13,0x58435b);
     for(let k=0;k<15;k++){
       const a=rnd()*6.28,r=rnd()*.81;
       item(x+Math.cos(a)*r,2.52+rnd()*.94-r*.44,z+Math.sin(a)*r,.47+rnd()*.34,.68,.52,pick([0x105567,0x226358,0x0e3548,0x225d72]),false,a,leaf);
     }
     pool(scene,x,.106,z,4,2.4,0,.94);
   }
   if(i%2===0){
     box(x+1.6,2,4.35,.055,4,.055,0x577992);
     box(x+1.6,4,4.79,.07,.06,.93,0x73c0dc);
     box(x+1.6,3.94,5.18,.18,.04,.57,0xccfcff,true);
     halo(scene,x+1.6,3.92,5.18,1.65,0x58ddff);
     pool(scene,x+1.6,.02,6.6,4.2,5,0x439fff,.5);
   }
 }
 box(0,2.15,2.93,4.4,.15,1.48,0x273b4f);
 box(0,2.08,3.67,4.4,.05,.05,0xb0f9ff,true);
 pool(scene,0,.115,3.1,5,3,0x6fdcff);
 flush(scene);
 // Reflections on the pavement and facade rim lights.
 for(let j=0;j<90;j++){
   const x=rnd()*26-13;
   pool(scene,x,.015,4.7+rnd()*5.6,.035+rnd()*.16,.2+rnd()*1.7,pick(lamps),.04+rnd()*.13);
 }
 for(let j=0;j<18;j++){
   const a=j*1.14;
   halo(scene,Math.sin(a)*3.05,j*3,Math.cos(a)*3.05,3.8,pick([0x205dff,0x3aa9d3,0x8c4ac9]));
 }
 function bodywork(parent,outline,width,paint){
   const profile=new T.Shape();
   outline.forEach(([x,y],j)=>j?profile.lineTo(x,y):profile.moveTo(x,y));
   profile.closePath();
   const geom=new T.ExtrudeGeometry(profile,{depth:width,bevelSegments:3,bevelThickness:.055,bevelSize:.034,bevelEnabled:true});
   const part=new T.Mesh(geom,new T.MeshStandardMaterial({color:paint,roughness:.22,metalness:.32}));
   part.position.z=-width/2;parent.add(part);
 }
 const wheel=new T.CylinderGeometry(.247,.247,.155,20);
 const hub=new T.CylinderGeometry(.148,.148,.166,16);
 const tire=new T.MeshStandardMaterial({color:0x080a12});
 const chrome=new T.MeshStandardMaterial({color:0x969daa,metalness:.55});
 const cars=[];
 for(let i=0;i<12;i++){
   const car=new T.Group(),paint=pick([0x8b9dbb,0x285590,0x763551,0xe0e9fa]);
   bodywork(car,[[-1.42,.24],[-1.4,.51],[-1.2,.56],[.69,.55],[1.3,.48],[1.42,.38],[1.42,.24]],1.04,paint);
   bodywork(car,[[-1.12,.55],[-.65,.88],[.22,.88],[.84,.55]],.88,0x0c1a2a);
   box(-.21,.928,0,.92,.05,.97,paint);
   box(1.46,.307,0,.022,.105,.62,0x080e1a);
   box(-1.46,.328,0,.018,.1,.26,0xced8ff,true);
   for(const sign of [-1,1]){
     box(-.21,.715,sign*.501,.062,.36,.04,paint);
     box(.49,.65,sign*.581,.13,.057,.12,paint);
     box(0,.275,sign*.576,1.38,.043,.027,0x102335);
     for(const sx of [-1,1]){
       for(const [geo,mat] of [[wheel,tire],[hub,chrome]]){
         const rim=new T.Mesh(geo,mat);rim.rotation.x=Math.PI/2;
         rim.position.set(sx*.925,.25,sign*.533);car.add(rim);
       }
     }
     box(1.457,.413,.405*sign,.048,.12,.3,0xc8ffff,true);
     box(-1.457,.413,.405*sign,.045,.12,.3,0xff325c,true);
     halo(car,1.5,.44,.41*sign,1.22,0x9feaff);
   }
   pool(car,0,.025,0,4.8,2.5,0,.97);
   pool(car,2.3,.035,0,4.6,2.2,0x99dbff,.82);
   pool(car,-1.69,.035,0,1.4,1.5,0xff194b,.54);
   flush(car);scene.add(car);cars.push(car);
   car.rotation.y=i%2?Math.PI:0;car.position.z=i%2?6.07:8.95;
 }
 // Points follow a helical path through the glass and along its outer edge.
 const coords=[],colors=[];
 for(let i=0;i<24500;i++){
   const y=rnd()*57,a=y*1.14+rnd()*1.42,r=3.45+Math.pow(rnd(),4)*4.2;
   coords.push(Math.sin(a)*r,y+rnd()*.75,Math.cos(a)*r);
   const c=new T.Color(pick([0x73fdff,0x75b7ff,0xff64e2,0xd78eff,0xff965a])).multiplyScalar(.18+rnd()*.75);
   colors.push(c.r,c.g,c.b);
 }
 const cloud=new T.BufferGeometry();
 cloud.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 cloud.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const dust=new T.Points(cloud,new T.PointsMaterial({vertexColors:true,size:.072,blending:T.AdditiveBlending,transparent:true,opacity:.84,depthWrite:false}));
 scene.add(dust);
 canvas.addEventListener('webglcontextlost',()=>document.body.classList.remove('rendered'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let last=0,t=0,mx=0,my=0,dx=0,dy=0,dirty=true;
 function resize(){
   camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();
   renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth<700?1.45:1.2));
   renderer.setSize(innerWidth,innerHeight,false);dirty=true;
 }
 resize();addEventListener('resize',resize);
 addEventListener('pointermove',e=>{mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});
 addEventListener('scroll',()=>dirty=true,{passive:true});
 function draw(now){
   requestAnimationFrame(draw);
   if(gpu.isContextLost()||document.hidden||(!dirty&&(reduced.matches||now-last<32)))return;
   const dt=Math.min(.08,(now-last)/1000);last=now;dirty=false;
   if(!reduced.matches){t+=dt;dx+=(mx-dx)*.055;dy+=(my-dy)*.055}
   const p=window.routePosition||0;
   const ease=T.MathUtils.smoothstep(p,6.55,8);
   neighbours.visible=p>5.6;
   neighbours.position.y=-22*(1-T.MathUtils.smoothstep(p,5.6,6.85));
   const angle=.56+p*.69+Math.sin(t*.16)*.06+dx*.13;
   const radius=innerWidth<760?21:14.8;
   const y=45.4-5.18*Math.min(7,p), mix=(a,b)=>a+(b-a)*ease;
   camera.position.set(mix(Math.sin(angle)*radius,6.4+dx),mix(y+2.7+dy,6.35+dy),mix(Math.cos(angle)*radius,innerWidth<760?22:16.9));
   camera.lookAt(mix(0,1.1),mix(y,innerWidth<760?3.7:2.9),mix(0,6.1));
   dust.rotation.y=t*.087;dust.material.opacity=.85*(1-ease*.86);
   cars.forEach((car,i)=>car.position.x=((t*(i%2?2.4:3.2)+Math.floor(i/2)*8+21+i%2*3)%48-24)*(i%2?-1:1));
   renderer.render(scene,camera);
   document.body.classList.add('rendered');
 }
 requestAnimationFrame(draw);
}
