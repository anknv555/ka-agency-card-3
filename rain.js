import * as T from './assets/vendor/three.module.min.js';
export function rain(scene){
 const geometry=new T.BufferGeometry(),pts=[];
 const N=innerWidth<760?37000:68000;
 for(let i=0;i<N;i++)pts.push(Math.random()*42-21,Math.random()*25,Math.random()*42-21);
 geometry.setAttribute('position',new T.Float32BufferAttribute(pts,3));
 const uniforms={time:{value:0},level:{value:0},origin:{value:new T.Vector3()}};
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`
 uniform float time,level;
 uniform vec3 origin;
 varying float energy,seed;
 void main(){
  seed=fract(position.x*41.11+position.z*19.4);
  vec3 v=position;
  v.y=mod(v.y-time*(5.+7.*seed)-origin.y,25.)-12.5+origin.y;
  v.x+=.048*v.y+.2*sin(time*.8+v.z);
  vec4 mv=modelViewMatrix*vec4(v,1.);
  float z=-mv.z;
  gl_Position=projectionMatrix*mv;
  energy=level*smoothstep(.02,.24,v.y)*smoothstep(.65,2.1,z)*(1.-smoothstep(8.,30.,z));
  gl_PointSize=clamp((20.+seed*45.)/max(z,.3),2.,33.);
 }`,fragmentShader:`
 varying float energy,seed;
 void main(){
  vec2 p=gl_PointCoord*2.-1.;
  p.x+=p.y*.11;
  float line=(1.-smoothstep(.0,.13,abs(p.x)))*(1.-abs(p.y));
  float drop=1.-smoothstep(.025,.205,length((p-vec2(0.,.56))*vec2(1.75,1.)));
  vec3 hue=mix(vec3(.18,.52,.9),vec3(.85,.91,1.),seed);
  gl_FragColor=vec4(hue,energy*(line*.44+drop*.61));
 }`});
 const shower=new T.Points(geometry,material);
 shower.frustumCulled=false;scene.add(shower);
 return (time,p,camera)=>{
   uniforms.time.value=time;uniforms.level.value=T.MathUtils.smoothstep(p,.25,1);
   uniforms.origin.value.copy(camera.position);shower.visible=p>.22;
 };
}
