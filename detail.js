// Transparent foliage sprites layered around real branching trunks.
import * as T from './assets/vendor/three.module.min.js';
export function canopy(scene,mobile){
 let seed=644;
 const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
 const materials=[];
 for(let n=0;n<3;n++){
   const sheet=document.createElement('canvas');sheet.width=sheet.height=640;
   const c=sheet.getContext('2d');
   function twig(x,y,len,a,l){
     const x1=x+Math.sin(a)*len,y1=y-Math.cos(a)*len;
     c.strokeStyle=l>3?'#1a1923':'#171e20';c.lineWidth=Math.max(.7,len*.11);
     c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.stroke();
     if(l){
       for(const d of [-1,1])twig(x1,y1,len*(.65+.21*rand()),a+d*.53*rand(),l-1);
     }else{
       for(let j=0;j<(mobile?28:68);j++){
         const angle=rand()*6.28,r=rand()**.5*32;
         const xx=x1+Math.cos(angle)*r,yy=y1+Math.sin(angle)*r;
         const v=(640-yy)/640,light=6+rand()*12+v**3*16;
         c.fillStyle='hsl('+(151+rand()*31+n*5)+' 37% '+light+'%)';
         c.beginPath();c.ellipse(xx,yy,2+rand()*5,1.3+rand()*2.5,rand()*3,0,6.29);c.fill();
       }
     }
   }
   for(let j=-4;j<=4;j++)twig(320,530,88+rand()*36,j*.274,6);
   const tex=new T.CanvasTexture(sheet);tex.colorSpace=T.SRGBColorSpace;
   materials.push(new T.SpriteMaterial({map:tex,alphaTest:.47,transparent:false,depthWrite:true}));
 }
 return (x,z)=>{
   const height=3.45+rand()*.78;
   for(let j=-1;j<=1;j++){
     if(mobile&&j!==0)continue;
     const tree=new T.Sprite(materials[j+1]);
     tree.scale.set(3.9,height,1);tree.position.set(x+j*.18,1+height*.48,z+j*.44);
     scene.add(tree);
   }
 };
}
export function coupe(parent,paint,style){
 const sections=[[-1.45,.31,.41,.42],[-1.39,.23,.47,.51],[-1.21,.19,.52,.56],[-.99,.18,.55,.57],[-.7,.18,.54,.56],[.51,.18,.535,.55],[.91,.185,.55,.535],[1.24,.2,.52,.48],[1.416,.25,.47,.422],[1.46,.3,.43,.365]];
 function loft(rows,mat,bevel){
   const positions=[],indices=[];
   rows.forEach(([x,low,w,hi],i)=>{
     const h=hi-low;
     const profile=[[-.9,0],[-.985,.15],[-1,.61],[-.98,.82],[-.88,.97],[-.66,1],[0,1.04],[.66,1],[.88,.97],[.98,.82],[1,.61],[.985,.15],[.9,0],[0,0]];
     for(const [z,y] of profile)positions.push(x,low+y*h,z*w*(1-y*bevel));
     for(let q=0;q<14;q++){
       const a=i*14+q,b=i*14+(q+1)%14;
       if(i)indices.push(a-14,a,b,b,b-14,a-14);
       if(i===0&&q>0&&q<13)indices.push(0,b,a);
       if(i===rows.length-1&&q>0&&q<13)indices.push(14*i,a,b);
     }
   });
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   geo.setIndex(indices);geo.computeVertexNormals();geo.computeBoundingSphere();
   parent.add(new T.Mesh(geo,mat));
 }
 const finish=new T.MeshPhysicalMaterial({color:paint,metalness:.44,roughness:.22,clearcoat:1,clearcoatRoughness:.16,side:T.DoubleSide});
 const glass=new T.MeshPhysicalMaterial({color:0x142035,roughness:.14,metalness:.33,clearcoat:1,side:T.DoubleSide});
 loft(sections,finish,0);
 const rear=style?-.86:-.63;
 loft([[-1.12,.53,.45,.555],[rear-.1,.53,.494,.806],[rear,.53,.49,.855],[-.32,.53,.49,.88],[.15,.53,.49,.863],[.28,.53,.484,.83],[.85,.51,.46,.53]],glass,.15);
 loft([[rear-.06,.819,.389,.842],[rear,.85,.407,.882],[-.32,.879,.411,.907],[.15,.858,.41,.892],[.274,.824,.398,.852]],finish,.02);
 for(const sign of [-1,1]){
   const trim=(x,y,z,w,h,d,a,color)=>{
     const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),color);
     mesh.position.set(x,y,z*sign);mesh.rotation.z=a;parent.add(mesh);
   };
   trim(.54,.691,.438,.663,.028,.023,-.49,finish);
   trim((rear-1.13)/2,.706,.437,.57,.04,.027,.6,finish);
   trim(-.19,.695,.455,.047,.327,.035,.16,glass);
   trim(.03,.554,.501,1.8,.012,.02,finish);
 }
}
