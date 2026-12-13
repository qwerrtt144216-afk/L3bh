(async()=>{
const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
const $=id=>document.getElementById(id), world=$('world'), chapters=window.GAME_STORY.chapters;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;world.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4d5);scene.fog=new THREE.Fog(0x9fc4d5,38,145);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,250);
const hemi=new THREE.HemisphereLight(0xe6f4ff,0x79634c,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1b3,3.2);sun.position.set(-28,42,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-65;sun.shadow.camera.right=65;sun.shadow.camera.top=65;sun.shadow.camera.bottom=-65;scene.add(sun);
const mat=(color,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const mats={sand:mat(0xb9a17d),road:mat(0x55575a),wall:mat(0xd2b994),white:mat(0xe5ddc9),dark:mat(0x26313a),glass: new THREE.MeshStandardMaterial({color:0x8eb5c4,roughness:.24,metalness:.2}),green:mat(0x687c55),trunk:mat(0x59402d),gold:mat(0xb68c53,.4,.25)};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(240,240),mats.sand);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(18,180),mats.road);road.rotation.x=-Math.PI/2;road.position.set(0,.012,-24);road.receiveShadow=true;scene.add(road);
for(let i=-80;i<65;i+=9){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,4),mat(0xd8d0b9));dash.position.set(0,.035,i);scene.add(dash)}
function box(w,h,d,material,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(r,material,x,y,z,parent=scene,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function building(x,z,w=9,h=5,d=8,color=0xd4c09c){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const body=box(w,h,d,mat(color),0,h/2,0,g);box(w+.3,.22,d+.3,mat(0x947b5b),0,h+.1,0,g);for(let xx=-w/2+1.3;xx<w/2-0.5;xx+=3){box(1.25,1.65,.14,mats.dark,xx,1.5,d/2+.08,g);box(1.4,.09,.2,mats.gold,xx,2.35,d/2+.1,g)}box(1.2,2.4,.2,mat(0x775b43),w*.25,1.2,d/2+.12,g);return g}
building(-15,-10,12,6,10,0xd8c5a3);building(15,-16,11,5,10,0xcab28c);building(-20,-34,14,7,12,0xe0d1b7);building(20,-38,12,6,11,0xc6b18d);building(-14,12,9,5,8,0xd0b78e);building(15,10,10,5,9,0xe1cfad);
// Small neighborhood garden: a clearly visible wooden park bench beside a planted patch.
const gardenPatch=new THREE.Mesh(new THREE.BoxGeometry(7,.08,6),mat(0x71805a));gardenPatch.position.set(-12,.035,-18);gardenPatch.receiveShadow=true;scene.add(gardenPatch);
const parkBench=new THREE.Group();parkBench.position.set(-12,0,-17.5);scene.add(parkBench);
for(const x of [-.82,.82]){box(.13,.48,.14,mat(0x4a3528),x,.42,0,parkBench);box(.13,.48,.14,mat(0x4a3528),x,.42,-.42,parkBench)}
for(let i=0;i<4;i++)box( .2,.09,1.95,mat(0x91643d),0,.68,-.12+i*.13,parkBench);
for(let i=0;i<3;i++)box(1.95,.12,.09,mat(0x805533),0,1.05,-.53+i*.14,parkBench);
tree(-15,-20.5);tree(-8.8,-20.5);
function tree(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,2.8,8),mats.trunk);t.position.y=1.4;t.castShadow=true;g.add(t);for(let i=0;i<4;i++){const c=sphere(1.35,mats.green,(Math.random()-.5)*1.3,2.8+i*.32,(Math.random()-.5)*1.2,g,1,1.05,1);c.castShadow=true}return g}
for(let i=0;i<26;i++)tree((i%2?1:-1)*(12+Math.random()*20),-70+i*5.4);
function human(name,skin,hair,shirt,pants,style='messy',outfit='tee',extras={}){
 const g=new THREE.Group();g.userData.name=name;g.userData.age=({'فهد':17,'خالد':16,'سارة':16,'رائد':17,'نادر':16})[name]||16;
 const sk=mat(skin),hm=mat(hair),cl=mat(shirt),tr=mat(pants),shoe=mat(0x202326),eye=mat(0x171311),sclera=mat(0xf0e9df),brow=mat(hair);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.36,.52,8,16),cl);torso.position.y=1.34;torso.castShadow=true;torso.receiveShadow=true;g.add(torso);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.115,.14,.2,16),sk);neck.position.y=1.82;g.add(neck);
 const face=sphere(.285,sk,0,2.02,.025,g,.94,1.08,.86);
 for(const side of [-1,1]){
  sphere(.075,sk,side*.275,2.02,.015,g,.72,1,.55);
  sphere(.055,sk,side*.125,1.91,.205,g,1,.78,.52);
  sphere(.047,sclera,side*.105,2.045,.252,g,1.15,.82,.55);
  sphere(.023,eye,side*.105,2.045,.278,g);
  const browBar=box(.12,.025,.025,brow,side*.105,2.115,.248,g);browBar.rotation.z=side*.08;
 }
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.045,.13,10),sk);nose.rotation.x=Math.PI/2;nose.position.set(0,1.965,.285);g.add(nose);
 box(.105,.014,.016,mat(0x744d4a),0,1.84,.254,g);
 sphere(.30,hm,0,2.20,-.015,g,1,.60,.94);
 if(style==='long'){
  sphere(.13,hm,-.245,1.91,-.015,g,.78,1.6,.88);sphere(.13,hm,.245,1.91,-.015,g,.78,1.6,.88);sphere(.21,hm,0,2.28,-.015,g,1,.62,.98);
 }else if(style==='swept'){
  sphere(.18,hm,-.16,2.27,.12,g,1.1,.5,.92);sphere(.16,hm,.11,2.29,.10,g,1,.48,.9);sphere(.23,hm,0,2.18,-.12,g,1,.42,.9);
 }else{
  for(let i=0;i<13;i++){const angle=i*2.399,r=.12+(i%3)*.055;sphere(.105+(i%2)*.018,hm,Math.cos(angle)*r,2.26+(i%4)*.035,.02+Math.sin(angle)*r,g,1,.88,1)}
  sphere(.22,hm,0,2.17,-.12,g,1,.4,.9);
 }
 const armGeo=new THREE.CapsuleGeometry(.105,.48,6,12),legGeo=new THREE.CapsuleGeometry(.12,.55,6,12),limbs=[];
 for(const side of [-1,1]){
  const arm=new THREE.Mesh(armGeo,cl);arm.position.set(side*.43,1.33,0);arm.rotation.z=side*-.1;arm.castShadow=true;g.add(arm);
  const forearm=new THREE.Mesh(new THREE.CapsuleGeometry(.085,.34,5,10),sk);forearm.position.set(side*.47,1.02,.015);forearm.castShadow=true;g.add(forearm);
  sphere(.085,sk,side*.47,.83,.025,g,.9,1,.8);
  const leg=new THREE.Mesh(legGeo,tr);leg.position.set(side*.17,.48,0);leg.castShadow=true;g.add(leg);
  box(.24,.12,.36,shoe,side*.17,.105,.10,g);limbs.push({arm,leg,forearm,side});
 }
 if(outfit==='hoodie'){
  sphere(.25,cl,0,1.79,-.18,g,1,.65,.55);box(.43,.17,.035,mat(0x27292c),0,1.18,.335,g);
  for(const x of [-.075,.075]){const cord=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.22,6),mat(0xb9b2a7));cord.position.set(x,1.59,.31);g.add(cord)}
 }else if(outfit==='jacket'){
  for(const side of [-1,1]){const panel=box(.17,.58,.09,cl,side*.17,1.36,.31,g);panel.rotation.z=side*-.035}
  box(.025,.5,.025,mat(0xc5c7c7),0,1.34,.365,g);
 }else if(outfit==='sweater'){
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,24),mat(0xe8e1d8));collar.position.set(0,1.72,.01);collar.rotation.x=Math.PI/2;g.add(collar);
 }
 if(name==='سارة'){
  const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.29,.43,.72,24,1,false),cl);skirt.position.y=.77;skirt.castShadow=true;skirt.receiveShadow=true;g.add(skirt);box(.56,.055,.035,mat(0x15171a),0,1.12,.25,g);
 }
 if(extras.backpack){
  box(.47,.60,.20,mat(0x292c31),0,1.32,-.27,g);
  for(const side of [-1,1]){const strap=box(.065,.58,.065,mat(0x3a3b3d),side*.27,1.35,.23,g);strap.rotation.z=side*.12}
 }
 if(extras.headphones){
  const band=new THREE.Mesh(new THREE.TorusGeometry(.235,.035,10,32,Math.PI),mat(0x111315));band.position.set(0,1.83,-.005);band.rotation.z=Math.PI;g.add(band);
  for(const side of [-1,1]){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.055,18),mat(0x101214));cup.rotation.z=Math.PI/2;cup.position.set(side*.25,1.78,.015);g.add(cup)}
 }
 g.userData.limbs=limbs;g.userData.torso=torso;g.userData.head=face;g.userData.idlePhase=Math.random()*Math.PI*2;g.scale.set(.88,.72,.88);return g
}
const player=human('فهد',0xc18a70,0x171416,0x17191d,0x26282b,'messy','hoodie');player.position.set(0,0,5);scene.add(player);
const npc1=human('خالد',0xc18a71,0x171416,0xe8e3d8,0xb7a27f,'curly','tee',{backpack:true});npc1.position.set(5,0,-22);scene.add(npc1);
const npc2=human('سارة',0xe1ac91,0x241916,0x1d1d20,0x2d2d32,'long','sweater');npc2.position.set(-6,0,-28);scene.add(npc2);
const npc3=human('رائد',0xbd896f,0x181518,0x17283b,0x292d34,'swept','jacket');npc3.position.set(-9,0,-42);scene.add(npc3);
const npc4=human('نادر',0xb98a70,0x171416,0x343437,0x1b1d20,'messy','tee',{headphones:true});npc4.position.set(0,0,-67);scene.add(npc4);
const castNpcs=[npc1,npc2,npc3,npc4];
function car(){const g=new THREE.Group();g.position.set(5,0,3);scene.add(g);box(2.5,.72,4.5,mat(0x343c45,.45,.25),0,.72,0,g);box(2.05,.78,2.15,mats.glass,0,1.37,-.25,g);for(const x of [-1.25,1.25])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.2,18),mat(0x17191b));w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}return g}car();
function marker(x,z,color=0xe4bc7e){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.045,8,32),mat(color,.45,.2));ring.rotation.x=Math.PI/2;ring.position.y=.08;g.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.3,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.35}));beam.position.y=.75;g.add(beam);return g}
const letterProp=new THREE.Group();letterProp.position.set(-10.4,.16,-4.35);letterProp.rotation.x=-.12;scene.add(letterProp);const paper=new THREE.Mesh(new THREE.BoxGeometry(.48,.025,.34),mat(0xe6dcc4));paper.castShadow=true;letterProp.add(paper);const ink=new THREE.Mesh(new THREE.BoxGeometry(.22,.006,.012),mat(0x423a32));ink.position.set(0,.017,0);letterProp.add(ink);
const zones=[{id:'car',x:5,z:3,m:marker(5,3)},{id:'phone',x:5,z:3,m:marker(5,3)},{id:'memory',x:-6,z:-28,m:marker(-6,-28)},{id:'bench',x:-12,z:-17.5,m:marker(-12,-17.5)},{id:'door',x:-12,z:-4.35,m:marker(-12,-4.35)},{id:'gather',x:5,z:-22,m:marker(5,-22)},{id:'memories',x:15,z:-16,m:marker(15,-16)},{id:'alley',x:-20,z:-34,m:marker(-20,-34)},{id:'confront',x:-9,z:-42,m:marker(-9,-42)},{id:'khalid',x:5,z:-22,m:marker(5,-22)},{id:'letter',x:-10.4,z:-4.35,m:marker(-10.4,-4.35)},{id:'road',x:0,z:-55,m:marker(0,-55)},{id:'inside',x:0,z:-67,m:marker(0,-67)},{id:'around',x:3,z:-70,m:marker(3,-70)},];
let chapterIndex=0,step=0,dialogOpen=false,branch={},near=null,lookYaw=0,lookPitch=.16,moveX=0,moveY=0,keys={},velocity=new THREE.Vector3(),last=performance.now(),touchLook=null,joyPointer=null,progress=load();
function load(){try{return JSON.parse(localStorage.getItem('akhir3dSave')||'null')||{chapter:0,branch:{}}}catch(e){return {chapter:0,branch:{}}}}
chapterIndex=progress.version===2?Math.min(progress.chapter||0,chapters.length-1):0;branch=progress.version===2&&progress.decisions&&typeof progress.decisions==='object'?progress.decisions:{};
function save(){try{localStorage.setItem('akhir3dSave',JSON.stringify({version:2,chapter:chapterIndex,decisions:branch}))}catch(e){}}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function activeZone(){const c=chapters[chapterIndex];return c.zone?zones.find(z=>z.id===c.zone)||null:null}function setObjective(){const c=chapters[chapterIndex];$('chapter').textContent=c.name;$('clock').textContent=c.time;$('objective').textContent=c.objective||'انتهى الفصل';const target=activeZone();zones.forEach(z=>z.m.visible=!!target&&z===target)}
function linesFor(c,index=chapterIndex){let arr=c.lines||[];if(c.branches){const previous=index>0?branch[String(index-1)]:null;arr=previous&&c.branches[previous]?c.branches[previous]:[]}if(c.extra)arr=arr.concat(c.extra);return arr}
let currentLines=[],lineIndex=0;
const portraitMap={'فهد':{x:'0%',age:'17 سنة'},'خالد':{x:'25%',age:'16 سنة'},'سارة':{x:'50%',age:'16 سنة'},'رائد':{x:'75%',age:'17 سنة'},'نادر':{x:'100%',age:'16 سنة'}};
function showLine(){if(lineIndex>=currentLines.length){finishScene();return}const item=currentLines[lineIndex];$('speaker').textContent=item[0];$('line').textContent=item[1];$('sceneCount').textContent='مشهد '+String(lineIndex+1).padStart(2,'0');const p=portraitMap[item[0]],portrait=$('characterPortrait'),head=$('dialogueHead');if(p){portrait.classList.remove('hidden');portrait.style.backgroundPosition=p.x+' center';$('portraitAge').textContent=p.age;head.classList.add('has-portrait')}else{portrait.classList.add('hidden');head.classList.remove('has-portrait')}$('choiceList').innerHTML='';$('continueBtn').classList.remove('hidden')}
function startScene(){const c=chapters[chapterIndex];dialogOpen=true;$('dialogue').classList.remove('hidden');$('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden');currentLines=c.intro?c.intro.concat(linesFor(c,chapterIndex)):linesFor(c,chapterIndex);lineIndex=0;showLine()}
function finishScene(){const c=chapters[chapterIndex];$('continueBtn').classList.add('hidden');$('choiceList').innerHTML='';if(c.choices&&c.choices.length){c.choices.forEach(choice=>{const b=document.createElement('button');b.className='choice';b.textContent=choice.text;b.onclick=()=>{branch[String(chapterIndex)]=choice.next;chapterIndex=Math.min(chapterIndex+1,chapters.length-1);save();closeDialogue();setObjective();toast('قرارك ترك أثرًا في الحكاية');if(chapters[chapterIndex].ending)startScene()};$('choiceList').appendChild(b)})}else if(c.ending){const b=document.createElement('button');b.className='choice';b.textContent='ابدأ من جديد';b.onclick=()=>{chapterIndex=0;branch={};save();closeDialogue();setObjective();toast('بدأت حكاية جديدة')};$('choiceList').appendChild(b)}else{const b=document.createElement('button');b.className='choice';b.textContent='متابعة إلى الفصل التالي';b.onclick=()=>{chapterIndex=Math.min(chapterIndex+1,chapters.length-1);save();closeDialogue();setObjective();toast('تم حفظ تقدمك')};$('choiceList').appendChild(b)}}
function closeDialogue(){$('dialogue').classList.add('hidden');dialogOpen=false}
$('continueBtn').onclick=()=>{if(lineIndex<currentLines.length-1){lineIndex++;showLine()}else finishScene()};
function interact(){if(dialogOpen)return;const target=activeZone();if(!target||!near||near!==target){toast('اتبع العلامة الذهبية واقترب منها أولًا');return}startScene()}
$('actionBtn').onclick=interact;
$('restartBtn').onclick=()=>{if(confirm('إعادة القصة من البداية؟')){chapterIndex=0;branch={};save();closeDialogue();setObjective();player.position.set(0,0,5);toast('تمت إعادة البداية')}};
$('soundBtn').onclick=()=>toast('المؤثرات الصوتية قيد التطوير');
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const joy=$('joystick'),thumb=$('joyThumb');joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)joyMove(e)});function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=35,len=Math.hypot(dx,dy),s=Math.min(1,max/(len||1));moveX=dx*s/max;moveY=dy*s/max;thumb.style.transform='translate('+dx*s+'px,'+dy*s+'px)'}function joyEnd(e){if(e.pointerId!==joyPointer)return;joyPointer=null;moveX=moveY=0;thumb.style.transform='translate(0,0)'}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
const look=document.querySelector('.look-hint');look.addEventListener('pointerdown',e=>{touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId)});look.addEventListener('pointermove',e=>{if(!touchLook||touchLook.id!==e.pointerId)return;const dx=e.clientX-touchLook.x,dy=e.clientY-touchLook.y;lookYaw-=dx*.006;lookPitch=Math.max(-.15,Math.min(.55,lookPitch+dy*.004));touchLook.x=e.clientX;touchLook.y=e.clientY});look.addEventListener('pointerup',()=>touchLook=null);look.addEventListener('pointercancel',()=>touchLook=null);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'||e.code==='Enter')interact()});addEventListener('keyup',e=>keys[e.code]=false);
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!dialogOpen){let f=-moveY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=moveX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}const forward=new THREE.Vector3(-Math.sin(lookYaw),0,-Math.cos(lookYaw)),right=new THREE.Vector3(Math.cos(lookYaw),0,-Math.sin(lookYaw));const dir=forward.multiplyScalar(f).add(right.multiplyScalar(s));player.position.addScaledVector(dir,dt*5.1);if(dir.lengthSq()>.001){player.rotation.y=Math.atan2(-dir.x,-dir.z);player.userData.limbs.forEach((l,i)=>{l.arm.rotation.x=Math.sin(now*.012+i*Math.PI)*.5;l.leg.rotation.x=Math.sin(now*.012+i*Math.PI)*.55})}else player.userData.limbs.forEach(l=>{l.arm.rotation.x*=.8;l.leg.rotation.x*=.8});player.position.x=THREE.MathUtils.clamp(player.position.x,-28,28);player.position.z=THREE.MathUtils.clamp(player.position.z,-82,15)}
const behind=new THREE.Vector3(Math.sin(lookYaw)*7,3.5+lookPitch*2,Math.cos(lookYaw)*7);const target=player.position.clone().add(new THREE.Vector3(0,1.6,0));camera.position.lerp(target.clone().add(behind),.12);camera.lookAt(target.clone().add(new THREE.Vector3(-Math.sin(lookYaw)*2,lookPitch*3,-Math.cos(lookYaw)*2)));
const zoneTarget=activeZone();near=null;const distanceToTarget=zoneTarget?Math.hypot(player.position.x-zoneTarget.x,player.position.z-zoneTarget.z):Infinity;if(distanceToTarget<3.4)near=zoneTarget;if(near&&!dialogOpen){$('prompt').classList.remove('hidden');$('actionBtn').classList.remove('hidden')}else{$('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden')}
if(zoneTarget&&near===zoneTarget)$('prompt').textContent='اضغط تفاعل لبدء المشهد';else $('prompt').textContent='اقترب من العلامة الذهبية'
castNpcs.forEach((npc,i)=>{const phase=now*.0011+npc.userData.idlePhase;npc.position.y=Math.sin(phase)*.008;npc.rotation.y=Math.sin(phase*.55+i)*.035;npc.userData.torso.scale.y=1+Math.sin(phase*1.4)*.012;npc.userData.limbs.forEach((limb,j)=>{limb.arm.rotation.x=Math.sin(phase*.7+j)*.035;limb.leg.rotation.x=Math.sin(phase*.6+j)*.012})});if(!dialogOpen&&moveX===0&&moveY===0){player.userData.torso.scale.y=1+Math.sin(now*.002)*.008}else if(moveX!==0||moveY!==0){player.userData.torso.scale.y=1+Math.sin(now*.018)*.016}renderer.render(scene,camera)}
setObjective();if(chapters[chapterIndex].ending)startScene();requestAnimationFrame(animate);$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),800);
})().catch(error=>{console.error('Game startup failed:',error);const loading=document.getElementById('loading');if(loading){loading.style.opacity='1';loading.innerHTML='<div class="loader-mark">!</div><div>تعذّر تشغيل اللعبة</div><small style="max-width:280px;text-align:center;line-height:1.8">تأكد من اتصال الإنترنت، ثم حدّث الصفحة. إذا استمرت المشكلة جرّب فتحها في Safari.</small><code id="startup-error" style="display:block;max-width:280px;overflow-wrap:anywhere;direction:ltr;text-align:left;font-size:10px;opacity:.75;margin-top:8px"></code><button onclick="location.reload()" style="margin-top:14px;padding:10px 22px;border:0;border-radius:8px;background:#e9c58c;color:#171717;font:inherit">إعادة المحاولة</button>';const detail=document.getElementById('startup-error');if(detail)detail.textContent=String(error&&error.message||error).slice(0,220)}});