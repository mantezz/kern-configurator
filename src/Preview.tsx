import {playSwitch} from './audio';
import {decodePrint,drawPrint,paintMarks} from './print';
import {useEffect,useRef,useState} from 'react';
import {physicalCode,caseMargin,casePalette,layout,keyLabel,dualMarks,keyLegend,keyId,keyStyle,isMagnetic,screenDepth,switches,type Config} from './model';
export default function Preview({dark,sound,config,exploded,onExport,onCapture}:{sound:boolean;dark:boolean;config:Config;exploded:boolean;onExport:(fn:()=>void)=>void;onCapture:(fn:()=>Promise<string|null>)=>void}){
 const [fallbackPrint,setFallbackPrint]=useState('');
 const [fallback,setFallback]=useState(false);
 const pressed=useRef(new Set<string>());
 const [active,setActive]=useState<string[]>([]);
 useEffect(()=>{
  if(exploded)return;
  const codes=new Set(layout(config.format).keys.map(physicalCode));
  const held=pressed.current;
  const refresh=()=>{if(fallback)setActive([...held])};
  const down=(e:KeyboardEvent)=>{
   if(e.repeat||!codes.has(e.code)||e.target instanceof HTMLElement&&e.target.closest('input,textarea,select,dialog,[contenteditable]'))return;
   held.add(e.code);refresh();
   if(sound)void playSwitch(config.switch,false,e.code);
  };
  const up=(e:KeyboardEvent)=>{if(held.delete(e.code))refresh()};
  const clear=()=>{held.clear();refresh()};
  window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',clear);
  return ()=>{clear();window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',clear)};
 },[config,exploded,sound,fallback]);
 const host=useRef<HTMLDivElement>(null);const [reset,setReset]=useState(0);
 useEffect(()=>{let stopped=false,cleanup=()=>{};import('three').then(async T=>{const {OrbitControls}=await import('three/examples/jsm/controls/OrbitControls.js');const {RoundedBoxGeometry}=await import('three/examples/jsm/geometries/RoundedBoxGeometry.js');if(stopped||!host.current)return;
 let artwork:HTMLCanvasElement|null=null;
 if(config.print){
  const image=await decodePrint(config.print.image);
  if(stopped||!host.current)return;
  artwork=document.createElement('canvas');
  drawPrint(artwork,config,config.print,image);
 }
 let renderer:import('three').WebGLRenderer;try{renderer=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true})}catch{setFallbackPrint(artwork?.toDataURL()??'');setFallback(true);onCapture(async()=>null);onExport(()=>alert('PNG требует WebGL. Используйте PDF или JSON.'));return;}setFallback(false);const el=host.current;renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.setClearColor(dark?'#191c22':'#f5f5f7',1);renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;el.appendChild(renderer.domElement);renderer.domElement.setAttribute('aria-label','Трёхмерная модель клавиатуры. Поворот мышью или касанием; масштабирование колесом.');
 const scene=new T.Scene();scene.background=new T.Color(dark?'#191c22':'#f5f5f7');const camera=new T.PerspectiveCamera(32,1,.1,200);camera.position.set(2,23,24);const controls=new OrbitControls(camera,renderer.domElement);controls.target.set(0,0,0);controls.enableDamping=true;controls.minDistance=16;controls.maxDistance=52;controls.maxPolarAngle=Math.PI/2.15;controls.enablePan=false;scene.add(new T.HemisphereLight('#ffffff','#969eaa',2));const light=new T.DirectionalLight('#ffffff',2.7);light.position.set(-9,18,9);light.castShadow=true;light.shadow.mapSize.set(2048,2048);Object.assign(light.shadow.camera,{left:-20,right:20,top:20,bottom:-20});scene.add(light);const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.ShadowMaterial({opacity:.13}));floor.rotation.x=-Math.PI/2;floor.position.y=-.65;floor.receiveShadow=true;scene.add(floor);
 const data=layout(config.format),group=new T.Group();const body=casePalette(config),extension=config.screen?screenDepth:0;scene.add(group);const mat=new T.MeshPhysicalMaterial({color:body.hex,metalness:config.material==='aluminum'?.65:.05,roughness:config.material==='plastic'?.8:.3,transparent:config.material==='polycarbonate',opacity:config.material==='polycarbonate'?.56:1,transmission:config.material==='polycarbonate'?.22:0});
 const box=(w:number,h:number,d:number,m:import('three').Material,x:number,y:number,z:number)=>{const mesh=new T.Mesh(new RoundedBoxGeometry(w,h,d,2,Math.min(.09,h/3)),m);mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);return mesh};
 const bx=data.width/2-.5,bz=data.depth/2-.5;box(data.width+caseMargin,.65,data.depth+caseMargin+extension,mat,0,0,-extension/2);const topMat=new T.MeshPhysicalMaterial({color:body.top,metalness:config.material==='aluminum'?.5:.03,roughness:.45,transparent:config.material==='polycarbonate',opacity:config.material==='polycarbonate'?.65:1});
 const batteryVisible=exploded&&config.wireless;
 const batteryClearance=batteryVisible?1.15:0;
 const lightStrength=config.light==='off'?0:config.brightness/100;
 const lightColor=config.light==='white'?'#ffffff':config.rgb;
 const wave=config.light==='rgb'&&config.effect==='wave';
 const plateY=exploded?1.25+batteryClearance:.36;
 box(data.width+.16,.12,data.depth+.16,topMat,0,plateY,0);
 const rimY=exploded?2+batteryClearance:.4;
 box(data.width+caseMargin,.22,.23,topMat,0,rimY,(data.depth+.3)/2);
 box(data.width+caseMargin,.22,.23,topMat,0,rimY,-(data.depth+.3)/2-extension);
 box(.23,.22,data.depth+caseMargin+extension,topMat,(data.width+.3)/2,rimY,-extension/2);
 box(.23,.22,data.depth+caseMargin+extension,topMat,-(data.width+.3)/2,rimY,-extension/2);
 if(config.screen){
  const screenZ=-(data.depth+extension)/2;
  const screenX=data.width/2-1.25;
  box(data.width+.13,.18,extension,topMat,0,rimY,screenZ);
  box(1.98,.16,.91,new T.MeshStandardMaterial({color:'#171f30',roughness:.42}),screenX,rimY+.1,screenZ);
  const pixel=new T.MeshBasicMaterial({color:'#70bcff'});
  box(.68,.025,.075,pixel,screenX-.37,rimY+.19,screenZ-.15);
  box(1.14,.025,.06,pixel,screenX-.14,rimY+.19,screenZ+.06);
 }
 if(exploded){
  if(batteryVisible){
   const foil=new T.MeshStandardMaterial({color:'#b8c1cf',metalness:.25,roughness:.44});
   const wrap=new T.MeshStandardMaterial({color:'#34435a',roughness:.65});
   const flex=new T.MeshStandardMaterial({color:'#c27838',roughness:.58});
   const radio=new T.MeshStandardMaterial({color:'#396b63',roughness:.65});
   const batteryZ=data.depth/2-1.1;
   box(4.9,.35,1.45,foil,0,.86,batteryZ);
   for(const side of [-1,1]) box(.62,.37,1.47,wrap,side*2.08,.86,batteryZ);
   box(.24,.055,.85,flex,2.12,1.045,batteryZ-.77);
   box(1.13,.20,.76,radio,3.43,.77,batteryZ-.18);
   box(.52,.09,.42,foil,3.43,.90,batteryZ-.18);
   const labelCanvas=document.createElement('canvas');
   labelCanvas.width=512;
   labelCanvas.height=128;
   const labelContext=labelCanvas.getContext('2d');
   if(labelContext){
    labelContext.fillStyle='#1b2637';
    labelContext.font='bold 56px Arial';
    labelContext.textAlign='center';
    labelContext.textBaseline='middle';
    labelContext.fillText('LI-ION',256,64);
    const map=new T.CanvasTexture(labelCanvas);
    map.colorSpace=T.SRGBColorSpace;
    const label=new T.Mesh(new T.PlaneGeometry(2.6,.65),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    label.rotation.x=-Math.PI/2;
    label.position.set(0,1.04,batteryZ);
    group.add(label);
   }
  }
  box(data.width-.18,.10,data.depth-.18,new T.MeshStandardMaterial({color:isMagnetic(config)?'#384968':'#537963',roughness:.7}),0,.72+batteryClearance,0);
  if(config.dampening!=='none')box(data.width-.22,.10,data.depth-.22,new T.MeshStandardMaterial({color:'#616978',roughness:1}),0,.28,0);
  if(config.dampening==='full')box(data.width-.22,.08,data.depth-.22,new T.MeshStandardMaterial({color:'#bec5cf',roughness:1}),0,.97+batteryClearance,0);
  if(config.mount==='gasket'){const gasket=new T.MeshStandardMaterial({color:'#7d9ecb',roughness:1});for(const side of [-1,1])for(const pos of [-.32,0,.32])box(.22,.19,.85,gasket,side*(data.width/2+.07),1.28+batteryClearance,pos*data.depth)}
 }
 const keyOffset=exploded?1.9+batteryClearance:0;
 const printTexture=artwork?new T.CanvasTexture(artwork):null;
 if(printTexture){
  printTexture.colorSpace=T.SRGBColorSpace;
  printTexture.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 }
 const printMaterial=printTexture?new T.MeshBasicMaterial({
  map:printTexture, transparent:true, depthWrite:false, toneMapped:false
 }):null;
 const ledMaterials:import('three').MeshBasicMaterial[]=[];
 const ledBacking=new T.MeshStandardMaterial({color:'#333c4f',roughness:.7});
 const movers:Array<{code:string;cap:import('three').Group;face:import('three').MeshStandardMaterial}>=[];
 data.keys.forEach((k,index)=>{
 const start=group.children.length;const raised=exploded&&(k.label==='Esc'||(!data.keys.some(x=>x.label==='Esc')&&index===0));const x=k.x+(k.w-1)/2-bx,z=k.y+(k.h-1)/2-bz;const style=keyStyle(config,k);const cm=new T.MeshStandardMaterial({color:style.fill,roughness:.62});box(k.w-.10,.38,k.h-.10,cm,x,raised?2.4+keyOffset:.65+keyOffset,z);const face=new T.MeshStandardMaterial({color:style.fill,roughness:.5});box(k.w-.18,.05,k.h-.18,face,x,raised?2.62+keyOffset:.865+keyOffset,z);
 if(raised){box(.67,.43,.67,new T.MeshPhysicalMaterial({color:'#c8d0c9',transparent:true,opacity:.75}),x,.72+keyOffset,z);box(.28,.24,.28,new T.MeshStandardMaterial({color:switches[config.switch].color}),x,1.05+keyOffset,z)}
 if(printMaterial){
  const surface=new T.PlaneGeometry(k.w-.20,k.h-.20);
  const uv=surface.getAttribute('uv');
  for(let i=0;i<uv.count;i++){
   const u=(k.x+.10+uv.getX(i)*(k.w-.20))/data.width;
   const v=1-(k.y+.10+(1-uv.getY(i))*(k.h-.20))/data.depth;
   uv.setXY(i,u,v);
  }
  const print=new T.Mesh(surface,printMaterial);
  print.rotation.x=-Math.PI/2;
  print.position.set(x,(raised?2.649:.894)+keyOffset,z);
  print.renderOrder=1;
  group.add(print);
 }
 if(k.label){const legend=keyLegend(k.label,config.legends);const c=document.createElement('canvas');c.width=256;c.height=128;const ctx=c.getContext('2d')!;ctx.fillStyle=style.text;ctx.font=legend.length>3?'500 32px Arial':'500 64px Arial';ctx.textAlign='center';ctx.textBaseline='middle';
 const marks=dualMarks(k,config.legends);
 if(marks){
  c.width=256*k.w;c.height=256;
  ctx.translate(c.width/2,128);
  ctx.fillStyle=style.text;
  ctx.strokeStyle=parseInt(style.text.slice(1,3),16)>128?'#111827':'#ffffff';
  ctx.lineWidth=8;
  paintMarks(ctx,marks,!!printMaterial);
 }else{
 if(printMaterial){
  ctx.strokeStyle=style.text==='#ffffff'||style.text==='#fafafa'?'#111827':'#ffffff';
  ctx.lineWidth=5;
  ctx.strokeText(legend,128,64);
 }
 ctx.fillText(legend,128,64);}
 const tex=new T.CanvasTexture(c);const label=new T.Mesh(new T.PlaneGeometry(marks?k.w:Math.min(k.w-.2,1.5),marks?1:.55),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}));label.rotation.x=-Math.PI/2;label.position.set(x,raised?2.65+keyOffset:.90+keyOffset,z);label.renderOrder=2;group.add(label)}
 if(!exploded){
  const cap=new T.Group();
  cap.add(...group.children.slice(start));
  group.add(cap);
  movers.push({code:physicalCode(k),cap,face});
 }
 if(lightStrength>0){
  const ledY=exploded?.54+keyOffset:.54;
  box(k.w-.02,.12,k.h-.02,ledBacking,x,ledY-.075,z);
  const led=new T.MeshBasicMaterial({color:lightColor,toneMapped:false,transparent:true,opacity:lightStrength**.65});
  ledMaterials.push(led);
  const glow=box(k.w-.031,.074,k.h-.031,led,x,ledY,z);
  glow.castShadow=false;
 }
 });
 const resize=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;const distance=Math.max(exploded?34:31,(data.width+3)/(2*Math.tan(Math.PI*32/360)*camera.aspect));const targetY=exploded?(2+batteryClearance/2):0;controls.target.set(0,targetY,-extension/2);camera.position.set(distance*.07,targetY+distance*(batteryVisible?.45:.68),distance*(batteryVisible?.89:.74)-extension/2);controls.maxDistance=Math.max(65,distance*1.6);camera.updateProjectionMatrix()};resize();const ro=new ResizeObserver(resize);ro.observe(el);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const hue=new T.Color(lightColor).getHSL({h:0,s:0,l:0},T.SRGBColorSpace).h;
 let frame=0;
 const animate=(time:number)=>{frame=requestAnimationFrame(animate);for(const {code,cap,face} of movers){
  const down=pressed.current.has(code);
  cap.position.y+=((down&&!reduce?-.135:0)-cap.position.y)*.55;
  face.emissive.setHex(down?0x1666ba:0);
 }
 if(wave&&!reduce)ledMaterials.forEach((m,i)=>m.color.setHSL((hue+time/8000+i/120)%1,.88,.61,T.SRGBColorSpace));controls.update();renderer.render(scene,camera)};animate(0);
 onCapture(async()=>{if(stopped)return null;renderer.render(scene,camera);return renderer.domElement.toDataURL('image/jpeg',.9)});onExport(()=>{if(stopped)return;renderer.render(scene,camera);renderer.domElement.toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),a=document.createElement('a');a.download='kern-preview.png';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)},'image/png')});cleanup=()=>{cancelAnimationFrame(frame);ro.disconnect();controls.dispose();scene.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>{const mm=m as import('three').MeshBasicMaterial;mm.map?.dispose();m.dispose()})}});renderer.dispose();renderer.forceContextLoss();renderer.domElement.remove()};}).catch(()=>setFallback(true));return()=>{stopped=true;cleanup()};},[config,exploded,reset,dark]);
 const d=layout(config.format),body=casePalette(config),extension=config.screen?screenDepth:0;
 const showBattery=exploded&&config.wireless;
 const lighting=config.light!=='off'&&config.brightness>0;
 const glowColor=config.light==='white'?'#ffffff':config.rgb;
 const rgbWave=config.light==='rgb'&&config.effect==='wave';
 return <><div className="canvas-host" ref={host}/>{fallback&&<div className="fallback"><p>Упрощённый вид · WebGL недоступен</p><svg role="img" aria-label={showBattery?'Клавиатура и аккумулятор в разобранном виде':'Клавиатура вид сверху'} viewBox={`-.6 ${-.6-extension} ${d.width+1.2} ${d.depth+1.2+extension+(showBattery?2.1:0)}`}>
 <rect x={-caseMargin/2} y={-caseMargin/2-extension} width={d.width+caseMargin} height={d.depth+caseMargin+extension} rx=".27" fill={body.hex}/>
 {config.screen&&<rect x={d.width-2.23} y={-extension+.17} width="1.98" height=".91" rx=".12" fill="#171f30" stroke="#70bcff" strokeWidth=".055"/>}
 {d.keys.map((k,index)=>{const style=keyStyle(config,k);const marks=dualMarks(k,config.legends);const inset=lighting?.105:.04;return <g opacity={active.includes(physicalCode(k))?.45:1} key={keyId(config.format,k)}>
  {lighting&&<>
   <rect x={k.x+.02} y={k.y+.02} width={k.w-.04} height={k.h-.04} rx=".1" fill="#333c4f"/>
   <rect x={k.x+.037} y={k.y+.037} width={k.w-.074} height={k.h-.074} rx=".09" fill={glowColor} opacity={(config.brightness/100)**.65} className={rgbWave?'preview-wave':undefined} style={rgbWave?{animationDelay:`${-index/15}s`}:undefined}/>
  </>}
  <rect x={k.x+inset} y={k.y+inset} width={k.w-2*inset} height={k.h-2*inset} rx=".08" fill={style.fill}/>
  {config.print&&fallbackPrint&&<svg x={k.x+inset} y={k.y+inset} width={k.w-2*inset} height={k.h-2*inset} overflow="hidden">
   <image href={fallbackPrint} x={-k.x-inset} y={-k.y-inset} width={d.width} height={d.depth} preserveAspectRatio="none"/>
  </svg>}
  {marks?marks.map((m,i)=><text key={i} textAnchor="middle" dominantBaseline="central" fill={style.text}
   stroke={config.print?(parseInt(style.text.slice(1,3),16)>128?'#111827':'#fff'):'none'} strokeWidth=".03" paintOrder="stroke"
   x={k.x+k.w/2+m.x} y={k.y+k.h/2+m.y} fontSize={m.size}>{m.text}</text>):<text paintOrder="stroke" stroke={config.print?'#ffffff':'none'} strokeWidth=".025" x={k.x+k.w/2} y={k.y+k.h/2+.09} textAnchor="middle" fontSize=".23" fill={style.text}>{keyLegend(k.label,config.legends)}</text>}
 </g>})}
 {showBattery&&<g transform={`translate(${d.width/2-2.45},${d.depth+.65})`}>
  <rect width="4.9" height="1.5" rx=".16" fill="#b8c1cf" stroke="#34435a" strokeWidth=".08"/>
  <rect x="4.15" width=".75" height="1.5" rx=".10" fill="#34435a"/>
  <rect x="4.9" y=".55" width=".35" height=".4" fill="#c27838"/>
  <text x="2.16" y=".92" textAnchor="middle" fontSize=".44" fill="#1b2637">Аккумулятор Li-ion</text>
 </g>}
 </svg></div>}<div className="view-tools"><span>{fallback?'2D':'3D'} · {keyLabel(d.keys.length)} · ANSI</span><button onClick={()=>setReset(v=>v+1)}>Сбросить ракурс</button></div></>;
}





