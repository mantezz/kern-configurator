import {Gallery} from './Gallery';
import {useEffect,useRef,useState} from 'react';
import {money,optionsPrice,keyId,layout,type Config,type KeyPrint} from './model';
import {decodePrint,drawPrint,loadPrint} from './print';

export default function PrintEditor({config,onChange}:{config:Config;onChange:(value:KeyPrint|null)=>void}) {
 const file=useRef<HTMLInputElement>(null);
 const canvas=useRef<HTMLCanvasElement>(null);
 const [draft,setDraft]=useState<KeyPrint|null>(null);
 const [image,setImage]=useState<HTMLImageElement|null>(null);
 const [error,setError]=useState('');
 const [busy,setBusy]=useState(false);
 const {width,depth,keys}=layout(config.format);

 useEffect(()=>{
  setDraft(null);
  setError('');
 },[config.print]);

 useEffect(()=>{
  let cancelled=false;
  setImage(null);
  if (draft) decodePrint(draft.image).then(img=>{
   if (!cancelled) setImage(img);
  }).catch(err=>{if (!cancelled) setError(err.message)});
  return ()=>{cancelled=true};
 },[draft?.image]);

 useEffect(()=>{
  if (canvas.current && draft && image) drawPrint(canvas.current,config,draft,image,true);
 },[config,draft,image]);

 async function upload(selected:File) {
  setBusy(true);
  setError('');
  try { setDraft(await loadPrint(selected)); }
  catch (err) { setError(err instanceof Error?err.message:'Ошибка загрузки'); }
  finally { setBusy(false); }
 }

 return <div className="print-editor">
  <input ref={file} hidden type="file" accept="image/png,image/jpeg,image/webp" onChange={event=>{
   const selected=event.target.files?.[0];
   event.target.value='';
   if (selected) void upload(selected);
  }}/>
  <p className="hint">Принты из галереи бесплатны. Свой рисунок — {money(optionsPrice.print)} за всю клавиатуру.</p>
  <Gallery select={p=>{setDraft(p);setError('')}}/>
  <div className="print-actions">
   <button type="button" disabled={busy} onClick={()=>file.current?.click()}>
    {busy?'Загружаем…':config.print||draft?'Заменить принт':`Добавить свой принт · +${money(optionsPrice.print)}`}
   </button>
   {config.print&&!draft&&<>
    <button type="button" onClick={()=>setDraft(config.print)}>Настроить</button>
    <button type="button" onClick={()=>onChange(null)}>Убрать</button>
   </>}
  </div>
  {error&&<p role="alert">{error}</p>}
  {!draft&&!config.print&&<p className="hint">PNG, JPG или WebP до 12 МБ. Для рисунка без фона выберите прозрачный PNG.</p>}
  {draft&&<>
   <p className="hint">Нажмите на клавишу, чтобы убрать с неё рисунок или вернуть его.</p>
   <canvas ref={canvas} aria-label="Расположение принта на клавишах" onClick={event=>{
    const bounds=event.currentTarget.getBoundingClientRect();
    const x=(event.clientX-bounds.left)*width/bounds.width;
    const y=(event.clientY-bounds.top)*depth/bounds.height;
    const key=keys.find(k=>x>=k.x&&x<k.x+k.w&&y>=k.y&&y<k.y+k.h);
    if (!key) return;
    const id=keyId(config.format,key);
    const excluded=new Set(draft.excluded);
    if (excluded.has(id)) excluded.delete(id);
    else excluded.add(id);
    setDraft({...draft,excluded:[...excluded]});
   }}/>
   {(['zoom','x','y'] as const).map(field=><label className="range" key={field}>
    {{zoom:'Масштаб',x:'По горизонтали',y:'По вертикали'}[field]} <output>{draft[field]}%</output>
    <input type="range" min={field==='zoom'?10:-100} max={field==='zoom'?300:100} value={draft[field]}
     onChange={event=>setDraft({...draft,[field]:Number(event.target.value)})}/>
   </label>)}
   <div className="print-actions">
    <button type="button" className="primary" disabled={!image||busy} onClick={()=>{onChange(draft);setDraft(null)}}>Применить принт</button>
    <button type="button" onClick={()=>setDraft({...draft,zoom:100,x:0,y:0,excluded:[]})}>Сбросить</button>
    <button type="button" onClick={()=>setDraft(null)}>Отмена</button>
   </div>
  </>}
 </div>;
}
