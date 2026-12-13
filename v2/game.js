import * as THREE from 'https://esm.sh/three@0.160.0';
const $=id=>document.getElementById(id), world=$('world'), story=window.STORY_V2;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9eb9c9);scene.fog=new THREE.Fog(0x9eb9c9,18,48);
const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(0,3.2,8.7);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;world.appendChild(renderer.domElement);
const hemisphereLamp=new THREE.HemisphereLight(0xddeeff,0x5d4938,2.1);scene.add(hemisphereLamp);const sun=new THREE.DirectionalLight(0xffe1b5,3);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.82,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const M={wall:mat(0xcbb99b),wood:mat(0x60452f),floor:mat(0x806d5b),dark:mat(0x202932,.45,.12),fabric:mat(0x58616b),skin:mat(0xc58f6c),shirt:mat(0x283d50),pants:mat(0x252a32),hair:mat(0x17191b),gold:mat(0xb38b56,.38,.25)};
function mesh(g,m,p,x,y,z){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o}
function box(p,x,y,z,w,h,d,m){return mesh(new THREE.BoxGeometry(w,h,d),m,p,x,y,z)}
const room=new THREE.Group();scene.add(room);
box(room,0,-.13,0,12,.25,12,M.floor);box(room,0,1.6,-5.9,12,3,.2,M.wall);box(room,-5.9,1.6,0,.2,3,12,M.wall);box(room,5.9,1.6,0,.2,3,12,M.wall);
// سقف مفتوح للكاميرا، نافذة وإضاءة الظهيرة
box(room,-3.1,2.05,-5.77,3.2,1.45,.035,mat(0x8fb7ca,.22,.1));box(room,-3.1,2.05,-5.72,.08,1.6,.08,M.wood);box(room,-3.1,2.05,-5.72,3.3,.08,.08,M.wood);
const sunPatch=mesh(new THREE.PlaneGeometry(4.2,3.2),new THREE.MeshBasicMaterial({color:0xe8d2a5,transparent:true,opacity:.12,side:THREE.DoubleSide}),room,-2.3,.012,-2.5);sunPatch.rotation.x=-Math.PI/2;
// مكتب وشاشة كمبيوتر جانبية
box(room,3.8,.85,-3.9,2.6,.14,1.1,M.wood);box(room,3.8,.42,-3.9,.12,.8,.12,M.wood);box(room,3.8,1.5,-4.15,1.35,1,.12,M.dark);box(room,3.8,1.5,-4.07,1.18,.82,.025,mat(0x344e60,.25));
// التلفزيون مع صورة لعبة ظاهرة على الشاشة
const tvCanvas=document.createElement('canvas');tvCanvas.width=640;tvCanvas.height=360;const cx=tvCanvas.getContext('2d');
function drawGameScreen(){const g=cx.createLinearGradient(0,0,640,360);g.addColorStop(0,'#172c40');g.addColorStop(1,'#667f83');cx.fillStyle=g;cx.fillRect(0,0,640,360);cx.fillStyle='#b8a57c';cx.fillRect(0,230,640,130);cx.fillStyle='#294b3c';for(let i=0;i<9;i++){cx.beginPath();cx.arc(60+i*75,210+(i%3)*8,38,0,7);cx.fill()}cx.fillStyle='#f2e8d1';cx.font='bold 28px sans-serif';cx.fillText('MATCH 01',24,42);cx.font='18px sans-serif';cx.fillText('PLAYER 1     PLAYER 2',24,75);cx.fillStyle='#e7c58e';cx.fillRect(270,300,100,8)}
drawGameScreen();const tvTex=new THREE.CanvasTexture(tvCanvas);tvTex.colorSpace=THREE.SRGBColorSpace;
box(room,0,1.9,-5.2,3.6,2.1,.22,M.dark);mesh(new THREE.PlaneGeometry(3.36,1.86),new THREE.MeshBasicMaterial({map:tvTex}),room,0,1.92,-5.075);
// وحدة ألعاب وطاولة
box(room,0,.38,-4.8,1.3,.5,.65,M.wood);box(room,0,.69,-4.8,.9,.12,.45,M.dark);
// كرسيان وتفاصيل قماشية
function chair(x,z){const g=new THREE.Group();g.position.set(x,0,z);room.add(g);box(g,0,.62,0,1.2,.18,1,M.fabric);box(g,0,1.15,.42,1.2,1,.16,M.fabric);for(const a of [-.48,.48])for(const b of [-.38,.38])box(g,a,.29,b,.09,.58,.09,M.wood);return g}
chair(-1.35,-1.25);chair(1.35,-1.25);
// مجسم إنسان مبني من أشكال عضوية ومفاصل، وليس جسمًا مكعّبًا
function person(name,x,z,shirt,skin,hair){const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
 const torso=new THREE.Group();torso.position.y=1.05;root.add(torso);
 mesh(new THREE.CapsuleGeometry(.34,.66,6,12),mat(shirt),torso,0,.18,0);
 mesh(new THREE.SphereGeometry(.27,20,16),mat(skin),root,0,1.92,0);
 mesh(new THREE.SphereGeometry(.275,20,12,0,Math.PI*2,0,Math.PI*.58),mat(hair),root,0,2.04,-.015);
 // أذنان وملامح بسيطة
 for(const s of [-1,1]){mesh(new THREE.SphereGeometry(.055,12,10),mat(skin),root,s*.265,1.91,0);mesh(new THREE.SphereGeometry(.025,10,8),mat(0x171717),root,s*.105,1.96,.235)}
 mesh(new THREE.BoxGeometry(.09,.025,.04),mat(0x30221c),root,0,1.86,.245);
 const arms=[];for(const s of [-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.37,1.42,0);torso.add(pivot);mesh(new THREE.CapsuleGeometry(.105,.46,4,8),mat(shirt),pivot,0,-.29,0);mesh(new THREE.SphereGeometry(.105,12,10),mat(skin),pivot,0,-.57,.015);arms.push(pivot)}
 const legs=[];for(const s of [-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.18,.8,0);root.add(pivot);mesh(new THREE.CapsuleGeometry(.14,.55,4,10),mat(0x30333a),pivot,0,-.32,.05);legs.push(pivot)}
 return {name,root,torso,arms,legs};
}
const fhed=person('فهد',-1.35,-1.1,0x344b60,0xc38b6b,0x171719),khalid=person('خالد',1.35,-1.1,0x59634c,0xa9765a,0x201a17),raed=person('رائد',-3.9,-2.4,0x665044,0xb98262,0x191817);
function sit(p){p.root.rotation.y=0;p.root.position.y=-.36;p.torso.rotation.x=-.2;p.legs[0].rotation.x=-1.12;p.legs[1].rotation.x=-1.12;p.legs[0].position.z=.24;p.legs[1].position.z=.24;p.arms[0].rotation.x=-.9;p.arms[1].rotation.x=-.9}
sit(fhed);khalid.root.visible=false;raed.root.visible=false;
// أيدي تحكم واضحة في أيدي اللاعبين
function controller(x,z){const g=new THREE.Group();g.position.set(x,1.12,z);room.add(g);mesh(new THREE.BoxGeometry(.52,.12,.22),mat(0x242a30,.4),g,0,0,0);for(const s of [-1,1])mesh(new THREE.SphereGeometry(.09,12,8),mat(0x20252a),g,s*.22,-.04,.02);mesh(new THREE.SphereGeometry(.035,10,8),mat(0xd4b16d),g,.12,.07,.02);return g}
const pad1=controller(-1.35,-1.85),pad2=controller(1.35,-1.85);
const rainGroup=new THREE.Group();scene.add(rainGroup);const drops=[];const rainGeo=new THREE.BufferGeometry(),rainPos=new Float32Array(450*3);for(let i=0;i<450;i++){rainPos[i*3]=(Math.random()-.5)*22;rainPos[i*3+1]=Math.random()*12;rainPos[i*3+2]=(Math.random()-.5)*22}rainGeo.setAttribute('position',new THREE.BufferAttribute(rainPos,3));const rain= new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xb8d6e8,size:.035,transparent:true,opacity:.7}));rain.visible=false;scene.add(rain);
let beat=0,choiceDone=false,weather='clear',soundOn=false,audio=null,camX=0,camY=0,drag=null,playing=false,gameStarted=false,introClose=true;
function sound(){if(!soundOn)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),gain=audio.createGain();o.type='sine';o.frequency.value=68;gain.gain.value=.018;o.connect(gain);gain.connect(audio.destination);o.start();o.stop(audio.currentTime+.13)}catch(e){}}
function setWeather(type){weather=type;rain.visible=type==='rain';scene.background=new THREE.Color(type==='rain'?0x465565:0x9eb9c9);scene.fog.color.copy(scene.background);sun.intensity=type==='rain'?1.15:3;hemisphereLamp.intensity=type==='rain'?1.25:2.1;$('weather').style.background=type==='rain'?'linear-gradient(#15243533,#15243511)':'transparent'}
function animateAction(action){if(action==='khalid_wave'){const call=$('remoteCall');if(call)call.classList.add('speaking')}else if(action==='khalid_play'){playing=true;fhed.arms[0].rotation.x=-1.2;fhed.arms[1].rotation.x=-1.2}else if(action==='start_match'){playing=true;fhed.arms[0].rotation.x=-1.35;fhed.arms[1].rotation.x=-1.35}}
function showBeat(){const b=story.chapters[0].beats[beat];$('speaker').textContent=b.speaker;$('line').textContent=b.text;if(b.action)animateAction(b.action);if(beat===7){$('objective').textContent='خالد وفهد يلعبان الآن — شاهد شاشة التلفزيون'}sound();$('next').textContent=beat===story.chapters[0].beats.length-1?'عرض الاختيارات':'متابعة ←'}
function next(){if(!gameStarted)return;if(beat<story.chapters[0].beats.length-1){beat++;if(beat>=2)introClose=false;showBeat()}else showChoices()}
function showChoices(){if(choiceDone)return;choiceDone=true;const panel=$('subtitle');panel.innerHTML='<div class="speaker">قرار فهد</div><p>كيف ينهي فهد الجلسة؟</p><div class="actions" id="choices"></div>';story.chapters[0].choices.forEach(c=>{const b=document.createElement('button');b.textContent=c.text;b.style.margin='4px';b.onclick=()=>{localStorage.setItem('lastOfUsV2',JSON.stringify(c.effects));$('speaker').textContent='الراوي';$('line').textContent='اختيارك سُجّل. هذه بداية النسخة الجديدة، وستُبنى الفصول التالية على أثر قراراتك.';$('objective').textContent='انتهى المشهد التأسيسي';document.querySelector('.actions').innerHTML='';sound()};$('choices').appendChild(b)})}
$('next').addEventListener('click',next);$('interact').addEventListener('click',()=>{if(!gameStarted)return;if(beat<story.chapters[0].beats.length-1)next();else showChoices()});\nwindow.startGame=function(){if(gameStarted)return;gameStarted=true;const title=$('titleScreen');if(title)title.classList.add('leaving');introClose=true;showBeat();setTimeout(()=>{if(title)title.remove()},1400)};const startButton=$('startGame');if(startButton)startButton.addEventListener('click',window.startGame);$('sound').addEventListener('click',()=>{soundOn=!soundOn;$('sound').textContent=soundOn?'♫':'♪';sound()});
renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;camX=Math.max(-1.3,Math.min(1.3,camX+(e.clientX-drag.x)*.004));camY=Math.max(-.25,Math.min(.55,camY+(e.clientY-drag.y)*.002));drag={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}addEventListener('resize',resize);
let t=0;function loop(){requestAnimationFrame(loop);t+=.016;if(playing){fhed.arms[0].rotation.x=-1.35+Math.sin(t*7.5)*.07;fhed.arms[1].rotation.x=-1.35+Math.cos(t*8)*.07}const p=rainGeo.attributes.position;for(let i=0;i<450;i++){p.array[i*3+1]-=.11;if(p.array[i*3+1]<0)p.array[i*3+1]=12}p.needsUpdate=true;if(introClose){camera.position.lerp(new THREE.Vector3(-1.35,2.05,3.1),.045);camera.lookAt(-1.35,1.92,0)}else{camera.position.x+=(camX-camera.position.x*.0)*.025;camera.position.y+=(3.2+camY-camera.position.y)*.025;camera.position.z+=(8.7-camera.position.z)*.025;camera.lookAt(0,1.1,-1.6)}renderer.render(scene,camera)}loop();
setWeather('clear');$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),800);
