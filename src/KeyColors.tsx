import {useState} from 'react';
import {casePalette, dualMarks, keyId, keyLegend, keyOverrides, keyStyle, layout, type Config} from './model';

export function ColorControl({label, value, onChange, onReset}: {
 label:string; value:string; onChange:(value:string)=>void; onReset?:()=>void;
}) {
 return <div className="color-control">
  <label><input type="color" aria-label={label} value={value} onChange={event=>onChange(event.target.value)}/>{label}</label>
  <output>{value.toUpperCase()}</output>
  {onReset && <button type="button" onClick={onReset}>Сбросить</button>}
 </div>;
}

export default function KeyColors({config, onChange}: {config:Config; onChange:(colors:Config['keyColors'])=>void}) {
 const [selectedId, select] = useState<string>();
 const {width, depth, keys} = layout(config.format);
 const selected = keys.find(key=>keyId(config.format, key)===selectedId) ?? keys[0];
 const id = keyId(config.format, selected);
 const name = keyLegend(selected.label, config.legends) || 'Пробел';
 const overrides = keyOverrides(config);

 function resetKey() {
  const next = {...config.keyColors};
  delete next[id];
  onChange(next);
 }

 return <details className="key-colors">
  <summary>Цвет каждой клавиши <span>{overrides.length || ''}</span></summary>
  <p className="hint">Нажмите клавишу на схеме и выберите её цвет. Схему можно прокручивать вбок.</p>
  <ColorControl label={`Цвет клавиши ${name}`} value={keyStyle(config, selected).fill} onChange={value=>onChange({...config.keyColors,[id]:value})}
   onReset={Object.hasOwn(config.keyColors,id) ? resetKey : undefined}/>
  <div className="key-grid-scroll">
   <div className="key-grid" role="group" aria-label="Раскладка для окраски клавиш"
    style={{gridTemplateColumns:`repeat(${Math.ceil(width*4)}, 1fr)`,gridTemplateRows:`repeat(${Math.ceil(depth*5)}, 5px)`,minWidth:width*27,background:casePalette(config).hex}}>
    {keys.map(key=>{
     const keyCode=keyId(config.format,key);
     const legend=keyLegend(key.label,config.legends) || 'Пробел';
     const style=keyStyle(config,key);
     const marks=dualMarks(key,config.legends);
     return <button type="button" key={keyCode} aria-pressed={keyCode===id} onClick={()=>select(keyCode)}
      aria-label={`${legend} · X ${key.x}, Y ${key.y}`} title={legend}
      style={{gridColumn:`${Math.round(key.x*4)+1} / span ${Math.round(key.w*4)}`,gridRow:`${Math.round(key.y*5)+1} / span ${Math.round(key.h*5)}`,background:style.fill,color:style.text}}>{marks?<svg aria-hidden="true" width="100%" height="100%" viewBox="-.4 -.4 .8 .8" style={{display:'block'}}>
       {marks.map((m,i)=><text key={i} x={m.x} y={m.y} fontSize={m.size} fill="currentColor" textAnchor="middle" dominantBaseline="central">{m.text}</text>)}
      </svg>:legend}</button>;
    })}
   </div>
  </div>
 </details>;
}
