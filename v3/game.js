import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {createPerson} from './people.js';

const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'low-power'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.35));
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
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.08,120);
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
function addPerson(id,x,z,pose='idle',rot=0){
 const c=createPerson(THREE,id);c.group.position.set(x,0,z);c.group.rotation.y=rot;c.setPose(pose);peopleGroup.add(c.group);characters.push(c);return c;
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
 setMood(false);scene.background=new THREE.Color(0x9eb3bc);scene.fog=new THREE.Fog(0x9eb3bc,18,60);
 plane(world,13,13,0x655b51,.0);
 const wall=mat(0xc8b99f),trim=mat(0x735d49),wood=mat(0x644a37),dark=mat(0x1a2026,.62),fabric=mat(0x96938c,.98),glass=mat(0x6f9eae,.22,.2,{emissive:0x263f4b,emissiveIntensity:.28});
 box(world,13,3.5,.24,wall,0,1.75,-6.45);box(world,.24,3.5,13,wall,-6.45,1.75,0);box(world,.24,3.5,13,wall,6.45,1.75,0);
 box(world,4.7,3.5,.24,wall,-4.15,1.75,6.45);box(world,4.7,3.5,.24,wall,4.15,1.75,6.45);
 // Rain window and a soft cool daylight.
 box(world,2.55,1.65,.06,glass,-6.30,2.05,-.6,0,Math.PI/2,0);
 box(world,.10,1.8,.10,trim,-6.2,2.05,-1.88);box(world,.10,1.8,.10,trim,-6.2,2.05,.68);box(world,.1,.1,2.65,trim,-6.2,2.85,-.6);
 const windowGlow=new THREE.PointLight(0x9ec8dc,.8,8);windowGlow.position.set(-5.4,2.8,-.5);world.add(windowGlow);
 // Bed, pillows and bedside drawer.
 box(world,2.9,.32,3.6,wood,-3.6,.35,3.5);box(world,2.72,.18,3.35,fabric,-3.6,.60,3.5);
 box(world,2.48,.20,.85,mat(0xd9d1c5),-3.6,.78,2.25);box(world,.62,.74,.62,wood,-5.1,.38,4.6);box(world,.72,.08,.72,trim,-5.1,.78,4.6);
 // Desk, monitor, console, headphones and controller.
 box(world,3.35,.14,1.05,wood,3.45,.92,-4.65);
 for(const x of [2.1,4.8])for(const z of [-5.05,-4.25])box(world,.11,.9,.11,trim,x,.43,z);
 box(world,1.65,1.12,.12,dark,3.45,1.62,-5.12);box(world,1.48,.91,.025,mat(0x25475c,.3,.2,{emissive:0x102d3d,emissiveIntensity:.9}),3.45,1.63,-5.04);
 box(world,.86,.15,.52,dark,3.45,1.02,-4.35);box(world,.38,.08,.22,mat(0x11161b,.4),2.62,1.04,-4.35);
 sphere(world,.17,mat(0x161b21,.5),4.4,1.08,-4.6,.9,.55,1.15);
 // Television and PlayStation on opposite wall.
 box(world,3.0,1.75,.13,dark,0,1.55,-6.20);box(world,2.8,1.55,.025,mat(0x18313c,.22,.1,{emissive:0x0c2936,emissiveIntensity:.75}),0,1.57,-6.11);
 box(world,3.5,.22,.7,wood,0,.55,-5.9);box(world,.8,.15,.48,dark,.2,.76,-5.76);box(world,.23,.05,.23,mat(0xd7d2c9,.4),-.62,.72,-5.76);
 // Chair.
 cylinder(world,.32,.37,.15,dark,3.45,.20,-3.05,24);cylinder(world,.28,.28,.72,dark,3.45,.67,-3.05,20);box(world,.64,.95,.18,dark,3.45,1.18,-3.42,-.08);
 sign(world,-2.8,2.5,-6.25,'SSH','أيام المجموعة');
 const photo=sphere(world,.14,mat(0x9b7d58,.5),-2.8,1.95,-6.05,1.25,1,.16);photo.name='oldPhoto';
 addHotspot('photo','افحص صورة المجموعة',-2.8,-5.45,inspectMemory,1.7);
 addHotspot('console','افحص جهاز PlayStation',.3,-4.8,inspectConsole,1.6);
 addHotspot('phone','افتح الهاتف',2.7,-3.5,openKhalidPhone,1.6);
 addHotspot('sarahChat','افتح محادثة سارة',4.7,2.4,openSarahChat,1.65);
 addHotspot('window','انظر إلى المطر',-5.1,-.7,()=>showLines([['فهد','الجو اليوم يرد الروح…'],['الراوي','خلف الزجاج، استمر المطر الخفيف فوق شوارع القصيم.']],null),1.5);
 addHotspot('door','اخرج من الغرفة',0,5.7,leaveRoom,1.6);
 createRain(180);
 setChapter('الفصل الأول · يوم عادي','استكشف الغرفة، ثم افحص الهاتف وصورة المجموعة.','غرفة فهد · القصيم');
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
 addPerson('khalid',-3.0,2.0,'idle',0).group.scale.setScalar(.001);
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
   if(!player){player=createPerson(THREE,'fahd');peopleGroup.add(player.group);}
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
 showLines([['الراوي','كانت الظهيرة هادئة في القصيم. غيوم خفيفة ومطر يلامس زجاج النافذة.'],['الراوي','جلس فهد أمام جهاز PlayStation. لم يكن يتوقع أن رسالة واحدة ستعيد اسمًا ظن أنه انتهى.'],['فهد','آخر جولة… وبعدها أشوف وش عندي.']],()=>{setChapter('الفصل الأول · يوم عادي','استكشف الغرفة، ثم افحص الهاتف وصورة المجموعة.','غرفة فهد · القصيم');});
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
  const limit=sceneName==='room'?5.7:(sceneName==='archive'?5.8:sceneName==='hall'?3.4:sceneName==='center'?7.3:sceneName==='outside'?9.2:8.0);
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
 const distance=4.4,cos=Math.cos(pitch);
 const target=new THREE.Vector3(player.group.position.x+Math.sin(yaw)*distance*cos,player.group.position.y+2.05+Math.sin(pitch)*distance*.55,player.group.position.z+Math.cos(yaw)*distance*cos);
 camera.position.lerp(target,Math.min(1,dt*7));
 camera.lookAt(player.group.position.x,player.group.position.y+1.02,player.group.position.z);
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
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.35));
});
window.addEventListener('pagehide',save);
const s=saved();if(s)$('continue').hidden=false;
$('loading').style.display='none';
animate();