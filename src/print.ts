import {dualMarks, keyId, keyLegend, keyStyle, layout, type Config, type KeyPrint} from './model';

export async function decodePrint(src:string) {
 const image = new Image();
 image.src = src;
 try {
  await image.decode();
  if (image.naturalWidth * image.naturalHeight > 32000000) throw Error();
  return image;
 } catch {
  throw Error('Не удалось прочитать изображение. Выберите другой файл.');
 }
}

export async function loadPrint(file:File):Promise<KeyPrint> {
 if (!['image/png','image/jpeg','image/webp'].includes(file.type) || file.size > 12*1024*1024)
  throw Error('Выберите PNG, JPG или WebP до 12 МБ.');
 const url = URL.createObjectURL(file);
 try {
  const image = await decodePrint(url);
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) throw Error('Обработка изображения недоступна.');
  let scale = Math.min(1, 2048 / Math.max(image.width,image.height));
  for (let attempt=0;attempt<5;attempt++) {
   canvas.width = Math.max(1,Math.round(image.width*scale));
   canvas.height = Math.max(1,Math.round(image.height*scale));
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   const data = canvas.toDataURL('image/webp',.94);
   if (data.length<=1800000) return {source:'upload',image:data,zoom:100,x:0,y:0,excluded:[]};
   scale *= .75;
  }
  throw Error('Уменьшите разрешение изображения.');
 } finally {
  URL.revokeObjectURL(url);
 }
}

export function paintMarks(ctx:CanvasRenderingContext2D,marks:NonNullable<ReturnType<typeof dualMarks>>,outline:boolean) {
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 for(const m of marks) {
  ctx.font='500 '+m.size*256+'px Arial';
  if(outline) ctx.strokeText(m.text,m.x*256,m.y*256);
  ctx.fillText(m.text,m.x*256,m.y*256);
 }
}

// Coordinates are in key units so the same crop aligns in 3D, the editor and the PDF.
export function drawPrint(canvas:HTMLCanvasElement, config:Config, print:KeyPrint, image:HTMLImageElement, editor=false) {
 const {width,depth,keys} = layout(config.format);
 const resolution = editor ? 850 : 2048;
 canvas.width = resolution;
 canvas.height = Math.round(resolution*depth/width);
 const ctx = canvas.getContext('2d')!;
 ctx.scale(canvas.width/width,canvas.height/depth);
 const scale = Math.max(width/image.width,depth/image.height)*print.zoom/100;
 const w = image.width*scale, h = image.height*scale;
 const x = (width-w)/2+width*print.x/100;
 const y = (depth-h)/2+depth*print.y/100;
 const excluded = new Set(print.excluded);
 ctx.beginPath();
 for (const key of keys) {
  const inset = editor ? .04 : 0;
  const active = !excluded.has(keyId(config.format,key));
  if (editor) {
   ctx.fillStyle = keyStyle(config,key).fill;
   ctx.fillRect(key.x+inset,key.y+inset,key.w-2*inset,key.h-2*inset);
  }
  if (active) ctx.rect(key.x+inset,key.y+inset,key.w-2*inset,key.h-2*inset);
 }
 ctx.save();
 ctx.clip();
 ctx.drawImage(image,x,y,w,h);
 ctx.restore();
 if (!editor) return;
 ctx.font='bold .24px Arial';
 ctx.textAlign='center';
 ctx.textBaseline='middle';
 ctx.lineWidth=.055;
 ctx.strokeStyle='#ffffffda';
 ctx.fillStyle='#132031';
 for (const key of keys) {
  const legend=keyLegend(key.label,config.legends);
  const cx=key.x+key.w/2, cy=key.y+key.h/2;
  const marks=dualMarks(key,config.legends);
  if(marks) {
   ctx.save();
   ctx.translate(cx,cy);
   ctx.scale(1/256,1/256);
   ctx.lineWidth=8;
   ctx.fillStyle=keyStyle(config,key).text;
   ctx.strokeStyle=parseInt(ctx.fillStyle.slice(1,3),16)>128?'#111827':'#ffffff';
   paintMarks(ctx,marks,true);
   ctx.restore();
   continue;
  }
  ctx.strokeText(legend,cx,cy,key.w-.18);
  ctx.fillText(legend,cx,cy,key.w-.18);
 }
}
