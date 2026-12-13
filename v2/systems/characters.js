import * as THREE from 'https://esm.sh/three@0.160.0';
import {GLTFLoader} from 'https://esm.sh/three@0.160.0/examples/jsm/loaders/GLTFLoader.js';

export function createCharacters(scene){
 const material=(color,roughness=.82)=>new THREE.MeshStandardMaterial({color,roughness});
 function mesh(geometry,mat,parent,x,y,z){
  const o=new THREE.Mesh(geometry,mat);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o;
 }
 function person(x,z,shirt,skin,hair){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const body=new THREE.Group();body.position.y=1.0;root.add(body);
  const shirtMat=material(shirt),skinMat=material(skin,.72),hairMat=material(hair);
  mesh(new THREE.CapsuleGeometry(.285,.48,8,16),shirtMat,body,0,.02,0);
  mesh(new THREE.CylinderGeometry(.085,.095,.17,16),skinMat,body,0,.53,0);
  const head=new THREE.Group();head.position.set(0,.72,.015);body.add(head);
  mesh(new THREE.SphereGeometry(.235,28,22),skinMat,head,0,.15,0);
  // Hair cap and fringe keep the face unobstructed.
  mesh(new THREE.SphereGeometry(.242,28,18,0,Math.PI*2,0,Math.PI*.47),hairMat,head,0,.235,-.018);
  mesh(new THREE.BoxGeometry(.29,.065,.12),hairMat,head,0,.292,.105);
  const eyeWhite=material(0xf0e9df,.4),pupilMat=material(0x171311,.35),browMat=material(hair);
  for(const side of [-1,1]){
   mesh(new THREE.SphereGeometry(.043,14,12),eyeWhite,head,side*.083,.17,.205);
   mesh(new THREE.SphereGeometry(.019,12,10),pupilMat,head,side*.083,.17,.243);
   mesh(new THREE.BoxGeometry(.075,.018,.025),browMat,head,side*.083,.235,.205);
   mesh(new THREE.SphereGeometry(.044,14,12),skinMat,head,side*.232,.105,0);
  }
  const mouth=mesh(new THREE.BoxGeometry(.065,.012,.012),material(0x512b27),head,0,.075,.231);
  const arms=[];
  for(const side of [-1,1]){
   const shoulder=new THREE.Group();shoulder.position.set(side*.285,.39,0);body.add(shoulder);
   mesh(new THREE.SphereGeometry(.095,14,12),shirtMat,shoulder,0,-.015,0);
   mesh(new THREE.CapsuleGeometry(.075,.27,6,12),shirtMat,shoulder,0,-.17,0);
   const elbow=new THREE.Group();elbow.position.set(0,-.32,0);shoulder.add(elbow);
   mesh(new THREE.SphereGeometry(.067,12,10),shirtMat,elbow,0,0,0);
   mesh(new THREE.CapsuleGeometry(.061,.25,6,12),shirtMat,elbow,0,-.145,0);
   const hand=mesh(new THREE.SphereGeometry(.072,14,12),skinMat,elbow,0,-.31,.012);
   arms.push({shoulder,elbow,hand,side});
  }
  const legs=[];
  for(const side of [-1,1]){
   const hip=new THREE.Group();hip.position.set(side*.145,.43,0);root.add(hip);
   mesh(new THREE.CapsuleGeometry(.115,.48,6,12),material(0x24272d),hip,0,-.32,0);
   mesh(new THREE.BoxGeometry(.16,.09,.29),material(0x17191d),hip,0,-.68,.075);
   legs.push(hip);
  }
  return {root,body,head,arms,legs,mouth,baseY:0,headBaseY:.72};
 }
 const fahd=person(-1.25,-1.25,0x344b60,0xb98263,0x171719);
 const remoteKhalid=person(1.3,-1.2,0x59634c,0xa9765a,0x201a17);remoteKhalid.root.visible=false;
 const raed=person(-3.9,-2.4,0x665044,0xb98262,0x191817);raed.root.visible=false;
 // Sarah's imported GLB model (static CC0 asset); shown only in her story scenes.
 const sarahRoot=new THREE.Group();sarahRoot.position.set(1.25,0,-1.35);sarahRoot.visible=false;scene.add(sarahRoot);
 let sarahLoaded=false,sarahFailed=false;
 const SARAH_GLB='https://cdn.mint.gg/owned-artifacts/bddd6f2d7dbc16a7fd2e19e8fbdeb456c0c666470278e7b3e60e7a77c4dff277';
 new GLTFLoader().load(SARAH_GLB,gltf=>{
  const model=gltf.scene;
  const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3());
  const height=Math.max(size.y,.01);model.scale.setScalar(1.72/height);
  const centered=new THREE.Box3().setFromObject(model);model.position.y-=centered.min.y;
  model.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true}});
  sarahRoot.add(model);sarahLoaded=true;
 },undefined,error=>{sarahFailed=true;console.warn('Sarah GLB failed to load:',error)});
 let elapsed=0,pose='idle',talking=false;
 function perform(who,line,action){
  talking=['الراوي','فهد','خالد','رائد'].includes(who);
  const words=String(line||'');
  const inferred=who==='الراوي'
   ?(/طرق|ارتجف|فجأة|خاف|توقف|حدّق|ظل|خلف/.test(words)?'flinch':/التفت|استدار|ناظر|نظر|رفع|مدّ|أشار|فتح|أمسك/.test(words)?'gesture':/جلس|عاد|رجع|سكت|خفض/.test(words)?'look_down':'talk')
   :'talk';
  pose=action||inferred;
  if(action==='khalid_wave'||action==='khalid_play')remoteKhalid.root.visible=false;
  if(action==='raed_enter')raed.root.visible=true;
  sarahRoot.visible=who==='سارة';
 }
 function update(dt){
  elapsed+=dt;
  fahd.root.position.y=fahd.baseY+Math.sin(elapsed*2.1)*.008;
  // Keep the eyes aimed toward the camera/player instead of wandering away.
  fahd.head.rotation.y=-.045+Math.sin(elapsed*.55)*.012;
  fahd.head.rotation.x=pose==='look_down'?.16:pose==='look_back'?-.07:0;
  fahd.body.rotation.x=pose==='look_back'?.1:0;
  const mouthOpen=talking&&Math.sin(elapsed*10.5)>0?1.8:1;
  fahd.mouth.scale.y=mouthOpen;
  fahd.arms.forEach(({shoulder,elbow,side},i)=>{
   let sx=-.08,ex=-.04;
   if(pose==='gesture'){sx=side<0?-.72:-.42;ex=-.25+Math.sin(elapsed*4+i)*.08}
   if(pose==='flinch'){sx=-1.12+Math.sin(elapsed*13+i)*.08;ex=-.45}
   if(pose==='look_down'){sx=-.22;ex=.12}
   shoulder.rotation.x=sx;shoulder.rotation.z=pose==='gesture'?side*(i===0?-.22:.22):side*.025;
   elbow.rotation.x=ex;
  });
  if(pose==='flinch')fahd.body.rotation.z=Math.sin(elapsed*16)*.035;
  else fahd.body.rotation.z=0;
 }
 return {fahd,remoteKhalid,raed,sarah:{root:sarahRoot,get loaded(){return sarahLoaded},get failed(){return sarahFailed}},toggleSarahPreview(){sarahRoot.visible=!sarahRoot.visible;return sarahRoot.visible},perform,update};
}
