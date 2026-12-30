// Lit rooms are painted into a cylindrical atlas instead of issuing a draw call per pane.
import * as T from './assets/vendor/three.module.min.js';
export function architecture(scene,rnd,box,flush,mobile){
 const pick=a=>a[Math.floor(rnd()*a.length)];
 const surface=(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')};
 function texture(c){
   const t=new T.CanvasTexture(c.canvas);t.colorSpace=T.SRGBColorSpace;t.anisotropy=mobile?1:4;return t;
 }
 const c=surface(mobile?1536:3072,mobile?1536:3072);
 if(mobile)c.scale(.5,.5);
 function rect(x,y,w,h,fill){c.fillStyle=fill;c.fillRect(x,y,w,h)}
 function person(x,y,s){
   c.save();c.translate(x,y);c.scale(rnd()>.5?s:-s,s);
   const hair=pick(['#161627','#261c29','#0c1323','#523344']);
   const jacket=pick(['#182537','#242640','#312439','#183547','#38435e','#1c1931']);
   const face=pick(['#83685d','#846567','#503e43','#ab8374']);
   const sitting=rnd()>.5;
   function stroke(x1,y1,x2,y2,w,color){
     c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke();
   }
   function oval(x,y,a,b,color){
     c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill();
   }
   if(sitting){rect(-8,-10,17,3,'#151826');rect(-10,-23,4,15,'#151826');rect(-2,-9,3,10,'#151826');c.translate(0,8)}
   stroke(-2,-18,-4,sitting?-8:0,4,jacket);stroke(2,-18,sitting?10:4,sitting?-16:0,4,jacket);
   if(sitting)stroke(10,-16,11,-8,3,jacket);
   rect(-2,-36,4,6,face);
   oval(1,-38,4,5,face);oval(-.3,-40,4.7,4,hair);
   if(rnd()>.6)oval(-3,-36,3.8,7,hair);
   if(rnd()>.76)oval(-5,-41,2.7,2.6,hair);
   stroke(0,-29,0,-18,11,jacket);
   stroke(-3,-30,-6,-19,3.8,jacket);
   const arm=sitting?-22:pick([-17,-26,-34]);
   stroke(4,-29,7,-22,3.7,jacket);stroke(7,-22,12,arm,3,jacket);oval(13,arm,1.8,1.6,face);
   c.restore();
 }
 // 64 storeys, 48 panes on each level. Ceiling strips, desks, monitors and blinds.
 for(let f=0;f<32;f++)for(let k=0;k<24;k++){
   c.save();c.translate(k*128,f*96);
   const lit=rnd()>.4;
   const hue=pick(['#63bde4','#b1e6ff','#f2ca99','#8eb9e5','#a598df','#73a3c8']);
   const wall=c.createLinearGradient(0,0,0,96);
   wall.addColorStop(0,'#0e1c2a');wall.addColorStop(.24,lit?hue:'#1c354d');wall.addColorStop(.78,lit?'#3a5269':'#0a1422');wall.addColorStop(1,'#080e19');
   rect(0,0,128,96,wall);
   rect(0,16,128,60,lit?'#08153333':'#080c1db0');
   for(let q=0;q<3;q++){
     const x=rnd()*128;
     rect(x,16,2,57,'#07172955');
     rect(x,18,14,55,'#1d334837');
   }
   if(lit){
     rect(14,14,98,2,'#eeffff');rect(22,18,79,1,'#fffcedc0');
     if(rnd()>.4)rect(5,27,17,12,'#16304987');
     if(rnd()>.18)person(23+rnd()*19,76,.93+rnd()*.23);
     if(rnd()>.35)person(85+rnd()*21,76,.9+rnd()*.25);
     for(const a of [9,74]){
       if(rnd()>.76)continue;
       rect(a,57,38,3,'#14223a');rect(a+2,60,2,17,'#1c2736');rect(a+33,60,2,17,'#182635');
       rect(a+13,45,17,10,'#101932');rect(a+20,55,2,3,'#101932');
       if(rnd()>.45)rect(a+14,46,15,7,'#90dcff');
     }
     if(rnd()>.72)for(let y=21;y<42;y+=3)rect(0,y,128,1.4,'#13273899');
   }
   rect(0,77,128,19,'#08101d');rect(0,79,128,1,'#4e7598');rect(0,91,128,2,'#182d45');
   rect(0,0,128,9,'#0b1725');
   for(const a of [0,64]){rect(a,0,3,96,'#0c1826');rect(a+3,0,1.1,96,'#94d4f4aa')}
   c.restore();
 }
 const windows=texture(c);windows.wrapT=T.RepeatWrapping;windows.repeat.y=2;
 function cylinder(r,h,y,mat,segments=96){
   const mesh=new T.Mesh(new T.CylinderGeometry(r,r,h,segments,1,h<.06),mat);
   mesh.position.y=y;scene.add(mesh);return mesh;
 }
 const H=54.4,R=1.84;
 cylinder(R,H,H/2,new T.MeshBasicMaterial({map:windows}));
 const glass=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:`
 varying vec3 normalV,eye;
 varying vec2 uvV;
 void main(){vec4 mv=modelViewMatrix*vec4(position,1.);normalV=normalMatrix*normal;eye=-mv.xyz;uvV=uv;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`
 varying vec3 normalV,eye; varying vec2 uvV;
 void main(){
   vec3 N=normalize(normalV),V=normalize(eye);
   float rim=pow(1.-abs(dot(N,V)),2.);
   vec3 r=reflect(-V,N);
   float band=pow(max(0.,cos(4.*r.x+1.7*r.y)),16.);
   float seam=1.-smoothstep(0.,.052,fract(uvV.x*48.));
   vec3 c=mix(vec3(.015,.07,.14),vec3(.39,.8,.99),rim+.51*band+.28*seam);
   gl_FragColor=vec4(c,.21+.52*rim+.17*band);
 }`});
 cylinder(R+.012,H,H/2,glass);
 const ring=new T.MeshBasicMaterial({color:0x98edff}),steel=new T.MeshStandardMaterial({color:0x1d3448,roughness:.27,metalness:.45});
 for(let j=0;j<=8;j++){
   cylinder(1.885,.084,j*6.8,steel);
   cylinder(1.893,.018,j*6.8+.047,ring);
 }
 for(let j=0;j<24;j++){
   const a=j*Math.PI/12;box(Math.sin(a)*1.864,H/2,Math.cos(a)*1.864,.018,H,.026,0x345672,false,a);
 }
 cylinder(1.91,.14,H+.03,steel);cylinder(1.91,.035,H+.11,ring);
 cylinder(1.64,.55,H+.38,steel);cylinder(1.64,.043,H+.672,ring);
 cylinder(1.23,.35,H+.81,steel);cylinder(.025,2.5,H+2.01,ring);
 cylinder(.054,.09,H+3.28,new T.MeshBasicMaterial({color:0xff5467}));
 // A curved portico follows the tower radius. Front faces point towards +Z.
 function arc(radius,y,h,angle,mat,open=false){
   const geo=new T.CylinderGeometry(radius,radius,h,80,1,open,-angle/2,angle);
   const part=new T.Mesh(geo,mat);part.position.y=y;scene.add(part);
 }
 const stone=new T.MeshStandardMaterial({color:0x344656,roughness:.48});
 const lobby=new T.MeshStandardMaterial({color:0x0d293e,metalness:.48,roughness:.16});
 const edge=new T.MeshBasicMaterial({color:0x8be4f3});
 const warm=new T.MeshBasicMaterial({color:0xffe6bc});
 for(let j=0;j<4;j++){
   const r=3.45-j*.26;
   arc(r,.14+j*.095,.098,2.14,stone);
   arc(r+.003,.176+j*.095,.012,2.14,edge,true);
 }
 arc(1.914,1.31,1.74,2.14,lobby,true);
 arc(3.21,2.21,.17,2.14,steel);
 arc(3.225,2.15,.027,2.14,edge,true);
 arc(3.21,2.306,.026,2.14,stone);
 for(let j=-5;j<=5;j++){
   const a=j*.204;
   box(Math.sin(a)*1.937,1.31,Math.cos(a)*1.937,.035,1.68,.04,0x8298ae,false,a);
   if(Math.abs(j)<3)box(Math.sin(a)*1.97,1.31,Math.cos(a)*1.97,.012,1.59,.015,0xffeac7,true,a);
   const bulb=new T.Mesh(new T.SphereGeometry(.052,8,6),warm);
   bulb.position.set(Math.sin(a)*2.89,2.114,Math.cos(a)*2.89);scene.add(bulb);
 }
 for(const a of [-.88,.88]){
   const column=new T.Mesh(new T.CylinderGeometry(.065,.086,1.7,18),steel);
   column.position.set(Math.sin(a)*2.53,1.31,Math.cos(a)*2.53);scene.add(column);
 }
 // Repeating street blocks in all directions with setbacks and illuminated rooflines.
 const buildings=new T.Group();scene.add(buildings);
 const mats=[];
 for(let kind=0;kind<6;kind++){
   const m=surface(512,1024);
   m.fillStyle=pick(['#0b1425','#101929','#151826','#141c2c']);m.fillRect(0,0,512,1024);
   const columns=kind%2?12:8;
   for(let f=0;f<24;f++){
     const y=f*42.67;
     m.fillStyle='#283047';m.fillRect(0,y,512,2);
     const on=rnd()>.4;
     for(let q=0;q<columns;q++){
       const w=512/columns,x=q*w;
       m.fillStyle=rnd()>(on?.52:.94)?pick(['#6399ae','#ceaa82','#95785e','#7395ca','#536790','#a3ccdd']):pick(['#102336','#182638','#192235']);
       m.fillRect(x+4,y+6,w-8,28);
       m.fillStyle='#09112a88';m.fillRect(x+4,y+23,w-8,11);m.fillRect(x+w/2,y+5,2,30);
       m.fillStyle='#070e1c';m.fillRect(x,y+3,3,40);
     }
   }
   mats.push(new T.MeshBasicMaterial({map:texture(m)}));
 }
 const cube=new T.BoxGeometry();
 // Use only the four vertical faces for the repeated window texture.
 const walls=cube.groups.filter(g=>![2,3].includes(g.materialIndex));
 cube.setIndex(walls.flatMap(g=>Array.from(cube.index.array.slice(g.start,g.start+g.count))));
 cube.clearGroups();
 function roof(x,h,z,w,d){
   box(x,h,z,w+.055,.118,d+.055,0x243241);
   if(mobile&&Math.hypot(x,z)>42)return;
   for(const sign of [-1,1]){
     box(x,h+.14,z+sign*d/2,w+.1,.22,.07,0x435064);
     box(x+sign*w/2,h+.14,z,.07,.22,d,0x435064);
   }
   box(x-w*.14,h+.42,z,w*.39,.78,d*.4,0x172636);
   box(x-w*.14,h+.83,z,w*.41,.055,d*.42,0x3e4c57);
   for(let q=-1;q<=1;q++){
     box(x+w*.26,h+.25,z+q*d*.23,w*.17,.43,d*.16,0x3a4d5e);
     if(!mobile)for(let l=-2;l<=2;l++)box(x+w*.26+l*.16,h+.47,z+q*d*.23,.076,.025,d*.128,0x0f1721);
   }
 }
 for(let i=-12;i<=12;i++)for(let j=-11;j<=11;j++){
   const x=i*8.6,z=j*10;
   if(Math.hypot(x,z)<25||j===1||rnd()<.15)continue;
   if(mobile&&Math.hypot(x,z)>63)continue;
   const h=7+rnd()**1.6*39,w=5+rnd()*2.5;
   const mesh=new T.Mesh(cube,pick(mats));mesh.scale.set(w,h,6.6);mesh.position.set(x,h/2,z);buildings.add(mesh);
   roof(x,h,z,w,6.6);
   if(rnd()>.5)box(x,h+.65,z,.1,.3,.1,0xff556e,true);
 }
 for(let i=-5;i<=5;i++){
   const x=i*7.7,z=i===0?-8:-3.6,h=12+rnd()*11;
   const b=new T.Mesh(cube,pick(mats));b.scale.set(7.25,h,6.25);b.position.set(x,h/2,z);buildings.add(b);
   roof(x,h,z,7.25,6.25);
   for(let q=0;q<12;q++)box(x+q*.6-3.3,h/2,z+3.14,.043,h,.08,0x1a3247);
   box(x,2.37,z+3.35,7.4,.15,.65,0x143348);
   box(x,2.31,z+3.68,7.32,.035,.02,0xc0eaff,true);
 }
 // One instanced draw per facade texture, shared by every block.
 for(const mat of mats){
   const units=buildings.children.filter(mesh=>mesh.material===mat);
   const blocks=new T.InstancedMesh(cube,mat,units.length);
   units.forEach((unit,i)=>{unit.updateMatrix();blocks.setMatrixAt(i,unit.matrix);buildings.remove(unit)});
   buildings.add(blocks);
 }
 flush(buildings);
 return buildings;
}
