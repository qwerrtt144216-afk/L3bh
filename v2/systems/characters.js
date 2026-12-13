import * as THREE from 'https://esm.sh/three@0.160.0';
export function createCharacters(scene){
 const mat=(c,r=.78)=>new THREE.MeshStandardMaterial({color:c,roughness:r});
 function person(x,z,shirt,skin,hair){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);
  const body=new THREE.Group();body.position.y=.98;root.add(body);
  const add=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
  add(new THREE.CapsuleGeometry(.31,.58,7,14),mat(shirt),body,0,.12,0);
  const neck=add(new THREE.CylinderGeometry(.09,.11,.2,12),mat(skin),body,0,.55,0);
  const head=new THREE.Group();head.position.set(0,.78,.015);body.add(head);
  add(new THREE.SphereGeometry(.235,24,20),mat(skin),head,0,.15,.02);
  add(new THREE.SphereGeometry(.242,24,16,0,Math.PI*2,0,Math.PI*.48),mat(hair),head,0,.235,-.015);
  const eyeMat=new THREE.MeshStandardMaterial({color:0x100d0c,roughness:.35});
  for(const s of [-1,1]){add(new THREE.SphereGeometry(.026,12,10),eyeMat,head,s*.085,.16,.235);add(new THREE.SphereGeometry(.045,12,10),mat(skin),head,s*.235,.12,0)}
  const mouth=add(new THREE.BoxGeometry(.065,.012,.012),mat(0x3b1716),head,0,.075,.238);
  const arms=[];
  for(const s of [-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.34,.38,0);body.add(pivot);add(new THREE.CapsuleGeometry(.085,.42,5,10),mat(shirt),pivot,0,-.25,0);add(new THREE.SphereGeometry(.085,12,10),mat(skin),pivot,0,-.49,.015);arms.push(pivot)}
  const legs=[];for(const s of [-1,1]){const pivot=new THREE.Group();pivot.position.set(s*.15,-.2,.02);root.add(pivot);add(new THREE.CapsuleGeometry(.12,.55,5,10),mat(0x25282d),pivot,0,-.31,0);legs.push(pivot)}
  return {root,body,head,arms,legs,mouth,baseY:root.position.y};
 }
 const fahd=person(-1.25,-1.25,0x344b60,0xb98263,0x171719);
 const remoteKhalid=person(1.3,-1.2,0x59634c,0xa9765a,0x201a17);remoteKhalid.root.visible=false;
 const raed=person(-3.9,-2.4,0x665044,0xb98262,0x191817);raed.root.visible=false;
 let elapsed=0,pose='idle',speaker='الراوي',talking=false;
 function perform(who,text,action){speaker=who;talking=who==='الراوي'||who==='فهد'||who==='خالد'||who==='رائد';const words=String(text||'');const inferred=who==='الراوي'?( /طرق|ارتجف|التفت|ظل|خلف|فجأة|خاف|توقف|حدّق/.test(words)?'flinch':/رفع|مدّ|أشار|فتح|أمسك|نظر|ناظر/.test(words)?'gesture':/جلس|عاد|رجع|انتهت|سكت|خفض/.test(words)?'look_down':'gesture'):'talk';pose=action||inferred;if(action==='khalid_wave')remoteKhalid.root.visible=false;if(action==='raed_enter')raed.root.visible=true;}
 function update(dt){elapsed+=dt;const bob=Math.sin(elapsed*2.2)*.012;
  fahd.root.position.y=fahd.baseY+bob;fahd.head.rotation.y=Math.sin(elapsed*.7)*.035;
  const speech=talking?(Math.sin(elapsed*11)>0?.035:-.01):0;fahd.mouth.scale.y=1+speech*4;
  fahd.body.rotation.x=pose==='look_back'?-.16:Math.sin(elapsed*1.2)*.018;
  fahd.arms[0].rotation.x=pose==='gesture'?-.95+Math.sin(elapsed*5)*.32:-.16;
  fahd.arms[1].rotation.x=pose==='gesture'?.65+Math.cos(elapsed*4)*.22:-.16;
  fahd.head.rotation.x=pose==='look_down'?.18:pose==='look_back'?-.08:0;
  if(pose==='flinch'){fahd.body.rotation.z=Math.sin(elapsed*18)*.06;fahd.arms.forEach((a,i)=>a.rotation.x=-1.05+Math.sin(elapsed*14+i)*.12)}
  if(pose==='idle'||pose==='talk'){fahd.body.rotation.z=0}
 }
 return {fahd,remoteKhalid,raed,perform,update};
}