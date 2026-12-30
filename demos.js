function serviceDemos(){
 const demos=all('.demo').map((button,i)=>{
   const canvas=button.querySelector('canvas'),c=canvas.getContext('2d');
   let tap=0,mx=.5,my=.5,epoch=0;
   button.addEventListener('pointermove',e=>{
     const r=button.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height;
   });
   button.onclick=()=>{tap++;epoch=performance.now();paint(epoch)};
   function paint(now){
     const w=button.clientWidth,h=button.clientHeight;
     if(!w||!h)return;
     const dpr=Math.min(devicePixelRatio,2);
     if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
       canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
     }
     c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,w,h);
     const t=reduced.matches?0:now/1000,age=(now-epoch)/1000;
     const tones=[['#4beaff','#9c76ff'],['#ff8560','#f361d8'],['#83ffd5','#36a7ff']][tap%3];
     const grad=c.createLinearGradient(0,0,w,h);grad.addColorStop(0,tones[0]);grad.addColorStop(1,tones[1]);
     c.strokeStyle=grad;c.fillStyle=grad;c.lineWidth=1;
     const TAU=Math.PI*2;
     if(i===0){
       for(let j=0;j<46;j++){
         c.beginPath();c.globalAlpha=.22+j*.011;
         for(let x=0;x<=w;x+=3){
           const a=x/w,y=h*(.51+.21*Math.sin(a*7+t*.72+j*.041+mx*3)+.095*Math.sin(a*13-j*.071-t*.34)+.27*(j/46-.5));
           c.lineTo(x,y);
         }
         c.stroke();
       }
       c.globalAlpha=1;c.font='500 '+Math.min(h*.26,w*.093)+'px Tight';c.textAlign='center';c.fillStyle='#f4fdff';c.fillText(['AURORA','SOLAR','OCEAN'][tap%3],w*.5,h*.58);
     }else if(i===1){
       const names=['sky','tower','street'];
       const image=previews[tap%3];
       if(image.naturalWidth){
         const ratio=Math.max(w/image.naturalWidth,h/image.naturalHeight)*1.12;
         const a=image.naturalWidth*ratio,b=image.naturalHeight*ratio;
         c.drawImage(image,(w-a)*mx,(h-b)*my,a,b);
       }
       c.fillStyle='#04142e66';c.fillRect(0,0,w,h);c.fillStyle='white';c.font='500 '+Math.min(h*.23,w*.085)+'px Tight';c.fillText(names[tap%3].toUpperCase(),w*.08,h*.56);
       for(let j=0;j<3;j++){c.fillStyle=j===tap%3?'#fff':'#ffffff66';c.fillRect(w*.08+20*j,h*.68,16,2)}
     }else if(i===2){
       const n=28,b=w/(n+2),selected=Math.floor(mx*n);
       for(let j=0;j<n;j++){
         const value=.28+.38*(Math.sin(j*.72+tap*3)*.5+.5)+.19*Math.sin(j*3.1+t*.9);
         c.fillStyle=j===selected?'#fff':grad;
         c.globalAlpha=j===selected?1:.72;
         c.fillRect((j+1)*b,h*(.87-value),b*.66,h*value);
       }
       c.globalAlpha=1;
     }else if(i===3){
       for(let j=0;j<35;j++){
         const r=(j/35+(t*.12)%1)%1;
         c.globalAlpha=(1-r)*.86;
         c.beginPath();c.ellipse(mx*w,my*h,r*w*.84,r*w*.26,.08,0,TAU);c.stroke();
       }
       c.globalAlpha=1;c.beginPath();c.arc(mx*w,my*h,5+Math.exp(-age*3)*20,0,TAU);c.fill();
     }else{
       for(let j=0;j<110;j++){
         const x=j/109,y=h*(.5+.28*Math.sin(x*TAU*(tap%3+1)-t*(tap%3+1)));
         c.beginPath();c.arc(w*(.05+x*.9),y,1.3+4.4*Math.pow(Math.sin(x*4+t),6),0,TAU);
         c.globalAlpha=.45+.52*Math.cos(4*x+t)**2;c.fill();
       }
       c.globalAlpha=1;
     }
   }
   return paint;
 });
 const previews=['sky.png','tower.jpg','street.jpg'].map(file=>{const img=new Image();img.src='assets/'+file;return img});
 let last=0,index=-1;
 function tick(now){
   requestAnimationFrame(tick);
   if(active<3||active>7||document.hidden)return;
   if(index===active&&(reduced.matches||now-last<33))return;
   last=now;index=active;demos[active-3](now);
 }
 requestAnimationFrame(tick);
}
