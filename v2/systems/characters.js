import * as THREE from 'https://esm.sh/three@0.160.0';
export function createCharacters(scene){
 const material=c=>new THREE.MeshStandardMaterial({color:c,roughness:.78});
 function person(x,z,shirt,skin,hair){
  const root=new THREE.Group();root.position.set(x,0,z);scene.add(root);const torso=new THREE.Group();torso.position.y=1.05;root.add(torso);
  const add=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;p.add(o);return o};
  add(new THREE.CapsuleGeometry(.34,.66,6,12),material(shirt),torso,0,.18,0);
  add(new THREE.SphereGeometry(.27,20,16),material(skin),root,0,1.92,0);
  add(new THREE.SphereGeometry(.275,20,12,0,Math.PI*2,0,Math.PI*.58),material(hair),root,0,2.04,-.015);
  for(const s of [-1,1]){add(new THREE.SphereGeometry(.055,12,10),material(skin),root,s*.265,1.91,0);add(new THREE.SphereGeometry(.025,10,8),material(0x171717),root,s*.105,1.96,.235)}
  add(new THREE.BoxGeometry(.09,.025,.04),material(0x30221c),root,0,1.86,.245);
  const arms=[];for(const s of [-1,1]){const p=new THREE.Group();p.position.set(s*.37,1.42,0);torso.add(p);add(new THREE.CapsuleGeometry(.105,.46,4,8),material(shirt),p,0,-.29,0);add(new THREE.SphereGeometry(.105,12,10),material(skin),p,0,-.57,.015);arms.push(p)}
  const legs=[];for(const s of [-1,1]){const p=new THREE.Group();p.position.set(s*.18,.8,0);root.add(p);add(new THREE.CapsuleGeometry(.14,.55,4,10),material(0x30333a),p,0,-.32,.05);legs.push(p)}
  root.position.y=-.36;torso.rotation.x=-.2;legs.forEach(p=>{p.rotation.x=-1.12;p.position.z=.24});arms.forEach(p=>p.rotation.x=-.9);
  return {root,torso,arms,legs};
 }
 const fahd=person(-1.35,-1.1,0x344b60,0xc38b6b,0x171719);
 const remoteKhalid=person(1.35,-1.1,0x59634c,0xa9765a,0x201a17);remoteKhalid.root.visible=false;
 const raed=person(-3.9,-2.4,0x665044,0xb98262,0x191817);raed.root.visible=false;
 return {fahd,remoteKhalid,raed};
}
