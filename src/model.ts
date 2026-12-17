export const formats = ['60%','65%','75%','TKL','100%'] as const;
export const materials = {plastic:{name:'Пластик ABS',price:1900,detail:'Лёгкий матовый корпус'},aluminum:{name:'Алюминий',price:6900,detail:'Анодированный металл, сатиновая поверхность'},polycarbonate:{name:'Поликарбонат',price:3200,detail:'Полупрозрачный корпус с мягким рассеиванием света'}};
export const colors = {silver:{name:'Серебристый',hex:'#b7bdc6',top:'#d0d5dc'},black:{name:'Чёрный',hex:'#24262b',top:'#24262b'},white:{name:'Белый',hex:'#f1f2f5',top:'#f1f2f5'},blue:{name:'Голубой',hex:'#9dc7e9',top:'#9dc7e9'},red:{name:'Красный',hex:'#c43142',top:'#c43142'},blackred:{name:'Чёрно-красный',hex:'#25262b',top:'#bc3041'},purple:{name:'Фиолетовый',hex:'#9472c5',top:'#9472c5'},pink:{name:'Розовый',hex:'#e5abc9',top:'#e5abc9'},beige:{name:'Бежевый',hex:'#d7c7b1',top:'#d7c7b1'}};
export const caps = {white:{name:'Белый',main:'#f5f6f9',accent:'#d8e7f5',text:'#252b35'},black:{name:'Чёрный',main:'#282b32',accent:'#282b32',text:'#fafafa'},blue:{name:'Голубой',main:'#a9cdec',accent:'#7ca9d2',text:'#20384d'},red:{name:'Красный',main:'#bf3445',accent:'#9f2034',text:'#fff3f3'},blackred:{name:'Чёрно-красный',main:'#292b31',accent:'#c9394c',text:'#fff5f6'},purple:{name:'Фиолетовый',main:'#a58aca',accent:'#7c5ba7',text:'#251b35'},pink:{name:'Розовый',main:'#ebbed6',accent:'#d892b6',text:'#4a2236'},beige:{name:'Бежевый',main:'#e2d5c2',accent:'#c8b294',text:'#483c2d'}};
export const switches = {
 linear:{name:'CHERRY MX2A Red',type:'Линейные',price:75,color:'#d45862',technology:'mx',detail:'Плавный ход без тактильного порога и специального щелчка. MX-контакты.'},
 tactile:{name:'CHERRY MX2A Brown',type:'Тактильные',price:80,color:'#a17852',technology:'mx',detail:'Тактильный порог без специального щелчка. Удобны для набора текста.'},
 clicky:{name:'CHERRY MX2A Blue',type:'Кликающие',price:75,color:'#5e9acb',technology:'mx',detail:'Тактильный порог с отчётливым щелчком. Громче линейных вариантов.'},
 yellow:{name:'Gateron G Pro 3.0 Yellow',type:'Линейные',price:35,color:'#e0be52',technology:'mx',detail:'Линейный ход, заводская смазка. MX-плата с поддержкой 3/5-pin.'},
 magnetic:{name:'Gateron Double-Rail Nebula',type:'Магнитные · Hall Effect',price:125,color:'#b293da',technology:'he',detail:'Магнитный датчик вместо электрического контакта. Требует отдельную HE-плату семейства Double-Rail; обычная MX-плата не подходит.'}
} as const;
export const mounts={tray:{name:'Tray mount',price:0,detail:'Плата закреплена на стойках корпуса. Более жёсткое основание.'},gasket:{name:'Gasket mount',price:800,detail:'Плейт опирается на упругие прокладки между частями корпуса. Звук и податливость зависят от всей сборки.'}};
export const dampening={none:{name:'Без дополнительной',price:0,detail:'Стандартная комплектация корпуса.'},poron:{name:'PORON в корпусе',price:600,detail:'Слой PORON под платой уменьшает резонанс пустого корпуса.'},full:{name:'Расширенная шумоизоляция',price:1100,detail:'PORON под платой и прокладка между платой и плейтом. В HE-сборке используются слои с вырезами под датчики; зона магнитов остаётся свободной.'}};
export const legends={en:'English',ru:'Русские',dual:'RU + EN'};
export type KeyPrint = {
 source?: 'gallery' | 'upload';
 image: string;
 zoom: number;
 x: number;
 y: number;
 excluded: string[];
};
export type Config={print:KeyPrint|null;format:typeof formats[number];material:keyof typeof materials;color:keyof typeof colors;caps:keyof typeof caps;switch:keyof typeof switches;light:'off'|'white'|'rgb';rgb:string;effect:'static'|'wave';brightness:number;hotSwap:boolean;mount:keyof typeof mounts;dampening:keyof typeof dampening;legends:keyof typeof legends;wireless:boolean;screen:boolean;caseHex:string|null;capsHex:string|null;keyColors:Record<string,string>};
export const initial:Config={print:null,format:'75%',material:'aluminum',color:'silver',caps:'white',switch:'linear',light:'off',rgb:'#75bfff',effect:'static',brightness:60,hotSwap:true,mount:'tray',dampening:'none',legends:'en',wireless:false,screen:false,caseHex:null,capsHex:null,keyColors:{}};
export const presets:{name:string;sub:string;c:Config}[]=[{name:'Silver',sub:'Алюминий / белые кейкапы',c:initial},{name:'Redline',sub:'Чёрно-красный / Gasket',c:{...initial,color:'blackred',caps:'blackred',mount:'gasket',legends:'dual'}},{name:'Cloud',sub:'Голубой / магнитные свитчи',c:{...initial,format:'65%',color:'blue',caps:'blue',switch:'magnetic',light:'white',dampening:'poron'}}];
export const isMagnetic=(c:Config)=>switches[c.switch].technology==='he';
export const pcbName=(c:Config)=>isMagnetic(c)?'Hall Effect / Gateron Double-Rail':c.hotSwap?'MX hot-swap / 3 и 5-pin':'MX / пайка';
export function updateConfig<K extends keyof Config>(c:Config,key:K,value:Config[K]):Config{const next={...c,[key]:value};if(isMagnetic(next))next.hotSwap=true;return next;}
const ru:Record<string,string>={Q:'Й',W:'Ц',E:'У',R:'К',T:'Е',Y:'Н',U:'Г',I:'Ш',O:'Щ',P:'З','[':'Х',']':'Ъ',A:'Ф',S:'Ы',D:'В',F:'А',G:'П',H:'Р',J:'О',K:'Л',L:'Д',';':'Ж',"'":'Э',Z:'Я',X:'Ч',C:'С',V:'М',B:'И',N:'Т',M:'Ь',',':'Б','.':'Ю','`':'Ё'};
export function keyLegend(label:string,mode:Config['legends']){return mode==='en'||!ru[label]?label:mode==='ru'?ru[label]:label+' '+ru[label];}
const shifted:Record<string,string> = {
 '1':'!', '2':'@', '3':'#', '4':'$', '5':'%', '6':'^', '7':'&', '8':'*', '9':'(', '0':')',
 '−':'_', '=':'+', '[':'{', ']':'}', '\\':'|', ';':':', "'":'"', ',':'<', '.':'>', '/':'?', '\x60':'~'
};
const russianShift:Record<string,string> = {'2':'"', '3':'№', '4':';', '6':':', '7':'?', '/':',', '\\':'/'};

// Positions relative to the centre of a key, in keyboard units.
export function dualMarks(key:Key,mode:Config['legends']) {
 const l=key.label;
 if(mode!=='dual'||key.x>=19) return null;
 const mark=(text:string,x:number,y:number,size:number)=>({text,x,y,size});
 if (shifted[l]) {
  const lower=ru[l] || (l==='/' ? '.' : '');
  const upper=russianShift[l];
  return [
   mark(shifted[l],upper?-.17:lower?-.16:0,-.17,.23),
   mark(l,lower?-.17:0,.14,.29),
   ...(upper?[mark(upper,.17,-.17,.21)]:[]),
   ...(lower?[mark(lower,.16,.14,.24)]:[])
  ];
 }
 return ru[l] ? [mark(l,-.15,-.14,.31),mark(ru[l],.15,.14,.255)] : null;
}

export function specification(c:Config) {
 const body = casePalette(c);
 const theme = caps[c.caps];
 return [
  {name:'Форм-фактор',value:`${c.format} ANSI · ${layout(c.format).keys.length} клавиш`},
  {name:'Расчётная масса',value:weightGrams(c)+' г · ориентировочно'},
  {name:'Ширина × длина',value:`${dimensionsLabel(c)} · габариты модели`},
  {name:'Материал корпуса',value:materials[c.material].name},
  {name:'Корпус / верхняя крышка',value:`${body.hex.toUpperCase()} / ${body.top.toUpperCase()}`},
  {name:'Переключатели',value:switches[c.switch].name},
  {name:'Плата',value:pcbName(c)},
  {name:'Подключение',value:c.wireless?'USB-C / Bluetooth / 2,4 ГГц':'USB-C'},
  {name:'Экран',value:c.screen?'Цветной LCD 2U · справа над клавишами':'Без экрана'},
  {name:'Крепление',value:mounts[c.mount].name},
  {name:'Шумоизоляция',value:dampening[c.dampening].name},
  {name:'Кейкапы / надписи',value:`PBT Cherry / ${legends[c.legends]}`},
  {name:'Базовый / акцентный цвет',value:`${(c.capsHex ?? theme.main).toUpperCase()} / ${(c.capsHex ?? theme.accent).toUpperCase()}`},
  ...(c.print ? [{name:'Принт на кейкапах',value:'Индивидуальный рисунок · см. лист 2'}] : []),
  {name:'Индивидуальные цвета',value:`${keyOverrides(c).length} клавиш`},
  {name:'Подсветка',value:c.light==='off'?'Выключена':c.light==='white'?`Белая / ${c.brightness}%`:`RGB ${c.rgb.toUpperCase()} / ${c.effect==='wave'?'Волна':'Статичная'} / ${c.brightness}%`},
 ];
}
export type Key={x:number;y:number;w:number;h:number;label:string;accent:boolean};
export function layout(format:Config['format']):{keys:Key[];width:number;depth:number}{
 const keys:Key[]=[]; const put=(x:number,y:number,label:string,w=1,h=1)=>keys.push({x,y,w,h,label,accent:label==='Esc'||label==='Enter'||label.startsWith('←')});
 const hasF=['75%','TKL','100%'].includes(format), nav=format!=='60%', full=format==='100%', compact=format==='65%'||format==='75%'; const oy=hasF?1.4:0;
 if(hasF){put(0,0,'Esc');for(let i=0;i<12;i++)put(1.5+i+(i>=4?.25:0)+(i>=8?.25:0),0,'F'+(i+1));if(compact)put(15,0,'Del');else ['Prt','Scr','Pause'].forEach((s,i)=>put(15.5+i,0,s));}
 const rows:[string,number][][]=[['`','1','2','3','4','5','6','7','8','9','0','−','=','Backspace'].map((s,i)=>[s,i===13?2:1]),[['Tab',1.5],...['Q','W','E','R','T','Y','U','I','O','P','[',']'].map(s=>[s,1] as [string,number]),['\\',1.5]],[['Caps',1.75],...['A','S','D','F','G','H','J','K','L',';',"'"].map(s=>[s,1] as [string,number]),['Enter',2.25]],[['Shift',2.25],...['Z','X','C','V','B','N','M',',','.','/'].map(s=>[s,1] as [string,number]),['Shift',compact?1.75:2.75]],[['Ctrl',1.25],['Win',1.25],['Alt',1.25],['',6.25],['Alt',compact?1:1.25],['Fn',compact?1:1.25],['Ctrl',compact?1:1.25],...(compact?[]:[['Menu',1.25] as [string,number]])]];
 rows.forEach((r,y)=>{let x=0;r.forEach(([s,w])=>{put(x,oy+y,s,w);x+=w})});
 if(compact){['Del','PgUp','PgDn','End'].forEach((s,i)=>put(15,oy+i,s));put(14,oy+3,'↑');put(13,oy+4,'←');put(14,oy+4,'↓');put(15,oy+4,'→');}
 else if(nav){['Ins','Home','PgUp','Del','End','PgDn'].forEach((s,i)=>put(15.5+i%3,oy+Math.floor(i/3),s));put(16.5,oy+3,'↑');['←','↓','→'].forEach((s,i)=>put(15.5+i,oy+4,s));}
 if(full){['Num','/','*','−','7','8','9','+','4','5','6','1','2','3','Enter'].forEach((s,i)=>{const coords=[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[0,2],[1,2],[2,2],[0,3],[1,3],[2,3],[3,3]][i];put(19+coords[0],oy+coords[1],s,1,s==='+'||s==='Enter'?2:1)});put(19,oy+4,'0',2);put(21,oy+4,'.');}
 return {keys,width:full?23:nav?(compact?16:18.5):15,depth:oy+5};
}

export const caseMargin = 0.55;
export const screenDepth = 1.25;
export const keyPitchCm = 1.905;

export function dimensionsLabel(c: Config) {
 const {width, depth} = layout(c.format);
 const cm = new Intl.NumberFormat('ru-RU', {minimumFractionDigits:1, maximumFractionDigits:1});
 return `${cm.format((width + caseMargin) * keyPitchCm)} × ${cm.format((depth + caseMargin + (c.screen ? screenDepth : 0)) * keyPitchCm)} см`;
}

export const isHex = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
export const casePalette = (c: Config) => c.caseHex ? {name:c.caseHex.toUpperCase(), hex:c.caseHex, top:c.caseHex} : colors[c.color];
export const keyId = (format: Config['format'], key: Key) => `${format}:${key.x}:${key.y}`;
const keyIds = new Set(formats.flatMap(format => layout(format).keys.map(key => keyId(format, key))));

export function keyStyle(c: Config, key: Key) {
 const custom = c.keyColors[keyId(c.format, key)] ?? c.capsHex;
 const theme = caps[c.caps];
 if (!custom) return {fill:key.accent ? theme.accent : theme.main, text:theme.text};
 const [red, green, blue] = [1, 3, 5].map(index => {
  const channel = parseInt(custom.slice(index, index + 2), 16) / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
 });
 return {fill:custom, text:red * 0.2126 + green * 0.7152 + blue * 0.0722 > 0.179 ? '#000000' : '#ffffff'};
}

export const keyOverrides = (c: Config) => layout(c.format).keys.filter(key => Object.hasOwn(c.keyColors, keyId(c.format, key)));
export function validate(v:unknown):Config{
 if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Ожидался объект сборки');
 const raw=v as Record<string,unknown>;
 const oldColors:Record<string,string>={chalk:'white',ink:'black',sage:'blue',sand:'beige',lavender:'purple'};
 const oldCaps:Record<string,string>={studio:'white',noir:'black',clay:'beige',mist:'purple',mono:'white'};
 const legacy=!['hotSwap','mount','dampening','legends'].some(k=>Object.hasOwn(raw,k));
 const c={print:null,wireless:false,screen:false,caseHex:null,capsHex:null,keyColors:{},...(legacy?{hotSwap:true,mount:'tray',dampening:'none',legends:'en'}:{}),...raw,color:oldColors[String(raw.color)]??raw.color,caps:oldCaps[String(raw.caps)]??raw.caps} as Config;
 if(!formats.includes(c.format)||!Object.hasOwn(materials,c.material)||!Object.hasOwn(colors,c.color)||!Object.hasOwn(caps,c.caps)||!Object.hasOwn(switches,c.switch)||!Object.hasOwn(mounts,c.mount)||!Object.hasOwn(dampening,c.dampening)||!Object.hasOwn(legends,c.legends)||typeof c.hotSwap!=='boolean'||!['off','white','rgb'].includes(c.light)||!['static','wave'].includes(c.effect)||typeof c.rgb!=='string'||!/^#[0-9a-f]{6}$/i.test(c.rgb)||!Number.isFinite(c.brightness)||c.brightness<0||c.brightness>100)throw Error('В сборке есть неизвестные или некорректные параметры');
 if(isMagnetic(c)&&!c.hotSwap)throw Error('Магнитная HE-плата в этом каталоге поддерживает только замену без пайки');
 if (typeof c.wireless !== 'boolean' || typeof c.screen !== 'boolean' ||
     (c.caseHex !== null && !isHex(c.caseHex)) || (c.capsHex !== null && !isHex(c.capsHex)) ||
     !c.keyColors || typeof c.keyColors !== 'object' || Array.isArray(c.keyColors)) {
  throw Error('Некорректные параметры модулей или цветов');
 }
 if (c.print !== null) {
  const p = c.print;
  if (!p || typeof p.image !== 'string' || p.image.length > 1800000 ||
      !/^data:image\/(webp|png|jpeg);base64,[A-Za-z0-9+/]+={0,2}$/.test(p.image) ||
      !Number.isFinite(p.zoom) || p.zoom < 10 || p.zoom > 300 ||
      ![p.x,p.y].every(n=>Number.isFinite(n) && Math.abs(n)<=100) ||
      !Array.isArray(p.excluded) || p.excluded.length>keyIds.size ||
      p.excluded.some(id=>!keyIds.has(id))) throw Error('Некорректный принт');
  c.print = {...(p.source==='gallery'||p.source==='upload'?{source:p.source}:{}),image:p.image, zoom:p.zoom, x:p.x, y:p.y, excluded:[...new Set(p.excluded)]};
 }
 const overrides = Object.entries(c.keyColors);
 if (overrides.some(([id, hex]) => !keyIds.has(id) || !isHex(hex))) throw Error('Некорректный цвет или положение клавиши');
 c.caseHex = c.caseHex?.toLowerCase() ?? null;
 c.capsHex = c.capsHex?.toLowerCase() ?? null;
 c.keyColors = Object.fromEntries(overrides.map(([id, hex]) => [id, hex.toLowerCase()]));
 return Object.fromEntries(Object.keys(initial).map(k=>[k,c[k as keyof Config]])) as Config;
}
export const optionsPrice = {wireless:3200, screen:2900, print:500};

export function bill(c: Config) {
 const count = layout(c.format).keys.length;
 const switchModel = switches[c.switch];
 const pcbPrice = 4500 + formats.indexOf(c.format) * 400 + (c.hotSwap ? 200 : 0) + (isMagnetic(c) ? 4000 : 0);
 const rows = [
  {name:`Корпус и крышка / ${materials[c.material].name}`, unitPrice:materials[c.material].price, quantity:1, unit:'компл.'},
  {name:`Плата / ${pcbName(c)} / ${c.format}`, unitPrice:pcbPrice, quantity:1, unit:'шт.'},
  {name:`Плейт ANSI / ${mounts[c.mount].name}`, unitPrice:1600 + mounts[c.mount].price, quantity:1, unit:'компл.'},
  {name:switchModel.name, unitPrice:switchModel.price, quantity:count, unit:'шт.'},
  {name:`Кейкапы PBT Cherry / ${legends[c.legends]}`, unitPrice:3500, quantity:1, unit:'компл.'},
  {name:'Стабилизаторы ANSI', unitPrice:1700, quantity:1, unit:'компл.'},
  {name:'Кабель USB-C и крепёж', unitPrice:700, quantity:1, unit:'компл.'},
  {name:'Сборка и проверка', unitPrice:c.hotSwap ? 1800 : 2500, quantity:1, unit:'услуга'},
 ];
 if (c.dampening !== 'none') rows.push({name:dampening[c.dampening].name, unitPrice:dampening[c.dampening].price, quantity:1, unit:'компл.'});
 if (c.light !== 'off') rows.push({name:`Подсветка / ${c.light === 'white' ? 'белая' : 'RGB'}`, unitPrice:c.light === 'white' ? 500 : 900, quantity:1, unit:'компл.'});
 if (c.wireless) rows.push({name:'Wireless / радиомодуль, аккумулятор, USB-приёмник', unitPrice:optionsPrice.wireless, quantity:1, unit:'компл.'});
 if (c.screen) rows.push({name:'LCD 2U / дисплей, рамка и шлейф', unitPrice:optionsPrice.screen, quantity:1, unit:'компл.'});
 if (c.print && c.print.source!=='gallery') rows.push({name:'Нанесение своего принта',unitPrice:optionsPrice.print,quantity:1,unit:'услуга'});
 return rows.map(row => ({...row, value:row.unitPrice * row.quantity}));
}
export const total=(c:Config)=>bill(c).reduce((s,r)=>s+r.value,0);
export const money=(n:number)=>new Intl.NumberFormat('ru-RU',{style:'currency',currency:'RUB',maximumFractionDigits:0}).format(n);
export const keyLabel=(n:number)=>`${n} ${new Intl.PluralRules('ru').select(n)==='one'?'клавиша':new Intl.PluralRules('ru').select(n)==='few'?'клавиши':'клавиш'}`;

// Approximate grams; scale housing, plate, PCB and foam by footprint.
export function weightGrams(c:Config){
 const {width,depth,keys}=layout(c.format);
 const area=width*depth/(16*6.4);
 const shell={plastic:165,aluminum:790,polycarbonate:235}[c.material];
 const perSwitch={linear:1.9,tactile:2,clicky:2.1,yellow:1.8,magnetic:2.3}[c.switch];
 const capsMass=keys.reduce((g,k)=>g+1.35*k.w*k.h,0);
 return Math.round(area*(shell+225+{none:0,poron:14,full:29}[c.dampening])+
  keys.length*(perSwitch+(c.hotSwap?.15:0))+capsMass+(c.mount==='gasket'?12:5)+
  (c.wireless?84:0)+(c.screen?32:0));
}
const codes:Record<string,string>={
 '':'Space','−':'Minus','=':'Equal','\x60':'Backquote','[':'BracketLeft',']':'BracketRight',
 '\\':'Backslash',';':'Semicolon',"'":'Quote',',':'Comma','.':'Period','/':'Slash',
 '↑':'ArrowUp','↓':'ArrowDown','←':'ArrowLeft','→':'ArrowRight',Caps:'CapsLock',Win:'MetaLeft',
 Del:'Delete',Ins:'Insert',PgUp:'PageUp',PgDn:'PageDown',Esc:'Escape',Menu:'ContextMenu',Prt:'PrintScreen',Scr:'ScrollLock'
};
export function physicalCode(k:Key):string{
 const l=k.label;
 if(k.x>=19){
  const num:Record<string,string>={Num:'NumLock','/':'NumpadDivide','*':'NumpadMultiply','−':'NumpadSubtract','+':'NumpadAdd','.':'NumpadDecimal'};
  return num[l]??'Numpad'+l;
 }
 if(['Shift','Alt','Ctrl'].includes(l)) return (l==='Ctrl'?'Control':l)+(k.x<4?'Left':'Right');
 if(/^[A-Z]$/.test(l))return 'Key'+l;
 if(/^[0-9]$/.test(l))return 'Digit'+l;
 return codes[l]??l;
}
