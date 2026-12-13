(async()=>{
const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js');
const $=id=>document.getElementById(id), world=$('world'), chapters=window.GAME_STORY.chapters;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;world.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4d5);scene.fog=new THREE.Fog(0x9fc4d5,55,220);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,420);
const hemi=new THREE.HemisphereLight(0xe6f4ff,0x79634c,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffe1b3,3.2);sun.position.set(-28,42,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-95;sun.shadow.camera.right=95;sun.shadow.camera.top=95;sun.shadow.camera.bottom=-95;scene.add(sun);
const mat=(color,rough=.85,metal=0)=>new THREE.MeshStandardMaterial({color,roughness:rough,metalness:metal});
const mats={sand:mat(0xb9a17d),road:mat(0x55575a),wall:mat(0xd2b994),white:mat(0xe5ddc9),dark:mat(0x26313a),glass: new THREE.MeshStandardMaterial({color:0x8eb5c4,roughness:.24,metalness:.2}),green:mat(0x687c55),trunk:mat(0x59402d),gold:mat(0xb68c53,.4,.25)};
const ground=new THREE.Mesh(new THREE.PlaneGeometry(300,300),mats.sand);ground.rotation.x=-Math.PI/2;ground.receiveShadow=true;scene.add(ground);
const road=new THREE.Mesh(new THREE.PlaneGeometry(18,220),mats.road);road.rotation.x=-Math.PI/2;road.position.set(0,.012,-36);road.receiveShadow=true;scene.add(road);
for(let i=-80;i<65;i+=9){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,4),mat(0xd8d0b9));dash.position.set(0,.035,i);scene.add(dash)}
function groundPlane(w,d,x,z,color,y=.045){const p=new THREE.Mesh(new THREE.PlaneGeometry(w,d),mat(color));p.rotation.x=-Math.PI/2;p.position.set(x,y,z);p.receiveShadow=true;scene.add(p);return p}
groundPlane(3.2,220,-10.6,-36,0xb8b2a4,.025);groundPlane(3.2,220,10.6,-36,0xb8b2a4,.025);
groundPlane(3.2,82,-18,-18,0x58595a,.018);groundPlane(3.2,82,-18,-18,0xb8b2a4,.026);
groundPlane(3.2,82,18,-18,0x58595a,.018);groundPlane(3.2,82,18,-18,0xb8b2a4,.026);
for(const x of [-9.1,9.1])box(0.22,.18,220,mat(0xd5cbb4),x,.1,-36);
for(let z=-95;z<25;z+=18){for(const x of [-1,1]){const dash=new THREE.Mesh(new THREE.BoxGeometry(.16,.025,5),mat(0xe7e1d3));dash.position.set(x*4.4,.04,z);scene.add(dash)}}
function box(w,h,d,material,x,y,z,parent=scene){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}
function sphere(r,material,x,y,z,parent=scene,sx=1,sy=1,sz=1){const m=new THREE.Mesh(new THREE.SphereGeometry(r,18,14),material);m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.castShadow=true;parent.add(m);return m}
const solidAreas=[];
function building(x,z,w=9,h=5,d=8,color=0xd4c09c){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(w,h,d,mat(color),0,h/2,0,g);box(w+.3,.22,d+.3,mat(0x947b5b),0,h+.1,0,g);
 for(let xx=-w/2+1.2;xx<w/2-.5;xx+=2.7){box(1.05,1.5,.13,mats.dark,xx,1.55,d/2+.08,g);box(1.17,.08,.18,mats.gold,xx,2.36,d/2+.1,g);box(1.14,.08,.18,mat(0x826b50),xx,2.43,d/2+.1,g)}
 box(1.35,2.55,.24,mat(0x775b43),w*.23,1.28,d/2+.12,g);box(1.48,.16,.3,mat(0xe5d6bb),w*.23,2.58,d/2+.12,g);
 solidAreas.push({minX:x-w/2-.25,maxX:x+w/2+.25,minZ:z-d/2-.25,maxZ:z+d/2+.25});
 return g}
// The residential house remains beside the starting point; the old blocks are moved away from story markers.
building(-15,-10,12,6,10,0xd8c5a3);building(23,-49,11,5,10,0xcab28c);building(-30,-48,14,7,12,0xe0d1b7);building(25,-38,12,6,11,0xc6b18d);building(-14,12,9,5,8,0xd0b78e);building(15,10,10,5,9,0xe1cfad);
building(-28,-12,12,5.5,10,0xd7c9b1);building(29,-12,12,5.5,10,0xd4c3a5);building(-29,-70,13,6,12,0xc7b99e);building(28,-78,14,6,12,0xd4c09c);
// Small neighborhood garden: a clearly visible wooden park bench beside a planted patch.
const gardenPatch=new THREE.Mesh(new THREE.BoxGeometry(7,.08,6),mat(0x71805a));gardenPatch.position.set(-12,.035,-18);gardenPatch.receiveShadow=true;scene.add(gardenPatch);
const parkBench=new THREE.Group();parkBench.position.set(-12,0,-17.5);scene.add(parkBench);
for(const x of [-.82,.82]){box(.13,.48,.14,mat(0x4a3528),x,.42,0,parkBench);box(.13,.48,.14,mat(0x4a3528),x,.42,-.42,parkBench)}
for(let i=0;i<4;i++)box( .2,.09,1.95,mat(0x91643d),0,.68,-.12+i*.13,parkBench);
for(let i=0;i<3;i++)box(1.95,.12,.09,mat(0x805533),0,1.05,-.53+i*.14,parkBench);
tree(-15,-20.5);tree(-8.8,-20.5);
function tree(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const t=new THREE.Mesh(new THREE.CylinderGeometry(.22,.34,2.8,8),mats.trunk);t.position.y=1.4;t.castShadow=true;g.add(t);for(let i=0;i<4;i++){const c=sphere(1.35,mats.green,(Math.random()-.5)*1.3,2.8+i*.32,(Math.random()-.5)*1.2,g,1,1.05,1);c.castShadow=true}return g}
for(let z=-92;z<=16;z+=13){tree(-35,z);tree(35,z);}
// A rebuilt, walkable neighborhood with named landmarks and a large Memory Square.
function makeSign(x,z,label,sub='') {
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=256;const ctx=canvas.getContext('2d');
 const grad=ctx.createLinearGradient(0,0,768,256);grad.addColorStop(0,'#152838');grad.addColorStop(1,'#293e4a');
 ctx.fillStyle=grad;ctx.fillRect(0,0,768,256);ctx.strokeStyle='#dfbd85';ctx.lineWidth=9;ctx.strokeRect(12,12,744,232);
 ctx.textAlign='center';ctx.direction='rtl';ctx.fillStyle='#f4e6cf';ctx.font='bold 60px Tahoma, sans-serif';ctx.fillText(label,384,116);
 ctx.fillStyle='#d1b78f';ctx.font='28px Tahoma, sans-serif';ctx.fillText(sub,384,174);
 const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
 const board=new THREE.Group();board.position.set(x,2.15,z);scene.add(board);
 box(3.7,1.3,.16,mat(0x263238),0,0,0,board);
 const face=new THREE.Mesh(new THREE.PlaneGeometry(3.45,1.08),new THREE.MeshBasicMaterial({map:tex}));face.position.z=.09;board.add(face);
 for(const px of [-1.5,1.5])box(.12,2.2,.12,mat(0x5c5144),px,-1.1,0,board);
 return board;
}
function lamp(x,z){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const pole=new THREE.Mesh(new THREE.CylinderGeometry(.075,.11,4.1,10),mat(0x303a3e,.45,.45));pole.position.y=2.05;g.add(pole);
 const arm=box(.75,.09,.1,mat(0x303a3e,.45,.45),.32,4.0,0,g);arm.rotation.z=-.12;
 const shade=new THREE.Mesh(new THREE.SphereGeometry(.22,12,8),new THREE.MeshStandardMaterial({color:0xf6db9e,emissive:0x6e5324,emissiveIntensity:.4}));shade.position.set(.62,3.88,0);g.add(shade);return g}
function benchAt(x,z,angle=0){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=angle;scene.add(g);const wood=mat(0x835b39),iron=mat(0x31383b,.6,.35);
 for(const side of [-.72,.72]){box(.1,.52,.1,iron,side,.34,0,g);box(.1,.52,.1,iron,side,.34,-.55,g)}
 for(let i=0;i<4;i++)box(1.82,.085,.12,wood,0,.62,-.16+i*.13,g);
 for(let i=0;i<3;i++)box(1.82,.085,.12,wood,0,.93,-.56+i*.13,g);
 return g}
function createMemoriesSquare(){
 groundPlane(21,19,15,-16,0xaaa99e,.07);
 groundPlane(17,15,15,-16,0xb8b4a8,.078);
 // Border paths and tiled geometry.
 for(const x of [5.2,24.8])groundPlane(.45,18,x,-16,0x6d7775,.085);
 for(const z of [-25.1,-6.9])groundPlane(20,.45,15,z,0x6d7775,.085);
 const tileColors=[0x9b9b91,0xaead9f,0xb9b5a7];
 for(let x=7;x<24;x+=2.2)for(let z=-23.2;z<-8;z+=2.1){
  const t=box(1.95,.035,1.84,mat(tileColors[(Math.floor(x+z*2)%3+3)%3]),x,.105,z);
  t.receiveShadow=true;
 }
 // Central fountain with a low stone rim and a reflective water basin.
 const basin=new THREE.Mesh(new THREE.CylinderGeometry(1.72,1.86,.42,48),mat(0x817f75,.65));basin.position.set(15,.27,-16);basin.castShadow=true;scene.add(basin);
 solidAreas.push({minX:13.35,maxX:16.65,minZ:-17.75,maxZ:-14.25});
 const water=new THREE.Mesh(new THREE.CircleGeometry(1.48,48),new THREE.MeshStandardMaterial({color:0x6eabb5,roughness:.18,metalness:.25,transparent:true,opacity:.9}));water.rotation.x=-Math.PI/2;water.position.set(15,.5,-16);scene.add(water);
 const pillar=new THREE.Mesh(new THREE.CylinderGeometry(.24,.38,.82,20),mat(0xd1c4ac));pillar.position.set(15,.84,-16);scene.add(pillar);
 const jet=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.85,12),new THREE.MeshStandardMaterial({color:0xa8dce4,transparent:true,opacity:.65,roughness:.15}));jet.position.set(15,1.55,-16);scene.add(jet);
 for(const [x,z,a] of [[9,-11,0],[21,-11,0],[9,-21,Math.PI],[21,-21,Math.PI]])benchAt(x,z,a);
 for(const [x,z] of [[7,-8],[23,-8],[7,-24],[23,-24]])lamp(x,z);
 for(const [x,z] of [[6,-8],[24,-8],[6,-24],[24,-24]])tree(x,z);
 // A recognizable entrance and Arabic nameplate, placed directly in front of the square.
 makeSign(15,-5.8,'ساحة الذكريات','مكان يجمع الحكايات القديمة');
 // Small paved approach from the main road.
 groundPlane(9,3.4,9.5,-16,0xb0aa9d,.09);
}
createMemoriesSquare();
// A small neighborhood garden with a clear paved route and seating.
groundPlane(9,8,-12,-18,0x748362,.065);groundPlane(7.2,6.2,-12,-18,0x9a9a8e,.078);
benchAt(-12,-17.5,Math.PI/2);tree(-16.3,-20.8);tree(-8,-20.8);lamp(-8,-14.4);
// Youth gathering corner near the console/gaming meeting point.
groundPlane(13,10,5,-22,0x9b9b90,.065);groundPlane(11,8,5,-22,0xbab6aa,.08);
const shelter=new THREE.Group();shelter.position.set(5,0,-22);scene.add(shelter);
for(const x of [-4.1,4.1])for(const z of [-2.8,2.8])box(.18,2.5,.18,mat(0x5c4735),x,1.25,z,shelter);
for(let i=0;i<7;i++)box(1.25,.12,.18,mat(0x795638),0,2.55,-3+i,shelter);
benchAt(2.4,-24.1,0);benchAt(7.5,-24.1,0);lamp(10,-22);
makeSign(5,-16.6,'مجلس الحي','مكان تجمع الأصدقاء');
// An alley with low walls, lights and paving; the confrontation waypoint is not inside a building.
groundPlane(7,28,-20,-37,0x77736c,.06);
for(const z of [-47,-42,-37,-32,-27]){box(.22,2.3,.3,mat(0x9b8b76),-23.5,1.15,z);box(.22,2.3,.3,mat(0x9b8b76),-16.5,1.15,z)}
for(const z of [-44,-35,-29])lamp(-23,z);
makeSign(-20,-23,'ممر الحي','الطريق القديم');
// The abandoned house sits at the far end of the northern road with a visible entrance.
building(0,-78,15,6.2,13,0x77766e);
groundPlane(15,14,0,-78,0x79776e,.04);
const brokenDoor=box(1.55,2.65,.18,mat(0x292a2b),0,1.32,-71.35);
for(const x of [-4.3,4.3]){box(.12,3,.12,mat(0x4e4a43),x,1.5,-70.9);box(.8,.12,.12,mat(0x4e4a43),x,2.95,-70.9)}
makeSign(9,-68.4,'المبنى القديم','لا تقترب بعد حلول الليل');
for(let i=0;i<9;i++){const pebble=sphere(.16+i*.006,mat(0x77746d),-5+i*1.2,.11,-63+(i%3)*.8,scene,1,.35,.7)}
// Curbs, palms and additional houses make the main road feel like a lived-in neighborhood.
for(const z of [-4,-18,-32,-46,-60]){for(const side of [-1,1]){tree(side*29,z);lamp(side*11.8,z)}}
for(const x of [-32,32])for(const z of [-27,-59])building(x,z,7,4.8,8,0xc6b99f);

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
const npc3=human('رائد',0xbd896f,0x181518,0x17283b,0x292d34,'swept','jacket');npc3.position.set(-20,0,-42);scene.add(npc3);
const npc4=human('نادر',0xb98a70,0x171416,0x343437,0x1b1d20,'messy','tee',{headphones:true});npc4.position.set(.8,0,-69.5);scene.add(npc4);
const castNpcs=[npc1,npc2,npc3,npc4];
function car(){const g=new THREE.Group();g.position.set(5,0,3);scene.add(g);box(2.5,.72,4.5,mat(0x343c45,.45,.25),0,.72,0,g);box(2.05,.78,2.15,mats.glass,0,1.37,-.25,g);for(const x of [-1.25,1.25])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.2,18),mat(0x17191b));w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}return g}car();
function marker(x,z,color=0xe4bc7e){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.045,8,32),mat(color,.45,.2));ring.rotation.x=Math.PI/2;ring.position.y=.08;g.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.3,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.35}));beam.position.y=.75;g.add(beam);return g}
const letterProp=new THREE.Group();letterProp.position.set(-10.4,.16,-4.35);letterProp.rotation.x=-.12;scene.add(letterProp);const paper=new THREE.Mesh(new THREE.BoxGeometry(.48,.025,.34),mat(0xe6dcc4));paper.castShadow=true;letterProp.add(paper);const ink=new THREE.Mesh(new THREE.BoxGeometry(.22,.006,.012),mat(0x423a32));ink.position.set(0,.017,0);letterProp.add(ink);
const zones=[{id:'car',x:5,z:3,m:marker(5,3)},{id:'phone',x:5,z:3,m:marker(5,3)},{id:'memory',x:-6,z:-28,m:marker(-6,-28)},{id:'bench',x:-12,z:-17.5,m:marker(-12,-17.5)},{id:'bench2',x:-12,z:-17.5,m:marker(-12,-17.5)},{id:'door',x:-12,z:-4.35,m:marker(-12,-4.35)},{id:'gather',x:5,z:-22,m:marker(5,-22)},{id:'memories',x:15,z:-16,m:marker(15,-16)},{id:'alley',x:-20,z:-34,m:marker(-20,-34)},{id:'confront',x:-20,z:-42,m:marker(-20,-42)},{id:'khalid',x:5,z:-22,m:marker(5,-22)},{id:'letter',x:-10.4,z:-4.35,m:marker(-10.4,-4.35)},{id:'road',x:0,z:-55,m:marker(0,-55)},{id:'inside',x:0,z:-67,m:marker(0,-67)},{id:'around',x:3,z:-70,m:marker(3,-70)},];
let chapterIndex=0,step=0,dialogOpen=false,branch={},near=null,lookYaw=0,lookPitch=.16,moveX=0,moveY=0,keys={},velocity=new THREE.Vector3(),last=performance.now(),touchLook=null,joyPointer=null,progress=load();
function load(){try{return JSON.parse(localStorage.getItem('akhir3dSave')||'null')||{chapter:0,branch:{}}}catch(e){return {chapter:0,branch:{}}}}
chapterIndex=progress.version===2?Math.min(progress.chapter||0,chapters.length-1):0;branch=progress.version===2&&progress.decisions&&typeof progress.decisions==='object'?progress.decisions:{};
function save(){try{localStorage.setItem('akhir3dSave',JSON.stringify({version:2,chapter:chapterIndex,decisions:branch}))}catch(e){}}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function activeZone(){const c=chapters[chapterIndex];return c.zone?zones.find(z=>z.id===c.zone)||null:null}
function blockedAt(x,z){
 if(x < -40 || x > 40 || z < -96 || z > 25)return true;
 return solidAreas.some(a=>x>a.minX-.55&&x<a.maxX+.55&&z>a.minZ-.55&&z<a.maxZ+.55);
}function setObjective(){const c=chapters[chapterIndex];$('chapter').textContent=c.name;$('clock').textContent=c.time;$('objective').textContent=c.objective||'انتهى الفصل';const target=activeZone();zones.forEach(z=>z.m.visible=!!target&&z===target)}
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
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!dialogOpen){let f=-moveY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=moveX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}const forward=new THREE.Vector3(-Math.sin(lookYaw),0,-Math.cos(lookYaw)),right=new THREE.Vector3(Math.cos(lookYaw),0,-Math.sin(lookYaw));const dir=forward.multiplyScalar(f).add(right.multiplyScalar(s));const moving=dir.lengthSq()>.001;const speed=4.15;const dx=dir.x*dt*speed,dz=dir.z*dt*speed;const nextX=player.position.x+dx,nextZ=player.position.z+dz;
 if(!blockedAt(nextX,player.position.z))player.position.x=nextX;
 if(!blockedAt(player.position.x,nextZ))player.position.z=nextZ;
 if(moving){
  const stride=now*.0125;player.rotation.y=THREE.MathUtils.lerp(player.rotation.y,Math.atan2(-dir.x,-dir.z),Math.min(1,dt*10));
  player.position.y=Math.abs(Math.sin(stride))*0.045;
  player.userData.torso.rotation.z=THREE.MathUtils.lerp(player.userData.torso.rotation.z,-s*.07,Math.min(1,dt*7));
  player.userData.limbs.forEach((l,i)=>{const swing=Math.sin(stride+i*Math.PI);l.arm.rotation.x=swing*.42;l.leg.rotation.x=-swing*.58;if(l.forearm)l.forearm.rotation.x=swing*.12});
 }else{
  player.position.y=THREE.MathUtils.damp(player.position.y,0,8,dt);
  player.userData.torso.rotation.z=THREE.MathUtils.damp(player.userData.torso.rotation.z,0,7,dt);
  player.userData.limbs.forEach(l=>{l.arm.rotation.x=THREE.MathUtils.damp(l.arm.rotation.x,0,8,dt);l.leg.rotation.x=THREE.MathUtils.damp(l.leg.rotation.x,0,8,dt);if(l.forearm)l.forearm.rotation.x=THREE.MathUtils.damp(l.forearm.rotation.x,0,8,dt)});
 }}
const behind=new THREE.Vector3(Math.sin(lookYaw)*7.8,3.85+lookPitch*2,Math.cos(lookYaw)*7.8);const target=player.position.clone().add(new THREE.Vector3(0,1.6,0));camera.position.lerp(target.clone().add(behind),Math.min(1,dt*6.5));camera.lookAt(target.clone().add(new THREE.Vector3(-Math.sin(lookYaw)*2,lookPitch*3,-Math.cos(lookYaw)*2)));
const region=player.position.x>5&&player.position.x<26&&player.position.z< -7&&player.position.z> -26?'ساحة الذكريات':player.position.x< -15&&player.position.z< -26&&player.position.z> -51?'ممر الحي':player.position.z< -60?'المبنى القديم':player.position.z< -5?'الحي السكني':'الشارع الرئيسي';$('locationName').textContent=region;const zoneTarget=activeZone();near=null;const distanceToTarget=zoneTarget?Math.hypot(player.position.x-zoneTarget.x,player.position.z-zoneTarget.z):Infinity;if(distanceToTarget<3.4)near=zoneTarget;if(near&&!dialogOpen){$('prompt').classList.remove('hidden');$('actionBtn').classList.remove('hidden')}else{$('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden')}
if(zoneTarget&&near===zoneTarget)$('prompt').textContent='اضغط تفاعل لبدء المشهد';else $('prompt').textContent='اقترب من العلامة الذهبية'
castNpcs.forEach((npc,i)=>{const phase=now*.0011+npc.userData.idlePhase;npc.position.y=Math.sin(phase)*.008;npc.rotation.y=Math.sin(phase*.55+i)*.035;npc.userData.torso.scale.y=1+Math.sin(phase*1.4)*.012;npc.userData.limbs.forEach((limb,j)=>{limb.arm.rotation.x=Math.sin(phase*.7+j)*.035;limb.leg.rotation.x=Math.sin(phase*.6+j)*.012})});if(!dialogOpen&&moveX===0&&moveY===0){player.userData.torso.scale.y=1+Math.sin(now*.002)*.008}else if(moveX!==0||moveY!==0){player.userData.torso.scale.y=1+Math.sin(now*.018)*.016}renderer.render(scene,camera)}
setObjective();if(chapters[chapterIndex].ending)startScene();requestAnimationFrame(animate);$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),800);
})().catch(error=>{console.error('Game startup failed:',error);const loading=document.getElementById('loading');if(loading){loading.style.opacity='1';loading.innerHTML='<div class="loader-mark">!</div><div>تعذّر تشغيل اللعبة</div><small style="max-width:280px;text-align:center;line-height:1.8">تأكد من اتصال الإنترنت، ثم حدّث الصفحة. إذا استمرت المشكلة جرّب فتحها في Safari.</small><code id="startup-error" style="display:block;max-width:280px;overflow-wrap:anywhere;direction:ltr;text-align:left;font-size:10px;opacity:.75;margin-top:8px"></code><button onclick="location.reload()" style="margin-top:14px;padding:10px 22px;border:0;border-radius:8px;background:#e9c58c;color:#171717;font:inherit">إعادة المحاولة</button>';const detail=document.getElementById('startup-error');if(detail)detail.textContent=String(error&&error.message||error).slice(0,220)}});