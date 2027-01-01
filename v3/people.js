const defs = {
  fahd:{name:"فهد",height:1.83,skin:0xc98e6d,hair:0x17120f,eye:0x4b3326,shirt:0x15191e,shirt2:0x252b31,pants:0x282d36,shoe:0x15171b,style:"curls"},
  fahd_friend:{name:"صديق فهد",height:1.75,skin:0xd1a07e,hair:0x211915,eye:0x38291e,shirt:0xe5e0d8,shirt2:0xc8d1d4,pants:0x38516a,shoe:0xe1e0db,style:"short"},
  sara:{name:"سارة",height:1.66,skin:0xe3b493,hair:0x94846e,eye:0x87924e,shirt:0x20539a,shirt2:0x2c6ab8,pants:0x292d35,shoe:0xe7e5df,style:"wavy",female:true},
  khalid:{name:"خالد",height:1.76,skin:0xc99470,hair:0x171311,eye:0x493225,shirt:0x20252b,shirt2:0x343b42,pants:0x303e50,shoe:0x17191d,style:"short"},
  ayyad:{name:"عياد",height:1.73,skin:0xd0a07d,hair:0x1a1512,eye:0x3b2c20,shirt:0x17191e,shirt2:0x292d34,pants:0x292d33,shoe:0x151619,style:"curlsLite"},
  mohammed:{name:"محمد",height:1.79,skin:0xd6a37e,hair:0x201914,eye:0x423020,shirt:0xe6e0d6,shirt2:0xc7bba9,pants:0x292d33,shoe:0x1a1c20,style:"short"},
  raed:{name:"رائد",height:1.80,skin:0xc58f6b,hair:0x17110e,eye:0x33231c,shirt:0x282d34,shirt2:0x424852,pants:0x202329,shoe:0x141619,style:"short"}
};

function material(THREE,color,roughness){return new THREE.MeshStandardMaterial({color:color,roughness:roughness==null?0.82:roughness});}
function sphere(THREE,parent,mat,pos,scale,detail){
  const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,detail||20,16),mat);
  mesh.position.set(pos[0],pos[1],pos[2]);mesh.scale.set(scale[0],scale[1],scale[2]);
  mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function capsule(THREE,parent,mat,r,len,pos,rot){
  const mesh=new THREE.Mesh(new THREE.CapsuleGeometry(r,len,5,12),mat);
  mesh.position.set(pos[0],pos[1],pos[2]);if(rot)mesh.rotation.set(rot[0],rot[1],rot[2]);
  mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);return mesh;
}
function tube(THREE,parent,mat,points,r){
  const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(p[0],p[1],p[2])));
  const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,18,r,8,false),mat);
  mesh.castShadow=true;parent.add(mesh);return mesh;
}

export function createPerson(THREE,id){
  const d=defs[id]||defs.fahd, root=new THREE.Group();root.name="SSH_"+id;
  // Age-appropriate teen proportions across the cast; keep Sara's proportions distinct.
  const stature={fahd:1.06,fahd_friend:1.04,sara:1.015,khalid:1.045,ayyad:1.035,mohammed:1.045,raed:1.05};
  root.scale.setScalar(stature[id]||1);
  const skin=material(THREE,d.skin,.65), skinShade=material(THREE,new THREE.Color(d.skin).multiplyScalar(.86).getHex(),.72);
  const hair=material(THREE,d.hair,.9), hairLite=material(THREE,new THREE.Color(d.hair).multiplyScalar(1.35).getHex(),.9);
  const shirt=material(THREE,d.shirt,.92), shirt2=material(THREE,d.shirt2,.9), pants=material(THREE,d.pants,.94);
  const shoe=material(THREE,d.shoe,.72), sole=material(THREE,0xd7d5d0,.88);
  const white=material(THREE,0xf0eae0,.25), iris=material(THREE,d.eye,.22), pupil=material(THREE,0x100d0b,.12);
  const lip=material(THREE,0x9f5c55,.48), mouth=material(THREE,0x34181a,.9);
  const joints={};
  const pelvis=new THREE.Group();pelvis.position.y=.88;root.add(pelvis);joints.pelvis=pelvis;
  sphere(THREE,pelvis,pants,[0,0,0],[.155,.125,.105],24);
  const torso=new THREE.Group();torso.position.set(0,.02,0);pelvis.add(torso);joints.torso=torso;
  capsule(THREE,torso,shirt,.135,.34,[0,.16,0]);
  sphere(THREE,torso,shirt,[0,.29,0],[.18,.115,.115],24);
  sphere(THREE,torso,shirt2,[0,.02,.005],[.145,.10,.11],20);
  // Hoodie details: a soft raised hood, front pocket and drawstrings.
  const hood=new THREE.Mesh(new THREE.TorusGeometry(.105,.027,10,24),shirt);
  hood.position.set(0,.345,-.055);hood.rotation.x=.12;hood.castShadow=true;torso.add(hood);
  const pocket=new THREE.Mesh(new THREE.BoxGeometry(.19,.085,.018),shirt2);
  pocket.position.set(0,.055,.119);pocket.castShadow=true;torso.add(pocket);
  for(const side of [-1,1]){
    const cord=new THREE.Mesh(new THREE.CylinderGeometry(.0035,.0035,.105,8),shirt2);
    cord.position.set(side*.035,.205,.122);cord.rotation.z=side*.08;torso.add(cord);
    sphere(THREE,torso,shirt2,[side*.035,.151,.122],[.008,.009,.008],8);
  }
  const neck=new THREE.Group();neck.position.set(0,.39,0);torso.add(neck);joints.neck=neck;
  capsule(THREE,neck,skin,.048,.07,[0,.035,0]);
  const head=new THREE.Group();head.position.set(0,.105,0);neck.add(head);joints.head=head;
  // Subtle teen body proportions: slightly broader shoulders and a little less oversized head.
  if(!d.female){torso.scale.x=1.035;head.scale.setScalar(.975);}

  sphere(THREE,head,skin,[0,0,0],[.094,.126,.088],28);
  sphere(THREE,head,skinShade,[0,-.064,.012],[.074,.054,.078],20);
  sphere(THREE,head,skin,[0,.004,.074],[.018,.024,.018],16);
  // Subtle nose bridge and tip add definition to the face at gameplay distance.
  sphere(THREE,head,skinShade,[0,-.006,.091],[.010,.027,.012],14);
  sphere(THREE,head,skin,[0,-.024,.099],[.014,.011,.014],14);
  sphere(THREE,head,skin,[.094,-.005,0],[.018,.029,.018],14);
  sphere(THREE,head,skin,[-.094,-.005,0],[.018,.029,.018],14);
  // Eye sockets, eyes, irises and pupils are separate meshes so the gaze reads at gameplay distance.
  for(const side of [-1,1]){
    sphere(THREE,head,skinShade,[side*.043,.022,.072],[.031,.023,.018],16);
    sphere(THREE,head,white,[side*.043,.022,.083],[.025,.016,.011],18);
    sphere(THREE,head,iris,[side*.043,.021,.093],[.0105,.011,.006],14);
    sphere(THREE,head,pupil,[side*.043,.021,.098],[.0055,.007,.0035],12);
    sphere(THREE,head,white,[side*.040,.026,.101],[.0025,.0025,.0015],8);
    const brow=capsule(THREE,head,hair,.006,.026,[side*.043,.052,.082],[0,0,side*.12]);
    brow.scale.x=1.0;
  }
  capsule(THREE,head,skinShade,.008,.016,[0,-.003,.102],[Math.PI/2,0,0]);
  sphere(THREE,head,skin,[0,-.014,.094],[.012,.018,.014],12);
  capsule(THREE,head,mouth,.003,.032,[0,-.043,.084],[Math.PI/2,0,0]);
  sphere(THREE,head,lip,[0,-.039,.084],[.020,.004,.005],12);
  // Hair cap and distinct strands.
  sphere(THREE,head,hair,[0,.080,-.008],[.099,.064,.094],24);
  sphere(THREE,head,hair,[0,.040,-.050],[.096,.090,.055],20);
  if(d.style==="curls"||d.style==="curlsLite"){
    const seed=id==="fahd"?19:31;let s=seed;
    const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296;};
    const count=d.style==="curls"?42:28;
    for(let i=0;i<count;i++){
      const a=rnd()*Math.PI*2, rr=.055+Math.sqrt(rnd())*.038;
      const x=Math.cos(a)*rr,z=-.004+Math.sin(a)*rr*.82;
      const y=.060+Math.sqrt(Math.max(0,1-(x*x+z*z)/.011))*.044;
      if(z>.047&&Math.abs(x)<.062&&y<.106)continue;
      sphere(THREE,head,i%5===0?hairLite:hair,[x,y,z],[.018,.018,.017],12);
    }
    for(let i=0;i<7;i++)sphere(THREE,head,hairLite,[(i-3)*.018,.115+Math.sin(i)*.008,.025],[.018,.018,.020],12);
  }else if(d.style==="wavy"){
    for(const side of [-1,1]){
      tube(THREE,head,hair,[[side*.018,.102,.035],[side*.045,.085,.070],[side*.070,.035,.070],[side*.082,-.045,.035],[side*.075,-.12,.002]],.016);
      tube(THREE,head,hairLite,[[side*.012,.105,.028],[side*.035,.078,.079],[side*.062,.025,.078],[side*.075,-.055,.038]],.006);
      tube(THREE,head,hair,[[side*.080,.03,-.01],[side*.095,-.035,-.018],[side*.090,-.10,-.028],[side*.074,-.15,-.025]],.014);
    }
    sphere(THREE,head,hair,[0,.09,-.035],[.098,.055,.075],22);
    // The center part remains visible between the two front waves.
    tube(THREE,head,hairLite,[[0,.142,-.004],[0,.137,.032],[0,.12,.059]],.003);
  }else{
    sphere(THREE,head,hair,[0,.074,.033],[.091,.048,.068],20);
    sphere(THREE,head,hairLite,[.020,.094,.053],[.038,.018,.030],14);
    for(const side of [-1,1])sphere(THREE,head,hair,[side*.083,.012,-.01],[.018,.045,.038],12);
  }
  // Clothing seams and small natural details.
  capsule(THREE,torso,shirt2,.008,.13,[0,.17,.115],[0,0,0]);
  sphere(THREE,torso,shirt2,[.095,.21,.082],[.022,.018,.008],10);
  // Arms with separate shoulder, elbow and wrist joints.
  for(const side of [-1,1]){
    const shoulder=new THREE.Group();shoulder.position.set(side*.185,.31,0);torso.add(shoulder);joints["arm"+side]=shoulder;
    sphere(THREE,shoulder,shirt,[0,-.018,0],[.067,.073,.065],16);
    capsule(THREE,shoulder,shirt,.047,.205,[side*.012,-.145,0],[0,0,side*.08]);
    const elbow=new THREE.Group();elbow.position.set(side*.018,-.29,0);shoulder.add(elbow);joints["elbow"+side]=elbow;
    sphere(THREE,elbow,shirt,[0,0,0],[.046,.052,.046],14);
    capsule(THREE,elbow,skin,.034,.17,[0,-.125,.004],[0,0,side*.025]);
    sphere(THREE,elbow,skin,[0,-.24,.008],[.033,.042,.031],14);
    const palm=new THREE.Group();palm.position.set(0,-.265,.012);elbow.add(palm);joints["hand"+side]=palm;
    sphere(THREE,palm,skin,[0,-.012,.006],[.032,.045,.018],12);
    for(let f=0;f<4;f++){
      capsule(THREE,palm,skin,.0065,.024,[side*(f-1.5)*.012,-.046,.009],[0,0,side*.03]);
      sphere(THREE,palm,skin,[side*(f-1.5)*.012,-.061,.009],[.006,.008,.006],8);
    }
    capsule(THREE,palm,skin,.008,.022,[side*-.036,-.024,.012],[0,0,side*-.65]);
  }
  // Legs are jointed independently for walk/run cycles.
  for(const side of [-1,1]){
    const thigh=new THREE.Group();thigh.position.set(side*.105,-.055,0);pelvis.add(thigh);joints["leg"+side]=thigh;
    capsule(THREE,thigh,pants,.066,.34,[0,-.205,0]);
    sphere(THREE,thigh,pants,[0,-.37,0],[.052,.060,.056],14);
    const knee=new THREE.Group();knee.position.set(0,-.39,0);thigh.add(knee);joints["knee"+side]=knee;
    capsule(THREE,knee,pants,.043,.33,[0,-.19,0]);
    capsule(THREE,knee,shoe,.043,.07,[0,-.39,.015],[Math.PI/2,0,0]);
    const foot=new THREE.Group();foot.position.set(0,-.405,.045);knee.add(foot);joints["foot"+side]=foot;
    sphere(THREE,foot,shoe,[0,-.005,.045],[.052,.032,.090],16);
    sphere(THREE,foot,sole,[0,-.031,.045],[.052,.008,.087],12);
  }
  const props=new THREE.Group();props.visible=false;root.add(props);
  const padBody=new THREE.Mesh(new THREE.BoxGeometry(.15,.028,.075),material(THREE,0x171a20,.55));padBody.castShadow=true;props.add(padBody);
  sphere(THREE,props,material(THREE,0xd8d6cd,.4),[.047,.016,.014],[.008,.005,.008],8);
  sphere(THREE,props,material(THREE,0xd8d6cd,.4),[-.047,.016,-.014],[.008,.005,.008],8);
  props.position.set(0,1.13,.32);
  const character={
    id:id,def:d,group:root,joints:joints,props:props,pose:"idle",mood:"neutral",time:0,
    setPose(name){this.pose=name||"idle";return this;},
    setMood(name){this.mood=name||"neutral";return this;},
    showPad(visible){props.visible=!!visible;return this;},
    update(dt,moving,sprinting){
      this.time+=dt;const t=this.time,w=moving?Math.sin(t*(sprinting?15:9)):0;
      pelvis.rotation.z=Math.sin(t*1.7)*.012;
      torso.rotation.x=(moving?(sprinting ? 0.08 : 0.035):.018)+Math.sin(t*1.6)*.012;
      head.rotation.y=Math.sin(t*.62)*.055;
      head.rotation.x=this.mood==="sad"?.11:(this.mood==="shock"?-.12:Math.sin(t*.9)*.018);
      for(const side of [-1,1]){
        joints["leg"+side].rotation.x=moving?w*side*(sprinting ? 0.67 : 0.43):Math.sin(t*1.1+side)*.018;
        joints["knee"+side].rotation.x=moving?Math.max(0,-w*side)*.9:0;
        joints["foot"+side].rotation.x=moving?Math.max(0,w*side)*.16:0;
        joints["arm"+side].rotation.x=moving?-w*side*(sprinting ? 0.52 : 0.30):Math.sin(t*1.25+side)*.018;
        joints["elbow"+side].rotation.x=moving?-.14:0;
      }
      if(this.pose==="sit"){
        pelvis.rotation.x=-.16;
        joints["leg-1"].rotation.x=-1.1;joints["leg1"].rotation.x=-1.1;
        joints["knee-1"].rotation.x=1.4;joints["knee1"].rotation.x=1.4;
      }
      if(this.pose==="talk"){joints["arm1"].rotation.z=-.16+Math.sin(t*3)*.10;}
      if(this.pose==="shock"){joints["arm-1"].rotation.z=.35;joints["arm1"].rotation.z=-.35;}
      if(this.pose==="sad"){torso.rotation.x=.15;head.rotation.x=.13;}
    }
  };
  return character;
}
export const CHARACTER_IDS=Object.keys(defs);
export const CHARACTER_DEFS=defs;