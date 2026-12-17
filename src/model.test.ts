import{test}from'node:test';import assert from'node:assert/strict';import{physicalCode,weightGrams,dualMarks,formats,layout,initial,validate,total,bill,updateConfig,isMagnetic,keyLegend,specification,dimensionsLabel,keyId,keyOverrides,keyStyle,casePalette,optionsPrice}from'./model.ts';
test('Все пять раскладок имеют непересекающиеся клавиши',()=>{for(const f of formats){const d=layout(f);for(let i=0;i<d.keys.length;i++){const a=d.keys[i];assert.ok(a.x+a.w<=d.width+.01);for(let j=i+1;j<d.keys.length;j++){const b=d.keys[j];assert.ok(!(a.x<b.x+b.w-.01&&a.x+a.w>b.x+.01&&a.y<b.y+b.h-.01&&a.y+a.h>b.y+.01),`${f}: ${a.label}/${b.label}`)}}}});
test('Раскладки различаются, 100% содержит 104 клавиши',()=>{assert.equal(layout('60%').keys.length,61);assert.equal(layout('100%').keys.length,104);assert.equal(new Set(formats.map(f=>layout(f).keys.length)).size,5)});
test('Строгая валидация импорта',()=>{assert.deepEqual(validate(JSON.parse(JSON.stringify(initial))),initial);for(const patch of [{format:'40%'},{material:'__proto__'},{brightness:NaN},{brightness:101},{rgb:'red'},{light:'laser'}])assert.throws(()=>validate({...initial,...patch}));assert.throws(()=>validate(null))});
test('Стоимость соответствует количеству и цене за единицу',()=>{const rows=bill(initial);assert.equal(total(initial),rows.reduce((s,r)=>s+r.quantity*r.unitPrice,0));assert.equal(total({...initial,light:'rgb'})-total(initial),900);assert.equal(total({...initial,material:'plastic'})-total(initial),-5000)});
test('Базовая Silver и изменения конструкции используют новый каталог',()=>{assert.equal(total(initial),27850);assert.equal(total({...initial,mount:'gasket',dampening:'full'})-total(initial),1900)});
test('Магнитные свитчи переключают платформу, несовместимый импорт отклоняется',()=>{const c=updateConfig({...initial,hotSwap:false},'switch','magnetic');assert.equal(c.hotSwap,true);assert.equal(isMagnetic(c),true);assert.match(specification(c).find(x=>x.name==='Плата')!.value,/Hall Effect/);assert.throws(()=>validate({...c,hotSwap:false}));assert.equal(updateConfig(c,'hotSwap',false).hotSwap,true)});
test('Старые ссылки сохраняются, новые поля проверяются строго',()=>{const {hotSwap,mount,dampening,legends,...old}=initial;const migrated=validate({...old,color:'sage',caps:'studio'});assert.equal(migrated.color,'blue');assert.equal(migrated.caps,'white');assert.equal(migrated.hotSwap,true);for(const patch of [{mount:'floating'},{dampening:'cotton'},{legends:'xx'},{hotSwap:'true'},{mount:undefined}])assert.throws(()=>validate({...initial,...patch}))});
test('Легенды соответствуют ЙЦУКЕН и не изменяют служебные клавиши',()=>{assert.equal(keyLegend('Q','ru'),'Й');assert.equal(keyLegend('Q','dual'),'Q Й');assert.equal(keyLegend('Q','en'),'Q');assert.equal(keyLegend('Enter','ru'),'Enter');assert.equal(keyLegend('[','ru'),'Х')});

test('LCD и Wireless отражаются в смете, габаритах и спецификации', () => {
 const c = validate({...initial, wireless:true, screen:true});
 assert.equal(total(c)-total(initial),optionsPrice.wireless+optionsPrice.screen);
 assert.equal(dimensionsLabel(initial),'31,5 × 13,2 см');
 assert.equal(dimensionsLabel(c),'31,5 × 15,6 см');
 assert.equal(dimensionsLabel({...initial, wireless:true}),dimensionsLabel(initial));
 assert.match(specification(c).find(row=>row.name==='Подключение')!.value,/Bluetooth/);
 assert.match(specification(c).find(row=>row.name==='Экран')!.value,/LCD 2U/);
 assert.throws(()=>validate({...initial, screen:'yes'}));
});

test('Цвета одноимённых клавиш независимы, сохранение учитывает формат', () => {
 const [leftShift,rightShift] = layout(initial.format).keys.filter(key=>key.label==='Shift');
 const id = keyId(initial.format,leftShift);
 assert.notEqual(id,keyId(initial.format,rightShift));
 const c = validate({...initial, caseHex:'#1333FF', capsHex:'#00ff00', keyColors:{[id]:'#000000'}});
 assert.equal(casePalette(c).top,'#1333ff');
 assert.deepEqual(keyStyle(c,leftShift),{fill:'#000000',text:'#ffffff'});
 assert.deepEqual(keyStyle(c,rightShift),{fill:'#00ff00',text:'#000000'});
 assert.equal(keyOverrides({...c, format:'100%'}).length,0);
 assert.equal(keyOverrides({...c, format:'75%'}).length,1);
 assert.throws(()=>validate({...c,keyColors:{'75%:999:999':'#ffffff'}}));
 assert.throws(()=>validate({...c,keyColors:{[id]:'red'}}));
 assert.throws(()=>validate({...c,capsHex:'red'}));
});

test('Конфигурация Silver до правок получает значения для новых опций', () => {
 const old = Object.fromEntries(Object.entries(initial).filter(([key])=>!['caseHex','capsHex','keyColors','wireless','screen'].includes(key)));
 assert.deepEqual(validate(old),initial);
});


test('Принт сохраняется вместе с положением и исключёнными клавишами', () => {
 const id = keyId(initial.format, layout(initial.format).keys[0]);
 const print = {image:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=', zoom:145,x:-16,y:20,excluded:[id]};
 const config = validate(JSON.parse(JSON.stringify({...initial,print})));
 assert.deepEqual(config.print,print);
 assert.equal(total(config),total(initial)+500);
 const gallery=validate({...config,print:{...print,source:'gallery'}});
 assert.equal(total(gallery),total(initial));
 const upload=validate({...config,print:{...print,source:'upload'}});
 assert.equal(total(upload),total(initial)+500);
 assert.equal(total({...upload,print:null}),total(initial));
 assert.equal(validate(JSON.parse(JSON.stringify({...initial,print:undefined}))).print,null);
 for (const patch of [{image:'https://example.org/a.png'},{zoom:0},{y:105},{excluded:['unknown']}])
  assert.throws(()=>validate({...initial,print:{...print,...patch}}));
});

test('RU + EN separates letters and symbols without changing the numeric pad',()=>{
 const keys=layout('100%').keys;
 const q=keys.find(k=>k.label==='Q')!;
 const [en,ru]=dualMarks(q,'dual')!;
 assert.ok(en.text==='Q' && ru.text==='Й' && en.x<ru.x && en.y<ru.y && en.size>ru.size);
 for(const mode of ['ru','en'] as const) assert.equal(dualMarks(q,mode),null);
 assert.deepEqual(dualMarks(keys.find(k=>k.label==='3')!,'dual')?.map(m=>m.text),['#','3','№']);
 for(const k of keys.filter(k=>k.x>=19||k.label==='Tab')) assert.equal(dualMarks(k,'dual'),null);
});

test('Physical codes use position, including right modifiers and keypad',()=>{
 const keys=layout('100%').keys;
 const codes=keys.map(physicalCode);
 assert.equal(new Set(codes).size,104);
 for(const code of ['KeyQ','ShiftLeft','ShiftRight','NumpadEnter','Enter','Space','Digit2','Numpad2'])assert.ok(codes.includes(code));
});
test('Mass changes with format, material and modules, not with paint',()=>{
 const g=weightGrams(initial);
 assert.equal(weightGrams({...initial,wireless:true,screen:true}),g+116);
 assert.equal(weightGrams({...initial,capsHex:'#112233'}),g);
 assert.ok(weightGrams({...initial,material:'plastic'})<g);
 assert.ok(weightGrams({...initial,format:'60%'})<weightGrams({...initial,format:'100%'}));
});
