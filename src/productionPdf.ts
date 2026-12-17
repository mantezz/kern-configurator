import {decodePrint,drawPrint} from './print';
import {bill, caseMargin, casePalette, isMagnetic, keyLegend, keyStyle, layout, money, screenDepth, specification, total, validate, type Config} from './model';

const pageWidth = 1240;
const pageHeight = 1754;
const left = 72;
const right = 1168;
const ink = '#172032';
const muted = '#505d70';
const blue = '#005abc';

function buildId(config: Config) {
 let hash = 2166136261;
 const content = {...config, keyColors:Object.fromEntries(Object.entries(config.keyColors).filter(([id])=>id.startsWith(`${config.format}:`)).sort(([a],[b])=>a.localeCompare(b)))};
 for (const char of JSON.stringify(validate(content))) {
  hash ^= char.charCodeAt(0);
  hash = Math.imul(hash, 16777619);
 }
 return 'KRN-' + (hash >>> 0).toString(16).toUpperCase().padStart(8, '0');
}

function sheet(id: string, title: string, page: number) {
 const canvas = document.createElement('canvas');
 canvas.width = pageWidth;
 canvas.height = pageHeight;
 const ctx = canvas.getContext('2d');
 if (!ctx) throw Error('Не удалось создать лист PDF');

 function rect(x:number,y:number,w:number,h:number,color:string) {
  ctx!.fillStyle = color;
  ctx!.fillRect(x,y,w,h);
 }

 function text(value:string,x:number,y:number,size=21,color=ink,bold=false,maxWidth?:number,align:CanvasTextAlign='left') {
  ctx!.fillStyle = color;
  ctx!.font = `${bold ? 700 : 400} ${size}px Arial`;
  ctx!.textAlign = align;
  if (maxWidth === undefined) ctx!.fillText(value,x,y);
  else ctx!.fillText(value,x,y,maxWidth);
 }

 function rule(y: number) {
  rect(left,y,right-left,2,'#dde3ed');
 }

 rect(0,0,pageWidth,pageHeight,'#ffffff');
 rect(left,63,35,6,blue);
 text('K E R N  /  МАСТЕРСКАЯ',left,100,20,blue,true);
 text(title,left,153,40,ink,true);
 rule(1667);
 text(id,left,1703,18,muted);
 text(`${page} / 2`,right,1703,18,muted,false,undefined,'right');
 return {canvas, ctx, text, rect, rule};
}

async function estimatePage(c:Config,id:string,preview:string|null) {
 const {canvas,ctx,text,rect,rule} = sheet(id,'Смета и спецификация сборки',1);
 const date = new Intl.DateTimeFormat('ru-RU',{dateStyle:'short',timeStyle:'short',timeZone:'Europe/Moscow'}).format(new Date());
 text(`${id}   /   ${date} МСК`,left,195,20,muted);
 if (preview) {
  const image = new Image();
  image.src = preview;
  try {
   await image.decode();
   const ratio = Math.min(290 / image.width,133 / image.height);
   ctx.drawImage(image,right-image.width*ratio,66,image.width*ratio,image.height*ratio);
  } catch { /* Карта клавиш доступна на втором листе. */ }
 }
 rule(219);
 text('Параметры сборки',left,260,25,ink,true);
 let y = 300;
 for (const row of specification(c)) {
  text(row.name,left,y,20,muted,false,390);
  text(row.value,482,y,20,ink,false,right-482);
  y += 30;
 }

 text('Комплектующие и работы',left,y+25,26,ink,true);
 y += 44;
 rect(left,y,right-left,42,'#eef3fa');
 text('Позиция',left+12,y+27,18,muted,true);
 text('Кол-во',796,y+27,18,muted,true,undefined,'right');
 text('За единицу',985,y+27,18,muted,true,undefined,'right');
 text('Сумма',right-12,y+27,18,muted,true,undefined,'right');
 y += 42;
 for (const row of bill(c)) {
  text(row.name,left+12,y+26,19,ink,false,576);
  text(`${row.quantity} ${row.unit}`,796,y+26,18,ink,false,113,'right');
  text(money(row.unitPrice),985,y+26,19,ink,false,150,'right');
  text(money(row.value),right-12,y+26,19,ink,false,140,'right');
  y += 35;
  rule(y);
 }
 text('Итого',left,y+53,28,ink,true);
 text(money(total(c)),right,y+53,37,blue,true,undefined,'right');
 text('Цены демонстрационные. Доставка и изготовление нестандартных цветов рассчитываются отдельно.',left,y+80,17,muted,false,right-left);

 y += 124;
 text('Перед сборкой в мастерской',left,y,22,ink,true);
 const checks = [
  'Согласовать посадочные размеры, ревизию платы и плейта, стабилизаторы и образцы цвета по листу 2.',
  isMagnetic(c) ? 'HE: сверить модель датчиков и свитчей Double-Rail, зазоры и калибровку.' : 'MX: сверить посадку переключателей, раскладку ANSI и тип крепления платы.',
  ...(c.wireless ? ['Wireless: подобрать Tri-Mode плату, аккумулятор и приёмник. Проверить зарядку и оба радиорежима.'] : []),
  ...(c.screen ? ['LCD: согласовать вырез, рамку, шлейф, разъём и поддержку экрана прошивкой.'] : []),
 ];
 for (const check of checks) {
  y += 25;
  text(check,left,y,17,muted,false,right-left);
 }
 return canvas;
}

async function colorPage(c:Config,id:string) {
 const {canvas,ctx,text,rect,rule} = sheet(id,'Карта раскладки и цветов',2);
 const artwork = c.print ? document.createElement('canvas') : null;
 if(artwork && c.print) drawPrint(artwork,c,c.print,await decodePrint(c.print.image));
 const {keys,width,depth} = layout(c.format);
 const numbered = [...keys].sort((a,b)=>a.y-b.y || a.x-b.x);
 const extension = c.screen ? screenDepth : 0;
 const outerWidth = width + caseMargin;
 const outerDepth = depth + caseMargin + extension;
 const scale = Math.min((right-left)/outerWidth,325/outerDepth);
 const x0 = (pageWidth-outerWidth*scale)/2;
 const y0 = 221;
 const x = (value:number)=>x0+(value+caseMargin/2)*scale;
 const y = (value:number)=>y0+(value+caseMargin/2+extension)*scale;
 const number = new Intl.NumberFormat('ru-RU',{maximumFractionDigits:2});

 text(`${c.format} ANSI · ${keys.length} клавиш · вид сверху`,left,193,20,muted);
 rect(x0,y0,outerWidth*scale,outerDepth*scale,casePalette(c).hex);
 if (c.screen) {
  rect(x(width-2.24),y(-extension+.17),1.98*scale,.91*scale,'#192135');
  text('LCD',x(width-1.25),y(-extension+.76),Math.min(20,scale*.37),'#ffffff',true,undefined,'center');
 }
 numbered.forEach((key,i)=>{
  const style = keyStyle(c,key);
  rect(x(key.x+.045),y(key.y+.045),(key.w-.09)*scale,(key.h-.09)*scale,style.fill);
  if(artwork){
   const sx=artwork.width/width, sy=artwork.height/depth;
   ctx.drawImage(artwork,(key.x+.045)*sx,(key.y+.045)*sy,(key.w-.09)*sx,(key.h-.09)*sy,
    x(key.x+.045),y(key.y+.045),(key.w-.09)*scale,(key.h-.09)*scale);
   ctx.font='700 '+Math.min(18,scale*.42)+'px Arial';
   ctx.textAlign='center';
   ctx.strokeStyle=style.text==='#ffffff'||style.text==='#fafafa'?'#111827':'#ffffff';
   ctx.lineWidth=3;
   ctx.strokeText(String(i+1),x(key.x+key.w/2),y(key.y+key.h/2)+5);
  }
  text(String(i+1),x(key.x+key.w/2),y(key.y+key.h/2)+5,Math.min(18,scale*.42),style.text,true,undefined,'center');
 });

 text('№ по схеме · надпись · размер клавиши в U · цвет sRGB',left,590,21,ink,true);
 rule(607);
 const perColumn = Math.ceil(numbered.length/3);
 const columnWidth = (right-left+16)/3;
 numbered.forEach((key,i)=>{
  const color = keyStyle(c,key).fill.toUpperCase();
  const column = Math.floor(i/perColumn);
  const row = i%perColumn;
  const px = left+column*columnWidth;
  const py = 638+row*25;
  if (row%2===0) rect(px,py-19,columnWidth-15,25,'#f1f4f8');
  text(String(i+1),px+8,py,17,muted,false);
  text(keyLegend(key.label,c.legends) || 'Пробел',px+47,py,17,ink,false,112);
  text(`${number.format(key.w)} × ${number.format(key.h)}`,px+163,py,17,ink,false,73);
  rect(px+239,py-13,14,14,color);
  text(color,px+260,py,17,ink,false,83);
 });
 if(artwork) text('На схеме показан принт. В таблице указаны базовые цвета кейкапов под рисунком.',left,1540,18,muted);
 text('1 U соответствует шагу 19,05 мм. Ширина × длина корпуса указаны на листе 1.',left,1575,18,muted);
 text('Цвета заданы в sRGB. Перед изготовлением согласовать физические образцы материалов и покрытий.',left,1604,18,muted,false,right-left);
 return canvas;
}

// Render the sheets in the browser to keep Cyrillic and exact swatches without bundling fonts.
function makePdf(pages: HTMLCanvasElement[]) {
 const encoder = new TextEncoder();
 const chunks:Uint8Array<ArrayBuffer>[] = [];
 const offsets = [0];
 let size = 0;
 function push(value:string|Uint8Array<ArrayBuffer>) {
  const bytes = typeof value === 'string' ? encoder.encode(value) : value;
  chunks.push(bytes);
  size += bytes.length;
 }
 function object(id:number,body:string) {
  offsets[id] = size;
  push(`${id} 0 obj\n${body}\nendobj\n`);
 }

 push('%PDF-1.4\n');
 object(1,'<< /Type /Catalog /Pages 2 0 R >>');
 const children = pages.map((_,i)=>`${3+i*3} 0 R`).join(' ');
 object(2,`<< /Type /Pages /Kids [${children}] /Count ${pages.length} >>`);
 pages.forEach((canvas,i)=>{
  const page = 3+i*3;
  const image = page+1;
  const content = page+2;
  const jpeg = Uint8Array.from(atob(canvas.toDataURL('image/jpeg',.97).split(',')[1]),char=>char.charCodeAt(0));
  object(page,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im0 ${image} 0 R >> >> /Contents ${content} 0 R >>`);
  offsets[image] = size;
  push(`${image} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${pageWidth} /Height ${pageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
  push(jpeg);
  push('\nendstream\nendobj\n');
  const draw = 'q 595.28 0 0 841.89 0 0 cm /Im0 Do Q';
  object(content,`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`);
 });
 const xref = size;
 push(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
 for (const offset of offsets.slice(1)) push(`${String(offset).padStart(10,'0')} 00000 n \n`);
 push(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
 return new Blob(chunks,{type:'application/pdf'});
}

export async function productionPdf(c:Config,preview:string|null) {
 const id = buildId(c);
 const blob = makePdf([await estimatePage(c,id,preview), await colorPage(c,id)]);
 const url = URL.createObjectURL(blob);
 const link = document.createElement('a');
 link.href = url;
 link.download = `${id}-production.pdf`;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),2000);
}
