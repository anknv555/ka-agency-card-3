import {canopy,coupe} from './detail.js';
import {architecture} from './architecture.js';
import {rain} from './rain.js';
import * as T from './assets/vendor/three.module.min.js';
const canvas=document.querySelector('#city');
const gpu=canvas.getContext('webgl2',{alpha:true,antialias:true});
if(gpu) build();
function build(){
 const renderer=new T.WebGLRenderer({canvas,context:gpu,alpha:true,antialias:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(49,1,.08,110);
 scene.fog=new T.FogExp2(0x0c1423,.031);
 const sun=new T.DirectionalLight(0xb9edff,2.25);
 sun.position.set(6,14,9);
 const rim=new T.DirectionalLight(0xa186ff,2);rim.position.set(-7,8,-2);
 scene.add(sun,rim,new T.HemisphereLight(0xc3ebff,0x563079,1.3));
 let seed=127;
 function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const block=new T.BoxGeometry(),leaf=new T.IcosahedronGeometry(1,0);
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
 architecture(scene,rnd,box,flush);
 const lamps=[0xa4fcff,0x76d5ff,0x377cba,0xb7baff,0x79bffb,0xddacf7,0xffdcca];
 const tree=canopy(scene);
 const base=new T.Group();scene.add(base);
 // Kerbs, lane markings, crossing, pools of light, tree pits.
 box(0,-.17,0,300,.27,300,0x0e1221);
 box(0,.01,1.9,240,.16,5.5,0x192331);
 box(0,.01,12.85,240,.16,4.8,0x181f2a);
 flush(base);
 for(let i=-70;i<=70;i++){
   box(i*1.5,.096,2, .014,.01,5.28,0x111828);
   box(i*1.5,.096,12,.014,.01,3,0x111828);
   if(i%2===0)box(i*1.5,.005,7.54,1.48,.01,.054,0x82acb8);
 }
 for(let i=0;i<11;i++)box(3.9,.012,4.95+i*.51,2,.014,.26,0x92adbc);
 for(const z of [4.71,10.38])box(0,.003,z,240,.012,.05,0xbfa283);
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
     tree(x,z);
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
 box(0,2.15,2.46,3.8,.12,2.3,0x273b4f);
 box(0,2.08,3.61,3.8,.05,.05,0xb0f9ff,true);
 pool(scene,0,.115,3.1,5,3,0x6fdcff);
 flush(scene);
 // Reflections on the pavement and facade rim lights.
 for(let j=0;j<90;j++){
   const x=rnd()*26-13;
   pool(scene,x,.015,4.7+rnd()*5.6,.035+rnd()*.16,.2+rnd()*1.7,pick(lamps),.04+rnd()*.13);
 }
 for(let j=0;j<18;j++){
   const a=j*1.14;
   halo(scene,Math.sin(a)*1.92,j*3,Math.cos(a)*1.92,3.8,pick([0x205dff,0x3aa9d3,0x8c4ac9]));
 }
 const wheel=new T.CylinderGeometry(.247,.247,.155,20);
 const hub=new T.CylinderGeometry(.148,.148,.166,16);
 const tire=new T.MeshStandardMaterial({color:0x080a12});
 const chrome=new T.MeshStandardMaterial({color:0x182833,metalness:.48});
 const cars=[];
 for(let i=0;i<4;i++){
   const car=new T.Group(),paint=pick([0xd3dde6,0x193348,0x691933,0xeeeef1]);
   coupe(car,paint,i%2);
   box(1.46,.307,0,.022,.105,.62,0x080e1a);
   box(-1.46,.328,0,.018,.1,.26,0xced8ff,true);
   for(const sign of [-1,1]){
     for(const sx of [-1,1]){
       box(sx*.925,.25,sign*.627,.068,.068,.024,0x1e2c34);
       for(let j=0;j<7;j++){
         const spoke=new T.Mesh(block,new T.MeshStandardMaterial({color:0xa1adbf}));
         spoke.position.set(sx*.925,.25,sign*.628);spoke.scale.set(.021,.263,.015);spoke.rotation.z=j*Math.PI/7;car.add(spoke);
       }
       box(sx*.38-.18,.481,sign*.54,.114,.019,.016,0x526581);
     }
     box(-.14,.39,sign*.54,.011,.26,.008,0x0b131e);
     box(0,.542,sign*.54,1.88,.014,.021,0x83a4bf);

     box(.49,.65,sign*.541,.13,.057,.12,paint);
     box(0,.275,sign*.576,1.38,.043,.027,0x102335);
     for(const sx of [-1,1]){
       for(const [geo,mat] of [[wheel,tire],[hub,chrome]]){
         const rim=new T.Mesh(geo,mat);rim.rotation.x=Math.PI/2;
         rim.position.set(sx*.925,.25,sign*.533);car.add(rim);
       }
     }
     box(1.427,.398,.405*sign,.048,.064,.32,0xc8ffff,true);
     box(-1.457,.413,.405*sign,.045,.065,.32,0xff325c,true);
     halo(car,1.5,.44,.41*sign,1.22,0x9feaff);
   }
   pool(car,0,.025,0,4.8,2.5,0,.97);
   pool(car,2.3,.035,0,4.6,2.2,0x99dbff,.82);
   pool(car,-1.69,.035,0,1.4,1.5,0xff194b,.54);
   flush(car);scene.add(car);cars.push(car);
   car.rotation.y=i%2?Math.PI:0;car.position.z=i%2?6.07:8.95;
 }
 // Wet asphalt receives a reflected street view with ripple distortion.
 const mirror=new T.WebGLRenderTarget(640,384);
 const reflectionCamera=new T.PerspectiveCamera();
 const water=new T.Mesh(new T.PlaneGeometry(200,5.75),new T.ShaderMaterial({
   uniforms:{map:{value:mirror.texture},clock:{value:0}},
   transparent:true,depthWrite:false,
   vertexShader:`varying vec4 screen;varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;
   screen=projectionMatrix*viewMatrix*vec4(world,1.);gl_Position=screen;}`,
   fragmentShader:`varying vec4 screen;varying vec3 world;
   uniform sampler2D map;uniform float clock;
   float hash(vec2 p){return fract(sin(dot(p,vec2(23.13,71.73)))*43856.45);}
   void main(){
    vec2 uv=screen.xy/screen.w*.5+.5;
    float noise=hash(floor(world.xz*vec2(52.,280.)));
    float rip=sin(world.z*100.+clock*2.+world.x*4.)*.003;
    uv.y=1.-uv.y+(.5-noise)*.05+rip;
    vec3 col=texture2D(map,uv).rgb;
    vec2 cells=world.xz*vec2(4.,4.);
    float phase=fract(clock*1.6+hash(floor(cells)));
    float r=length(fract(cells)-.5);
    float splash=(1.-smoothstep(.007,.039,abs(r-.41*phase)))*(1.-phase);
    col+=vec3(.18,.28,.39)*splash;
    gl_FragColor=vec4(col,.37+noise*.28);
    #include <colorspace_fragment>
   }`
 }));
 water.rotation.x=-Math.PI/2;water.position.set(0,.002,7.53);scene.add(water);
 const weather=rain(scene);
 // Points follow a helical path through the glass and along its outer edge.
 const coords=[],colors=[];
 for(let i=0;i<43000;i++){
   const y=rnd()*57,a=y*1.14+rnd()*1.42,r=2.1+Math.pow(rnd(),3)*4.5;
   coords.push(Math.sin(a)*r,y+rnd()*.75,Math.cos(a)*r);
   const c=new T.Color(pick([0x73fdff,0x75b7ff,0xff64e2,0xd78eff,0xff965a])).multiplyScalar(.18+rnd()*.75);
   colors.push(c.r,c.g,c.b);
 }
 const cloud=new T.BufferGeometry();
 cloud.setAttribute('position',new T.Float32BufferAttribute(coords,3));
 cloud.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const dust=new T.Points(cloud,new T.PointsMaterial({vertexColors:true,size:.046,blending:T.AdditiveBlending,transparent:true,opacity:.84,depthWrite:false}));
 scene.add(dust);
 canvas.addEventListener('webglcontextlost',()=>document.body.classList.remove('rendered'));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let last=0,t=0,frame=0,mx=0,my=0,dx=0,dy=0,dirty=true;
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
   if(!window.routePosition&&document.body.classList.contains('rendered'))return;
   if(!reduced.matches){t+=dt;dx+=(mx-dx)*.055;dy+=(my-dy)*.055}
   const travel=window.routePosition||0,p=Math.max(0,travel-1);
   const ease=T.MathUtils.smoothstep(p,6.7,8),entry=T.MathUtils.smoothstep(travel,.08,1);
   const angle=-4.95+5.35*T.MathUtils.smoothstep(p,0,5.8)+Math.sin(t*.16)*.05+dx*.13;
   const radius=innerWidth<760?16.8:13.6;
   const y=50.25-5.73*Math.min(7,p), mix=(a,b)=>a+(b-a)*ease;
   const high=(1-entry)*22;
   camera.position.set(mix(Math.sin(angle)*radius,6.4+dx),mix(y+2.7+dy+high,6.0+dy),mix(Math.cos(angle)*radius,innerWidth<760?21:17.2));
   const target=new T.Vector3(mix(0,1.1),mix(y+high*.75,innerWidth<760?3.7:2.9),mix(0,6.1));
   camera.lookAt(target);
   weather(t,travel,camera);
   dust.rotation.y=t*.087;dust.material.opacity=.8*(1-ease*.92)*entry;
   cars.forEach((car,i)=>car.position.x=((t*(i%2?2.45:3.1)+Math.floor(i/2)*19+14+i%2*8)%38-19)*(i%2?-1:1));
   water.visible=p>5.7;
   water.material.uniforms.clock.value=t;
   if(water.visible&&(frame++%3===0||reduced.matches)){
     water.visible=false;base.visible=false;
     reflectionCamera.copy(camera);reflectionCamera.position.y*=-1;
     reflectionCamera.lookAt(target.x,-target.y,target.z);
     scene.background=new T.Color(0x0b1422);
     renderer.setRenderTarget(mirror);renderer.render(scene,reflectionCamera);renderer.setRenderTarget(null);
     water.visible=true;base.visible=true;scene.background=null;
   }
   renderer.render(scene,camera);
   document.body.classList.add('rendered');
 }
 requestAnimationFrame(draw);
}
