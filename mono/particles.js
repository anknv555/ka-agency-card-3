// Each point stores a target in CSS pixels, brightness, depth and a layer.
function particleCard(signal){
 const card=$('#team article'), photo=$('.portrait img'), name=$('.bio h2');
 const surface=document.createElement('canvas');
 const gl=surface.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'});
 if(!gl)return;
 const program=gl.createProgram();
 function shader(kind,source){
   const part=gl.createShader(kind);
   gl.shaderSource(part,source);gl.compileShader(part);
   if(!gl.getShaderParameter(part,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(part));
   gl.attachShader(program,part);gl.deleteShader(part);
 }
 shader(gl.VERTEX_SHADER,`
 attribute vec4 point;
 attribute vec2 layer;
 uniform vec2 size,progress,mouse;
 uniform float time,dpr;
 varying vec3 color;
 void main(){
   float seed=point.w;
   float p=mix(progress.x,progress.y,layer.x);
   float loose=1.-smoothstep(.0,.78,p-.20*seed);
   float dust=step(2.9,layer.y);
   float a=seed*131.5+time*.24;
   vec2 xy=point.xy;
   float depth=sin(seed*729.2);
   float angle=loose*(2.2+depth)+a;
   float scale=min(size.x,size.y);
   float radius=scale*(.10+.47*seed);
   xy+=vec2(cos(angle)*1.25,sin(angle)*.76)*radius*loose;
   xy.y+=loose*scale*.11*sin(12.*xy.x/size.x+time);
   xy+=vec2(sin(time+a),cos(time*.72+a))*(.34+4.*dust+loose*7.);
   vec2 delta=xy-mouse;
   xy+=delta*exp(-dot(delta,delta)/3400.)*(.46+.24*depth);
   gl_Position=vec4(xy/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
   gl_PointSize=dpr*max(1.,(1.05+point.z*.62+loose*depth*.65+dust*depth)*layer.y);
   float power=point.z*(1.-loose*.57)*(.95+.05*sin(time*2.+seed*300.));
   color=mix(vec3(.86,.95,1.),vec3(.18,.67,1.),min(1.,loose+seed*.35+dust*.4))*power;
   if(layer.x<.5){
     color=vec3(power*(1.-smoothstep(.59,.96,p)));
   }else{
     color*=1.-smoothstep(.76,1.,p);
   }
 }`);
 shader(gl.FRAGMENT_SHADER,`
 precision mediump float;
 varying vec3 color;
 void main(){
   float r=length(gl_PointCoord-.5)*2.;
   gl_FragColor=vec4(color*(1.-smoothstep(.28,1.,r)),1.);
 }`);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
 gl.useProgram(program);
 const buffer=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(const [key,n,offset] of [['point',4,0],['layer',2,16]]){
   const slot=gl.getAttribLocation(program,key);
   gl.enableVertexAttribArray(slot);gl.vertexAttribPointer(slot,n,gl.FLOAT,false,24,offset);
 }
 const loc=k=>gl.getUniformLocation(program,k);
 const uTime=loc('time'),uProgress=loc('progress'),uMouse=loc('mouse');
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 surface.setAttribute('aria-hidden','true');
 card.append(surface);
 let count=0,x=-500,y=-500,w,h,top,ph,bioTop,bioHeight,raf,visible=false;
 const details=all('.bio small,.bio .role,.bio p');
 function build(){
   if(!photo.naturalWidth||signal.aborted)return;
   const box=card.getBoundingClientRect(), frame=photo.getBoundingClientRect();
   const bio=$('.bio').getBoundingClientRect();
   w=box.width;h=box.height;top=frame.top-box.top;ph=frame.height;
   bioTop=bio.top-box.top;bioHeight=bio.height;
   const ratio=Math.min(2,devicePixelRatio);
   surface.width=w*ratio;surface.height=h*ratio;
   gl.viewport(0,0,surface.width,surface.height);
   gl.uniform2f(loc('size'),w,h);gl.uniform1f(loc('dpr'),ratio);
   const map=document.createElement('canvas'), c=map.getContext('2d',{willReadFrequently:true});
   const width=Math.min(frame.width,ph*photo.naturalWidth/photo.naturalHeight);
   const height=width*photo.naturalHeight/photo.naturalWidth;
   const W=map.width=Math.round(Math.min(width*.82,440)), H=map.height=Math.round(W*height/width);
   c.drawImage(photo,0,0,W,H);
   const matte=c.getImageData(0,0,W,H),pixels=matte.data;
   const points=[],step=width/W;
   // Remove only near-white pixels connected to the studio backdrop.
   const seen=new Uint8Array(W*H),queue=[0];
   for(let j=0;j<queue.length;j++){
     const i=queue[j];
     if(i<0||i>=seen.length||seen[i]||pixels[4*i+1]<237)continue;
     seen[i]=1;queue.push(i-1,i+1,i-W,i+W);
   }
   for(let i=0;i<seen.length;i++){
     // Feather the studio background into black without reducing photo resolution.
     const green=pixels[4*i+1];
     const edge=seen[i-1]||seen[i+1]||seen[i-W]||seen[i+W];
     const hair=i<W*H*.43 && (i<W*H*.26 || i%W<W*.22 || i%W>W*.78);
     const alpha=seen[i]?0:hair||edge?Math.max(0,Math.min(255,(226-green)*2.1)):255;
     pixels[4*i+3]=alpha;
     if(!alpha)continue;
     const l=(pixels[4*i]*.3+pixels[4*i+1]*.6+pixels[4*i+2]*.1)/255;
     const px=(i%W+Math.random()*.55)*step+(frame.width-width)/2;
     const py=(Math.floor(i/W)+Math.random()*.55)*step+top+ph-height;
     points.push(px,py,.14+.98*l,Math.random(),0,step);
   }
   c.putImageData(matte,0,0);
   photo.style.setProperty('--cutout','url("'+map.toDataURL()+'")');
   photo.style.setProperty('--frame',width+'px '+height+'px');
   map.width=Math.ceil(w);map.height=Math.ceil(h);
   const font=getComputedStyle(name);
   c.font='900 '+font.fontSize+' Tight';c.letterSpacing=font.letterSpacing;
   c.textBaseline='middle';c.fillStyle='white';
   for(const row of name.children){
     const r=row.getBoundingClientRect();
     c.fillText(row.textContent.toUpperCase(),r.left-box.left+parseFloat(getComputedStyle(row).paddingLeft),r.top-box.top+r.height/2);
   }
   const mask=c.getImageData(0,0,map.width,map.height).data;
   for(let j=0;j<map.height;j+=2)for(let i=0;i<map.width;i+=2){
     if(mask[(j*map.width+i)*4+3]>100)points.push(i,j,1,Math.random(),1,1.8);
   }
   for(let j=0;j<800;j++)points.push(Math.random()*w,Math.random()*h,.06+Math.random()*.23,Math.random(),0,3.1);
   count=points.length/6;
   gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
   card.classList.add('particles');
   draw(performance.now());
 }
 const clamp=n=>Math.max(0,Math.min(1,n));
 function draw(t){
   if(!count)return;
   const pos=card.getBoundingClientRect().top;
   function amount(start,length){
     const a=pos+start, span=Math.min(innerHeight*.48,length*.78);
     return clamp(Math.min(innerHeight-a,a+length)/span);
   }
   const p=amount(top,ph), q=amount(bioTop,bioHeight);
   const reveal=clamp((p-.59)/.37);
   photo.style.opacity=reveal*reveal*(3-2*reveal);
   name.style.opacity=clamp((q-.76)/.24);
   details.forEach((el,i)=>el.style.opacity=clamp((q-.28-i*.09)*2.1));
   if(p>=.96&&q>=1){
     if(!surface.hidden)surface.hidden=true;
     return;
   }
   surface.hidden=false;
   gl.uniform2f(uProgress,p,q);
   gl.uniform1f(uTime,t*.001);gl.uniform2f(uMouse,x,y);
   gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.POINTS,0,count);
 }
 function loop(t){
   if(!visible)return;
   draw(t);raf=requestAnimationFrame(loop);
 }
 const observer=new IntersectionObserver(([entry])=>{
   visible=entry.isIntersecting;cancelAnimationFrame(raf);
   if(visible)raf=requestAnimationFrame(loop);
 });
 observer.observe(card);
 const resize=new ResizeObserver(build);resize.observe(card);
 card.addEventListener('pointermove',e=>{
   const rect=card.getBoundingClientRect();x=e.clientX-rect.left;y=e.clientY-rect.top;
 },{signal});
 card.addEventListener('pointerleave',()=>{x=y=-500},{signal});
 photo.addEventListener('load',build,{signal});
 function clean(){
   visible=false;cancelAnimationFrame(raf);observer.disconnect();resize.disconnect();
   card.classList.remove('particles');surface.remove();
   photo.style.removeProperty('--cutout');photo.style.removeProperty('--frame');
   for(const el of [photo,name,...details])el.style.opacity='';
   gl.deleteBuffer(buffer);gl.deleteProgram(program);
 }
 surface.addEventListener('webglcontextlost',clean,{signal});
 signal.addEventListener('abort',clean,{once:true});
}
