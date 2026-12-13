(async()=>{
const [THREE,{GLTFLoader}]=await Promise.all([import('https://esm.sh/three@0.160.0'),import('https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js')]);
const $=id=>document.getElementById(id), world=$('world'), chapters=window.GAME_STORY.chapters;
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;world.appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9fc4d5);scene.fog=new THREE.Fog(0x9fc4d5,55,220);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,420);
const hemisphereLamp=new THREE.HemisphereLight(0xe6f4ff,0x79634c,2.1);scene.add(hemisphereLamp);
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
const solidAreas=[],buildingInstances=[];
function building(x,z,w=9,h=5,d=8,color=0xd4c09c){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);box(w,h,d,mat(color),0,h/2,0,g);box(w+.3,.22,d+.3,mat(0x947b5b),0,h+.1,0,g);
 for(let xx=-w/2+1.2;xx<w/2-.5;xx+=2.7){box(1.05,1.5,.13,mats.dark,xx,1.55,d/2+.08,g);box(1.17,.08,.18,mats.gold,xx,2.36,d/2+.1,g);box(1.14,.08,.18,mat(0x826b50),xx,2.43,d/2+.1,g)}
 box(1.35,2.55,.24,mat(0x775b43),w*.23,1.28,d/2+.12,g);box(1.48,.16,.3,mat(0xe5d6bb),w*.23,2.58,d/2+.12,g);
 solidAreas.push({minX:x-w/2-.25,maxX:x+w/2+.25,minZ:z-d/2-.25,maxZ:z+d/2+.25});
 buildingInstances.push({group:g,x,z,w,h,d});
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
// Fhed's starting bedroom: open-roof interior so the third-person camera stays inside.
groundPlane(14,17,0,7.5,0x62564a,.085);
groundPlane(8.2,7,0,6.6,0x827768,.105);
const roomWall=mat(0xc9b99e),roomTrim=mat(0x735f49),roomWood=mat(0x604735),roomDark=mat(0x20262c,.5,.15);
box(14,3.2,.3,roomWall,0,1.6,16);
box(.3,3.2,17,roomWall,-7,1.6,7.5);box(.3,3.2,17,roomWall,7,1.6,7.5);
box(5.7,3.2,.3,roomWall,-4.15,1.6,-1);box(5.7,3.2,.3,roomWall,4.15,1.6,-1);
box(2.6,.42,.3,roomWall,0,3.0,-1);
for(const side of [-1,1]){box(.14,3.2,.16,roomTrim,side*1.36,1.6,-.82);box(.14,3.2,.16,roomTrim,side*1.36,1.6,-.82)}
box(2.4,.13,.18,roomTrim,0,2.95,-.82);
// Bed, bedside table and a lived-in desk.
box(2.75,.36,4.1,roomWood,-3.7,.38,10.2);box(2.55,.2,3.65,mat(0x9a9a91),-3.7,.66,10.15);
box(2.45,.25,1.05,mat(0xddd4c4),-3.7,.83,8.72);
box(.72,.82,.68,roomWood,-5.55,.42,11.2);box(.8,.08,.74,roomTrim,-5.55,.87,11.2);
box(3.35,.14,1.2,roomWood,3.35,.93,12.25);
for(const x of [2.05,4.65])for(const z of [11.85,12.65])box(.13,.9,.13,roomTrim,x,.46,z);
box(1.55,1.05,.12,roomDark,3.35,1.58,12.62);box(1.39,.86,.035,mat(0x426579,.28,.18),3.35,1.6,12.54);
box(.9,.48,.62,roomDark,5.35,.28,12.2);
box(.85,.14,.72,roomWood,3.35,.6,10.6);box(.12,.6,.12,roomTrim,3.35,.32,10.6);
box(.58,.12,.55,roomWood,3.35,.76,10.6);
for(const x of [2.2,4.5])box(.13,.95,.13,roomTrim,x,.46,10.6);
box(.8,.12,.75,mat(0x302f30),3.35,.54,10.6);
box(1.2,.12,.55,mat(0x3b3530),3.35,1.03,11.55);
box(.22,.03,.22,mat(0xb28a54),2.05,1.1,12.15);
const roomWindow=box(2.5,1.25,.12,mats.glass,-6.78,2.05,6.5);roomWindow.rotation.y=Math.PI/2;
box(.12,1.45,.16,roomTrim,-6.7,2.05,6.5);box(.12,1.45,.16,roomTrim,-6.7,2.05,6.5);
box(2.5,.08,.18,roomTrim,-6.68,2.72,6.5);box(2.5,.08,.18,roomTrim,-6.68,1.38,6.5);
box(.18,2.0,.18,roomTrim,0,2.0,15.72);
solidAreas.push(
 {minX:-7.35,maxX:-6.65,minZ:-1.4,maxZ:16.5},
 {minX:6.65,maxX:7.35,minZ:-1.4,maxZ:16.5},
 {minX:-7.2,maxX:7.2,minZ:15.85,maxZ:16.55},
 {minX:-7.2,maxX:-1.35,minZ:-1.4,maxZ:-.55},
 {minX:1.35,maxX:7.2,minZ:-1.4,maxZ:-.55}
);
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
// Abandoned building: an enterable, roof-open interior stage with a real doorway.
const ruinFloor=groundPlane(15,13,0,-78.5,0x6e6b63,.05);
const ruinWall=mat(0x77736b,.96),ruinTrim=mat(0x393a38,.85),ruinWood=mat(0x4b382c,.9);
box(6.1,3.25,.34,ruinWall,-4.55,1.625,-72.05);box(6.1,3.25,.34,ruinWall,4.55,1.625,-72.05);
box(15,.34,.34,ruinWall,0,1.62,-85);
box(.34,3.25,13,ruinWall,-7.5,1.625,-78.5);box(.34,3.25,13,ruinWall,7.5,1.625,-78.5);
box(2.7,.26,.34,ruinWall,0,3.14,-72.05);
for(const x of [-7.5,7.5])box(.48,.25,13,ruinTrim,x,3.28,-78.5);
for(const z of [-74,-79,-84])box(15,.12,.13,ruinTrim,0,3.35,z);
for(const side of [-1,1]){box(.12,2.65,.12,ruinTrim,side*1.18,1.32,-72.05);box(.12,2.65,.12,ruinTrim,side*1.18,1.32,-72.05)}
const brokenDoor=box(1.95,2.55,.12,ruinWood,-.92,1.25,-72.0);brokenDoor.rotation.y=-.85;
box(.75,.1,.1,ruinTrim,1.35,2.82,-72.05);
for(let i=0;i<7;i++){const beam=box(.18,.18,4.2,ruinWood,-5.4+i*1.8,3.08,-79.6);beam.rotation.z=(i%2?-.04:.04)}
// A battered table, chair, cabinet and covered mirror anchor the interior.
const table= new THREE.Group();table.position.set(-2,0,-79);scene.add(table);
box(1.65,.12,.86,ruinWood,0,.92,0,table);
for(const x of [-.68,.68])for(const z of [-.32,.32])box(.12,.9,.12,ruinTrim,x,.45,z,table);
const chair=new THREE.Group();chair.position.set(1.7,0,-78.2);scene.add(chair);
box(.68,.12,.65,ruinWood,0,.55,0,chair);box(.68,.82,.12,ruinWood,0,1.0,-.27,chair);
for(const x of [-.25,.25])box(.1,.55,.1,ruinTrim,x,.28,.2,chair);
const cabinet=new THREE.Group();cabinet.position.set(4.8,0,-83.9);scene.add(cabinet);
box(1.45,1.6,.48,ruinWood,0,.8,0,cabinet);box(1.2,.05,.06,ruinTrim,0,1.15,.26,cabinet);
const mirrorFrame=box(1.5,2.45,.16,ruinTrim,4.2,1.55,-84.58);const mirrorSurface=box(1.25,2.2,.025,mat(0x29363b,.18,.5),4.2,1.55,-84.47);
for(let i=0;i<12;i++){const debris=box(.22,.035,.15,mat(i%2?0x5a5751:0x8c8271),-6+(i%4)*.7,.09,-74-Math.floor(i/4)*2.4);debris.rotation.y=i*.7}
for(const [x,z] of [[-5,-74],[5,-74],[-5,-83],[5,-83]])lamp(x,z);
// Colliders are split around the doorway so the player can actually enter.
solidAreas.push(
 {minX:-7.8,maxX:-1.25,minZ:-72.35,maxZ:-71.7},
 {minX:1.25,maxX:7.8,minZ:-72.35,maxZ:-71.7},
 {minX:-7.8,maxX:-7.2,minZ:-85.4,maxZ:-71.7},
 {minX:7.2,maxX:7.8,minZ:-85.4,maxZ:-71.7},
 {minX:-7.8,maxX:7.8,minZ:-85.4,maxZ:-84.7}
);
makeSign(9,-68.4,'المبنى القديم','المدخل من الجهة الجنوبية');
for(let i=0;i<9;i++){const pebble=sphere(.16+i*.006,mat(0x77746d),-5+i*1.2,.11,-63+(i%3)*.8,scene,1,.35,.7)}
// Curbs, palms and additional houses make the main road feel like a lived-in neighborhood.
for(const z of [-4,-18,-32,-46,-60]){for(const side of [-1,1]){tree(side*29,z);lamp(side*11.8,z)}}
for(const x of [-32,32])for(const z of [-27,-59])building(x,z,7,4.8,8,0xc6b99f);
async function loadRealArchitecture(){
 const loader=new GLTFLoader();
 const assets=[
  {url:'https://cdn.mint.gg/owned-artifacts/e9602c4126ce376e39e91b8f5569c5d2a62cc2267beabc9c7a965d424a888d94',index:0,height:7.5,rotation:0},
  {url:'https://cdn.mint.gg/owned-artifacts/082ebafd254085198852f3e48d4e4f93242bbf6114db5b77748a03691e5a6562',index:1,height:7.2,rotation:Math.PI*.5},
  {url:'https://cdn.mint.gg/owned-artifacts/e9602c4126ce376e39e91b8f5569c5d2a62cc2267beabc9c7a965d424a888d94',index:5,height:7.0,rotation:-Math.PI*.5}
 ];
 const results=await Promise.allSettled(assets.map(async a=>{
  const data=await loader.loadAsync(a.url);
  const model=data.scene;
  model.updateMatrixWorld(true);
  const bounds=new THREE.Box3().setFromObject(model);
  const size=bounds.getSize(new THREE.Vector3());
  const scale=a.height/Math.max(size.y,.1);
  model.scale.setScalar(scale);
  model.position.set(buildingInstances[a.index].x,0,buildingInstances[a.index].z);
  model.rotation.y=a.rotation;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;if(o.material){o.material.side=THREE.FrontSide}}});
  scene.add(model);
  buildingInstances[a.index].group.visible=false;
  return {index:a.index,height:a.height};
 }));
 results.forEach((r,i)=>{if(r.status==='rejected')console.warn('Real architecture asset unavailable; procedural fallback retained',i,r.reason)});
}
loadRealArchitecture().catch(e=>console.warn('External 3D architecture skipped',e));

function human(name,skin,hair,shirt,pants,style='messy',outfit='tee',extras={}){
 const g=new THREE.Group();
 const ages={'فهد':17,'خالد':16,'سارة':16,'رائد':17,'نادر':16};
 const profiles={
  'فهد':{head:[.96,1.06,.92],height:1.00,build:1.00,hair:'messy'},
  'خالد':{head:[1.04,1.02,.92],height:1.035,build:1.08,hair:'curly'},
  'سارة':{head:[.91,1.08,.91],height:.97,build:.94,hair:'long'},
  'رائد':{head:[1.00,1.10,.86],height:1.015,build:.96,hair:'swept'},
  'نادر':{head:[.92,1.12,.89],height:1.045,build:.91,hair:'short'}
 };
 const profile=profiles[name]||profiles['فهد'];
 g.userData.name=name;g.userData.age=ages[name]||16;
 const sk=mat(skin,.78),hm=mat(hair,.82),cl=mat(shirt,.82),tr=mat(pants,.9),shoe=mat(0x242526,.9),eye=mat(0x171311,.25),sclera=mat(0xe9e4dc,.45),brow=mat(hair,.9);
 const torso=new THREE.Mesh(new THREE.CapsuleGeometry(.34*profile.build,.58,8,16),cl);
 torso.position.y=1.28;torso.scale.x=1.0;torso.castShadow=true;torso.receiveShadow=true;g.add(torso);
 const neck=new THREE.Mesh(new THREE.CylinderGeometry(.115,.145,.2,16),sk);neck.position.y=1.72;g.add(neck);
 const waist=box(.42*profile.build,.22,.29,tr,0,.88,0,g);
 const headPivot=new THREE.Group();headPivot.position.set(0,1.79,0);g.add(headPivot);
 const face=sphere(.285,sk,0,.22,.015,headPivot,profile.head[0],profile.head[1],profile.head[2]);
 const brows=[],eyes=[];
 for(const side of [-1,1]){
  sphere(.071,sk,side*.268,.19,.005,headPivot,.78,1,.65);
  sphere(.049,sk,side*.12,.08,.205,headPivot,1,.72,.58);
  sphere(.052,sclera,side*.105,.255,.246,headPivot,1.12,.88,.52);
  const pupil=sphere(.024,eye,side*.105,.255,.272,headPivot,.86,.9,.55);eyes.push(pupil);
  const browMesh=box(.125,.026,.025,brow,side*.105,.335,.242,headPivot);browMesh.rotation.z=side*.06;brows.push(browMesh);
 }
 const nose=new THREE.Mesh(new THREE.ConeGeometry(.042,.14,10),sk);nose.rotation.x=Math.PI/2;nose.position.set(0,.17,.292);headPivot.add(nose);
 const mouth=box(.105,.018,.018,mat(0x754d4b,.7),0,.055,.264,headPivot);
 sphere(.292,hm,0,.43,-.018,headPivot,1,.53,.95);
 if(profile.hair==='long'){
  sphere(.13,hm,-.245,.12,-.01,headPivot,.78,1.7,.88);
  sphere(.13,hm,.245,.12,-.01,headPivot,.78,1.7,.88);
  sphere(.24,hm,0,.5,-.04,headPivot,1,.58,.94);
 }else if(profile.hair==='swept'){
  sphere(.18,hm,-.16,.48,.11,headPivot,1.1,.48,.92);
  sphere(.16,hm,.11,.5,.10,headPivot,1,.46,.9);
  sphere(.23,hm,0,.4,-.12,headPivot,1,.40,.9);
 }else if(profile.hair==='curly'){
  for(let i=0;i<17;i++){const a=i*2.399,r=.12+(i%4)*.038;sphere(.09+(i%3)*.012,hm,Math.cos(a)*r,.48+(i%4)*.025,.02+Math.sin(a)*r,headPivot,1,.92,1)}
  sphere(.22,hm,0,.39,-.12,headPivot,1,.4,.9);
 }else{
  sphere(.28,hm,0,.43,-.01,headPivot,1,.45,.95);
  sphere(.17,hm,.14,.49,.06,headPivot,1,.5,.88);
 }
 // Face-specific details stop the cast from reading as the same mannequin with new colors.
 if(name==='رائد'){sphere(.13,hm,0,.105,-.19,headPivot,1.0,.42,.55)}
 if(name==='نادر'){sphere(.10,hm,0,.12,-.19,headPivot,.9,.5,.55)}
 if(name==='خالد'){sphere(.12,hm,0,.11,-.19,headPivot,1.2,.45,.55)}
 const limbs=[];
 for(const side of [-1,1]){
  const shoulder=new THREE.Group();shoulder.position.set(side*.42*profile.build,1.48,0);g.add(shoulder);
  const upper=new THREE.Mesh(new THREE.CapsuleGeometry(.105,.40,6,12),cl);upper.position.y=-.24;upper.castShadow=true;shoulder.add(upper);
  const elbow=new THREE.Group();elbow.position.y=-.45;shoulder.add(elbow);
  const forearm=new THREE.Mesh(new THREE.CapsuleGeometry(.082,.34,5,10),sk);forearm.position.y=-.19;forearm.castShadow=true;elbow.add(forearm);
  const hand=sphere(.078,sk,0,-.39,.025,elbow,.92,1,.85);
  const hip=new THREE.Group();hip.position.set(side*.17,.82,0);g.add(hip);
  const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.12,.52,6,12),tr);leg.position.y=-.31;leg.castShadow=true;hip.add(leg);
  const foot=box(.235,.12,.37,shoe,0,-.64,.11,hip);
  limbs.push({arm:shoulder,forearm:elbow,leg:hip,side});
 }
 if(outfit==='hoodie'){
  sphere(.25,cl,0,1.72,-.17,g,1,.65,.58);box(.40,.15,.035,mat(0x27292c),0,1.16,.31,g);
  for(const x of [-.07,.07]){const cord=new THREE.Mesh(new THREE.CylinderGeometry(.008,.008,.22,6),mat(0xb9b2a7));cord.position.set(x,1.58,.31);g.add(cord)}
 }else if(outfit==='jacket'){
  for(const side of [-1,1]){const panel=box(.17,.58,.09,cl,side*.17,1.36,.31,g);panel.rotation.z=side*-.035}
  box(.025,.5,.025,mat(0xc5c7c7),0,1.34,.365,g);
 }else if(outfit==='sweater'){
  const collar=new THREE.Mesh(new THREE.TorusGeometry(.13,.025,8,24),mat(0xe8e1d8));collar.position.set(0,1.72,.01);collar.rotation.x=Math.PI/2;g.add(collar);
 }
 if(name==='سارة'){
  const skirt=new THREE.Mesh(new THREE.CylinderGeometry(.29,.43,.72,24,1,false),cl);skirt.position.y=.77;skirt.castShadow=true;skirt.receiveShadow=true;g.add(skirt);
  box(.56,.055,.035,mat(0x15171a),0,1.12,.25,g);
 }
 if(extras.backpack){box(.47,.60,.20,mat(0x292c31),0,1.32,-.27,g);for(const side of [-1,1]){const strap=box(.065,.58,.065,mat(0x3a3b3d),side*.27,1.35,.23,g);strap.rotation.z=side*.12}}
 if(extras.headphones){const band=new THREE.Mesh(new THREE.TorusGeometry(.235,.035,10,32,Math.PI),mat(0x111315));band.position.set(0,1.83,-.005);band.rotation.z=Math.PI;g.add(band);for(const side of [-1,1]){const cup=new THREE.Mesh(new THREE.CylinderGeometry(.085,.085,.055,18),mat(0x101214));cup.rotation.z=Math.PI/2;cup.position.set(side*.25,1.78,.015);g.add(cup)}}
 g.userData.limbs=limbs;g.userData.torso=torso;g.userData.head=headPivot;g.userData.mouth=mouth;g.userData.brows=brows;g.userData.eyes=eyes;g.userData.idlePhase=Math.random()*Math.PI*2;g.userData.baseHeight=profile.height;g.userData.expression='neutral';g.userData.speaking=false;
 g.scale.set(.94,profile.height*.94,.94);
 return g;
}
const player=human('فهد',0xc18a70,0x171416,0x17191d,0x26282b,'messy','hoodie');player.position.set(0,0,5);scene.add(player);const phoneDevice=box(.18,.29,.035,mat(0x10151b,.35,.25),.27,1.03,.34,player);phoneDevice.visible=false;const phoneGlass=box(.15,.245,.009,mat(0x9db9c8,.2,.2),.27,1.03,.363,player);phoneGlass.visible=false;
const npc1=human('خالد',0xc18a71,0x171416,0xe8e3d8,0xb7a27f,'curly','tee',{backpack:true});npc1.position.set(5,0,-22);scene.add(npc1);
const npc2=human('سارة',0xe1ac91,0x241916,0x1d1d20,0x2d2d32,'long','sweater');npc2.position.set(-6,0,-28);scene.add(npc2);
const npc3=human('رائد',0xbd896f,0x181518,0x17283b,0x292d34,'swept','jacket');npc3.position.set(-20,0,-42);scene.add(npc3);
const npc4=human('نادر',0xb98a70,0x171416,0x343437,0x1b1d20,'messy','tee',{headphones:true});npc4.position.set(.8,0,-78);scene.add(npc4);
const castNpcs=[npc1,npc2,npc3,npc4];

// Escalating psychological horror: the watcher, distorted ambience and N manifestations.
const horrorFX={watcher:null,next:0,until:0,flash:0,lastChapter:-1,audio:null,baseHemisphere:hemisphereLamp.intensity,baseSun:sun.intensity};
const horrorOverlay=document.createElement('div');horrorOverlay.id='horrorOverlay';horrorOverlay.innerHTML='<div class="horror-vignette"></div><div class="horror-grain"></div><div class="horror-whisper" id="horrorWhisper">لا تلتفت</div><div class="horror-mark">N</div>';document.body.appendChild(horrorOverlay);
const horrorStyle=document.createElement('style');horrorStyle.textContent=`
#horrorOverlay{position:fixed;inset:0;z-index:6;pointer-events:none;opacity:0;transition:opacity .7s;overflow:hidden}#horrorOverlay.on{opacity:1}
.horror-vignette{position:absolute;inset:0;background:radial-gradient(ellipse,transparent 28%,#0004 68%,#000d 100%);opacity:.7}
.horror-grain{position:absolute;inset:-30%;opacity:0;background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.45'/%3E%3C/svg%3E")}
#horrorOverlay.disturb .horror-grain{opacity:.2;animation:horrorNoise .15s steps(2) infinite}
.horror-whisper{position:absolute;top:36%;left:50%;transform:translate(-50%,12px);font:700 14px Tahoma;color:#eee;letter-spacing:5px;text-shadow:0 0 20px #a00;opacity:0;transition:.2s;white-space:nowrap}
#horrorOverlay.whisper .horror-whisper{opacity:.95;transform:translate(-50%,0)}
.horror-mark{position:absolute;top:43%;left:50%;transform:translate(-50%,-50%) scale(.7);font:900 clamp(110px,30vw,260px) Georgia;color:#a41420;text-shadow:0 0 28px #900,0 0 90px #500;opacity:0;transition:.15s}
#horrorOverlay.mark .horror-mark{opacity:.8;transform:translate(-50%,-50%) scale(1)}
#horrorOverlay.pulse .horror-vignette{background:radial-gradient(ellipse,transparent 5%,#0005 45%,#000f 100%);opacity:1}
@keyframes horrorNoise{0%{transform:translate(0)}25%{transform:translate(2%,-1%)}50%{transform:translate(-1%,2%)}75%{transform:translate(1%,1%)}100%{transform:translate(-2%,-1%)}}
`;document.head.appendChild(horrorStyle);
function makeWatcher(){const g=new THREE.Group(),black=new THREE.MeshBasicMaterial({color:0x020305}),red=new THREE.MeshBasicMaterial({color:0x8b1018});const body=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.92,5,8),black);body.position.y=1.25;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.29,12,10),black);head.position.y=2.08;g.add(head);for(const x of [-.105,.105]){const eye=new THREE.Mesh(new THREE.SphereGeometry(.035,8,6),red);eye.position.set(x,2.12,.255);g.add(eye)}for(const side of [-1,1]){const arm=new THREE.Mesh(new THREE.CapsuleGeometry(.095,.86,4,6),black);arm.position.set(side*.43,1.23,0);arm.rotation.z=side*-.13;g.add(arm);const leg=new THREE.Mesh(new THREE.CapsuleGeometry(.13,.72,4,6),black);leg.position.set(side*.16,.43,0);g.add(leg)}g.scale.set(1.05,1.12,1.05);g.visible=false;scene.add(g);return g}
horrorFX.watcher=makeWatcher();
function horrorSound(power=1){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;if(!horrorFX.audio)horrorFX.audio=new AC();const a=horrorFX.audio;if(a.state==='suspended')a.resume();const o=a.createOscillator(),f=a.createBiquadFilter(),v=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(48,a.currentTime);o.frequency.exponentialRampToValueAtTime(28,a.currentTime+.8);f.type='lowpass';f.frequency.value=130;v.gain.setValueAtTime(.0001,a.currentTime);v.gain.exponentialRampToValueAtTime(.05*power,a.currentTime+.07);v.gain.exponentialRampToValueAtTime(.0001,a.currentTime+1.15);o.connect(f);f.connect(v);v.connect(a.destination);o.start();o.stop(a.currentTime+1.2)}catch(e){}}
function horrorFlash(mark){horrorOverlay.classList.add('on','disturb',mark?'mark':'whisper');if(mark)horrorSound(1.2);else{$('horrorWhisper').textContent=['لا تلتفت','هو يعرف مكانك','سمعت الخطوات؟','مو لحالك'][Math.floor(Math.random()*4)];horrorSound(.7)}horrorFX.flash=performance.now()+1450}
function spawnWatcher(){if(horrorFX.watcher.visible)return;const f=new THREE.Vector3(-Math.sin(lookYaw),0,-Math.cos(lookYaw)),side=new THREE.Vector3(f.z,0,-f.x),offset=side.multiplyScalar(Math.random()>.5?4.5:-4.5).add(f.multiplyScalar(14+Math.random()*4));const p=player.position.clone().add(offset);p.x=THREE.MathUtils.clamp(p.x,-37,37);p.z=THREE.MathUtils.clamp(p.z,-96,20);if(blockedAt(p.x,p.z)){p.x=THREE.MathUtils.clamp(player.position.x+offset.x*.5,-37,37);p.z=THREE.MathUtils.clamp(player.position.z+offset.z*.5,-96,20)}horrorFX.watcher.position.set(p.x,0,p.z);horrorFX.watcher.lookAt(player.position.x,1.2,player.position.z);horrorFX.watcher.visible=true;horrorFX.until=performance.now()+5000}
function updateHorror(now,dt){const c=chapterIndex,enabled=c>=10&&c<20&&!dialogOpen&&!gamePaused;if(c!==horrorFX.lastChapter){horrorFX.lastChapter=c;const dark=c>=10&&c!==11;scene.background.set(dark?0x10151d:0x9fc4d5);scene.fog.color.set(dark?0x171b22:0x9fc4d5);scene.fog.near=dark?13:55;scene.fog.far=dark?92:220;hemisphereLamp.intensity=dark?1:horrorFX.baseHemisphere;sun.intensity=dark?1.65:horrorFX.baseSun;if(c===11){scene.fog.near=28;scene.fog.far=150;hemisphereLamp.intensity=1.65;sun.intensity=2.25}horrorFX.next=now+8500}if(!enabled){horrorFX.watcher.visible=false;horrorOverlay.classList.remove('on','disturb','whisper','mark','pulse');return}horrorOverlay.classList.add('on');horrorOverlay.querySelector('.horror-vignette').style.opacity=String(c>=14?.78:c>=12?.65:.52);if(now>horrorFX.next&&!horrorFX.watcher.visible){spawnWatcher();horrorFX.next=now+17500+Math.random()*14000}if(horrorFX.watcher.visible){const to=horrorFX.watcher.position.clone().sub(camera.position).normalize(),f=new THREE.Vector3(-Math.sin(lookYaw),0,-Math.cos(lookYaw));if(f.dot(new THREE.Vector3(to.x,0,to.z).normalize())>.88){horrorFX.watcher.visible=false;horrorFlash(Math.random()>.45);horrorFX.next=now+19000}else if(now>horrorFX.until){horrorFX.watcher.visible=false;horrorFX.next=now+11000}else horrorFX.watcher.position.y=.02+Math.sin(now*.0017)*.025}if(now>horrorFX.flash)horrorOverlay.classList.remove('disturb','whisper','mark','pulse');if(c>=14&&Math.random()<dt*.018){horrorOverlay.classList.add('pulse');setTimeout(()=>horrorOverlay.classList.remove('pulse'),260)}}

function car(){const g=new THREE.Group();g.position.set(17,0,3);scene.add(g);box(2.5,.72,4.5,mat(0x343c45,.45,.25),0,.72,0,g);box(2.05,.78,2.15,mats.glass,0,1.37,-.25,g);for(const x of [-1.25,1.25])for(const z of [-1.35,1.35]){const w=new THREE.Mesh(new THREE.CylinderGeometry(.39,.39,.2,18),mat(0x17191b));w.rotation.z=Math.PI/2;w.position.set(x,.4,z);g.add(w)}return g}car();
function marker(x,z,color=0xe4bc7e){const g=new THREE.Group();g.position.set(x,0,z);scene.add(g);const ring=new THREE.Mesh(new THREE.TorusGeometry(.72,.045,8,32),mat(color,.45,.2));ring.rotation.x=Math.PI/2;ring.position.y=.08;g.add(ring);const beam=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,1.3,8),new THREE.MeshBasicMaterial({color,transparent:true,opacity:.35}));beam.position.y=.75;g.add(beam);return g}
const letterProp=new THREE.Group();letterProp.position.set(-10.4,.16,-4.35);letterProp.rotation.x=-.12;scene.add(letterProp);const paper=new THREE.Mesh(new THREE.BoxGeometry(.48,.025,.34),mat(0xe6dcc4));paper.castShadow=true;letterProp.add(paper);const ink=new THREE.Mesh(new THREE.BoxGeometry(.22,.006,.012),mat(0x423a32));ink.position.set(0,.017,0);letterProp.add(ink);
const zones=[{id:'room',x:3.35,z:10.6,m:marker(3.35,10.6)},{id:'car',x:5,z:3,m:marker(5,3)},{id:'phone',x:5,z:3,m:marker(5,3)},{id:'memory',x:15,z:-16,m:marker(15,-16)},{id:'bench',x:-12,z:-17.5,m:marker(-12,-17.5)},{id:'bench2',x:-12,z:-17.5,m:marker(-12,-17.5)},{id:'door',x:-12,z:-4.35,m:marker(-12,-4.35)},{id:'gather',x:5,z:-22,m:marker(5,-22)},{id:'memories',x:15,z:-16,m:marker(15,-16)},{id:'alley',x:-20,z:-34,m:marker(-20,-34)},{id:'confront',x:-20,z:-42,m:marker(-20,-42)},{id:'khalid',x:5,z:-22,m:marker(5,-22)},{id:'letter',x:-10.4,z:-4.35,m:marker(-10.4,-4.35)},{id:'road',x:0,z:-55,m:marker(0,-55)},{id:'inside',x:0,z:-78,m:marker(0,-78)},{id:'around',x:3,z:-70,m:marker(3,-70)}];
let chapterIndex=0,step=0,dialogOpen=false,gamePaused=false,sprinting=false,lastPersist=0,branch={},near=null,lookYaw=0,lookPitch=.16,moveX=0,moveY=0,keys={},velocity=new THREE.Vector3(),last=performance.now(),touchLook=null,joyPointer=null,progress=load();
function load(){try{return JSON.parse(localStorage.getItem('akhir3dSave')||'null')||{version:4,chapter:0,decisions:{},relationships:{khalid:50,raed:50,sarah:50,mystery:0},evidence:[],messages:[]}}catch(e){return {version:4,chapter:0,decisions:{},relationships:{khalid:50,raed:50,sarah:50,mystery:0},evidence:[],messages:[]}}}
chapterIndex=progress.version===4?Math.min(progress.chapter||0,chapters.length-1):0;branch=progress.version===4&&progress.decisions&&typeof progress.decisions==='object'?progress.decisions:{};
if(progress.version===4&&progress.position)player.position.set(Number(progress.position.x)||0,Number(progress.position.y)||0,Number(progress.position.z)||5);
function save(){try{const payload={version:4,chapter:chapterIndex,decisions:branch,position:{x:player.position.x,y:player.position.y,z:player.position.z},relationships:progress.relationships||{khalid:50,raed:50,sarah:50,mystery:0},evidence:progress.evidence||[],messages:progress.messages||[],ending:progress.ending||null};localStorage.setItem('akhir3dSave',JSON.stringify(payload));progress=payload}catch(e){}}
function toast(t){const el=$('toast');el.textContent=t;el.classList.add('show');setTimeout(()=>el.classList.remove('show'),2300)}
function activeZone(){
 const c=chapters[chapterIndex];
 const zoneId=c.zone;
 return zoneId?zones.find(z=>z.id===zoneId)||null:null;
}
function blockedAt(x,z){
 if(x < -40 || x > 40 || z < -100 || z > 25)return true;
 return solidAreas.some(a=>x>a.minX-.55&&x<a.maxX+.55&&z>a.minZ-.55&&z<a.maxZ+.55);
}function setObjective(){const c=chapters[chapterIndex];$('chapter').textContent=c.name;$('clock').textContent=c.time;$('objective').textContent=c.objective||'انتهى الفصل';const target=activeZone();zones.forEach(z=>z.m.visible=!!target&&z===target);updateGuide()}
function updateGuide(){const target=activeZone(),wrap=$('guideArrow');if(!target||dialogOpen||gamePaused){wrap.classList.add('hidden');return}const dx=target.x-player.position.x,dz=target.z-player.position.z,distance=Math.hypot(dx,dz),angle=Math.atan2(dx,-dz)+lookYaw;$('guideArrowIcon').style.transform=`rotate(${angle*180/Math.PI}deg)`;$('guideDistance').textContent=distance<3.4?'وصلت للموقع':`يبعد ${Math.round(distance)} م`;wrap.classList.remove('hidden')}
const finalEndingLines={
 badDoor:[["الراوي","فتح فهد الباب. لم يجد إجابة، بل شارعًا من ذاكرته في وضح النهار. في نهايته وقف شخص يشبهه، لكنه كان يبتسم."],["الشخص","تأخرت… بقي واحد بس."],["الراوي","اقترب فهد، فانطفأت الأنوار. وعندما عاد الضوء، اختفى الطريق وبقي الباب مفتوحًا خلفه. لم يعرف إن كان خرج فعلًا، أم أنه ما زال عالقًا في ذاكرته."]],
 badNader:[["فهد","خذ المفتاح… بس قل لي وش تبي."],["نادر","أخيرًا اخترت تسمعني."],["الراوي","أخذ نادر المفتاح، وانعكس وجه فهد في المرآة مبتسمًا بينما كان فهد نفسه خائفًا. أدرك أنه سلّم قراره لشخص لا يعرفه."],["الراوي","انتهت الليلة، لكن السؤال بقي معه: هل كان نادر يحاول إنقاذه، أم كان يقوده إلى مكان لا عودة منه؟"]],
 badAlone:[["الراوي","ابتعد فهد عن الباب، وأغلق هاتفه. اختار ألا يسمع صوت خالد ولا صوت نادر."],["فهد","يكفي… تعبت من كل شيء."],["الراوي","عاد إلى البيت وحده. مرّت الأيام، لكن الرسالة الأخيرة بقيت في ذاكرته: كان يستطيع أن يتكلم، لكنه اختار الصمت مرة أخرى."]],
 happy:[["الراوي","ابتعد فهد عن الباب، وأخرج جواله. هذه المرة لم يترك الخوف يختار عنه. اتصل بخالد، وانتظر حتى جاءه الرد."],["خالد","فهد؟"],["فهد","إيه أنا. أدري إن بيننا أشياء كثيرة ما انقالت. ما أبي أرجع كأن ما صار شيء، أبي نتكلم بصراحة ونسمع بعض."],["خالد","وأنا بعد غلطت يوم خليت كلام غيرنا يوقف بيننا. اشتقت لسوالفنا، بس ما كنت أعرف كيف أرجع."],["فهد","خلنا نبدأ من الصدق. لا أسرار يقررها أحد عني، ولا كلام نسمعه من الناس ونصدقه قبل ما نسأل بعض."],["خالد","اتفقنا. مو لازم نرجع مثل أول بيوم وليلة… المهم ما نترك بعض من غير ما نتكلم."],["الراوي","لم تختفِ السنوات الصعبة، ولم تعد الأيام كما كانت تمامًا. لكن فهد حصل على ما كان يتمناه: فرصة حقيقية للكلام، واعتذارًا متبادلًا، وبداية لا تقوم على التخمين. في تلك الظهيرة، لم يبقَ وحده."]]
};
function linesFor(c,index=chapterIndex){if(index===20&&c.ending)return finalEndingLines[branch["19"]]||finalEndingLines.badDoor;let arr=c.lines||[];if(c.branches){const previous=index>0?branch[String(index-1)]:null;arr=previous&&c.branches[previous]?c.branches[previous]:[]}if(c.extra)arr=arr.concat(c.extra);return arr}
let openingDone=false;
let currentLines=[],lineIndex=0,cutscene={active:false,actors:[],snapshot:[],cameraPosition:new THREE.Vector3(),lookAt:new THREE.Vector3(),speaker:null,mood:'neutral',start:0};
const actorsByName={'فهد':player,'خالد':npc1,'سارة':npc2,'رائد':npc3,'نادر':npc4};
const defaultPartner={0:'سارة',1:'سارة',2:'سارة',3:'سارة',4:'سارة',5:'خالد',6:'خالد',7:'خالد',8:'خالد',9:'خالد',10:'خالد',11:'خالد',12:'خالد',13:'خالد',14:'خالد',15:'خالد',16:'نادر',17:'نادر',18:'نادر',19:'خالد',20:'خالد'};
function moodFor(text){
 if(/هههه|😂|يضحك|ضحك|مبسوط|فرحت|ابتسم/.test(text))return 'happy';
 if(/زعل|حزن|تعبت|أشتاق|اشتقت|خسرت|دمع|وحيد|انتهى/.test(text))return 'sad';
 if(/غضب|كذب|ليش|خلاص|خنت|تتهم|مو أنت|ما أبي/.test(text))return 'angry';
 if(/خوف|مرعوب|مستحيل|مين|وش قاعد|صوت|مرآة|نادر/.test(text))return 'fear';
 return 'neutral';
}
function cameraBasis(){
 const yaw=lookYaw;
 return {back:new THREE.Vector3(Math.sin(yaw),0,Math.cos(yaw)),right:new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw))};
}
function stageCinematic(){
 const openingSolo=chapterIndex===0&&!openingDone;
 const names=[...new Set(currentLines.map(v=>v[0]).filter(n=>actorsByName[n]&&n!=='فهد'&&!(n==='خالد'&&chapterIndex<18)))];
 const partnerName=openingSolo?null:(names[0]||(chapterIndex<18?null:(defaultPartner[chapterIndex]||'خالد')));
 const participants=(openingSolo||!partnerName)?[]:(names.length?names.slice(0,4).map(n=>actorsByName[n]):[actorsByName[partnerName]||npc1]);
 const all=[player,npc1,npc2,npc3,npc4];
 cutscene.snapshot=all.map(a=>({actor:a,position:a.position.clone(),rotation:a.rotation.clone(),visible:a.visible}));
 const center=player.position.clone();
 const {back,right}=cameraBasis();
 player.position.copy(center.clone().addScaledVector(right,-1.55));player.position.y=0;
 player.rotation.y=participants.length?Math.atan2(right.x,right.z):Math.atan2(back.x,back.z);
 participants.forEach((actor,i)=>{
  const offsets=[[1.55,0],[.35,-1.35],[-.9,-1.25],[1.15,-2.25]][i]||[0,-2];
  actor.position.copy(center).addScaledVector(right,offsets[0]).addScaledVector(back,offsets[1]);actor.position.y=0;
  const toCenter=center.clone().sub(actor.position);actor.rotation.y=Math.atan2(toCenter.x,toCenter.z);
 });
 const staged=[player,...participants];
 all.forEach(a=>{a.visible=staged.includes(a)});
 cutscene.actors=staged;cutscene.partnerName=participants.map(a=>a.userData.name).join(' · ')||'فهد';cutscene.active=true;cutscene.start=performance.now();
 cutscene.cameraPosition.copy(center).addScaledVector(back,5.8);cutscene.cameraPosition.y=center.y+2.75;
 cutscene.lookAt.copy(center).add(new THREE.Vector3(0,1.45,0));
 $('cinemaCue').classList.remove('hidden');$('cinemaCue').textContent=openingSolo?'مقدمة · فهد':participants.length>1?'مشهد جماعي · '+cutscene.partnerName:'لقطة ثنائية · '+cutscene.partnerName;
 zones.forEach(z=>z.m.visible=false);
}
function restoreCinematic(){
 if(!cutscene.active)return;
 cutscene.snapshot.forEach(s=>{s.actor.position.copy(s.position);s.actor.rotation.copy(s.rotation);s.actor.visible=s.visible});
 cutscene.actors.forEach(a=>{a.userData.speaking=false;a.userData.expression='neutral';});
 cutscene.active=false;cutscene.snapshot=[];cutscene.actors=[];
 $('cinemaCue').classList.add('hidden');
 phoneDevice.visible=false;phoneGlass.visible=false;zones.forEach(z=>z.m.visible=!!activeZone()&&activeZone()===z);
}
function applyActorLine(item){
 const [name,text]=item;
 cutscene.speaker=name;cutscene.mood=moodFor(text);
 const speaker=actorsByName[name];
 const listener=cutscene.actors.find(a=>a!==speaker)||cutscene.actors[0];
 cutscene.actors.forEach(a=>{a.userData.speaking=a===speaker;a.userData.expression=a===speaker?cutscene.mood:'neutral';});
 const {back,right}=cameraBasis();
 if(name==='الراوي'||!speaker){
  cutscene.cameraPosition.copy(player.position).addScaledVector(back,4.8);cutscene.cameraPosition.y=player.position.y+2.55;
  cutscene.lookAt.copy(player.position).add(new THREE.Vector3(0,1.4,0));
  $('cinemaCue').textContent=chapterIndex===0&&!openingDone?'مقدمة · فهد':'لقطة ثنائية · '+cutscene.partnerName;
 }else{
  const closeOffset=name==='فهد'?-0.72:0.72;
  cutscene.cameraPosition.copy(speaker.position).addScaledVector(back,2.55).addScaledVector(right,closeOffset);
  cutscene.cameraPosition.y=speaker.position.y+2.16;
  cutscene.lookAt.copy(speaker.position).add(new THREE.Vector3(0,1.82,0));
  $('cinemaCue').textContent='لقطة قريبة · '+name;
  if(listener&&listener!==speaker){
   const toSpeaker=speaker.position.clone().sub(listener.position);listener.userData.head.rotation.y=THREE.MathUtils.clamp(Math.atan2(toSpeaker.x,toSpeaker.z)-listener.rotation.y,-.5,.5);
  }
 }
 if(speaker&&speaker!==player){
  const toPlayer=player.position.clone().sub(speaker.position);
  speaker.userData.head.rotation.y=THREE.MathUtils.clamp(Math.atan2(toPlayer.x,toPlayer.z)-speaker.rotation.y,-.48,.48);
 }
}
function animateCinematic(now,dt){
 if(!cutscene.active)return;
 cutscene.actors.forEach((actor,index)=>{
  const phase=now*.004+(index?1.3:0),mood=actor.userData.expression||'neutral';
  const talking=actor.userData.speaking;
  const amount=talking?1:0;
  actor.userData.head.rotation.x=THREE.MathUtils.damp(actor.userData.head.rotation.x,mood==='sad'?.12:mood==='fear'?-.08:0,5,dt);
  const mouth=actor.userData.mouth;
  if(mouth)mouth.scale.y=talking?.75+Math.abs(Math.sin(phase*3.5))*.9:THREE.MathUtils.damp(mouth.scale.y,1,7,dt);
  actor.userData.brows?.forEach((b,i)=>{const target=mood==='angry'?(i===0?-.3:.3):mood==='sad'?.18:0;b.rotation.z=THREE.MathUtils.damp(b.rotation.z,target,5,dt)});
  actor.userData.torso.rotation.z=THREE.MathUtils.damp(actor.userData.torso.rotation.z,talking?(mood==='angry'?.045:mood==='sad'?.035:Math.sin(phase)*.025):0,5,dt);
  actor.userData.limbs.forEach((l,i)=>{
   let armX=0,armZ=0;
   if(talking){armX=Math.sin(phase*1.7+i)*.12;if(mood==='angry'&&i===0){armX=-.42;armZ=.12}if(mood==='happy'){armX=-.18;armZ=i===0?-.08:.08}if(mood==='sad'){armX=.15;armZ=i===0?-.06:.06}if(mood==='fear'&&i===0){armX=-.28;armZ=.10}}if(actor===player&&phoneDevice.visible&&i===1){armX=-.68;armZ=-.13}
   l.arm.rotation.x=THREE.MathUtils.damp(l.arm.rotation.x,armX,6,dt);
   l.arm.rotation.z=THREE.MathUtils.damp(l.arm.rotation.z,armZ,6,dt);
   l.forearm.rotation.x=THREE.MathUtils.damp(l.forearm.rotation.x,talking?-.12:0,6,dt);
   l.leg.rotation.x=THREE.MathUtils.damp(l.leg.rotation.x,0,6,dt);
  });
 });
 camera.position.lerp(cutscene.cameraPosition,Math.min(1,dt*3.8));
 camera.lookAt(cutscene.lookAt);
}
function showLine(){
 if(lineIndex>=currentLines.length){finishScene();return}
 const item=currentLines[lineIndex];$('speaker').textContent=item[0];$('line').textContent=item[1];
 $('sceneCount').textContent='مشهد '+String(lineIndex+1).padStart(2,'0');
 $('choiceList').innerHTML='';$('continueBtn').classList.remove('hidden');
 const isMessage=String(item[0]).startsWith('رسالة | ');const sender=isMessage?String(item[0]).slice(8):'';const phone=$('phoneOverlay');
 if(isMessage){$('phoneSender').textContent=sender;const stack=$('phoneMessages');if(!currentLines[lineIndex-1]||!String(currentLines[lineIndex-1][0]).startsWith('رسالة | '))stack.innerHTML='';const bubble=document.createElement('div');bubble.className='phone-bubble'+(sender==='فهد'?' outgoing':'');bubble.textContent=item[1];stack.appendChild(bubble);stack.scrollTop=stack.scrollHeight;$('phoneTyping').classList.remove('hidden');phone.classList.remove('hidden');phoneDevice.visible=true;phoneGlass.visible=true;requestAnimationFrame(()=>phone.classList.add('show'));setTimeout(()=>$('phoneTyping').classList.add('hidden'),520);const key=chapterIndex+':'+lineIndex;progress.messages=progress.messages||[];if(!progress.messages.some(m=>m.key===key))progress.messages.push({key,sender,text:item[1],chapter:chapterIndex});save();}
 else{phone.classList.remove('show');phoneDevice.visible=false;phoneGlass.visible=false;setTimeout(()=>phone.classList.add('hidden'),220)}
 applyActorLine(item);if(isMessage)$('cinemaCue').textContent='فهد يقرأ رسالة من '+sender;
}
function startScene(){
 const c=chapters[chapterIndex];dialogOpen=true;$('dialogue').classList.remove('hidden');
 $('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden');updateGuide();
 const openingLines=[['الراوي','قبل لا تبدأ الأحداث، خلّنا نعرف صاحب الحكاية. هذا فهد، عمره سبعة عشر عامًا، يعيش في القصيم.'],['الراوي','فهد هادئ غالبًا، يراقب أكثر مما يتكلم، وما يعطي ثقته لأي أحد بسرعة. لكنه إذا ارتاح لشخص، صار وفيًّا له ويحسب وجوده جزءًا من يومه.'],['الراوي','يقضي جزءًا من وقته بين دراسته وجلسات البلايستيشن وسوالف أصحابه. ما يحب يشرح اللي بداخله بسهولة؛ أحيانًا يمزح بدل ما يقول إنه متضايق، وأحيانًا يسكت وهو عنده كلام كثير.'],['الراوي','ما كانت حياته مختلفة عن حياة أي شاب بعمره، ولا كان يتوقع أن تفاصيل عادية—رسالة، جلسة لعب، ووعد بين أصحاب—بتترك أثرًا يرافقه سنوات.'],['الراوي','والآن، نرجع إلى الظهر الذي بدأت فيه الحكاية…']];
 currentLines=chapterIndex===0&&!openingDone?openingLines:(c.intro?c.intro.concat(linesFor(c,chapterIndex)):linesFor(c,chapterIndex));
 if(!currentLines.length){currentLines=[['الراوي','ساد الصمت للحظة. لم يكن فهد يعرف ماذا يقول، لكنه قرر ألا يغادر قبل أن يفهم ما يحدث.']]}
 lineIndex=0;stageCinematic();showLine();
}
function finishScene(){
 const c=chapters[chapterIndex];$('continueBtn').classList.add('hidden');$('choiceList').innerHTML='';
 if(c.evidence&&Array.isArray(c.evidence)){progress.evidence=progress.evidence||[];c.evidence.forEach(item=>{if(!progress.evidence.includes(item))progress.evidence.push(item)});save();}
 if(chapterIndex===0&&!openingDone){openingDone=true;closeDialogue();startScene();return;}
 if(chapterIndex===19){
  const happyUnlocked=branch["4"]==="share"&&branch["7"]==="open"&&branch["8"]==="direct"&&branch["17"]==="warm"&&branch["18"]==="listen";
  const options=[
   {id:"badDoor",text:"يفتح الباب ويدخل خلف الصوت"},
   {id:"badNader",text:"يسلّم المفتاح لنادر ويصدّقه"},
   {id:"badAlone",text:"يرفض الجميع ويرحل وحده"},
   {id:"happy",text:happyUnlocked?"يتصل بخالد ويقول له الحقيقة":"النهاية السعيدة · مقفلة",locked:!happyUnlocked}
  ];
  options.forEach(option=>{const b=document.createElement('button');b.className='choice'+(option.locked?' locked-choice':'');b.textContent=option.text;if(option.locked){b.disabled=true;b.title='تحتاج قرارات مبنية على الصراحة والثقة في الفصول السابقة.'}else b.onclick=()=>{branch["19"]=option.id;progress.ending=option.id;chapterIndex=20;save();closeDialogue();setObjective();startScene()};$('choiceList').appendChild(b)});
  const hint=document.createElement('p');hint.className='ending-hint';hint.textContent=happyUnlocked?'النهاية السعيدة متاحة: صارحت خالد، ورددت على سارة، وواجهت رائدًا، واخترت الاستماع.':'تُفتح النهاية السعيدة بالمصارحة مع خالد، والرد على سارة، ومواجهة رائد، والرد على خالد بصدق، ثم الاستماع إليه.';$('choiceList').appendChild(hint);
 }else if(c.ending){
  closeDialogue();
  const id=branch["19"]||"badDoor";
  const data={
   happy:{type:"نهاية سعيدة",title:"فرصة أخيرة",text:"اختار فهد وخالد أن يسمعا بعضهما بدل أن يتركا الآخرين يقررون مصير صداقتهما. لم تعد الأيام كما كانت، لكنهما اعتذرا وفتحا بابًا لبداية جديدة تقوم على الصراحة والاحترام.",symbol:"✦"},
   badDoor:{type:"نهاية سيئة · الطريق المجهول",title:"لا عودة",text:"تبع فهد الصوت خلف الباب، فضاعت منه فرصة الحديث مع خالد. بقي أسير ذكرى لا يعرف إن كانت حقيقة أم فخًا، وانتهت الحكاية قبل أن يجد طريق الرجوع.",symbol:"◇"},
   badNader:{type:"نهاية سيئة · الثقة الخاطئة",title:"الحقيقة المتأخرة",text:"سلّم فهد المفتاح لنادر، فخسر حقه في اختيار الحقيقة بنفسه. عرف متأخرًا أن الألغاز لم تكن بديلًا عن مصارحة من يهمه أمرهم. اختفى نادر وبقيت المرآة وحدها.",symbol:"◈"},
   badAlone:{type:"نهاية سيئة · العزلة",title:"آخر من بقي",text:"رفض فهد الجميع وأغلق هاتفه. عاد إلى البيت وحده، ولم يعد هناك من ينتظر رسالته أو يشاركه جلسة اللعب. انتهى الخطر، لكن الصمت صار أثقل من كل الأسئلة.",symbol:"○"}
  }[id]||null;
  if(data){progress.ending=id;save();$('endingType').textContent=data.type;$('endingTitle').textContent=data.title;$('endingText').textContent=data.text;$('endingSymbol').textContent=data.symbol;$('endingScreen').classList.remove('hidden');}
  return;
 }else if(c.choices&&c.choices.length){
  c.choices.forEach(choice=>{const b=document.createElement('button');b.className='choice';b.textContent=choice.text;
   b.onclick=()=>{branch[String(chapterIndex)]=choice.next;if(choice.effect){progress.relationships=progress.relationships||{khalid:50,raed:50,sarah:50,mystery:0};Object.entries(choice.effect).forEach(([key,value])=>{progress.relationships[key]=Math.max(0,Math.min(100,(progress.relationships[key]??50)+value))})}chapterIndex=Math.min(chapterIndex+1,chapters.length-1);save();closeDialogue();setObjective();toast('قرارك غيّر مسار الحكاية');if(chapters[chapterIndex].ending)startScene()};
   $('choiceList').appendChild(b);
  });
 }else{
  const b=document.createElement('button');b.className='choice';b.textContent='متابعة إلى الفصل التالي';
  b.onclick=()=>{chapterIndex=Math.min(chapterIndex+1,chapters.length-1);save();closeDialogue();setObjective();toast('تم حفظ تقدمك')};
  $('choiceList').appendChild(b);
 }
}
function closeDialogue(){$('dialogue').classList.add('hidden');dialogOpen=false;$('phoneOverlay').classList.remove('show');setTimeout(()=>$('phoneOverlay').classList.add('hidden'),220);restoreCinematic()}
$('continueBtn').onclick=()=>{if(lineIndex<currentLines.length-1){lineIndex++;showLine()}else finishScene()};
function interact(){if(dialogOpen||gamePaused)return;const target=activeZone();if(!target||!near||near!==target){toast('اتبع العلامة الذهبية واقترب منها أولًا');return}startScene()}
$('actionBtn').onclick=interact;
$('phoneClose').onclick=()=>{$('phoneOverlay').classList.remove('show');setTimeout(()=>$('phoneOverlay').classList.add('hidden'),220)};
$('pauseBtn').onclick=()=>{gamePaused=true;$('pauseScreen').classList.remove('hidden');$('guideArrow').classList.add('hidden');$('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden')};
$('resumeBtn').onclick=()=>{gamePaused=false;$('pauseScreen').classList.add('hidden');updateGuide()};
$('pauseRestartBtn').onclick=()=>{$('pauseScreen').classList.add('hidden');gamePaused=false;$('restartBtn').click()};
$('runBtn').onclick=()=>{sprinting=!sprinting;$('runBtn').classList.toggle('active',sprinting);$('runBtn').setAttribute('aria-pressed',String(sprinting));toast(sprinting?'الركض مفعّل':'تم إيقاف الركض')};
$('restartBtn').onclick=()=>{if(confirm('إعادة القصة من البداية؟')){chapterIndex=0;branch={};openingDone=false;progress={version:4,chapter:0,decisions:{},position:{x:0,y:0,z:5},relationships:{khalid:50,raed:50,sarah:50,mystery:0},evidence:[],messages:[],ending:null};player.position.set(0,0,5);save();closeDialogue();$('endingScreen').classList.add('hidden');setObjective();startScene();toast('تمت إعادة البداية')}};
$('endingRestart').onclick=()=>{chapterIndex=0;branch={};openingDone=false;progress={version:4,chapter:0,decisions:{},position:{x:0,y:0,z:5},relationships:{khalid:50,raed:50,sarah:50,mystery:0},evidence:[],messages:[],ending:null};player.position.set(0,0,5);save();$('endingScreen').classList.add('hidden');setObjective();startScene();toast('بدأت حكاية جديدة')};
$('soundBtn').onclick=()=>toggleAmbientSound();
let ambientAudio=null,ambientEnabled=false;
function toggleAmbientSound(){
 try{
  if(!ambientAudio){const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx){toast('الصوت غير مدعوم في هذا المتصفح');return}ambientAudio=new Ctx();const osc=ambientAudio.createOscillator(),gain=ambientAudio.createGain(),filter=ambientAudio.createBiquadFilter();osc.type='sine';osc.frequency.value=54;filter.type='lowpass';filter.frequency.value=120;gain.gain.value=0;osc.connect(filter);filter.connect(gain);gain.connect(ambientAudio.destination);osc.start();ambientAudio._gain=gain;}
  if(ambientAudio.state==='suspended')ambientAudio.resume();
  ambientEnabled=!ambientEnabled;ambientAudio._gain.gain.setTargetAtTime(ambientEnabled?.018:0,ambientAudio.currentTime,.35);
  $('soundBtn').textContent=ambientEnabled?'♫':'♪';toast(ambientEnabled?'تم تشغيل الأجواء الصوتية الهادئة':'تم إيقاف الصوت');
 }catch(e){toast('تعذر تشغيل الصوت على هذا الجهاز')}
}
function resize(){renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()}addEventListener('resize',resize);resize();
const joy=$('joystick'),thumb=$('joyThumb');joy.addEventListener('pointerdown',e=>{joyPointer=e.pointerId;joy.setPointerCapture(e.pointerId);joyMove(e)});joy.addEventListener('pointermove',e=>{if(e.pointerId===joyPointer)joyMove(e)});function joyMove(e){const r=joy.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,dx=e.clientX-cx,dy=e.clientY-cy,max=35,len=Math.hypot(dx,dy),s=Math.min(1,max/(len||1));moveX=dx*s/max;moveY=dy*s/max;thumb.style.transform='translate('+dx*s+'px,'+dy*s+'px)'}function joyEnd(e){if(e.pointerId!==joyPointer)return;joyPointer=null;moveX=moveY=0;thumb.style.transform='translate(0,0)'}joy.addEventListener('pointerup',joyEnd);joy.addEventListener('pointercancel',joyEnd);
const look=document.querySelector('.look-hint');look.addEventListener('pointerdown',e=>{touchLook={id:e.pointerId,x:e.clientX,y:e.clientY};look.setPointerCapture(e.pointerId)});look.addEventListener('pointermove',e=>{if(!touchLook||touchLook.id!==e.pointerId)return;const dx=e.clientX-touchLook.x,dy=e.clientY-touchLook.y;lookYaw-=dx*.006;lookPitch=Math.max(-.15,Math.min(.55,lookPitch+dy*.004));touchLook.x=e.clientX;touchLook.y=e.clientY});look.addEventListener('pointerup',()=>touchLook=null);look.addEventListener('pointercancel',()=>touchLook=null);
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyE'||e.code==='Enter')interact()});addEventListener('keyup',e=>keys[e.code]=false);
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.04);last=now;if(!dialogOpen&&!gamePaused){let f=-moveY+(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=moveX+(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0);const len=Math.hypot(f,s);if(len>1){f/=len;s/=len}const forward=new THREE.Vector3(-Math.sin(lookYaw),0,-Math.cos(lookYaw)),right=new THREE.Vector3(Math.cos(lookYaw),0,-Math.sin(lookYaw));const dir=forward.multiplyScalar(f).add(right.multiplyScalar(s));const moving=dir.lengthSq()>.001;const speed=4.15*((sprinting||keys.ShiftLeft||keys.ShiftRight)?1.7:1);const dx=dir.x*dt*speed,dz=dir.z*dt*speed;const nextX=player.position.x+dx,nextZ=player.position.z+dz;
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
const behind=new THREE.Vector3(Math.sin(lookYaw)*7.8,3.85+lookPitch*2,Math.cos(lookYaw)*7.8);const target=player.position.clone().add(new THREE.Vector3(0,1.6,0));if(!cutscene.active){camera.position.lerp(target.clone().add(behind),Math.min(1,dt*6.5));camera.lookAt(target.clone().add(new THREE.Vector3(-Math.sin(lookYaw)*2,lookPitch*3,-Math.cos(lookYaw)*2)));}else{animateCinematic(now,dt)}
const region=player.position.x>5&&player.position.x<26&&player.position.z< -7&&player.position.z> -26?'ساحة الذكريات':player.position.x< -15&&player.position.z< -26&&player.position.z> -51?'ممر الحي':player.position.z< -71&&player.position.x>-8&&player.position.x<8?'داخل المبنى القديم':player.position.z< -60?'المبنى القديم':player.position.z< -5?'الحي السكني':'الشارع الرئيسي';$('locationName').textContent=region;const zoneTarget=activeZone();near=null;const distanceToTarget=zoneTarget?Math.hypot(player.position.x-zoneTarget.x,player.position.z-zoneTarget.z):Infinity;if(distanceToTarget<3.4)near=zoneTarget;if(near&&!dialogOpen){$('prompt').classList.remove('hidden');$('actionBtn').classList.remove('hidden')}else{$('prompt').classList.add('hidden');$('actionBtn').classList.add('hidden')}
if(zoneTarget&&near===zoneTarget)$('prompt').textContent='اضغط تفاعل لبدء المشهد';else $('prompt').textContent='اتبع السهم الذهبي إلى الموقع التالي';updateGuide();if(!dialogOpen&&!gamePaused&&now-lastPersist>2500){save();lastPersist=now}
castNpcs.forEach((npc,i)=>{const phase=now*.0011+npc.userData.idlePhase;npc.position.y=Math.sin(phase)*.008;npc.rotation.y=Math.sin(phase*.55+i)*.035;npc.userData.torso.scale.y=1+Math.sin(phase*1.4)*.012;npc.userData.limbs.forEach((limb,j)=>{limb.arm.rotation.x=Math.sin(phase*.7+j)*.035;limb.leg.rotation.x=Math.sin(phase*.6+j)*.012})});if(!dialogOpen&&moveX===0&&moveY===0){player.userData.torso.scale.y=1+Math.sin(now*.002)*.008}else if(moveX!==0||moveY!==0){player.userData.torso.scale.y=1+Math.sin(now*.018)*.016}updateHorror(now,dt);renderer.render(scene,camera)}
setObjective();
const titleScreen=$('titleScreen'),continueButton=$('continueStoryBtn');
const hasSavedProgress=progress.version===4&&Number(progress.chapter)>0;
if(hasSavedProgress)continueButton.classList.remove('hidden');
function enterGame(resume){
 titleScreen.classList.add('title-screen-leaving');
 setTimeout(()=>{titleScreen.remove();
  if(resume&&hasSavedProgress){if(progress.position)player.position.set(progress.position.x||0,progress.position.y||0,progress.position.z??5);const resumeTarget=activeZone();if(!progress.position&&resumeTarget)player.position.set(resumeTarget.x,0,resumeTarget.z+4.5);updateGuide();if(chapters[chapterIndex].ending)startScene();}
  else{chapterIndex=0;branch={};openingDone=false;gamePaused=false;progress={version:4,chapter:0,decisions:{},position:{x:0,y:0,z:5},relationships:{khalid:50,raed:50,sarah:50,mystery:0},evidence:[],messages:[],ending:null};player.position.set(0,0,5);save();setObjective();startScene();}
 },500);
}
$('startStoryBtn').onclick=()=>enterGame(false);
continueButton.onclick=()=>enterGame(true);
requestAnimationFrame(animate);$('loading').style.opacity='0';setTimeout(()=>$('loading').remove(),800);
})().catch(error=>{console.error('Game startup failed:',error);const loading=document.getElementById('loading');if(loading){loading.style.opacity='1';loading.innerHTML='<div class="loader-mark">!</div><div>تعذّر تشغيل اللعبة</div><small style="max-width:280px;text-align:center;line-height:1.8">تأكد من اتصال الإنترنت، ثم حدّث الصفحة. إذا استمرت المشكلة جرّب فتحها في Safari.</small><code id="startup-error" style="display:block;max-width:280px;overflow-wrap:anywhere;direction:ltr;text-align:left;font-size:10px;opacity:.75;margin-top:8px"></code><button onclick="location.reload()" style="margin-top:14px;padding:10px 22px;border:0;border-radius:8px;background:#e9c58c;color:#171717;font:inherit">إعادة المحاولة</button>';const detail=document.getElementById('startup-error');if(detail)detail.textContent=String(error&&error.message||error).slice(0,220)}});