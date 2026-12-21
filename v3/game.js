import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
import {chapters,endings} from './story.js';

const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9ba9ae);
scene.fog=new THREE.Fog(0x9ba9ae,16,55);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,120);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
$('world').appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xc9d8e0,0x37302b,2.0));
const sun=new THREE.DirectionalLight(0xffe1b8,2.3);sun.position.set(-5,9,7);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const clock=new THREE.Clock();
const worldGroup=new THREE.Group();scene.add(worldGroup);
const actorGroup=new THREE.Group();scene.add(actorGroup);
const state={trust:1,honesty:1,evidence:0,courage:0,isolation:0};
let chapterIndex=0,beatIndex=0,waitingChoice=false,started=false,endingMode=false;
let player=null,actors={},rain=null,move={x:0,y:0},yaw=0,pitch=.22,drag=null,phoneOpen=false;
const mats={wall:new THREE.MeshStandardMaterial({color:0xb6a99a,roughness:.9}),floor:new THREE.MeshStandardMaterial({color:0x76695e,roughness:.95}),dark:new THREE.MeshStandardMaterial({color:0x1b2229,roughness:.8}),skin:new THREE.MeshStandardMaterial({color:0xc68e6d,roughness:.82}),shirt:new THREE.MeshStandardMaterial({color:0x293d4a,roughness:.9}),pants:new THREE.MeshStandardMaterial({color:0x252a30,roughness:.95}),hair:new THREE.MeshStandardMaterial({color:0x211a17,roughness:.9}),wood:new THREE.MeshStandardMaterial({color:0x624b3a,roughness:.9}),glass:new THREE.MeshStandardMaterial({color:0x172d3b,metalness:.25,roughness:.25,emissive:0x08131b}),screen:new THREE.MeshStandardMaterial({color:0x142d37,emissive:0x102e3b,emissiveIntensity:1.3})};
function box(parent,w,h,d,mat,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(parent,r,mat,x,y,z,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),mat);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
function cylinder(parent,a,b,r1,r2,mat,x,y,z){const m=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,a,12),mat);m.position.set(x,y,z);m.castShadow=true;parent.add(m);return m}
function clearGroup(g){while(g.children.length){const o=g.children.pop();if(o.geometry)o.geometry.dispose();}}
function makeHuman(name,shirtColor,pantsColor,x,z){
 const g=new THREE.Group();g.position.set(x,0,z);actorGroup.add(g);
 const shirt=new THREE.MeshStandardMaterial({color:shirtColor,roughness:.88}),pants=new THREE.MeshStandardMaterial({color:pantsColor,roughness:.95});
 const skin=new THREE.MeshStandardMaterial({color:0xc68e70,roughness:.86}),hair=new THREE.MeshStandardMaterial({color:0x241c18,roughness:1}),shoe=new THREE.MeshStandardMaterial({color:0x17191c});
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.27,.48,5,10),shirt);torso.position.y=1.12;torso.castShadow=true;g.add(torso);
 const neck=cylinder(g,.12,.12,.09,.09,skin,0,1.49,0);
 const head=sphere(g,.22,skin,0,1.72,0,.88,1.12,.88);
 sphere(g,.225,hair,0,1.84,-.015,1.02,.62,1.02);
 const eyeMat=new THREE.MeshStandardMaterial({color:0x201b18});
 sphere(g,.025,eyeMat,-.075,1.75,.19,.8,.7,.45);sphere(g,.025,eyeMat,.075,1.75,.19,.8,.7,.45);
 const armL=new THREE.Group();armL.position.set(-.3,1.34,0);g.add(armL);cylinder(armL,.42,.42,.075,.09,shirt,0,-.22,0);cylinder(armL,.38,.38,.055,.065,skin,0,-.6,.01);
 const armR=new THREE.Group();armR.position.set(.3,1.34,0);g.add(armR);cylinder(armR,.42,.42,.075,.09,shirt,0,-.22,0);cylinder(armR,.38,.38,.055,.065,skin,0,-.6,.01);
 const legL=new THREE.Group();legL.position.set(-.13,.78,0);g.add(legL);cylinder(legL,.52,.52,.105,.12,pants,0,-.25,0);sphere(legL,.12,shoe,0,-.53,.05,1,.45,1.4);
 const legR=new THREE.Group();legR.position.set(.13,.78,0);g.add(legR);cylinder(legR,.52,.52,.105,.12,pants,0,-.25,0);sphere(legR,.12,shoe,0,-.53,.05,1,.45,1.4);
 g.userData={name,armL,armR,legL,legR,torso,head,phase:Math.random()*4};return g;
}
function makeRoom(){
 scene.background=new THREE.Color(0xaab8bc);scene.fog.color.set(0xaab8bc);sun.intensity=2.2;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(18,16),mats.floor);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;worldGroup.add(floor);
 box(worldGroup,18,4,.25,mats.wall,0,2,-7.8);box(worldGroup,.25,4,16,mats.wall,-9,2,0);box(worldGroup,.25,4,16,mats.wall,9,2,0);
 box(worldGroup,18,.2,.25,mats.wall,0,4,-7.8);
 // نافذة وضوء الظهيرة
 box(worldGroup,3,1.8,.08,mats.glass,-3,2.55,-7.62);
 for(let x=-4.5;x<=-1.5;x+=1.5)box(worldGroup,.05,2,.08,mats.wood,x,2.55,-7.55);
 box(worldGroup,3,.07,.1,mats.wood,-3,2.55,-7.5);box(worldGroup,.07,1.8,.1,mats.wood,-3,2.55,-7.5);
 const sunbeam=new THREE.Mesh(new THREE.PlaneGeometry(5,4),new THREE.MeshBasicMaterial({color:0xffdf9a,transparent:true,opacity:.1,side:THREE.DoubleSide}));sunbeam.position.set(-2,2,-4.8);sunbeam.rotation.x=-.1;worldGroup.add(sunbeam);
 // تلفزيون وطاولة ويد تحكم
 box(worldGroup,3.4,1.95,.16,mats.dark,0,1.55,-6.8);box(worldGroup,3.15,1.7,.04,mats.screen,0,1.58,-6.69);
 box(worldGroup,3.8,.25,.8,mats.wood,0,.65,-6.55);box(worldGroup,.16,.7,.16,mats.wood,-1.5,.32,-6.55);box(worldGroup,.16,.7,.16,mats.wood,1.5,.32,-6.55);
 box(worldGroup,.6,.12,.42,mats.dark,.2,.84,-6.15);
 // أريكة وسرير وطاولة
 box(worldGroup,3,.55,.9,new THREE.MeshStandardMaterial({color:0x46515a}),3,.5,-1.7);box(worldGroup,3,.8,.25,new THREE.MeshStandardMaterial({color:0x39434b}),3,.95,-2.05);
 box(worldGroup,2,.25,2.7,mats.wood,-5,.55,2.2);box(worldGroup,2,.25,2.7,mats.dark,-5,.72,2.2);
 box(worldGroup,1.4,.55,.8,mats.wood,1,.3,2.2);
 const lamp=new THREE.PointLight(0xffd29a,1.1,8);lamp.position.set(1.5,2.6,2);worldGroup.add(lamp);
}
function makeHangout(){
 scene.background=new THREE.Color(0x7c888d);scene.fog.color.set(0x7c888d);sun.intensity=1.3;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(24,24),new THREE.MeshStandardMaterial({color:0x4c514f}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;worldGroup.add(floor);
 for(let i=0;i<4;i++){box(worldGroup,5,3,.25,mats.dark,(i-1.5)*5,1.5,-8);box(worldGroup,.25,3,10,mats.dark,(i-1.5)*5,1.5,-3)}
 box(worldGroup,4,.4,2,mats.wood,0,.3,1);box(worldGroup,4,.5,.2,mats.dark,0,.7,0);
 const lamp=new THREE.PointLight(0xffc77b,2,15);lamp.position.set(0,3,1);worldGroup.add(lamp);
}
function makeAbandoned(){
 scene.background=new THREE.Color(0x111a21);scene.fog=new THREE.Fog(0x111a21,4,24);sun.intensity=.25;
 const floor=new THREE.Mesh(new THREE.PlaneGeometry(26,26),new THREE.MeshStandardMaterial({color:0x20272a,roughness:1}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;worldGroup.add(floor);
 for(let i=0;i<5;i++){box(worldGroup,5,4,.25,new THREE.MeshStandardMaterial({color:0x242c30}), (i-2)*5,2,-8);box(worldGroup,.25,4,12,new THREE.MeshStandardMaterial({color:0x20282c}), (i-2)*5,2,-2)}
 for(let i=0;i<8;i++){const l=new THREE.PointLight(i%2?0x9db7c9:0x8a342b,.7,7);l.position.set((Math.random()-.5)*14,2+Math.random()*2,(Math.random()-.5)*12);worldGroup.add(l)}
 rain=new THREE.Points(new THREE.BufferGeometry(),new THREE.PointsMaterial({color:0x9bb6c7,size:.045,transparent:true,opacity:.65}));const arr=[];for(let i=0;i<450;i++)arr.push((Math.random()-.5)*22,Math.random()*10-1,(Math.random()-.5)*22);rain.geometry.setAttribute('position',new THREE.Float32BufferAttribute(arr,3));worldGroup.add(rain);
}
function buildPlace(place){
 clearGroup(worldGroup);clearGroup(actorGroup);rain=null;
 player=null;actors={};
 if(place==='abandoned')makeAbandoned();else if(place==='hangout')makeHangout();else makeRoom();
 player=makeHuman('فهد',0x304858,0x20252a,0,2.5);
 actors.friend=makeHuman('فهد الصديق',0x6c5947,0x292b31,-2.3,-.6);
 actors.khalid=makeHuman('خالد',0x465c48,0x242a30,2.8,-.9);
 actors.sarah=makeHuman('سارة',0x28618b,0x202c38,3.2,2.2);
 actors.raed=makeHuman('رائد',0x6c4140,0x26282d,-3.3,2);
 actors.ayad=makeHuman('عيّاد',0x444a68,0x252a31,-2.5,-1);
 actors.mohammed=makeHuman('محمد',0x766044,0x252a31,2.5,-1);
 Object.values(actors).forEach(a=>a.visible=false);
 if(place==='room'){actors.friend.visible=true;actors.khalid.visible=true;player.position.set(0,0,2.5)}
 if(place==='hangout'){actors.friend.visible=true;actors.khalid.visible=true;actors.raed.visible=true;player.position.set(0,0,3)}
 if(place==='abandoned'){actors.khalid.visible=true;actors.ayad.visible=true;actors.mohammed.visible=true;player.position.set(0,0,4)}
 camera.position.set(0,3.1,8);yaw=0;pitch=.22;
}
function actorAction(speaker,idx){
 Object.values(actors).forEach(a=>{a.visible=false});
 const map={'فهد الصديق':'friend','خالد':'khalid','سارة':'sarah','رائد':'raed','عيّاد':'ayad','محمد':'mohammed'};
 if(map[speaker]&&actors[map[speaker]])actors[map[speaker]].visible=true;
 if(speaker==='فهد')player.userData.armR.rotation.x=-.35;
}
function showBeat(){
 const ch=chapters[chapterIndex],b=ch.beats[beatIndex];
 $('chapter').textContent=ch.title;$('objective').textContent=ch.objective;
 $('speaker').textContent=b[0];$('line').textContent=b[1];$('choices').replaceChildren();
 $('next').hidden=false;
 actorAction(b[0],beatIndex);
 if(ch.place==='abandoned'&&rain){const p=rain.geometry.attributes.position;for(let i=1;i<p.count;i++){let y=p.getY(i)-.12;if(y<0)y=9;p.setY(i,y)}p.needsUpdate=true}
}
function addChoiceButtons(options,done){
 $('next').hidden=true;$('choices').replaceChildren();
 for(const opt of options){const btn=document.createElement('button');btn.className='choice';btn.textContent=opt[0];btn.addEventListener('click',()=>{Object.entries(opt[1]).forEach(([k,v])=>state[k]=(state[k]||0)+v);$('choices').replaceChildren();$('line').textContent='حُفظ قرارك. أثره سيظهر في الأحداث القادمة.';$('next').hidden=false;$('next').textContent='متابعة ←';waitingChoice=false;done()},{once:true});$('choices').append(btn)}
}
function finishChapter(){
 const ch=chapters[chapterIndex];
 if(ch.choices&&!waitingChoice){waitingChoice=true;addChoiceButtons(ch.choices,()=>{chapterIndex++;beatIndex=0;nextChapter()});return}
 chapterIndex++;beatIndex=0;nextChapter();
}
function nextChapter(){
 if(chapterIndex>=chapters.length){showEnding();return}
 buildPlace(chapters[chapterIndex].place);showBeat();
}
function advance(){
 if(!started||endingMode||waitingChoice)return;
 if(beatIndex<chapters[chapterIndex].beats.length-1){beatIndex++;showBeat()}
 else finishChapter();
}
function save(){try{localStorage.setItem('ssh-v3-save',JSON.stringify({chapterIndex,beatIndex,state}))}catch(e){}}
function startGame(){
 if(started)return;started=true;$('title').style.opacity='0';setTimeout(()=>$('title').style.display='none',900);$('game').style.display='block';$('stick').style.display='block';$('loading').style.display='none';buildPlace(chapters[0].place);showBeat();save();
}
$('start').addEventListener('click',startGame);
$('continue').addEventListener('click',()=>{try{const s=JSON.parse(localStorage.getItem('ssh-v3-save'));if(s){chapterIndex=Math.min(s.chapterIndex,chapters.length-1);beatIndex=s.beatIndex||0;Object.assign(state,s.state||{});}}catch(e){}startGame()});
try{if(localStorage.getItem('ssh-v3-save'))$('continue').hidden=false}catch(e){}
$('next').addEventListener('click',()=>{advance();save()});
$('sound').addEventListener('click',()=>{$('sound').textContent=$('sound').textContent==='♫'?'♪':'♫'});
$('phoneButton').addEventListener('click',()=>{$('phone').classList.toggle('open');phoneOpen=!phoneOpen;if(phoneOpen){$('messages').replaceChildren();[['خالد','لا تجون المكان.'],['رقم غير محفوظ','أنا أشوفك.'],['محمد','لا تروح لحالك.']].forEach((m,i)=>{const d=document.createElement('div');d.className='msg'+(i===1?' me':'');d.textContent=m[0]+'：'+m[1];$('messages').append(d)})}});
$('closePhone').addEventListener('click',()=>{$('phone').classList.remove('open');phoneOpen=false});
function showEnding(){
 endingMode=true;const e=endings.find(x=>x.condition(state))||endings[3];let i=0;
 function line(){const b=e.lines[i];$('speaker').textContent=b[0];$('line').textContent=b[1];$('chapter').textContent='الخاتمة · '+e.title;$('objective').textContent='';$('choices').replaceChildren();$('next').textContent=i===e.lines.length-1?'إنهاء الحكاية':'متابعة ←'}
 $('next').onclick=()=>{if(i<e.lines.length-1){i++;line()}else{ $('dialogue').innerHTML='<b style="font-size:30px;color:#e3c18c">آخر من بقي</b><p>'+e.title+'</p><p>مو كل من رحل كان خسارة، ومو كل من بقي كان صدفة.</p><p>من إعدادي — SSH</p><a href="https://www.tiktok.com/@8.i_9" target="_blank" rel="noopener" style="color:#e3c18c">حساب تيك توك</a><br><button id="restart">إعادة الحكاية</button>'; $('restart').onclick=()=>{localStorage.removeItem('ssh-v3-save');location.reload()}}};line();
}
function pointerStart(e){drag={x:e.clientX,y:e.clientY};}
function pointerMove(e){if(!drag)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag={x:e.clientX,y:e.clientY};yaw-=dx*.004;pitch=Math.max(-.05,Math.min(.7,pitch+dy*.0025))}
function pointerEnd(){drag=null}
renderer.domElement.addEventListener('pointerdown',pointerStart);window.addEventListener('pointermove',pointerMove);window.addEventListener('pointerup',pointerEnd);
const stick=$('stick'),knob=$('stickKnob');let stickId=null;
stick.addEventListener('pointerdown',e=>{stickId=e.pointerId;stick.setPointerCapture(stickId);moveStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)moveStick(e)});
function moveStick(e){const r=stick.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;let dx=e.clientX-cx,dy=e.clientY-cy;const max=35,len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max}knob.style.transform='translate('+dx+'px,'+dy+'px)';move.x=dx/max;move.y=dy/max}
function resetStick(){stickId=null;move={x:0,y:0};knob.style.transform='translate(0,0)'}
stick.addEventListener('pointerup',resetStick);stick.addEventListener('pointercancel',resetStick);
window.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='w')move.y=-1;if(e.key==='ArrowDown'||e.key==='s')move.y=1;if(e.key==='ArrowLeft'||e.key==='a')move.x=-1;if(e.key==='ArrowRight'||e.key==='d')move.x=1;if(e.key===' '){e.preventDefault();advance()}});
window.addEventListener('keyup',e=>{if(['ArrowUp','ArrowDown','w','s'].includes(e.key))move.y=0;if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))move.x=0});
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);
 if(player&&started&&!endingMode){const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));const v=forward.multiplyScalar(-move.y).add(right.multiplyScalar(move.x));if(v.lengthSq()>0){v.normalize();player.position.addScaledVector(v,dt*2.4);player.rotation.y=Math.atan2(v.x,v.z)}}
 if(player){const target=new THREE.Vector3(player.position.x+Math.sin(yaw)*5,player.position.y+2.7+pitch,player.position.z+Math.cos(yaw)*5);camera.position.lerp(target,.08);camera.lookAt(player.position.x,1.15,player.position.z)}
 const t=clock.elapsedTime;Object.values(actors).forEach(a=>{if(a.visible){a.userData.armL.rotation.x=Math.sin(t*2+a.userData.phase)*.12;a.userData.armR.rotation.x=Math.cos(t*2+a.userData.phase)*.12;a.userData.torso.rotation.z=Math.sin(t*1.2+a.userData.phase)*.015}});
 renderer.render(scene,camera);
}
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
$('loading').style.display='none';
