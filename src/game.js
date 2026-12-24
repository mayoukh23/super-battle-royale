import * as THREE from 'three';

const stageEl = document.getElementById('stage');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8bc9ee);
scene.fog = new THREE.Fog(0x8bc9ee, 24, 62);

const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 120);
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
stageEl.appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdaf5ff, 0x39415f, 2.0));
const sun = new THREE.DirectionalLight(0xfff1d6, 3.3);
sun.position.set(-7, 13, 8);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
sun.shadow.camera.left = -16; sun.shadow.camera.right = 16;
sun.shadow.camera.top = 16; sun.shadow.camera.bottom = -16;
scene.add(sun);
const rim = new THREE.DirectionalLight(0x58cfff, 1.6);
rim.position.set(8, 6, -9); scene.add(rim);

const mats = {};
function material(color, roughness = 0.72, metalness = 0) {
  const key = `${color}-${roughness}-${metalness}`;
  if (!mats[key]) mats[key] = new THREE.MeshStandardMaterial({ color, roughness, metalness });
  return mats[key];
}
function mesh(geo, mat, parent, x=0, y=0, z=0, cast=true) {
  const m = new THREE.Mesh(geo, mat); m.position.set(x,y,z); m.castShadow=cast; m.receiveShadow=true; parent.add(m); return m;
}
function box(parent,w,h,d,mat,x,y,z,cast=true) {
  return mesh(new THREE.BoxGeometry(w,h,d),mat,parent,x,y,z,cast);
}
function ball(parent,r,mat,x,y,z,sx=1,sy=1,sz=1) {
  const m=mesh(new THREE.SphereGeometry(r,18,14),mat,parent,x,y,z);
  m.scale.set(sx,sy,sz); return m;
}
function capsule(parent,r,len,mat,x,y,z) {
  return mesh(new THREE.CapsuleGeometry(r,len,4,9),mat,parent,x,y,z);
}
function torus(parent,r,tube,mat,x,y,z,rx=0,ry=0,rz=0) {
  const m=mesh(new THREE.TorusGeometry(r,tube,8,48),mat,parent,x,y,z,false);
  m.rotation.set(rx,ry,rz); return m;
}

let arenaGroup = new THREE.Group(); scene.add(arenaGroup);
function clearArena(){ scene.remove(arenaGroup); arenaGroup=new THREE.Group(); scene.add(arenaGroup); }
function makeArena(kind) {
  clearArena();
  const sky = kind==='neon' ? 0x354b83 : kind==='ember' ? 0x8c4c48 : 0x8bc9ee;
  scene.background.setHex(sky);
  scene.fog.color.setHex(sky);
  const floorMat = material(kind==='neon'?0x263653:kind==='ember'?0x624744:0x55718b);
  const deck = mesh(new THREE.BoxGeometry(15,0.65,8.5),floorMat,arenaGroup,0,-0.38,0);
  const top = box(arenaGroup,14.6,.18,8.1,material(kind==='neon'?0x52718e:kind==='ember'?0xa76c53:0xc4d9dc),0,-.02,0,false);
  top.receiveShadow=true;
  box(arenaGroup,14.9,.12,8.4,material(0xf5c969,.38,.35),0,-.12,0,false);
  // Floor panels and trim
  for(let x=-6;x<=6;x+=2) {
    box(arenaGroup,1.92,.018,7.8,material(kind==='neon'?0x718aa0:kind==='ember'?0xc58c6c:0xe1ece7),x,0.08,0,false);
    box(arenaGroup,.025,.022,7.85,material(0x647d94),x+1,0.095,0,false);
  }
  torus(arenaGroup,6.7,.055,material(kind==='neon'?0x51eaff:0xffd66e,.35,.45),0,.12,0,Math.PI/2);
  // Floating platform underside
  const underside=mesh(new THREE.ConeGeometry(5.8,4.4,8),material(kind==='ember'?0x5a293a:0x455d82),arenaGroup,0,-2.8,0);
  underside.rotation.x=Math.PI;
  // Back pillars and glowing caps
  for(let i=0;i<8;i++){
    const x=-7.3+i*2.08;
    const p=mesh(new THREE.CylinderGeometry(.3,.42,3.4,8),material(kind==='neon'?0x304b74:kind==='ember'?0x78404b:0x6a7891),arenaGroup,x,1.65,-4.7);
    const cap=ball(arenaGroup,.39,material(kind==='neon'?0x47dfff:kind==='ember'?0xff8a49:0xffd875),x,3.43,-4.7,1,1.12,1);
    torus(arenaGroup,.42,.045,material(0xffe8a0,.3,.45),x,3.18,-4.7,Math.PI/2);
  }
  // Two ornate gates, roofline, banners
  for(const side of [-1,1]){
    const x=side*5.9;
    box(arenaGroup,.28,4.3,.35,material(kind==='neon'?0x334d7a:0x9a4c45),x,2.1,-5.6);
    box(arenaGroup,.28,4.3,.35,material(kind==='neon'?0x334d7a:0x9a4c45),x+1.5,2.1,-5.6);
    box(arenaGroup,2.05,.32,.55,material(kind==='neon'?0x51dfff:0xffd16a,.4,.35),x+.75,4.15,-5.6);
    const banner=box(arenaGroup,.8,1.65,.08,material(side<0?0x267cbd:0xb84c57),x+.75,2.75,-5.38,false);
    banner.rotation.z=side*.04;
  }
  // Decorative lanterns
  for(let i=0;i<6;i++){
    const x=-5+i*2;
    const l=mesh(new THREE.CylinderGeometry(.18,.23,.6,10),material(0x243752,.45,.4),arenaGroup,x,1.2,-3.9);
    ball(arenaGroup,.23,material(kind==='neon'?0x45eaff:kind==='ember'?0xff6d4d:0xffd16a,.3,.1),x,1.65,-3.9,1,1.15,1);
  }
  // Distant island silhouettes and drifting cloud banks
  for(let i=0;i<7;i++){
    const x=-13+i*4.3, z=-12-(i%2)*3, y=1+(i%3)*1.3;
    const island=mesh(new THREE.ConeGeometry(1.8,3.5,6),material(kind==='ember'?0x704a55:0x607d9c),arenaGroup,x,y,z);
    island.rotation.z=Math.PI;
    for(let j=0;j<3;j++) ball(arenaGroup,.85,material(0xe6f4ff,.95),x+(j-1)*.65,y+1.4,z,.95,.48,.8);
  }
  // Glowing motes
  for(let i=0;i<28;i++){
    const x=(Math.random()-.5)*18,y=.5+Math.random()*5,z=-2-Math.random()*8;
    const mote=ball(arenaGroup,.045,material(kind==='neon'?0x62efff:kind==='ember'?0xffa45c:0xfff0a0,.3),x,y,z);
    mote.userData={phase:Math.random()*6,baseY:y};
  }
}

const fighterDefs = {
  goku:{name:'GOKU',title:'SAIYAN MARTIAL ARTIST',skin:0xf2c49d,suit:0xf07822,accent:0x42a9ff,hair:0x171923,boot:0x174a9a,glove:0xf0bd45,mark:0xffe7bd,style:'spiky',special:'KAMEHAMEHA',power:0x55c9ff},
  gojo:{name:'GOJO SATORU',title:'THE LIMITLESS SORCERER',skin:0xf0c9b4,suit:0x111827,accent:0x65bfff,hair:0xf0f4ff,boot:0x101827,glove:0x1d2940,mark:0xffffff,style:'white',special:'HOLLOW PURPLE',power:0x9a7cff},
  naruto:{name:'NARUTO',title:'HIDDEN LEAF NINJA',skin:0xf2c49e,suit:0xf07824,accent:0x202b42,hair:0xf7bd32,boot:0x28364c,glove:0x27364b,mark:0xfff0c7,style:'spiky',special:'RASENGAN',power:0x55aaff},
  shinchan:{name:'SHINCHAN',title:'THE CHAOS KID',skin:0xf3c9a5,suit:0xe94436,accent:0xffd52f,hair:0x17151a,boot:0x344d9a,glove:0xf0c4a1,mark:0xffffff,style:'bowl',special:'BUTT-SHOCK BLAST',power:0xff6d46}
};

function makeFighter(id, x, facing) {
  const def=fighterDefs[id], root=new THREE.Group(); root.position.set(x,0,0); root.rotation.y=facing;
  scene.add(root);
  const skin=material(def.skin,.82), suit=material(def.suit,.58), accent=material(def.accent,.38,.18), hair=material(def.hair,.7), boot=material(def.boot,.55), glove=material(def.glove,.45,.08);
  const dark=material(0x171b2a), eye=material(0x172033,.3), white=material(0xffffff,.28), gold=material(0xffd36c,.35,.45);
  const legs=[];
  // Chunky, readable anime proportions: hips, articulated knees, boots and layered costume.
  for(const side of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(side*.22,.98,0); root.add(leg);
    capsule(leg,.17,.39,suit,0,-.23,0);
    ball(leg,.18,accent,0,-.43,.015,1,.72,.9);
    const shin=new THREE.Group(); shin.position.set(0,-.48,0); leg.add(shin);
    capsule(shin,.125,.35,side===1?boot:suit,0,-.19,0);
    const bootMesh=mesh(new THREE.SphereGeometry(1,18,14),boot,shin,0,-.43,.13); bootMesh.scale.set(.22,.13,.34);
    box(shin,.19,.055,.34,glove,0,-.35,.19);
    legs.push(leg);
  }
  const torso=new THREE.Group(); torso.position.y=1.38; root.add(torso);
  // Costume torso, collar, belt and character-specific layers.
  capsule(torso,.37,.68,suit,0,0,0);
  if(id==='goku'){
    capsule(torso,.245,.62,material(0x174b9b),0,.01,.13);
    box(torso,.75,.13,.47,material(0x174b9b),0,.29,0);
    box(torso,.72,.13,.48,material(0x174b9b),0,-.37,0);
    box(torso,.73,.13,.48,material(0x174b9b),0,-.30,.04);
    box(torso,.74,.12,.48,material(0x174b9b),0,.32,.02);
    box(torso,.18,.12,.52,material(0xffdf54),0,-.38,.12);
  } else if(id==='gojo'){
    box(torso,.68,.12,.43,material(0x28364d),0,.31,.02);
    box(torso,.12,.52,.04,material(0x27364c),0,-.03,.34);
    torus(torso,.37,.045,material(0x8b9ab5,.35,.5),0,.31,0,Math.PI/2);
  } else if(id==='naruto'){
    box(torso,.72,.16,.46,material(0x202b42),0,.25,0);
    box(torso,.17,.62,.055,material(0x202b42),0,-.02,.35);
    box(torso,.7,.12,.45,material(0x202b42),0,-.38,0);
    ball(torso,.12,material(0x202b42),0,.4,.08,1,.55,1);
  } else {
    box(torso,.73,.12,.46,material(0xffd52f),0,-.37,0);
    ball(torso,.13,skin,0,.36,.06,1,.6,1);
  }
  // Shoulder caps and fully articulated arms with elbows and oversized anime fists.
  const arms=[];
  for(const side of [-1,1]){
    const arm=new THREE.Group(); arm.position.set(side*.49,.25,0); torso.add(arm);
    ball(arm,.205,accent,0,-.04,0,1.05,.9,1);
    capsule(arm,.145,.36,suit,0,-.25,0);
    const elbow=ball(arm,.14,skin,0,-.47,.015);
    const fore=new THREE.Group(); fore.position.set(0,-.49,.015); arm.add(fore);
    capsule(fore,.125,.29,id==='goku'?material(0x174b9b):id==='naruto'?material(0x26344a):suit,0,-.16,0);
    if(id==='goku'||id==='naruto') torus(fore,.13,.035,glove,0,-.05,0,Math.PI/2);
    const fist=ball(fore,.17,id==='gojo'?glove:skin,0,-.38,.09,1.08,.9,1.05);
    // Knuckle plates add readable silhouette and highlights.
    for(let k=0;k<3;k++) ball(fore,.035,glove,(k-1)*.075,-.39,.225,.9,.8,.65);
    arm.userData.fore=fore; arm.userData.fist=fist; arm.userData.side=side; arms.push(arm);
  }
  capsule(root,.13,.18,skin,0,1.9,0);
  const head=new THREE.Group(); head.position.set(0,2.2,0); root.add(head);
  const headRadius=id==='shinchan'?.39:.34;
  ball(head,headRadius,skin,0,0,0,id==='shinchan'?1.06:1,.98,.92);
  for(const side of [-1,1]) ball(head,.085,skin,side*(id==='shinchan'?.37:.32),-.035,0);
  if(id==='gojo'){
    // Signature black blindfold with layered white swept spikes.
    box(head,.67,.145,.62,dark,0,.015,.285);
    box(head,.69,.045,.05,material(0x53617b),0,-.055,.59);
  } else {
    for(const side of [-1,1]){
      const eyeWhite=ball(head,id==='shinchan'?.075:.064,white,side*(id==='shinchan'?.13:.125),.02,.294,1,1,.42);
      ball(head,id==='shinchan'?.035:.032,eye,side*(id==='shinchan'?.13:.125),.018,.326);
      ball(head,.014,white,side*.125+.01,.04,.345);
      const brow=box(head,id==='shinchan'?.18:.14,id==='shinchan'?.065:.035,.035,hair,side*.125,.14,.29); brow.rotation.z=side*.12;
    }
  }
  // Character-specific hair silhouettes.
  if(def.style==='bowl'){
    ball(head,.36,hair,0,.22,-.02,1.06,.63,1.02);
    const fringe=mesh(new THREE.SphereGeometry(.27,16,10),hair,head,0,.16,.2); fringe.scale.set(1,.45,.45);
  } else {
    ball(head,.34,hair,0,.22,-.025,1.04,.64,1);
    const count=id==='gojo'?9:11;
    for(let i=0;i<count;i++){
      const a=(i/(count-1))*Math.PI*1.45-.22;
      const spike=mesh(new THREE.ConeGeometry(id==='gojo'?.115:.145,id==='gojo'?.42:.53,7),hair,head,Math.cos(a)*.23,.35+Math.sin(a)*.09,-.015);
      spike.rotation.z=-Math.cos(a)*.72; spike.rotation.x=Math.sin(a)*.32;
    }
    if(id==='naruto') for(const side of [-1,1]){
      const sideSpike=mesh(new THREE.ConeGeometry(.11,.36,6),hair,head,side*.28,.16,.02); sideSpike.rotation.z=-side*.9;
    }
  }
  if(id==='goku'){
    // Orange gi with blue wrist/boot accents and a blue waist sash.
    box(root,.63,.13,.45,material(0x174b9b),0,1.02,0);
    for(const side of [-1,1]){const wrist=torus(arms[side===-1?0:1].userData.fore,.13,.035,material(0x174b9b),0,-.06,0,Math.PI/2);}
  }
  if(id==='gojo'){
    // Raised collar and white hair tufts at the crown.
    box(torso,.74,.24,.18,dark,0,.48,.04);
    for(let i=0;i<3;i++){const t=mesh(new THREE.ConeGeometry(.12,.3,6),hair,head,(i-1)*.13,.48,-.02);t.rotation.z=(i-1)*-.28;}
  }
  if(id==='naruto'){
    const plate=box(head,.35,.15,.055,material(0x8b9caf,.32,.65),0,.22,.34);
    box(head,.12,.045,.018,material(0x34475e),0,.22,.373);
    for(const side of [-1,1]) for(let j=0;j<3;j++){
      const whisker=box(head,.13,.018,.018,material(0x9b553d),side*.22,-.08-j*.045,.31); whisker.rotation.z=side*.12;
    }
  }
  if(id==='shinchan'){
    // Round cheeky face and simple thick brows; short legs emphasize his silhouette.
    for(const side of [-1,1]) ball(head,.075,material(0xf29c83),side*.24,-.13,.27,1,.65,.25);
    box(root,.55,.18,.43,material(0xffd52f),0,.68,0);
  }
  // Back accessory, belt details and aura ring.
  if(id==='goku'){
    const knot=ball(torso,.12,material(0x174b9b),0,-.34,-.3); knot.scale.set(1,.8,1);
    const sash=mesh(new THREE.BoxGeometry(.12,.65,.08),material(0x174b9b),torso,.27,-.5,-.05); sash.rotation.z=-.28;
  }
  if(id==='naruto'){
    const pouch=box(root,.2,.24,.13,material(0x9c6845),.31,.9,-.12); pouch.rotation.z=-.1;
  }
  const aura=torus(root,.74,.027,accent,0,.12,0,Math.PI/2);
  const shadow=mesh(new THREE.CircleGeometry(.62,32),new THREE.MeshBasicMaterial({color:0x111827,transparent:true,opacity:.22,depthWrite:false}),root,0,.015,0,false); shadow.rotation.x=-Math.PI/2;
  return {root,id,def,torso,head,arms,legs,aura,shadow,health:100,meter:0,attack:null,stun:0,vy:0,onGround:true,block:false,walk:0,flash:0,aiCooldown:0,combo:0,lastAttack:'',comboTimer:0,hitFlash:0};
}

let player=null,cpu=null,selected='goku',arena='sky',difficulty='normal',active=false,paused=false,ended=false;
let seconds=60,lastFrame=performance.now(),elapsed=0,effects=[],projectiles=[];
let lastPortrait=innerHeight>innerWidth;
const keys={};
const joystick={x:0,y:0,pointer:null};
let cpuLevel=1;

function randomOther(id){const pool=Object.keys(fighterDefs).filter(k=>k!==id);return pool[Math.floor(Math.random()*pool.length)]||'goku';}
function setOrientationView(){
  const portrait=innerHeight>innerWidth;
  camera.aspect=innerWidth/innerHeight;
  camera.fov=portrait?43:39;
  camera.position.set(0,portrait?5.25:5.65,portrait?15.5:14.1);
  camera.lookAt(0,portrait?1.55:1.5,0);
  camera.updateProjectionMatrix();
  document.getElementById('orientation-label').textContent=portrait?'PORTRAIT ARENA':'LANDSCAPE ARENA';
  document.getElementById('mobile-controls').classList.toggle('portrait-controls',portrait);
  renderer.setSize(innerWidth,innerHeight);
}
function setHealthUI(){
  if(!player||!cpu)return;
  document.getElementById('player-health').style.width=`${player.health}%`;
  document.getElementById('cpu-health').style.width=`${cpu.health}%`;
  document.getElementById('player-meter').style.width=`${player.meter}%`;
  document.getElementById('cpu-meter').style.width=`${cpu.meter}%`;
}
function resetStick(){joystick.x=0;joystick.y=0;document.getElementById('stick-knob').style.transform='translate(0px,0px)';}
function announce(text){const el=document.getElementById('center-message');el.textContent=text;el.style.opacity='1';clearTimeout(announce.timer);announce.timer=setTimeout(()=>el.style.opacity='0',850);}
function comboText(text){const el=document.getElementById('combo-callout');el.textContent=text;el.classList.add('show');clearTimeout(comboText.timer);comboText.timer=setTimeout(()=>el.classList.remove('show'),720);}
function makeBurst(position,color,amount=18,scale=1){
  const group=new THREE.Group();scene.add(group);
  const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.96});
  const particles=[];
  for(let i=0;i<amount;i++){
    const p=mesh(new THREE.IcosahedronGeometry(.045+Math.random()*.045,0),mat,group,(Math.random()-.5)*.18,(Math.random()-.5)*.18,(Math.random()-.5)*.18,false);
    particles.push({mesh:p,v:new THREE.Vector3((Math.random()-.5)*5,Math.random()*4,(Math.random()-.5)*3)});
  }
  group.position.copy(position);
  effects.push({group,particles,life:.55,max:.55,scale});
}
function spawnProjectile(attacker,target){
  const color=attacker.def.power||attacker.def.accent;
  const core=attacker.id==='shinchan'?new THREE.SphereGeometry(.38,20,16):attacker.id==='naruto'?new THREE.SphereGeometry(.3,24,18):new THREE.IcosahedronGeometry(.34,2);
  const orb=mesh(core,new THREE.MeshBasicMaterial({color,emissive:color,emissiveIntensity:1.8}),scene,attacker.root.position.x,1.55,.1);
  if(attacker.id==='goku'){
    torus(orb,.48,.045,new THREE.MeshBasicMaterial({color:0xffffff,emissive:color,emissiveIntensity:1.25}),0,0,0,Math.PI/2);
    torus(orb,.34,.025,new THREE.MeshBasicMaterial({color,emissive:color,emissiveIntensity:1.2}),Math.PI/2,0,0);
  } else if(attacker.id==='gojo'){
    torus(orb,.52,.055,new THREE.MeshBasicMaterial({color:0xe6dfff,emissive:color,emissiveIntensity:1.5}),.4,0,0);
    torus(orb,.39,.035,new THREE.MeshBasicMaterial({color:0xffffff,emissive:color,emissiveIntensity:1.4}),0,.8,.3);
  } else if(attacker.id==='naruto'){
    for(let i=0;i<3;i++){const ring=torus(orb,.34+i*.055,.035,new THREE.MeshBasicMaterial({color:0xdaf5ff,emissive:color,emissiveIntensity:1.7}),i*.85,i*.7,0);ring.rotation.y=i*.8;}
  } else {
    const star=mesh(new THREE.OctahedronGeometry(.48,0),new THREE.MeshBasicMaterial({color:0xffdf63,emissive:0xff713f,emissiveIntensity:1.2}),orb,0,0,0);
    star.scale.set(1.1,1.1,.55);
  }
  projectiles.push({orb,from:attacker,target,life:1.25,speed:attacker.id==='gojo'?15:12.5,damage:attacker.id==='gojo'?32:30});
  makeBurst(new THREE.Vector3(attacker.root.position.x,1.5,.1),color,20,1.2);
}
function setBlock(f,value){f.block=value&&f.stun<=0;}
function hit(target,damage,source,knock=2.2){
  if(target.health<=0)return;
  const actual=target.block?damage*.16:damage;
  target.health=Math.max(0,target.health-actual);
  target.stun=target.block?.08:.24;
  target.flash=.18;
  target.root.position.x+=Math.sign(target.root.position.x-source.root.position.x)*knock*(target.block?.12:1);
  if(source===player)player.meter=Math.min(100,player.meter+Math.round(actual*.75)+3);
  else cpu.meter=Math.min(100,cpu.meter+Math.round(actual*.55)+2);
  makeBurst(new THREE.Vector3(target.root.position.x,1.35,.05),target.block?0x9feaff:source.def.accent,target.block?9:16,target.block?.6:1);
  setHealthUI();
}
function performAttack(attacker,target,type){
  if(!active||paused||ended||attacker.attack||attacker.stun>0)return;
  if(type==='super'&&attacker.meter<100){if(attacker===player)announce('SUPER NOT READY');return;}
  if(type==='super'){attacker.meter=0;spawnProjectile(attacker,target);attacker.attack={type,t:0,duration:.78,hit:true};announce(attacker.def.special+'!');makeBurst(new THREE.Vector3(attacker.root.position.x,1.3,0),attacker.def.power||attacker.def.accent,36,1.6);setHealthUI();return;}
  const duration=type==='grab'?.48:type==='kick'?.4:.3;
  attacker.attack={type,t:0,duration,hit:false};
  const d=Math.abs(attacker.root.position.x-target.root.position.x);
  const close=d<(type==='grab'?1.75:2.05);
  const sequence=attacker.lastAttack+type;
  attacker.comboTimer=.85;
  if(attacker.comboTimer>0&&sequence==='punchpunchpunch'){attacker.combo++;comboText('3 HIT COMBO!');}
  else if(sequence.endsWith('punchkickkick')||sequence==='kickkick'){attacker.combo++;comboText('POWER COMBO!');}
  else attacker.combo=1;
  attacker.lastAttack=(attacker.lastAttack+type).slice(-16);
  if(close){
    const delay=type==='grab'?.16:type==='kick'?.18:.12;
    setTimeout(()=>{
      if(!active||ended||target.health<=0)return;
      let dmg=type==='grab'?15:type==='kick'?11:7;
      if(attacker.combo>=3)dmg*=1.45;
      hit(target,dmg,attacker,type==='grab'?3:2.3);
      if(type==='grab'){target.root.position.x+=Math.sign(attacker.root.position.x-target.root.position.x)*.45;makeBurst(new THREE.Vector3(target.root.position.x,1.25,.1),0xffe2a0,10);}
    },delay*1000);
  }
}
function playerAction(type){if(!player||!active||paused)return;performAttack(player,cpu,type);}
document.querySelectorAll('.action-button').forEach(btn=>{
  btn.addEventListener('pointerdown',e=>{e.preventDefault();btn.classList.add('pressed');playerAction(btn.dataset.action);});
  const release=()=>btn.classList.remove('pressed');
  btn.addEventListener('pointerup',release);btn.addEventListener('pointercancel',release);btn.addEventListener('pointerleave',release);
});

const joystickZone=document.getElementById('joystick-zone');
const stickRing=document.querySelector('.stick-ring');
const knob=document.getElementById('stick-knob');
function updateJoystick(e){
  const rect=stickRing.getBoundingClientRect(),cx=rect.left+rect.width/2,cy=rect.top+rect.height/2;
  let dx=e.clientX-cx,dy=e.clientY-cy;const max=rect.width*.34;
  const len=Math.hypot(dx,dy);if(len>max){dx=dx/len*max;dy=dy/len*max;}
  joystick.x=dx/max;joystick.y=dy/max;
  knob.style.transform=`translate(${dx}px,${dy}px)`;
}
joystickZone.addEventListener('pointerdown',e=>{e.preventDefault();joystick.pointer=e.pointerId;joystickZone.setPointerCapture(e.pointerId);updateJoystick(e);});
joystickZone.addEventListener('pointermove',e=>{if(joystick.pointer===e.pointerId)updateJoystick(e);});
function releaseStick(e){if(joystick.pointer===e.pointerId){joystick.pointer=null;resetStick();}}
joystickZone.addEventListener('pointerup',releaseStick);joystickZone.addEventListener('pointercancel',releaseStick);
joystickZone.addEventListener('lostpointercapture',()=>{joystick.pointer=null;resetStick();});

const keyBindings={KeyA:'left',ArrowLeft:'left',KeyD:'right',ArrowRight:'right',KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',KeyJ:'punch',KeyK:'kick',KeyI:'grab',KeyL:'super',Space:'block'};
addEventListener('keydown',e=>{
  const b=keyBindings[e.code];if(!b)return;e.preventDefault();
  if(!keys[b]&&['punch','kick','grab','super'].includes(b))playerAction(b);
  keys[b]=true;
  if(e.code==='Escape'&&active)togglePause();
});
addEventListener('keyup',e=>{const b=keyBindings[e.code];if(b)keys[b]=false;});

function keyboardAxis(){return (keys.right?1:0)-(keys.left?1:0);}
function playerInput(){
  const x=Math.abs(joystick.x)>.18?joystick.x:keyboardAxis();
  const y=Math.abs(joystick.y)>.25?joystick.y:((keys.down?1:0)-(keys.up?1:0));
  return {x,y,block:!!keys.block};
}
function updateFighter(f,dt,isPlayer){
  f.walk+=dt*9;f.comboTimer=Math.max(0,f.comboTimer-dt);if(f.comboTimer===0)f.combo=0;
  f.stun=Math.max(0,f.stun-dt);f.flash=Math.max(0,f.flash-dt);
  if(f.attack){f.attack.t+=dt;if(f.attack.t>=f.attack.duration)f.attack=null;}
  let move=0,vertical=0;
  if(isPlayer){
    const input=playerInput();move=input.x;vertical=input.y;
    // Hold away from the CPU to guard. Space is also available on keyboard.
    const toward=Math.sign(cpu.root.position.x-f.root.position.x);
    const away=Math.abs(input.x)>.38 && Math.sign(input.x)!==toward;
    f.block=(input.block||away)&&f.stun<=0;
    if(vertical<-.58&&f.onGround&&f.stun<=0){f.vy=7.2;f.onGround=false;makeBurst(new THREE.Vector3(f.root.position.x,.18,.05),0xd8f6ff,7,.55);}
  }else{
    const dx=player.root.position.x-f.root.position.x,dist=Math.abs(dx);
    f.block=false;
    const aggression=difficulty==='hard'?1.0:difficulty==='easy'?.48:.72;
    if(dist>1.65)move=Math.sign(dx);
    if(dist<2.25&&f.aiCooldown<=0){
      const r=Math.random();
      performAttack(f,player,r<.12&&f.meter>=100?'super':r<.28?'grab':r<.62?'kick':'punch');
      f.aiCooldown=(difficulty==='hard'?.72:difficulty==='easy'?1.35:1.0)/aggression;
    }
    f.aiCooldown=Math.max(0,f.aiCooldown-dt);
    if(difficulty==='hard'&&dist<2.7&&Math.random()<.008)f.block=true;
    if(Math.random()<.002&&f.onGround){f.vy=6.3;f.onGround=false;}
  }
  if(f.stun<=0&&f.attack===null){
    f.root.position.x+=move*(isPlayer?5.0:((difficulty==='hard'?3.2:2.45)))*dt;
    if(Math.abs(move)>.12)f.root.position.z=Math.sin(f.walk)*.035;
  }
  const targetX=isPlayer?cpu.root.position.x:player.root.position.x;
  const facingRight=targetX>f.root.position.x;
  f.root.rotation.y=facingRight?Math.PI/2:-Math.PI/2;
  // Gravity and crouch
  f.vy-=18*dt;f.root.position.y+=f.vy*dt;
  if(f.root.position.y<=0){f.root.position.y=0;f.vy=0;f.onGround=true;}
  f.root.position.x=THREE.MathUtils.clamp(f.root.position.x,-6.1,6.1);
  f.root.position.z=THREE.MathUtils.clamp(f.root.position.z,-1.2,1.2);
  const crouch=vertical>.55&&isPlayer;
  f.torso.position.y=1.38-(crouch?.22:0);
  f.head.position.y=2.2-(crouch?.22:0);
  const moving=Math.abs(move)>.15;
  const phase=f.attack?Math.min(1,f.attack.t/f.attack.duration):0;
  const swing=Math.sin(phase*Math.PI);
  f.torso.rotation.z=f.attack?(f.attack.type==='kick'?.13:-swing*.3):Math.sin(f.walk)*.035;
  f.torso.rotation.x=crouch?.16:(moving?Math.sin(f.walk*2)*.035:0);
  f.head.rotation.z=f.block?0:Math.sin(f.walk*1.1)*.025;
  for(let i=0;i<2;i++){
    const side=i===0?-1:1,arm=f.arms[i],leg=f.legs[i];
    leg.rotation.x=moving?Math.sin(f.walk+(side===1?Math.PI:0))*.62:Math.sin(f.walk*2)*.025;
    arm.rotation.x=moving?Math.sin(f.walk+(side===1?Math.PI:0))*.16:0;
    arm.rotation.z=(side===-1?1:-1)*(f.block?.78:0);
    arm.userData.fore.rotation.x=0;
    if(f.block){arm.rotation.x=-.7;arm.userData.fore.rotation.x=-.8;}
  }
  if(f.attack){
    const lead=f.arms[1],rear=f.arms[0];
    if(f.attack.type==='punch'){
      lead.rotation.x=-swing*2.35; lead.rotation.z=-.08-swing*.12; lead.userData.fore.rotation.x=-swing*.25;
      rear.rotation.x=.35+swing*.45; f.torso.rotation.z=-swing*.34;
    } else if(f.attack.type==='kick'){
      f.legs[1].rotation.x=-swing*1.9; f.legs[0].rotation.x=.28*swing;
      lead.rotation.x=-.7; rear.rotation.x=-.7; f.torso.rotation.x=-swing*.18;
    } else if(f.attack.type==='grab'){
      lead.rotation.x=-swing*1.15; rear.rotation.x=-swing*1.15;
      lead.userData.fore.rotation.x=-swing*.65; rear.userData.fore.rotation.x=-swing*.65;
      f.torso.rotation.x=-swing*.2;
    } else if(f.attack.type==='super'){
      lead.rotation.x=-1.2-swing*.35; rear.rotation.x=-1.2-swing*.35;
      lead.rotation.z=-.25; rear.rotation.z=.25; f.torso.rotation.x=-.22;
    }
  }
  if(f.stun>0){f.torso.rotation.z=Math.sin(elapsed*42)*.12;f.head.rotation.z=Math.sin(elapsed*34)*.08;}
  const glow=f.meter>=100?1.55:1;
  f.aura.scale.setScalar(glow); f.aura.material.opacity=f.meter>=100?.95:.52;
  f.root.scale.y=f.stun>0?.96:1;

}
function updateEffects(dt){
  for(let i=effects.length-1;i>=0;i--){
    const e=effects[i];e.life-=dt;
    for(const p of e.particles){p.v.y-=7*dt;p.mesh.position.addScaledVector(p.v,dt);p.mesh.scale.multiplyScalar(.985);}
    if(e.life<=0){scene.remove(e.group);e.group.traverse(o=>{if(o.geometry)o.geometry.dispose();});effects.splice(i,1);}
  }
  for(let i=projectiles.length-1;i>=0;i--){
    const p=projectiles[i];p.life-=dt;
    const targetPos=new THREE.Vector3(p.target.root.position.x,1.45,.05);
    const dir=targetPos.sub(p.orb.position).normalize();
    p.orb.position.addScaledVector(dir,p.speed*dt);p.orb.rotation.x+=dt*5;p.orb.rotation.y+=dt*7;
    if(p.orb.position.distanceTo(new THREE.Vector3(p.target.root.position.x,1.45,.05))<.55){
      hit(p.target,p.damage,p.from,3.4);makeBurst(p.orb.position.clone(),p.from.def.accent,34,1.7);p.life=0;
    }
    if(p.life<=0){scene.remove(p.orb);p.orb.geometry.dispose();projectiles.splice(i,1);}
  }
}
function finishMatch(winner){
  if(ended)return;ended=true;active=false;document.getElementById('pause-button').style.display='none';
  const panel=document.getElementById('result-panel');
  document.getElementById('result-title').textContent=winner==='player'?'VICTORY!':'DEFEAT';
  document.getElementById('result-copy').textContent=winner==='player'?'Champion of the multiverse. The arena is yours.':'The CPU takes this round. Train and return stronger.';
  panel.classList.remove('hidden');
}
function startMatch(){
  document.getElementById('menu').classList.add('hidden');
  document.getElementById('pause-panel').classList.add('hidden');
  document.getElementById('result-panel').classList.add('hidden');
  if(player)scene.remove(player.root);if(cpu)scene.remove(cpu.root);
  for(const p of projectiles){scene.remove(p.orb);}projectiles=[];
  for(const e of effects){scene.remove(e.group);}effects=[];
  player=makeFighter(selected,-2.7,Math.PI/2);
  const enemyId=randomOther(selected);
  cpu=makeFighter(enemyId,2.7,-Math.PI/2);
  player.health=100;cpu.health=100;player.meter=0;cpu.meter=0;seconds=60;ended=false;paused=false;active=true;
  difficulty=document.getElementById('difficulty-choice').value;
  makeArena(arena);
  // Re-add fighters because arena regeneration only replaces arena group.
  document.getElementById('player-name').textContent=player.def.name;
  document.getElementById('cpu-name').textContent=cpu.def.name;
  document.getElementById('clock').textContent='60';
  setHealthUI();resetStick();announce('FIGHT!');
  document.getElementById('pause-button').style.display='block';
  setOrientationView();
}
function togglePause(){
  if(!active||ended)return;
  paused=!paused;
  document.getElementById('pause-panel').classList.toggle('hidden',!paused);
  resetStick();
}
document.getElementById('start-button').addEventListener('click',startMatch);
document.getElementById('pause-button').addEventListener('click',togglePause);
document.getElementById('resume-button').addEventListener('click',togglePause);
document.getElementById('restart-button').addEventListener('click',startMatch);
document.getElementById('menu-button').addEventListener('click',()=>{active=false;paused=false;document.getElementById('pause-panel').classList.add('hidden');document.getElementById('menu').classList.remove('hidden');document.getElementById('pause-button').style.display='none';});
document.getElementById('rematch-button').addEventListener('click',startMatch);
document.getElementById('result-menu-button').addEventListener('click',()=>{document.getElementById('result-panel').classList.add('hidden');document.getElementById('menu').classList.remove('hidden');document.getElementById('pause-button').style.display='none';});
document.querySelectorAll('.fighter-choice').forEach(btn=>btn.addEventListener('click',()=>{
  selected=btn.dataset.fighter;document.querySelectorAll('.fighter-choice').forEach(b=>b.classList.toggle('chosen',b===btn));
}));
document.getElementById('arena-choice').addEventListener('change',e=>{arena=e.target.value;});

makeArena('sky');
setOrientationView();
function animate(now){
  requestAnimationFrame(animate);
  const dt=Math.min((now-lastFrame)/1000,.04);lastFrame=now;elapsed+=dt;
  if(active&&!paused&&!ended){
    updateFighter(player,dt,true);updateFighter(cpu,dt,false);
    updateEffects(dt);
    seconds-=dt;
    document.getElementById('clock').textContent=Math.max(0,Math.ceil(seconds));
    setHealthUI();
    if(player.health<=0)finishMatch('cpu');
    else if(cpu.health<=0)finishMatch('player');
    else if(seconds<=0)finishMatch(player.health>=cpu.health?'player':'cpu');
  } else {
    updateEffects(dt);
  }
  // Idle animation for the floating stage lights and background motes.
  arenaGroup.children.forEach(o=>{if(o.userData.baseY!==undefined){o.position.y=o.userData.baseY+Math.sin(elapsed*1.4+o.userData.phase)*.12;}});
  if(active&&player&&cpu){
    const mid=(player.root.position.x+cpu.root.position.x)/2;
    camera.position.x+=(mid*.2-camera.position.x)*dt*1.5;
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(animate);
addEventListener('resize',setOrientationView);
addEventListener('orientationchange',()=>setTimeout(setOrientationView,180));
