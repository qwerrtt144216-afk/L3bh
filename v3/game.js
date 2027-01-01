import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createPerson} from './people.js';
import {GLTFLoader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';
import {KTX2Loader} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/KTX2Loader.js';
import {MeshoptDecoder} from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/meshopt_decoder.module.js';
import * as SkeletonUtils from 'https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/utils/SkeletonUtils.js';

const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.5));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.0;
$('world').appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9baab1);
scene.fog=new THREE.Fog(0x9baab1,14,48);
const camera=new THREE.PerspectiveCamera(49,innerWidth/innerHeight,.08,120);
const hemi=new THREE.HemisphereLight(0xddebf2,0x51483f,1.65);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe2c1,2.5);sun.position.set(-5,10,7);sun.castShadow=true;
sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-18;sun.shadow.camera.right=18;sun.shadow.camera.top=18;sun.shadow.camera.bottom=-18;scene.add(sun);
const fill=new THREE.DirectionalLight(0x9eb7c9,.55);fill.position.set(5,4,-7);scene.add(fill);
const clock=new THREE.Clock();

const world=new THREE.Group();scene.add(world);
const peopleGroup=new THREE.Group();scene.add(peopleGroup);
const mats={};
function mat(color,rough=.85,metal=0,extra={}){const key=[color,rough,metal,extra.emissive||0].join(':');if(!mats[key])mats[key]=new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal,...extra});return mats[key];}
function box(parent,w,h,d,material,x,y,z,rx=0,ry=0,rz=0){
 const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.rotation.set(rx,ry,rz);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function sphere(parent,r,material,x,y,z,sx=1,sy=1,sz=1){
 const m=new THREE.Mesh(new THREE.SphereGeometry(r,16,12),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m;
}
function cylinder(parent,rt,rb,h,material,x,y,z,segments=16){
 const m=new THREE.Mesh(new THREE.CylinderGeometry(rt,rb,h,segments),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m;
}
function clearGroup(g){while(g.children.length){const o=g.children[g.children.length-1];g.remove(o);}}
function plane(parent,w,d,color,y=0){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color,.96));m.rotation.x=-Math.PI/2;m.position.y=y;m.receiveShadow=true;parent.add(m);return m;
}
function sign(parent,x,y,z,title,sub){
 const c=document.createElement('canvas');c.width=768;c.height=260;const q=c.getContext('2d');
 const gr=q.createLinearGradient(0,0,768,260);gr.addColorStop(0,'#17242d');gr.addColorStop(1,'#39434a');q.fillStyle=gr;q.fillRect(0,0,768,260);
 q.strokeStyle='#c9ac7f';q.lineWidth=8;q.strokeRect(12,12,744,236);q.textAlign='center';q.direction='rtl';
 q.fillStyle='#f2e4cc';q.font='bold 58px Tahoma';q.fillText(title,384,116);q.fillStyle='#c5b08f';q.font='26px Tahoma';q.fillText(sub||'SSH',384,178);
 const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const b=box(parent,3.6,1.22,.13,mat(0x202c33,.65),x,y,z);
 const f=new THREE.Mesh(new THREE.PlaneGeometry(3.42,1.06),new THREE.MeshBasicMaterial({map:tex}));f.position.set(x,y,z+.075);parent.add(f);return b;
}

let sceneName='room',player=null,characters=[],hotspots=[],nearby=null,drag=null,stickId=null,move={x:0,y:0},yaw=0,pitch=.22;
let started=false,dialogueBusy=false,phoneOpen=false,phoneAfter=null,runHeld=false,flashOn=false,flashLight=null;
let chaseActive=false,chaseShadow=null,chaseTime=0,chaseComplete=false,cinema=false,fixedCamera=null;
let currentChapter='الفصل الأول · يوم عادي';
let lastPlayableScene='room',lastPlayablePosition=[0,0,1.7];
const state={trust:0,khalid:0,ayad:0,sarah:0,privacy:0,evidence:[],memory:false,phoneRead:false,power:false,original:false,admitted:false,privateConfrontation:false};
const rainSystems=[];
const SAVE_KEY='ssh-last-one-v4';
let ambient=null,audioOn=true;

function setChapter(name,objective,location){currentChapter=name;$('chapter').textContent=name;if(objective)$('objective').textContent=objective;if(location)$('location').textContent=location;}
function toast(text){const el=$('toast');el.textContent=text;el.classList.add('show');clearTimeout(toast._t);toast._t=setTimeout(()=>el.classList.remove('show'),2100);}
function save(){
 try{if(player&&!cinema){lastPlayableScene=sceneName;lastPlayablePosition=player.group.position.toArray();}localStorage.setItem(SAVE_KEY,JSON.stringify({sceneName:cinema?lastPlayableScene:sceneName,position:cinema?lastPlayablePosition:(player?player.group.position.toArray():lastPlayablePosition),yaw,pitch,state,currentChapter,chaseComplete}));$('continue').hidden=false;}catch(e){}
}
function saved(){try{return JSON.parse(localStorage.getItem(SAVE_KEY)||'null')}catch(e){return null}}
function addEvidence(key,label){
 if(!state.evidence.includes(key)){state.evidence.push(key);toast('تم حفظ الدليل: '+label);save();}
}
function addHotspot(id,label,x,z,action,radius=1.35){
 hotspots.push({id,label,x,z,action,radius});
}
function createRain(count=360){
 const positions=new Float32Array(count*3);
 for(let i=0;i<count;i++){positions[i*3]=(Math.random()-.5)*18;positions[i*3+1]=Math.random()*9;positions[i*3+2]=(Math.random()-.5)*18;}
 const geo=new THREE.BufferGeometry();geo.setAttribute('position',new THREE.BufferAttribute(positions,3));
 const p=new THREE.Points(geo,new THREE.PointsMaterial({color:0xb4c9d5,size:.045,transparent:true,opacity:.55}));
 world.add(p);rainSystems.push(p);return p;
}
const ktx2Loader=new KTX2Loader().setTranscoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/basis/').detectSupport(renderer);
const humanLoader=new GLTFLoader().setKTX2Loader(ktx2Loader).setMeshoptDecoder(MeshoptDecoder);
const humanSources={
 male:'https://tevy.dev/models/casual-walker/v1/lod1.glb',
 female:'https://tevy.dev/models/hiker/v1/lod1.glb'
};
const humanCache={male:null,female:null};
const humanLoading={male:null,female:null};
function getHumanAsset(kind){
 if(humanCache[kind])return Promise.resolve(humanCache[kind]);
 if(!humanLoading[kind]){
  humanLoading[kind]=humanLoader.loadAsync(humanSources[kind]).then(gltf=>{humanCache[kind]=gltf;return gltf;});
 }
 return humanLoading[kind];
}
function attachHumanForm(character,id){
 const kind=id==='sara'?'female':'male';
 getHumanAsset(kind).then(gltf=>{
  if(!character||!character.group)return;
  const model=SkeletonUtils.clone(gltf.scene);
  model.name='SSH_Human_'+id;
  model.traverse(o=>{
   if(o.isMesh){
    o.castShadow=true;o.receiveShadow=true;
    const list=Array.isArray(o.material)?o.material:[o.material];
    o.material=Array.isArray(o.material)?list.map(m=>m.clone()):list[0].clone();
   }
  });
  const outfit={
   fahd:{Top:0x20252b,Bottom:0x292d36,Hair:0x17120f},
   fahd_friend:{Top:0xe5e0d8,Bottom:0x38516a,Hair:0x211915},
   khalid:{Top:0x20252b,Bottom:0x303e50,Hair:0x171311},
   ayyad:{Top:0x17191e,Bottom:0x292d33,Hair:0x1a1512},
   mohammed:{Top:0xe6e0d6,Bottom:0x292d33,Hair:0x201914},
   raed:{Top:0x282d34,Bottom:0x202329,Hair:0x17110e},
   sara:{Top:0x2862a8,Bottom:0x303744,Hair:0x94846e}
  }[id]||{};
  model.traverse(o=>{
   if(!o.isMesh||!o.material)return;
   const list=Array.isArray(o.material)?o.material:[o.material];
   for(const m of list){
    const n=(m.name||'').toLowerCase();
    if(n.includes('top')&&outfit.Top)m.color.setHex(outfit.Top);
    else if((n.includes('bottom')||n.includes('trouser')||n.includes('pant'))&&outfit.Bottom)m.color.setHex(outfit.Bottom);
    else if(n.includes('hair')&&outfit.Hair)m.color.setHex(outfit.Hair);
    m.roughness=Math.max(m.roughness||.7,.62);
   }
  });
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const targetHeight=id==='sara'?1.62:1.72;
  const scale=targetHeight/Math.max(size.y,.01);
  model.scale.setScalar(scale);
  model.position.y=-bounds.min.y*scale;
  for(const child of character.group.children)child.visible=false;
  character.group.add(model);
  const mixer=new THREE.AnimationMixer(model);
  const clips=gltf.animations||[];
  const findClip=terms=>clips.find(a=>terms.some(t=>a.name.toLowerCase().includes(t)));
  const walk=findClip(['walk']),run=findClip(['run']),idle=findClip(['idle']);
  character.humanModel=model;
  character.humanMixer=mixer;
  character.humanActions={walk:walk?mixer.clipAction(walk):null,run:run?mixer.clipAction(run):null,idle:idle?mixer.clipAction(idle):null};
  character.humanCurrent=null;
  if(character.humanActions.idle){character.humanActions.idle.play();character.humanCurrent='idle';}
  character.updateHuman=(dt,moving,sprinting)=>{
   const actions=character.humanActions;
   const next=moving?(sprinting&&actions.run?'run':(actions.walk?'walk':(actions.run?'run':null))):(actions.idle?'idle':null);
   if(next!==character.humanCurrent){
    const action=next?actions[next]:null;
    const previous=character.humanCurrent?actions[character.humanCurrent]:null;
    if(action)action.reset().fadeIn(.2).play();
    if(previous&&previous!==action)previous.fadeOut(.2);
    character.humanCurrent=next;
   }
   mixer.update(dt);
  };
 }).catch(err=>{
  console.warn('SSH human asset failed; procedural safety model remains visible.',id,err);
 });
}
function addPerson(id,x,z,pose='idle',rot=0){
 const c=createPerson(THREE,id);c.group.position.set(x,0,z);c.group.rotation.y=rot;c.setPose(pose);
 const fallbackUpdate=c.update.bind(c);
 c.update=function(dt,moving,sprinting){fallbackUpdate(dt,moving,sprinting);if(this.updateHuman)this.updateHuman(dt,moving,sprinting);};
 peopleGroup.add(c.group);characters.push(c);attachHumanForm(c,id);return c;
}
function attachFlashlight(){
 if(!player)return;
 if(flashLight){player.group.remove(flashLight);flashLight=null;}
 flashLight=new THREE.PointLight(0xffe8bc,flashOn?2.7:0,9,1.7);flashLight.position.set(0,1.42,.28);player.group.add(flashLight);
}
function setMood(dark){
 scene.background=new THREE.Color(dark?0x0d151c:0xa8b7bb);
 scene.fog=new THREE.Fog(dark?0x0d151c:0xa8b7bb,dark?5:14,dark?25:54);
 sun.intensity=dark?.42:2.35;hemi.intensity=dark?.48:1.65;fill.intensity=dark?.16:.55;
}
function resetWorld(){
 clearGroup(world);clearGroup(peopleGroup);hotspots=[];characters=[];rainSystems.length=0;nearby=null;player=null;flashLight=null;flashOn=false;chaseActive=false;chaseShadow=null;cinema=false;fixedCamera=null;
 $('prompt').classList.add('hidden');$('interact').classList.add('hidden');$('flash').classList.add('hidden');
}
function makeRoom(){
 setMood(false);
 scene.background=new THREE.Color(0xa9bbc0);
 scene.fog=new THREE.Fog(0xa9bbc0,20,64);
 // A lived-in Qassimi bedroom: soft noon light, warm furniture and everyday clutter.
 const floor=mat(0x74685c,.96),wall=mat(0xd3c7b4),wallSide=mat(0xc9bba7),trim=mat(0x82694f),wood=mat(0x694b35),woodLight=mat(0x987453),dark=mat(0x171d23,.55),fabric=mat(0x9d9b94,.98),navy=mat(0x283b50),paper=mat(0xe5ddca,.98),metal=mat(0x4b5359,.42,.55);
 plane(world,13,13,0x756b60,.0);
 box(world,13,3.5,.24,wall,0,1.75,-6.45);
 box(world,.24,3.5,13,wallSide,-6.45,1.75,0);
 box(world,.24,3.5,13,wallSide,6.45,1.75,0);
 box(world,4.7,3.5,.24,wall,-4.15,1.75,6.45);
 box(world,4.7,3.5,.24,wall,4.15,1.75,6.45);
 // Skirting and ceiling edge make the room read as a real interior.
 for(const z of [-6.30,6.30])box(world,12.55,.12,.08,trim,0,.12,z);
 box(world,.08,.12,12.5,trim,-6.30,.12,0);box(world,.08,.12,12.5,trim,6.30,.12,0);
 // Window, curtain rail, fabric curtains and rainy Qassim daylight.
 box(world,2.85,1.82,.07,mat(0x6e9baa,.2,.12,{emissive:0x365c6c,emissiveIntensity:.48}),-6.28,2.08,-.55,0,Math.PI/2,0);
 box(world,.10,1.95,.12,trim,-6.18,2.08,-2.02);box(world,.10,1.95,.12,trim,-6.18,2.08,.92);
 box(world,.10,.10,3.05,trim,-6.18,3.05,-.55);
 for(const z of [-1.95,.82]){
  box(world,.18,1.95,.22,mat(0x7d8790),-6.08,2.03,z);
  for(let k=0;k<3;k++)box(world,.045,1.85,.20,mat(k%2?0x929aa0:0x737e88),-5.97,2.03,z+(k-1)*.045);
 }
 box(world,.07,1.72,.07,trim,-6.10,2.08,-.55,0,0,Math.PI/2);
 const windowGlow=new THREE.PointLight(0xb6d8e5,1.15,10);windowGlow.position.set(-5.25,2.9,-.55);world.add(windowGlow);
 const sunPatch=box(world,2.8,.012,2.2,mat(0xb3a18a,.98,0,{transparent:true,opacity:.12}),-3.4,.012,-.4);
 // Large rug with woven border and small pattern details.
 box(world,5.25,.045,4.0,mat(0x8b7562),.1,.035,.55);
 box(world,5.02,.018,3.78,mat(0x354b58),.065,.064,.55);
 box(world,4.76,.012,3.52,mat(0xb69a76),.065,.077,.55);
 for(let i=0;i<7;i++){
  box(world,.035,.012,3.2,mat(i%2?0x354b58:0xc1a57d),-2.15+i*.72,.088,.55);
 }
 // Bed, layered bedding, pillows and a casually folded blanket.
 box(world,3.05,.34,3.72,wood,-3.55,.34,3.48);
 box(world,2.90,.10,3.55,mat(0xddd7cb),-3.55,.57,3.48);
 box(world,2.78,.13,2.45,mat(0x7f929d),-3.55,.68,4.02);
 box(world,2.75,.12,1.0,mat(0x343f4c),-3.55,.69,2.30);
 box(world,1.02,.15,.72,mat(0xe6e0d5),-4.25,.79,2.05);
 box(world,1.02,.15,.72,mat(0xe6e0d5),-2.88,.79,2.05);
 box(world,2.55,.08,1.25,mat(0x9d9a91),-3.55,.78,4.25,.02,0,.04);
 // Bedside drawer, lamp, books, phone charger and water bottle.
 box(world,.82,.82,.78,wood,-5.15,.43,1.70);
 box(world,.88,.08,.84,woodLight,-5.15,.88,1.70);
 box(world,.68,.24,.025,trim,-5.15,.56,1.30);
 box(world,.48,.035,.35,paper,-5.15,.96,1.65);
 for(let i=0;i<3;i++)box(world,.32,.045,.24,mat([0x6f8290,0x9c775a,0x53636d][i]),-5.18+i*.025,1.01+i*.048,1.66);
 cylinder(world,.07,.08,.28,mat(0x6b9b9b,.3),-4.92,1.10,1.72,18);
 cylinder(world,.074,.074,.025,mat(0x9ec3c6,.2),-4.92,1.25,1.72,18);
 const bedsideLamp=cylinder(world,.11,.15,.035,mat(0x4b4037),-5.35,.97,1.48,20);
 cylinder(world,.17,.11,.24,mat(0xd4bd91,.65),-5.35,1.12,1.48,20);
 const lampLight=new THREE.PointLight(0xffd19a,.42,4);lampLight.position.set(-5.35,1.45,1.48);world.add(lampLight);
 // Full wardrobe with doors, handles, top storage and shoes beside it.
 box(world,1.85,2.75,.72,mat(0x594331),5.20,1.38,4.85);
 box(world,.82,2.56,.035,woodLight,4.77,1.38,4.46);
 box(world,.82,2.56,.035,wood,5.62,1.38,4.46);
 for(const x of [5.08,5.35])sphere(world,.035,metal,x,1.42,4.39,1,1,1);
 box(world,1.95,.12,.82,woodLight,5.20,2.82,4.85);
 for(let i=0;i<3;i++)box(world,.42,.12,.25,mat([0x313b48,0x9a7759,0x4d606c][i]),4.62+i*.48,2.92,4.80);
 for(let i=0;i<3;i++){
  box(world,.43,.12,.72,mat(i===1?0x303c49:0x5b5147),4.60+i*.52,.10,3.82);
  box(world,.45,.045,.80,mat(0x171b20),4.60+i*.52,.17,3.82);
 }
 // Open bookshelf: stacked books, a small plant and personal objects.
 box(world,1.35,2.55,.48,wood,5.55,1.28,-1.20);
 for(const y of [.42,1.05,1.68,2.30])box(world,1.27,.055,.52,woodLight,5.55,y,-.92);
 const bookCols=[0x6e4850,0x3d5b69,0xb08c5f,0x5c6652,0x3d4655,0x9b6e52,0x657d83,0x88735c];
 for(let row=0;row<3;row++)for(let j=0;j<5;j++){
  const h=.32+(j%2)*.10;
  box(world,.14,h,.24,mat(bookCols[(row*5+j)%bookCols.length]),5.08+j*.22,.47+row*.63+h/2,-.88,0,0,(j%3-1)*.035);
 }
 cylinder(world,.12,.15,.20,mat(0x9c7853),5.30,2.48,-.88,16);
 sphere(world,.22,mat(0x557b5b),5.30,2.70,-.88,.9,1.15,.9);
 // Desk and gaming station: monitor, PC tower, keyboard, mouse, speakers and controller.
 box(world,3.55,.16,1.18,wood,3.35,.92,-4.72);
 for(const x of [1.80,4.90])for(const z of [-5.15,-4.30])box(world,.12,.90,.12,trim,x,.44,z);
 box(world,1.75,1.15,.14,dark,3.35,1.62,-5.25);
 const monitor=box(world,1.59,.96,.025,mat(0x173747,.22,.12,{emissive:0x12374a,emissiveIntensity:1.05}),3.35,1.63,-5.16);
 box(world,.15,.35,.15,metal,3.35,1.05,-5.14);box(world,.68,.055,.34,dark,3.35,.99,-5.12);
 // Tiny game scene on the monitor instead of a blank glowing rectangle.
 const gameCanvas=document.createElement('canvas');gameCanvas.width=640;gameCanvas.height=360;
 const gctx=gameCanvas.getContext('2d');
 const sky=gctx.createLinearGradient(0,0,0,360);sky.addColorStop(0,'#274b61');sky.addColorStop(.62,'#718a8b');sky.addColorStop(1,'#293b3e');
 gctx.fillStyle=sky;gctx.fillRect(0,0,640,360);gctx.fillStyle='#d4c39b';gctx.fillRect(0,245,640,115);
 gctx.fillStyle='#182a35';gctx.fillRect(60,125,125,120);gctx.fillRect(450,95,125,150);
 gctx.fillStyle='#9b7954';gctx.fillRect(265,185,110,60);gctx.fillStyle='#e4d4b4';gctx.font='bold 24px Tahoma';gctx.textAlign='center';gctx.fillText('PLAYER 1',320,45);
 const gameTexture=new THREE.CanvasTexture(gameCanvas);gameTexture.colorSpace=THREE.SRGBColorSpace;
 monitor.material=new THREE.MeshBasicMaterial({map:gameTexture});
 box(world,1.20,.075,.42,dark,3.35,1.03,-4.22);
 for(let i=0;i<14;i++)box(world,.055,.025,.24,mat(i%4===0?0xc6a77d:0x343b42),2.82+i*.081,1.08,-4.22);
 box(world,.18,.025,.25,mat(0x1c2228),2.45,1.04,-4.22);
 sphere(world,.025,mat(0xb7a17e),2.45,1.08,-4.20,.8,.8,.8);
 box(world,.46,.72,.64,dark,4.65,1.30,-4.18);
 box(world,.32,.43,.025,mat(0x293b42,.3,.1,{emissive:0x17333b,emissiveIntensity:.3}),4.65,1.32,-3.84);
 for(let i=0;i<3;i++)sphere(world,.025,mat(i===0?0x58a6a0:0x252a2e),4.65,1.44-i*.12,-3.82);
 box(world,.28,.13,.22,mat(0x11171c,.4),2.35,1.04,-4.35);
 // Headphones on a stand and a second controller resting beside the screen.
 cylinder(world,.035,.045,.48,metal,4.18,1.20,-4.40,12);
 const headBand=new THREE.Mesh(new THREE.TorusGeometry(.19,.035,8,20,Math.PI),mat(0x171b20));
 headBand.position.set(4.18,1.50,-4.40);headBand.rotation.z=Math.PI;world.add(headBand);
 for(const x of [4.02,4.34])box(world,.10,.18,.09,dark,x,1.34,-4.40);
 box(world,.28,.055,.17,mat(0x1b2229,.4),2.05,1.04,-4.38);
 for(const x of [1.98,2.12])sphere(world,.035,mat(0xc5b28c),x,1.08,-4.38);
 // A separate TV and PlayStation shelf, visible from the room entrance.
 box(world,3.15,1.78,.15,dark,0,1.62,-6.22);
 const tvCanvas=document.createElement('canvas');tvCanvas.width=640;tvCanvas.height=360;
 const tvctx=tvCanvas.getContext('2d');tvctx.fillStyle='#142b39';tvctx.fillRect(0,0,640,360);
 const tvGrad=tvctx.createLinearGradient(0,0,640,360);tvGrad.addColorStop(0,'#1d5363');tvGrad.addColorStop(1,'#101c2b');
 tvctx.fillStyle=tvGrad;tvctx.fillRect(0,0,640,360);tvctx.fillStyle='#d4bd8b';tvctx.font='bold 34px Tahoma';tvctx.textAlign='center';tvctx.fillText('SSH  •  GAME PAUSED',320,190);
 const tvTex=new THREE.CanvasTexture(tvCanvas);tvTex.colorSpace=THREE.SRGBColorSpace;
 box(world,2.94,1.58,.025,new THREE.MeshBasicMaterial({map:tvTex}),0,1.63,-6.13);
 box(world,3.55,.20,.72,wood,0,.56,-5.87);
 box(world,1.05,.14,.48,dark,-.75,.75,-5.62);
 box(world,.24,.055,.25,mat(0xd0d1cb,.35),-.28,.68,-5.62);
 // Console body with ports, status light and a game case.
 box(world,.88,.13,.52,mat(0x20262b,.4),.78,.76,-5.68);
 box(world,.22,.018,.015,mat(0x6aa6b1,.3,0,{emissive:0x315c68,emissiveIntensity:.8}),.78,.82,-5.405);
 box(world,.42,.025,.30,mat(0x4a5660),1.42,.68,-5.62);
 // Gaming chair, soft seat, back and arm rests.
 cylinder(world,.34,.34,.13,dark,3.35,.23,-3.20,24);
 cylinder(world,.07,.07,.48,metal,3.35,.53,-3.20,16);
 box(world,.72,.16,.72,mat(0x29333d),3.35,.83,-3.20);
 box(world,.76,1.02,.20,mat(0x222c36),3.35,1.39,-3.52,-.07);
 for(const x of [2.91,3.79])box(world,.10,.42,.48,mat(0x222a32),x,.98,-3.22);
 // Study corner: notebooks, pens, school bag and folded hoodie.
 box(world,1.35,.08,.82,woodLight,1.30,.52,2.55);
 for(let i=0;i<4;i++)box(world,.75,.035,.52,mat([0xe2d8c4,0x9c7762,0x4d6876,0xe0d9ce][i]),1.10+i*.035,.59+i*.04,2.55);
 box(world,.36,.025,.20,mat(0x263744),1.82,.77,2.50);
 cylinder(world,.018,.018,.28,mat(0x272b2e),1.80,.92,2.48,8);
 box(world,.62,.52,.30,mat(0x283f50),.65,.30,3.0);
 box(world,.62,.06,.30,mat(0x344f60),.65,.58,3.0);
 sphere(world,.035,metal,.65,.61,3.0);
 // Laundry basket, spare shoes and a casually dropped backpack.
 cylinder(world,.34,.30,.52,mat(0x7d817d),5.45,.30,2.95,20);
 for(let i=0;i<8;i++)box(world,.025,.42,.03,mat(0x9ca19a),5.45+Math.cos(i*Math.PI/4)*.30,.30,2.95+Math.sin(i*Math.PI/4)*.30);
 box(world,.56,.46,.25,mat(0x303d4a),-5.15,.28,-3.85,.12,0,-.1);
 box(world,.42,.28,.12,mat(0x4c5e6a),-5.15,.55,-3.86);
 // Wall art: framed personal photo, football/game poster, clock and pinned notes.
 sign(world,-2.85,2.55,-6.27,'SSH','أيام المجموعة');
 box(world,1.12,.82,.10,woodLight,-4.65,2.35,-6.24);
 box(world,.96,.66,.025,mat(0x314e59),-4.65,2.35,-6.17);
 for(let i=0;i<3;i++)sphere(world,.10,mat([0xc89e78,0x293a48,0xd1c2a6][i]),-4.90+i*.23,2.32,-6.13,.8,1.2,.35);
 box(world,.92,1.22,.08,woodLight,4.95,2.48,-6.24);
 box(world,.78,1.08,.025,mat(0x273d4b),4.95,2.48,-6.17);
 for(let i=0;i<4;i++)box(world,.68,.018,.025,mat(0xb7a27c),4.95,2.10+i*.23,-6.14);
 cylinder(world,.25,.25,.045,mat(0xeee5d4),-.15,2.82,-6.24,32);
 cylinder(world,.015,.015,.07,mat(0x353b40),-.15,2.82,-6.19,8);
 box(world,.015,.12,.012,mat(0x353b40),-.15,2.87,-6.16);
 box(world,.10,.015,.012,mat(0x353b40),-.10,2.82,-6.16);
 // Small wall shelf with books, keepsakes and a warm LED strip.
 box(world,2.0,.10,.38,woodLight,2.75,2.65,-6.08);
 for(let i=0;i<5;i++)box(world,.12,.36,.22,mat(bookCols[i]),2.05+i*.18,2.88,-6.02);
 for(let i=0;i<8;i++)sphere(world,.018,mat(0xd3b985,.45),1.82+i*.25,2.57,-5.86);
 // The old group photo is a real framed object and an inspectable story clue.
 addHotspot('photo','افحص صورة المجموعة',-2.8,-5.45,inspectMemory,1.7);
 addHotspot('console','افحص جهاز PlayStation',.3,-4.8,inspectConsole,1.6);
 addHotspot('phone','افتح الهاتف',2.7,-3.5,openKhalidPhone,1.6);
 addHotspot('sarahChat','افتح محادثة سارة',4.7,2.4,openSarahChat,1.65);
 addHotspot('window','انظر إلى المطر',-5.1,-.7,()=>showLines([['فهد','الجو اليوم يرد الروح…'],['الراوي','خلف الزجاج، استمر المطر الخفيف فوق شوارع القصيم.']],null),1.5);
 addHotspot('desk','افحص مكتب الألعاب',3.35,-4.35,()=>showLines([['فهد','كل شيء بمكانه تقريبًا… إلا إني ما رتبت الكتب من الأسبوع اللي راح.'],['الراوي','على طرف المكتب دفتر المدرسة، وسماعة اللعب، ويد تحكم ثانية.']],null),1.7);
 addHotspot('wardrobe','افحص الدولاب',5.15,4.1,()=>showLines([['فهد','لازم أرتب ملابسي بعدين.']],null),1.5);
 addHotspot('door','اخرج من الغرفة',0,5.7,leaveRoom,1.6);
 createRain(240);
 setChapter('الفصل الأول · يوم عادي','أنهِ جولتك، ثم افحص الهاتف وصورة المجموعة.','غرفة فهد · القصيم');
}
function makeMemory(){
 setMood(false);scene.background=new THREE.Color(0x463f37);scene.fog=new THREE.Fog(0x463f37,14,36);
 plane(world,18,14,0x6c5847);
 for(const z of [-6,6])box(world,18,3,.3,mat(0x775f4b),0,1.5,z);
 box(world,2.7,1.8,.15,mat(0x131c23),0,1.6,-5.75);box(world,2.4,1.5,.03,mat(0x264b59,.3,.1,{emissive:0x183c4c,emissiveIntensity:.8}),0,1.62,-5.65);
 box(world,3,.2,.65,mat(0x6b4c35),0,.6,-5.5);
 addPerson('fahd_friend',-1.8,0,'talk',-.15);addPerson('sara',-.55,-.6,'talk',-.1);addPerson('fahd',.75,0,'talk',.12);addPerson('khalid',2.1,-.3,'talk',.1);
 addPerson('ayyad',-2.3,2,'laugh',-.15);addPerson('mohammed',2.5,1.8,'laugh',.1);
 for(const c of characters)c.setMood('neutral');
 cinema=true;fixedCamera={pos:new THREE.Vector3(0,2.65,8.2),look:new THREE.Vector3(0,1.1,0)};
}
function makeKhalidRoom(){
 setMood(false);scene.background=new THREE.Color(0x77838b);scene.fog=new THREE.Fog(0x77838b,12,35);
 plane(world,14,12,0x554d47);
 for(const z of [-5.8,5.8])box(world,14,3.2,.22,mat(0xb5a58e),0,1.6,z);
 box(world,4.0,2.25,.16,mat(0x161b20,.5),-.4,1.75,-5.35);box(world,3.75,2.02,.025,mat(0x214e5e,.28,.2,{emissive:0x1d556c,emissiveIntensity:.8}),-.4,1.75,-5.24);
 // Visible PlayStation game screen.
 box(world,3.5,.24,.72,mat(0x463a31),-.4,.55,-5.15);box(world,.8,.18,.52,mat(0x17191d,.45),.75,.76,-4.75);
 box(world,1.25,.5,.65,mat(0x31383c),2.75,.28,-2.6);box(world,1.25,.8,.16,mat(0x252c31),2.75,.72,-2.9);
 const chair=addPerson('khalid',2.25,-1.5,'sit',Math.PI);
 chair.showPad(true);
 const lamp=new THREE.PointLight(0xffca8a,1.1,10);lamp.position.set(2.2,2.7,-1.5);world.add(lamp);
 cinema=true;fixedCamera={pos:new THREE.Vector3(4.4,2.65,3.2),look:new THREE.Vector3(.1,1.1,-1.7)};
}
function makeOutside(){
 setMood(false);scene.background=new THREE.Color(0x657780);scene.fog=new THREE.Fog(0x657780,12,46);
 plane(world,22,22,0x4b4c4a);
 plane(world,6,22,0x292e32,.018);
 for(const x of [-5.5,5.5]){box(world,.22,2.6,18,mat(0x8c877a),x,1.3,-1);for(let z=-8;z<8;z+=4)box(world,.36,.5,.35,mat(0x544b40),x,2.8,z);}
 sign(world,0,2.6,-8.5,'مركز الألعاب القديم','SSH · مغلق منذ مدة');
 box(world,6,3,.35,mat(0x353a3d),0,1.5,-9);
 box(world,1.5,2.4,.12,mat(0x4d3829),0,1.2,-8.78);
 addPerson('fahd_friend',-2,1.4,'idle',.2);
 addPerson('mohammed',2,1.3,'hesitate',-.2);
 addHotspot('friend','تحدث مع صديق فهد',-2,1.4,talkToFriend,1.9);
 addHotspot('mohammed','تحدث مع محمد',2,1.3,talkToMohammed,1.8);
 addHotspot('entrance','ادخل مركز الألعاب',0,-7.7,enterCenter,1.7);
 createRain(340);
 setChapter('الفصل الثاني · أشخاص من الماضي','تحدث مع صديق فهد ومحمد عند المدخل.','خارج مركز الألعاب القديم');
}
function arcadeMachine(x,z,rotation=0){
 const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rotation;world.add(g);
 box(g,.95,1.65,.75,mat(0x242d35),0,.92,0);
 box(g,.72,.72,.035,mat(0x10181e),0,1.38,.39);
 box(g,.62,.58,.025,mat(0x164251,.25,.1,{emissive:0x15566a,emissiveIntensity:.9}),0,1.39,.415);
 for(let i=0;i<3;i++)sphere(g,.035,mat(i===0?0xd5b078:0x9f5146,.4),-.22+i*.2,.85,.41,1,1,.3);
 cylinder(g,.06,.06,.08,mat(0x171b20),0,.78,.41,12);
}
function makeCenter(){
 setMood(!state.power);
 plane(world,18,20,0x272c2d);
 for(const x of [-8.7,8.7])box(world,.3,4.1,20,mat(0x353b3d),x,2,0);
 for(const z of [-9.8,9.8])box(world,18,4.1,.3,mat(0x343a3c),0,2,z);
 for(let z=-7;z<=7;z+=4){arcadeMachine(-6.8,z,Math.PI/2);arcadeMachine(6.8,z,-Math.PI/2);}
 box(world,2.8,1.0,.75,mat(0x4b4036),0,.5,-4.6);box(world,2.8,.12,.78,mat(0x71604b),0,1.02,-4.6);
 sign(world,0,3.05,-9.55,'SSH','مركز الألعاب');
 // The wall photo, maintenance switchboard, and old audio console.
 box(world,1.4,1.05,.08,mat(0x191c20),-3.6,2.0,-9.48);box(world,1.24,.86,.02,mat(0x6c5d4b),-3.6,2.0,-9.42);
 box(world,1.1,1.25,.20,mat(0x303b40),-7.9,1.55,0);box(world,.8,.9,.035,mat(0x0d1419),-7.77,1.55,0);
 for(let i=0;i<3;i++){const c=mat([0xc24e3e,0x4a8fa3,0xc7a45e][i],.35,0,{emissive:[0x47110c,0x0c3041,0x4a3911][i],emissiveIntensity:state.power?.2:.04});sphere(world,.08,c,-7.73,1.85-i*.29,.09,1,1,.4);}
 box(world,1.15,.9,.62,mat(0x353b3d),4.8,.45,-8.4);box(world,.9,.58,.035,mat(0x101b20),4.8,.48,-8.06);
 addPerson('mohammed',2.2,1.0,'idle',Math.PI);addPerson('fahd_friend',-2.8,1.3,'idle',-.1);
 if(state.power){const lights=[[-5,2.8,-2],[0,3.4,0],[5,2.8,3]];for(const p of lights){const l=new THREE.PointLight(0xffd69b,1.3,8);l.position.set(p[0],p[1],p[2]);world.add(l);}}
 addHotspot('groupPhoto','افحص صورة SSH القديمة',-3.6,1.0,inspectCenterPhoto,1.8);
 addHotspot('panel','افحص لوحة الكهرباء',-7.3,0,solvePower,1.8);
 addHotspot('audio','شغّل التسجيل المجتزأ',4.7,-7.4,findClippedAudio,1.8);
 addHotspot('archiveDoor','افتح باب الأرشيف',0,-9.0,enterArchive,1.9);
 addHotspot('mohammed','اسأل محمد عن الملفات',2.2,1.0,talkToMohammed,1.6);
 createRain(250);
 setChapter('الفصل الثالث · مركز الألعاب القديم','ابحث عن الصورة والتسجيل، ثم أعد تشغيل الكهرباء.','مركز الألعاب القديم');
}
function makeHall(){
 setMood(true);
 plane(world,9,18,0x151c20);
 for(const x of [-4.4,4.4])box(world,.35,4.2,18,mat(0x242c31),x,2,0);
 for(const z of [-8.8,8.8])box(world,9,4.2,.35,mat(0x242c31),0,2,z);
 for(let z=-6;z<=6;z+=3){
  const lamp= new THREE.PointLight(0xaac2c8,.6,5);lamp.position.set(0,3.5,z);world.add(lamp);
  box(world,1.0,.05,.28,mat(0x394247),0,3.95,z);
 }
 for(let i=0;i<6;i++)box(world,.5,.12,.42,mat(0x343a3a),-2.7+(i%2)*5,.08,-6+i*2);
 chaseShadow=new THREE.Group();chaseShadow.position.set(0,0,-5.8);world.add(chaseShadow);
 const ghostMat=new THREE.MeshStandardMaterial({color:0x090d11,roughness:1,transparent:true,opacity:.92});
 const ghostBody=new THREE.Mesh(new THREE.CapsuleGeometry(.22,.56,5,10),ghostMat);ghostBody.position.y=1.1;chaseShadow.add(ghostBody);
 const ghostHead=new THREE.Mesh(new THREE.SphereGeometry(.17,14,10),ghostMat);ghostHead.position.y=1.65;chaseShadow.add(ghostHead);
 const eyeMat=new THREE.MeshBasicMaterial({color:0xb58c68});sphere(chaseShadow,.018,eyeMat,-.055,1.68,.15);sphere(chaseShadow,.018,eyeMat,.055,1.68,.15);
 addHotspot('hallExit','وصل إلى باب غرفة الأرشيف',0,-7.6,finishChase,1.7);
 chaseActive=true;chaseTime=18;chaseComplete=false;
 createRain(90);
 setChapter('الفصل الرابع · الممر الخلفي','اركض إلى الباب في نهاية الممر.','ممر مركز الألعاب');
 toast('اهرب إلى نهاية الممر!');
}
function makeArchive(){
 setMood(true);scene.background=new THREE.Color(0x141c22);scene.fog=new THREE.Fog(0x141c22,7,28);
 plane(world,14,13,0x25292a);
 for(const x of [-6.8,6.8])box(world,.3,3.7,13,mat(0x343a3d),x,1.85,0);
 for(const z of [-6.3,6.3])box(world,14,3.7,.3,mat(0x343a3d),0,1.85,z);
 for(const x of [-5.3,5.3])for(let z=-4;z<5;z+=2.2){
  box(world,1.05,2.3,.48,mat(0x473b31),x,1.15,z);
  for(let y=.5;y<2.1;y+=.55)box(world,.98,.035,.44,mat(0x9a8060),x,y,z+.03);
 }
 box(world,2.2,.18,1.1,mat(0x594331),0,.95,-2.0);for(const x of [-.9,.9])box(world,.12,.9,.12,mat(0x49382b),x,.45,-2);
 box(world,1.45,1.05,.08,mat(0x11171c),0,1.62,-2.38);box(world,1.22,.82,.025,mat(0x174052,.24,.2,{emissive:0x174052,emissiveIntensity:.9}),0,1.62,-2.32);
 const ceiling=new THREE.PointLight(0xffd49b,1.1,13);ceiling.position.set(0,3.1,0);world.add(ceiling);
 addPerson('ayyad',2.4,-.15,'hesitate',-Math.PI/2);addPerson('mohammed',-2.4,-.2,'hesitate',Math.PI/2);
 if(state.original)addPerson('raed',0,-4,'hesitate',Math.PI);
 addHotspot('ayyad','تحدث مع عياد',2.4,-.15,talkToAyad,1.8);
 addHotspot('mohammed','اسأل محمد عن النسخة الأصلية',-2.4,-.2,talkToMohammedArchive,1.8);
 addHotspot('fragment1','افحص الملف الصوتي الأول',-4.1,3.1,()=>collectFragment(1),1.5);
 addHotspot('fragment2','افحص الملف الصوتي الثاني',4.1,3.1,()=>collectFragment(2),1.5);
 addHotspot('fragment3','افحص الملف الصوتي الثالث',4.1,-3.3,()=>collectFragment(3),1.5);
 addHotspot('computer','رتّب أجزاء التسجيل',0,-1.7,solveRecording,1.8);
 if(state.original)addHotspot('raed','واجه رائد',0,-4,talkToRaed,1.8);
 setChapter('الفصل الخامس · غرفة الأرشيف','اجمع أجزاء التسجيل، ثم رتّبها على الحاسوب.','غرفة الأرشيف');
}
function setScene(name,pos){
 resetWorld();sceneName=name;
 if(name==='room')makeRoom();
 else if(name==='memory')makeMemory();
 else if(name==='khalidRoom')makeKhalidRoom();
 else if(name==='outside')makeOutside();
 else if(name==='center')makeCenter();
 else if(name==='hall')makeHall();
 else if(name==='archive')makeArchive();
 if(!cinema&&name!=='memory'&&name!=='khalidRoom'){
   if(!player){player=createPerson(THREE,'fahd');const fallbackUpdate=player.update.bind(player);player.update=function(dt,moving,sprinting){fallbackUpdate(dt,moving,sprinting);if(this.updateHuman)this.updateHuman(dt,moving,sprinting);};peopleGroup.add(player.group);attachHumanForm(player,'fahd');}
   const p=pos||[0,0,2.0];player.group.position.set(p[0],p[1],p[2]);attachFlashlight();
   if(name==='center'||name==='hall'||name==='archive')$('flash').classList.remove('hidden');
   lastPlayableScene=name;lastPlayablePosition=player.group.position.toArray();
 }
 yaw=0;pitch=.20;save();
}
function transition(name,pos,done){
 $('fade').classList.add('on');setTimeout(()=>{setScene(name,pos);$('fade').classList.remove('on');if(done)done();},380);
}
function showLines(lines,done){
 dialogueBusy=true;const boxEl=$('dialogue');boxEl.classList.remove('hidden');$('choices').replaceChildren();$('next').hidden=false;
 let i=0;
 function line(){const b=lines[i];$('speaker').textContent=b[0];$('line').textContent=b[1];$('sceneCount').textContent=(i+1)+' / '+lines.length;$('next').textContent=i===lines.length-1?'إغلاق':'متابعة ←';}
 const handler=()=>{
  if(i<lines.length-1){i++;line();}
  else{$('next').removeEventListener('click',handler);boxEl.classList.add('hidden');dialogueBusy=false;if(done)done();}
 };
 $('next').onclick=handler;line();
}
function showChoices(options,callback){
 $('choices').replaceChildren();$('next').hidden=true;dialogueBusy=true;
 options.forEach((o,index)=>{const b=document.createElement('button');b.className='choice';b.textContent=o[0];b.addEventListener('click',()=>{
  $('choices').replaceChildren();$('next').hidden=false;$('next').textContent='متابعة ←';
  if(callback)callback(index);
 },{once:true});$('choices').append(b);});
}
function showPhone(messages,after){
 phoneAfter=after||null;phoneOpen=true;$('phone').classList.remove('hidden');$('messages').replaceChildren();
 for(const m of messages){const d=document.createElement('div');d.className='msg'+(m[0]==='فهد'?' me':'');d.textContent=m[1];const t=document.createElement('small');t.textContent=m[0]+' · '+m[2];d.append(t);$('messages').append(d);}
}
function closePhone(){
 $('phone').classList.add('hidden');phoneOpen=false;const cb=phoneAfter;phoneAfter=null;if(cb)cb();
}
function openSarahChat(){
 showPhone([['سارة','أدري إن صار بيننا أشياء كثير، بس ما كان قصدي كل اللي صار.','قبل أيام'],['فهد','ما عاد له داعي نتكلم.','قبل أيام'],['سارة','مثل ما تبي.','قبل أيام']],()=>{
  showLines([['فهد','واضح إن فيه كلام كثير ما سمعته وقتها.']],()=>showChoices([['أعتذر لها باحترام وأحافظ على خصوصية كلامها'],['أترك المحادثة بدون رد'],['أرسل لها التسجيل وأسألها عنه']],i=>{
   if(i===0){state.sarah=2;state.privacy=1;state.trust+=1;toast('حافظت على خصوصية سارة');}
   else if(i===1){state.sarah=-1;state.privacy=0;}
   else{state.sarah=-2;state.privacy=-1;}
   save();dialogueBusy=false;$('dialogue').classList.add('hidden');
  }));
 });
}
function openKhalidPhone(){
 if(state.phoneRead){
  showPhone([['خالد','إذا احتجتني أنا موجود.','12:22 م'],['فهد','أدري، ما قصرت.','12:23 م'],['سارة','أتمنى إنك بخير.','قبل أيام']],null);
  return;
 }
 const messages=[
  ['خالد','وينك يا رجال؟','12:16 م'],
  ['فهد','بالبيت، وش عندك؟','12:17 م'],
  ['خالد','محمد رسل لي شيء غريب.','12:17 م'],
  ['فهد','وش هو؟','12:18 م'],
  ['خالد','يقول لقى ملفات المجموعة القديمة.','12:18 م'],
  ['فهد','أي مجموعة؟','12:18 م'],
  ['خالد','SSH يا فهد.','12:19 م']
 ];
 showPhone(messages,()=>{
  state.phoneRead=true;
  save();
  const callLines=[
   ['فهد','ما توقعت أسمع الاسم ذا مرة ثانية.'],
   ['خالد','وأنا مثلك، بس محمد يقول عنده شيء مهم.'],
   ['فهد','وش يبي؟'],
   ['خالد','يقول التسجيلات القديمة موجودة بمركز الألعاب.'],
   ['فهد','خلها عندك، مابي أرجع لهالموضوع.'],
   ['خالد','يا فهد، اسمع منه قبل تحكم.']
  ];
  showLines(callLines,()=>{
   transition('khalidRoom',null,()=>{
    const sceneLines=[
     ['الراوي','في حائل، كان خالد جالسًا أمام تلفزيونه. يد التحكم بين يديه، وصوت اللعبة يملأ الغرفة.'],
     ['خالد','فهد؟ تسمعني؟'],
     ['فهد','إيه، معك.'],
     ['خالد','أنا بلعب الحين، بس عيني على الجوال. لا تروح للمركز لحالك.'],
     ['فهد','أنت بحائل، وش دخلك؟'],
     ['خالد','ما يحتاج أكون جنبك عشان أوقف معك.']
    ];
    showLines(sceneLines,()=>{
     transition('room',[0,0,1.7],()=>{
      toast('وصلت رسالة جديدة من سارة');
      setChapter('الفصل الثاني · أشخاص من الماضي','افحص صورة المجموعة أو راسل سارة، ثم اخرج.','غرفة فهد · القصيم');
     });
    });
   });
  });
 });
}
function inspectMemory(){
 if(state.memory){toast('هذه الصورة من أيام المجموعة.');return;}
 transition('memory',null,()=>showLines([['الراوي','في الصورة كانوا كلهم مجتمعين حول جهاز الألعاب. ضحكات متداخلة، ومنافسة على من يفوز بالجولة.'],['فهد الصديق','فهد! لا تخرب علينا الجولة هالمرة.'],['خالد','خله، أهم شيء لا يختار الفريق الغلط.'],['سارة','أنتم ما تعرفون تلعبون إلا إذا اختلفتوا.'],['عياد','خلّوا اللعب يبدأ، وبعدين تحاسبون بعض.'],['الراوي','كانت الذكرى دافئة وبسيطة. لم يكن أحد يتخيل أن كلمة مجتزأة ستغيّر شكل هذه المجموعة.']],()=>{state.memory=true;addEvidence('groupPhoto','صورة المجموعة');transition('room',[0,0,1.7]);}));
}
function inspectConsole(){
 showLines([['فهد','يد التحكم نفسها… حتى الخدش اللي فيها ما تغيّر.'],['الراوي','على التلفاز توقفت لعبة قديمة عند شاشة البداية. كان هذا المكان جزءًا من يوم فهد المعتاد.']],()=>{state.trust+=1;save();});
}
function leaveRoom(){
 if(!state.phoneRead){showLines([['فهد','قبل أطلع، لازم أفهم وش يقصد خالد.']],null);return;}
 transition('outside',[0,0,4],()=>showLines([['الراوي','مع حلول المساء، وصل فهد إلى مركز الألعاب القديم. المطر صار أوضح، والشارع شبه خالٍ.'],['فهد','ما توقعت أرجع هنا.']],null));
}
function talkToFriend(){
 showLines([['فهد الصديق','تأخرت.'],['فهد','وش عندك؟'],['فهد الصديق','محمد يقول لقى ملفات المجموعة، وأنا ما أبيك تدخل لحالك.'],['فهد','أنت تعرف وش موجود؟'],['فهد الصديق','أعرف إن فيه أشياء ما انقالت، بس ما عندي التسجيل كامل.']],()=>{
  showChoices([['أسمع كلامه وأتعاون معه'],['أقول له ما أبي أحد يتدخل']],i=>{if(i===0){state.trust+=1;state.ayad+=1;}else state.trust-=1;save();dialogueBusy=false;$('dialogue').classList.add('hidden');toast(i===0?'زادت ثقة صديقك':'أغلقت باب المساعدة');});
 });
}
function talkToMohammed(){
 showLines([['محمد','تأخرت.'],['فهد','وش تبي بالضبط؟'],['محمد','لقيت ملفات المجموعة القديمة.'],['فهد','ملفات وش؟'],['محمد','التسجيل اللي وصلك زمان… مو كامل.'],['فهد','وليه ما أرسلته؟'],['محمد','لأن فيه كلام خاص، وما يصير أرسله بدون ما تعرف وش داخله.']],()=>{state.trust+=1;save();});
}
function enterCenter(){
 transition('center',[0,0,5],()=>showLines([['الراوي','فتح محمد الباب. في الداخل أجهزة قديمة وشاشات مطفأة، وعلى الجدار بقايا شعار SSH.'],['محمد','الأرشيف بالخلف، بس الكهرباء مفصولة.'],['فهد','خلنا نلقى لوحة التشغيل أول.']],null));
}
function inspectCenterPhoto(){
 if(state.evidence.includes('centerPhoto')){toast('سبق وفحصت الصورة.');return;}
 showLines([['فهد','هذي صورة المجموعة… قبل كل اللي صار.'],['الراوي','خلف إطار الصورة ملاحظة بخط قديم: 2 — 1 — 3.']],()=>{addEvidence('centerPhoto','صورة المركز');});
}
function solvePower(){
 if(state.power){toast('الكهرباء رجعت.');return;}
 showLines([['فهد','ثلاثة مفاتيح… وفيه ترتيب مكتوب هنا.'],['الراوي','الملاحظة تقول: الثاني، ثم الأول، ثم الثالث.']],()=>showChoices([['الأحمر ← الأزرق ← الأصفر'],['الأزرق ← الأحمر ← الأصفر'],['الأصفر ← الأحمر ← الأزرق']],i=>{
  if(i===1){state.power=true;state.trust+=1;save();setMood(false);toast('اشتغلت الكهرباء');dialogueBusy=false;setScene('center',[0,0,5]);}
  else{dialogueBusy=false;showLines([['فهد','ما ضبط. خلني أراجع الملاحظة مرة ثانية.']],null);}
 }));
}
function findClippedAudio(){
 if(state.evidence.includes('clipped')){toast('التسجيل المجتزأ محفوظ.');return;}
 showLines([['الراوي','اشتغلت إحدى السماعات القديمة فجأة. خرج منها صوت سارة مشوشًا:'],['سارة في التسجيل','أنا تعبت…'],['فهد','هذا نفس المقطع اللي سمعته وقتها. بس وين بقية الكلام؟']],()=>addEvidence('clipped','التسجيل المجتزأ'));
}
function enterArchive(){
 if(!state.power||!state.evidence.includes('clipped')){showLines([['محمد','لازم نرجّع الكهرباء ونلقى التسجيل الناقص قبل ندخل الأرشيف.']],null);return;}
 transition('hall',[0,0,6],()=>showLines([['فهد','وش كان الصوت؟'],['محمد عبر السماعة','فهد؟ لا توقف. فيه حركة وراك!'],['الراوي','تحرك ظل في نهاية الممر. لم يكن واضحًا إن كان شخصًا أم انعكاسًا من شاشة قديمة.']],null));
}
function finishChase(){
 if(!chaseActive)return;chaseActive=false;chaseComplete=true;toast('نجوت ووصلت إلى الأرشيف.');transition('archive',[0,0,4],()=>showLines([['عياد','فهد!'],['فهد','عياد؟'],['عياد','إيه، أنا. أبيك تسمع قبل ما تحكم.'],['فهد','سمعت اللي يكفي.'],['عياد','لا، سمعت اللي خلوك تسمعه.']],null));
}
function talkToAyad(){
 if(state.ayad>0){showLines([['عياد','الملف الأصلي هو اللي يوضح كل شيء.']],null);return;}
 showLines([['عياد','فهد، أدري إنك ما توقعت تشوفني.'],['فهد','وش جابك؟'],['عياد','نفس السبب اللي جابك. التسجيل اللي وصلك مو كامل.'],['فهد','يعني وش؟'],['عياد','يعني اللي سمعته ما كان الحقيقة كلها.'],['فهد','وليه ما قلت لي من البداية؟'],['عياد','حاولت، بس أنت كنت مقفل الباب بوجهي.']],()=>{
  showChoices([['أسمع عياد للنهاية'],['أرفض أسمع أي تبرير']],i=>{if(i===0){state.ayad=2;state.trust+=2;addEvidence('ayadStatement','إفادة عياد');}else{state.ayad=-1;state.trust-=2;}save();dialogueBusy=false;$('dialogue').classList.add('hidden');});
 });
}
function talkToMohammedArchive(){
 showLines([['محمد','كنت أملك نسخة أطول من التسجيل.'],['فهد','وكان عندك من وقتها؟'],['محمد','إيه. خفت أخسر المجموعة كلها، فسكت.'],['فهد','وسكوتك خلاني أصدق مقطع ناقص.'],['محمد','أدري. وأنا مسؤول عن هذا.']],()=>{state.trust+=1;save();});
}
function collectFragment(n){
 const key='fragment'+n;
 if(state.evidence.includes(key)){toast('هذا الجزء محفوظ بالفعل.');return;}
 const lines={1:'أنا تعبت من الوضع…',2:'… مو منه.',3:'كنت أقصد الخلافات اللي بيننا.'};
 showLines([['الراوي','وجد فهد ملفًا صوتيًا قصيرًا.'],['التسجيل',lines[n]],['فهد','لازم أجمع الأجزاء وأرتبها.']],()=>addEvidence(key,'جزء التسجيل '+n));
}
function solveRecording(){
 const needed=['fragment1','fragment2','fragment3'];
 if(!needed.every(k=>state.evidence.includes(k))){showLines([['فهد','ناقصني أجزاء من التسجيل. لازم ألقى الثلاثة.']],null);return;}
 if(state.original){toast('التسجيل الأصلي صار واضحًا.');return;}
 showLines([['محمد','رتب المقاطع عشان نسمع الجملة كاملة.'],['فهد','الكلمات موجودة، بس ترتيبها يغيّر معناها.']],()=>showChoices([['أنا تعبت من الوضع، مو منه.'],['أنا تعبت منه، والوضع مو مهم.'],['مو منه، أنا تعبت من كل شيء.']],i=>{
  if(i===0){state.original=true;state.trust+=2;state.privacy=1;addEvidence('original','التسجيل الأصلي');save();dialogueBusy=false;setScene('archive',[0,0,4]);showLines([['التسجيل الأصلي','أنا تعبت من الوضع، مو منه. أبي الخلافات توقف، مو أبي أخسر فهد.'],['فهد','يعني سارة ما كانت تتكلم عني…'],['محمد','هذا هو الكلام كامل.'],['عياد','حاولت أقول لك.']],()=>{});
  }else{dialogueBusy=false;showLines([['فهد','لا، الترتيب هذا ما يركب مع سياق الكلام.']],null);}
 }));
}
function talkToRaed(){
 if(!state.original){showLines([['فهد','قبل أواجه رائد، لازم أعرف وش يقول التسجيل كامل.']],null);return;}
 showLines([['رائد','فهد…'],['فهد','أنت اللي قصيت التسجيل؟'],['رائد','إيه.'],['فهد','ليه؟'],['رائد','كنت أحس إن الكل صار أقرب لبعض إلا أنا. تصرفت بغيرة، وأخذت جزءًا من الكلام وغيرت معناه.'],['فهد','خربت علاقتي بسارة وعياد عشان شعورك؟'],['رائد','ما عندي عذر. وكل ما تأخرت بالاعتراف صار أصعب.'],['محمد','وأنا ساعدته بسكوتي.'],['عياد','وأنا تعبت وأنا أحاول أوضح.']],()=>{
  addEvidence('raedConfession','اعتراف رائد');
  showChoices([['أنشر التسجيل في المجموعة كلها'],['أواجه رائد وأطلب اعترافه للمتضررين فقط'],['أحذف التسجيل وأطلع']],i=>{
   if(i===0){state.privacy=-2;state.trust-=3;state.endingChoice='public';}
   if(i===1){state.privateConfrontation=true;state.privacy=1;state.endingChoice='private';}
   if(i===2){state.endingChoice='delete';}
   save();dialogueBusy=false;
   if(i===0){showLines([['فهد','الكل لازم يعرف وش صار.'],['الراوي','أرسل فهد التسجيل إلى المجموعة، ومعه كلام سارة الخاص دون إذنها.'],['سارة عبر الرسالة','ليش نشرت كلامي؟ حتى لو كان يثبت الحقيقة، هذا كان كلامي الخاص.']],()=>finishEnding('truth'));}
   else if(i===2){finishEnding('alone');}
   else{showLines([['فهد','ما راح أنشر كلام سارة. بس أبيك تعترف للناس اللي تضرروا.'],['رائد','أعترف. أنا اللي قصيت التسجيل وغيرت معناه.'],['محمد','وأنا أخطأت يوم سكت.']],()=>askFinalAccountability());}
  });
 });
}
function askFinalAccountability(){
 showLines([['خالد عبر الهاتف','فهد؟ وش صار؟'],['فهد','عرفت الحقيقة. بس فيه أشياء راحت.'],['خالد','مو لازم ترجع كل الأشياء مثل أول، بس لا تكرر نفس الخطأ.']],()=>showChoices([['أعترف إني حكمت قبل ما أسمع، وأعتذر لسارة وعياد'],['أكتفي باعتراف رائد وأبتعد عن الجميع']],i=>{
  if(i===0){state.admitted=true;state.ayad=Math.max(state.ayad,1);state.khalid+=1;state.sarah+=2;save();
   showLines([['فهد إلى عياد','أنا عرفت كل شيء. بس مو جاي أقول إن الخطأ كله من غيري. يومها ما سمعتك وحكمت من مقطع ما سألت عن أصله.'],['عياد','كنت أبيك تسمعني بس. ما أقدر أرجع كل شيء بيوم وليلة.'],['فهد','ما طلبت منك. بس أبي أبدأ صح.'],['فهد إلى سارة','ما أبي أضغط عليك، بس كان لازم أعتذر عن إني ما سمعتك وقتها.'],['سارة','أقدّر إنك قلت لي. خلنا نبدأ بهدوء، بدون ما نرجع لكل شيء مرة وحدة.']],()=>{const happy=state.evidence.includes('groupPhoto')&&state.evidence.includes('original')&&state.evidence.includes('raedConfession')&&state.privacy>=0&&state.trust>=3&&state.ayad>0&&state.phoneRead&&state.admitted;finishEnding(happy?'happy':'sacrifice');});
  }else{finishEnding('sacrifice');}
 }));
}
function finishEnding(id){
 const data={
  alone:{name:'الوحدة',label:'نهاية حزينة',text:'عاد فهد إلى غرفته. وضع الهاتف بجانبه، ولم يشغّل جهاز PlayStation. كانت رسالة خالد ما زالت هناك: «أنا موجود، متى ما احتجتني». لم يرد. حاول أن يحمي نفسه من الخذلان، فابتعد حتى عن الذين لم يخذلوه.'},
  truth:{name:'الحقيقة المتأخرة',label:'الحقيقة ظهرت',text:'اعترف رائد بما فعله، لكن نشر التسجيل كشف كلام سارة الخاص دون إذنها. عرف الجميع الحقيقة، إلا أن الثقة لم تعد كما كانت. لم تكن معرفة الحقيقة وحدها كافية لإصلاح ما انكسر.'},
  sacrifice:{name:'التضحية',label:'نهاية هادئة',text:'اختار فهد ألا ينشر التسجيل، وطلب اعترافًا واضحًا ممن أخطأ. لكنه لم يكن مستعدًا بعد لإعادة بناء العلاقات، فخرج تاركًا الماضي خلفه. لم ينتقم، لكنه لم يستعد كل ما فقده.'},
  happy:{name:'البداية من جديد',label:'النهاية السعيدة',text:'حافظ فهد على خصوصية سارة، وجمع الدليل، وواجه رائدًا، واعترف بخطئه. لم تعد المجموعة كما كانت، لكن رسالة جديدة ظهرت في مجموعة SSH. لم يكن الرجوع إلى الماضي ممكنًا، أما البداية من جديد فكانت ممكنة.'}
 };
 const e=data[id];if(!e)return;
 dialogueBusy=true;$('dialogue').classList.add('hidden');$('endingLabel').textContent=e.label;$('endingTitle').textContent=e.name;$('endingText').textContent=e.text;
 $('endingScreen').classList.remove('hidden');$('objective').textContent='';$('chapter').textContent='الخاتمة · '+e.name;save();
 if(id==='happy'||id==='sacrifice'){state.ending=id;save();}
}
function startStory(){
 showLines([
  ['الراوي','الساعة تقارب الواحدة ظهرًا في القصيم. ضوء النهار داخل من بين الستارة، والمطر الخفيف يرسم خطوطًا على زجاج الشباك.'],
  ['الراوي','غرفة فهد مو مرتبة تمامًا؛ دفتر المدرسة مفتوح على المكتب، وسماعة اللعب معلّقة، ويد التحكم الثانية مرمية جنب الشاشة.'],
  ['فهد','آخر جولة… وبعدها أقوم أرتب هالفوضى.'],
  ['الراوي','انتهت الجولة. اهتز جوال فهد فوق المكتب مرتين، وظهر اسم خالد على الشاشة.'],
  ['فهد','خالد؟ وش عنده بهالوقت؟']
 ],()=>{setChapter('الفصل الأول · يوم عادي','افحص الهاتف، ثم خذ وقتك واستكشف الغرفة وصورة المجموعة.','غرفة فهد · القصيم');});
}
function nearbyCheck(){
 if(!player||cinema||dialogueBusy||phoneOpen||$('pauseScreen').classList.contains('hidden')===false)return;
 let best=null,bestD=Infinity;const p=player.group.position;
 for(const h of hotspots){const d=Math.hypot(p.x-h.x,p.z-h.z);if(d<h.radius&&d<bestD){best=h;bestD=d;}}
 nearby=best;
 if(best){$('prompt').textContent=best.label;$('prompt').classList.remove('hidden');$('interact').classList.remove('hidden');}
 else{$('prompt').classList.add('hidden');$('interact').classList.add('hidden');}
}
function interact(){
 if(dialogueBusy||phoneOpen)return;
 if(nearby){const fn=nearby.action;nearby=null;$('interact').classList.add('hidden');$('prompt').classList.add('hidden');fn();}
}
function movePlayer(dt){
 if(!player||cinema||dialogueBusy||phoneOpen||!started)return;
 const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
 const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
 const v=forward.multiplyScalar(-move.y).add(right.multiplyScalar(move.x));
 const moving=v.lengthSq()>.002;
 if(moving){
  v.normalize();const speed=runHeld?4.15:2.15;
  player.group.position.addScaledVector(v,dt*speed);
  player.group.rotation.y=Math.atan2(v.x,v.z);
  const limit=sceneName==='room'?5.7:(sceneName==='archive'?5.8:sceneName==='hall'?8.2:sceneName==='center'?9.2:sceneName==='outside'?9.2:8.0);
  player.group.position.x=THREE.MathUtils.clamp(player.group.position.x,-limit,limit);
  player.group.position.z=THREE.MathUtils.clamp(player.group.position.z,-limit,limit);
 }
 player.update(dt,moving,runHeld);
 if(chaseActive&&chaseShadow){
  const p=player.group.position;const dir=new THREE.Vector3(p.x-chaseShadow.position.x,0,p.z-chaseShadow.position.z);
  const d=dir.length();if(d>1.65){dir.normalize();chaseShadow.position.addScaledVector(dir,dt*1.05);}
  chaseTime-=dt;
  if(chaseTime<=0){chaseTime=18;player.group.position.set(0,0,6);toast('اقترب الظل منك؛ حاول الركض هذه المرة.');}
 }
}
function updateCamera(dt){
 if(cinema&&fixedCamera){camera.position.lerp(fixedCamera.pos,.035);camera.lookAt(fixedCamera.look);return;}
 if(!player)return;
 const distance=3.55,cos=Math.cos(pitch);
 const target=new THREE.Vector3(player.group.position.x+Math.sin(yaw)*distance*cos,player.group.position.y+1.72+Math.sin(pitch)*distance*.48,player.group.position.z+Math.cos(yaw)*distance*cos);
 camera.position.lerp(target,Math.min(1,dt*7));
 camera.lookAt(player.group.position.x,player.group.position.y+1.08,player.group.position.z);
}
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 movePlayer(dt);updateCamera(dt);nearbyCheck();
 for(const c of characters){if(c!==player)c.update(dt,false,false);}
 for(const rain of rainSystems){
  const a=rain.geometry.attributes.position;
  for(let i=0;i<a.count;i++){let y=a.getY(i)-dt*7.5;if(y<0)y=9+Math.random()*2;a.setY(i,y);}
  a.needsUpdate=true;
 }
 if(chaseShadow&&chaseActive){chaseShadow.rotation.y=Math.sin(clock.elapsedTime*1.5)*.15;}
 renderer.render(scene,camera);
}
function openSettings(){ $('settingsScreen').classList.remove('hidden');}
function closeSettings(){ $('settingsScreen').classList.add('hidden');}
function pauseGame(){if(!started)return;$('pauseScreen').classList.remove('hidden');}
function resumeGame(){$('pauseScreen').classList.add('hidden');}
function returnMenu(){save();$('pauseScreen').classList.add('hidden');$('game').style.display='none';$('title').style.display='flex';$('title').style.opacity='1';started=false;}
function initAudio(){
 if(!audioOn||ambient)return;
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;
  const ctx=new AC(),buffer=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),data=buffer.getChannelData(0);
  for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.18;
  const src=ctx.createBufferSource();src.buffer=buffer;src.loop=true;
  const low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=780;
  const gain=ctx.createGain();gain.gain.value=.10;
  src.connect(low);low.connect(gain);gain.connect(ctx.destination);src.start();ambient={ctx,gain,src};
 }catch(e){}
}
function toggleAudio(){audioOn=!audioOn;if(ambient)ambient.gain.gain.value=audioOn?.10:0;$('sound').textContent=audioOn?'♫':'♪';if(audioOn)initAudio();}
function startGame(continueMode){
 if(started)return;started=true;
 $('title').style.opacity='0';setTimeout(()=>$('title').style.display='none',450);
 $('game').style.display='block';$('loading').style.display='none';$('stick').style.display='grid';initAudio();
 if(continueMode&&saved()){
  const s=saved();Object.assign(state,s.state||{});yaw=s.yaw||0;pitch=s.pitch||.2;chaseComplete=!!s.chaseComplete;
  setScene(s.sceneName||'room',s.position||[0,0,1.7]);setChapter(s.currentChapter||currentChapter,'تابع من حيث توقفت',null);
  toast('تم تحميل آخر حفظ');
 }else{setScene('room',[0,0,1.7]);startStory();}
}
$('start').addEventListener('click',()=>startGame(false));
$('continue').addEventListener('click',()=>startGame(true));
$('openSettings').addEventListener('click',openSettings);
$('closeSettings').addEventListener('click',closeSettings);
$('pause').addEventListener('click',pauseGame);
$('resume').addEventListener('click',resumeGame);
$('saveExit').addEventListener('click',returnMenu);
$('phoneButton').addEventListener('click',()=>{if(phoneOpen)closePhone();else showPhone([['خالد','أنا موجود متى ما احتجتني.','12:22 م'],['فهد','أدري، ما قصرت.','12:23 م'],['سارة','أتمنى إنك بخير.','قبل أيام']],null);});
$('closePhone').addEventListener('click',closePhone);
$('interact').addEventListener('click',interact);
$('run').addEventListener('pointerdown',e=>{runHeld=true;e.preventDefault();});
window.addEventListener('pointerup',()=>{runHeld=false;});
$('flash').addEventListener('click',()=>{flashOn=!flashOn;if(flashLight)flashLight.intensity=flashOn?2.7:0;$('flash').textContent=flashOn?'إطفاء':'مصباح';});
$('sound').addEventListener('click',toggleAudio);
$('replay').addEventListener('click',()=>{try{localStorage.removeItem(SAVE_KEY);}catch(e){}location.reload();});
$('cameraSensitivity').addEventListener('input',e=>{window.cameraSensitivity=Number(e.target.value)/1000;});
window.cameraSensitivity=.007;
$('brightness').addEventListener('input',e=>{renderer.toneMappingExposure=Number(e.target.value)/100;});
$('quality').addEventListener('change',e=>{const v=e.target.value;renderer.setPixelRatio(Math.min(devicePixelRatio||1,v==='low'?.8:v==='medium'?1.15:1.6));renderer.setSize(innerWidth,innerHeight);});
$('audioToggle').addEventListener('change',e=>{audioOn=e.target.checked;if(ambient)ambient.gain.gain.value=audioOn?.10:0;if(audioOn)initAudio();});
$('subtitleToggle').addEventListener('change',e=>{$('line').style.visibility=e.target.checked?'visible':'hidden';});

const stick=$('stick'),knob=$('stickKnob');
function updateStick(e){
 const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 let dx=e.clientX-cx,dy=e.clientY-cy;const max=r.width*.31,len=Math.hypot(dx,dy);
 if(len>max){dx=dx/len*max;dy=dy/len*max;}
 knob.style.transform='translate('+dx+'px,'+dy+'px)';move={x:dx/max,y:dy/max};
}
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);updateStick(e);e.preventDefault();});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)updateStick(e);});
function resetStick(){stickId=null;move={x:0,y:0};knob.style.transform='translate(0,0)';}
stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
renderer.domElement.addEventListener('pointerdown',e=>{
 if(e.clientX<innerWidth*.38||dialogueBusy||phoneOpen||cinema)return;
 drag={id:e.pointerId,x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>{
 if(!drag||drag.id!==e.pointerId)return;
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;
 yaw-=dx*(window.cameraSensitivity||.007);
 pitch=THREE.MathUtils.clamp(pitch+dy*.003,-.18,.62);
});
function endDrag(){drag=null;}
renderer.domElement.addEventListener('pointerup',endDrag);renderer.domElement.addEventListener('pointercancel',endDrag);
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')move.y=-1;if(e.key==='ArrowDown'||e.key==='s')move.y=1;if(e.key==='ArrowLeft'||e.key==='a')move.x=-1;if(e.key==='ArrowRight'||e.key==='d')move.x=1;if(e.key===' '){e.preventDefault();interact();}});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowDown','w','s'].includes(e.key))move.y=0;if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))move.x=0;});
window.addEventListener('resize',()=>{
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));
});
window.addEventListener('pagehide',save);
const s=saved();if(s)$('continue').hidden=false;
$('loading').style.display='none';
animate();