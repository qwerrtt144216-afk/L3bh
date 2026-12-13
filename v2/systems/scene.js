import * as THREE from 'https://esm.sh/three@0.160.0';
export function createScene(){
 const scene=new THREE.Scene();scene.background=new THREE.Color(0x9eb9c9);scene.fog=new THREE.Fog(0x9eb9c9,18,48);
 const camera=new THREE.PerspectiveCamera(48,innerWidth/innerHeight,.1,100);camera.position.set(0,3.2,8.7);
 const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 document.getElementById('world').replaceChildren(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xddeeff,0x5d4938,2.1));const sun=new THREE.DirectionalLight(0xffe1b5,3);sun.position.set(-5,9,6);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
 const mat=(c,r=.82,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
 const add=(g,m,p,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;p.add(o);return o};
 const room=new THREE.Group();scene.add(room);
 add(new THREE.BoxGeometry(12,.25,12),mat(0x806d5b),room,0,-.13,0);
 add(new THREE.BoxGeometry(12,3,.2),mat(0xcbb99b),room,0,1.5,-5.9);
 add(new THREE.BoxGeometry(.2,3,12),mat(0xcbb99b),room,-5.9,1.5,0);add(new THREE.BoxGeometry(.2,3,12),mat(0xcbb99b),room,5.9,1.5,0);
 add(new THREE.BoxGeometry(3.2,1.45,.035),mat(0x8fb7ca,.22,.1),room,-3.1,2.05,-5.77);
 add(new THREE.BoxGeometry(3.6,2.1,.22),mat(0x202932,.45,.12),room,0,1.9,-5.2);
 const tv=document.createElement('canvas');tv.width=640;tv.height=360;const c=tv.getContext('2d');const grad=c.createLinearGradient(0,0,640,360);grad.addColorStop(0,'#172c40');grad.addColorStop(1,'#667f83');c.fillStyle=grad;c.fillRect(0,0,640,360);c.fillStyle='#b8a57c';c.fillRect(0,230,640,130);c.fillStyle='#f2e8d1';c.font='bold 28px sans-serif';c.fillText('MATCH 01',24,42);const tex=new THREE.CanvasTexture(tv);tex.colorSpace=THREE.SRGBColorSpace;add(new THREE.PlaneGeometry(3.36,1.86),new THREE.MeshBasicMaterial({map:tex}),room,0,1.92,-5.075);
 add(new THREE.BoxGeometry(2.6,.14,1.1),mat(0x60452f),room,3.8,.85,-3.9);
 const resize=()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)};addEventListener('resize',resize);
 let aimX=0,aimY=0,drag=null;renderer.domElement.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture(e.pointerId)});renderer.domElement.addEventListener('pointermove',e=>{if(!drag)return;aimX=Math.max(-1.3,Math.min(1.3,aimX+(e.clientX-drag.x)*.004));aimY=Math.max(-.25,Math.min(.55,aimY+(e.clientY-drag.y)*.002));drag={x:e.clientX,y:e.clientY}});renderer.domElement.addEventListener('pointerup',()=>drag=null);renderer.domElement.addEventListener('pointercancel',()=>drag=null);
 let closeup=true;return {scene,camera,renderer,setCloseup(v){closeup=v},render(){if(closeup){camera.position.lerp(new THREE.Vector3(-1.35,2.05,3.1),.045);camera.lookAt(-1.35,1.92,0)}else{camera.position.x+=(aimX-camera.position.x)*.025;camera.position.y+=(3.2+aimY-camera.position.y)*.025;camera.position.z+=(8.7-camera.position.z)*.025;camera.lookAt(0,1.1,-1.6)}renderer.render(scene,camera)},setWeather(type){const rainy=type==='rain';scene.background.set(rainy?0x465565:0x9eb9c9);scene.fog.color.copy(scene.background);sun.intensity=rainy?1.15:3}};
}
