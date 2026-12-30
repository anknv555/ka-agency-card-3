function serviceDemos(){
 const gallery=$('.sample'),projects=[
   ['sky.png','Дом над<br>облаками'],
   ['tower.jpg?v=water2','Башня<br>«Север»'],
   ['street.jpg?v=water2','Улица<br>света']
 ];
 let index=0;
 function show(delta){
   index=(index+delta+projects.length)%projects.length;
   const [file,title]=projects[index];
   gallery.style.backgroundImage='linear-gradient(90deg,#031023ab,transparent),url(assets/'+file+')';
   $('.sampleTitle').innerHTML=title;
   $('.gallery span').textContent='0'+(index+1)+' / 03';
   if(!reduced.matches) $('.sampleTitle').animate([{opacity:0,transform:'translateX(12px)'},{opacity:1,transform:'none'}],{duration:420});
 }
 all('.gallery button').forEach((b,i)=>b.onclick=()=>show(i?1:-1));show(0);
 let count=3;
 const [minus,plus]=all('.counter button');
 function estimate(){
   minus.disabled=count===1;plus.disabled=count===30;
   $('.counter b').textContent=count;
   const total=20000+(count-1)*5000+all('.calc input:checked').reduce((sum,input)=>sum+Number(input.value),0);
   $('.total output').textContent=total.toLocaleString('ru-RU')+' ₽';
 }
 minus.onclick=()=>{count--;estimate()};plus.onclick=()=>{count++;estimate()};
 $('.calc').onchange=estimate;estimate();
 const data=[[320,405,380,580,740,610,530],[9,14,18,16,24,28,21]];
 const days=['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
 let mode=0,day=4;
 const tabs=all('.metric button');
 const bars=days.map((label,j)=>{
   const b=document.createElement('button');
   b.innerHTML='<i></i><span>'+label+'</span>';
   b.onclick=()=>{day=j;chart()};
   $('.plot').append(b);return b;
 });
 function chart(){
   const list=data[mode];
   tabs.forEach((b,j)=>b.setAttribute('aria-pressed',j===mode));
   bars.forEach((b,j)=>{
     b.style.setProperty('--value',list[j]/Math.max(...list)*100+'%');
     b.setAttribute('aria-pressed',j===day);b.setAttribute('aria-label',days[j]+' '+list[j]);
   });
   $('.readout strong').textContent=days[day]+' · '+list[day];
   $('.readout span').textContent='За неделю · '+list.reduce((a,b)=>a+b).toLocaleString('ru-RU');
 }
 tabs.forEach((b,j)=>b.onclick=()=>{mode=j;chart()});chart();
}
