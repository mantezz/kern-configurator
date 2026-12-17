import {useState} from 'react';
import type {KeyPrint} from './model';

const designs=[
 ['Фудзи','#f6e8d2','#eb694d','#49727c','#152f49'],
 ['Полярная ночь','#101831','#b7f7f4','#337f96','#111c40'],
 ['Терракота','#ffdec0','#f59056','#c05341','#5b2635'],
 ['Ирис','#d5d9ff','#a398fa','#675ccb','#252460'],
 ['Прибой','#ecf6ed','#79d9cb','#187da4','#08355b'],
 ['Графит','#343841','#a2aab9','#626979','#12141c']
];
function render(i:number,w:number){
 const canvas=document.createElement('canvas');
 canvas.width=w;canvas.height=w*.4;
 const g=canvas.getContext('2d')!;
 g.scale(w/1500,w/1500);
 const [,sky,sun,mid,base]=designs[i];
 g.fillStyle=sky;g.fillRect(0,0,1500,600);
 function circle(x:number,y:number,r:number,color:string){
  g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 }
 if(i<2){
  if(i===1) for(let j=1;j<190;j++)circle(j*283%1500,j*j*79%420,1+j%3/2,'#fff');
  circle(1030,210,137,sun);
  if(i===1)circle(1080,171,122,sky);
  for(let n=0;n<3;n++){
   g.beginPath();g.moveTo(0,600);
   for(let x=0;x<=1500;x+=5){
    const y=n===1?125+Math.abs(x-542)*.58+5*Math.sin(x*.052):342+n*90+58*Math.sin(x*.008+n)+14*Math.cos(x*.023);
    g.lineTo(x,y);
   }
   g.lineTo(1500,600);g.closePath();g.fillStyle=n===0?mid:base;g.fill();
   if(n===1){
    g.save();g.clip();g.fillStyle='#fffcf4';g.beginPath();g.moveTo(250,0);
    for(let x=250;x<800;x+=18)g.lineTo(x,215+24*Math.sin(x*.09)+14*Math.cos(x*.12));
    g.lineTo(800,0);g.fill();g.restore();
   }
   g.strokeStyle=sky;g.lineWidth=4;g.stroke();
  }
 }else if(i===4){
  for(let y=-80;y<760;y+=50)for(let x=-100;x<1700;x+=160)
   for(let j=0;j<8;j++)circle(x+(y%100===20?80:0),y,89-j*11,[base,sky,mid,sun][j%4]);
 }else{
  circle(450,170,155,sun);
  for(let j=0;j<36;j++){
   g.beginPath();
   for(let x=0;x<=1500;x+=4)g.lineTo(x,250+j*14+105*Math.sin(x*.005+i+j*.07)+47*Math.cos(x*.01+j*.18));
   g.lineTo(1500,600);g.lineTo(0,600);g.fillStyle=j<10?sun:j<19?mid:base;g.fill();
   g.strokeStyle=sky;g.lineWidth=i===5?3:1.5;g.stroke();
  }
 }
 return canvas.toDataURL('image/webp',.96);
}
export function Gallery({select}:{select:(p:KeyPrint)=>void}){
 const [thumbs]=useState(()=>designs.map((_,i)=>render(i,300)));
 return <details className="key-colors"><summary>Галерея принтов · 6 дизайнов</summary>
 <div className="art-list">{designs.map(([name],i)=><button type="button" key={name}
 onClick={()=>select({source:'gallery',image:render(i,1800),x:0,y:0,zoom:100,excluded:[]})}>
 <img src={thumbs[i]} alt=""/>{name}</button>)}</div></details>
}
