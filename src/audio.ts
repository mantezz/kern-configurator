import type {Config} from './model';

type Kind=Config['switch'];
let context:AudioContext|undefined;
const cache=new Map<Kind,Promise<AudioBuffer>>();
let next=0;
let preview:AudioBufferSourceNode[]=[];
let request=0;

export async function playSwitch(kind:Kind,series=false,code=''){
 const id=series?++request:request;
 if(series){
  preview.forEach(node=>node.stop());
  preview=[];
 }
 try{
  const ctx=context??=new AudioContext();
  if(ctx.state==='suspended')await ctx.resume();
  let pending=cache.get(kind);
  if(!pending){
   pending=fetch('./sounds/'+kind+'.wav')
    .then(res=>{if(!res.ok)throw Error('Missing recording');return res.arrayBuffer()})
    .then(bytes=>ctx.decodeAudioData(bytes));
   cache.set(kind,pending);
  }
  const buffer=await pending;
  if(series&&id!==request)return;
  // 400 ms slots: four letter sounds, space, enter and backspace.
  const slot=code==='Space'?4:code.endsWith('Enter')?5:code==='Backspace'?6:next++%4;
  const now=ctx.currentTime;
  for(const [i,index] of (series?[0,1,2,3]:[slot]).entries()){
   const source=ctx.createBufferSource();
   source.buffer=buffer;
   source.connect(ctx.destination);
   if(series)preview.push(source);
   source.start(now+[0,.24,.43,.72][i],kind==='magnetic'?0:index*.4,.4);
  }
 }catch{
  cache.delete(kind);
  window.dispatchEvent(new Event('kern-audio-error'));
 }
}
