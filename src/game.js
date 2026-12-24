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
  nova:{name:'NOVA STRIKE',title:'STARFALL MARTIAL ARTIST',skin:0xf2c09b,suit:0x2456a5,accent:0x45dfff,hair:0x27365f,boot:0x172b4c,glove:0xffc35b,mark:0xe9faff},
  ember:{name:'EMBER FANG',title:'VOLCANIC BRAWLER',skin:0xc88764,suit:0x982e38,accent:0xff9a42,hair:0x241c2a,boot:0x342039,glove:0xffd06a,mark:0xffe2b0},
  jade:{name:'JADE TEMPEST',title:'WIND TEMPLE GUARDIAN',skin:0xe8b58c,suit:0x176e5b,accent:0x7df0b0,hair:0x193a37,boot:0x183e3a,glove:0xe8d79d,mark:0xe4fff0},
  volt:{name:'VOLT ZERO',title:'CYBER STREET RONIN',skin:0xd99b79,suit:0x34345f,accent:0xb58aff,hair:0x171a32,boot:0x1a203e,glove:0x5fe8ff,mark:0xf5e8ff}
};

function makeFighter(id, x, facing) {
  const def=fighterDefs[id], root=new THREE.Group(); root.position.set(x,0,0); root.rotation.y=facing;
  scene.add(root);
  const skin=material(def.skin), suit=material(def.suit), accent=material(def.accent,.42,.22), hair=material(def.hair), boot=material(def.boot), glove=material(def.glove,.38,.12);
  const dark=material(0x18223a), eye=material(0x162033,.35), white=material(0xffffff);
  // Boots, legs and knee guards
  const legs=[];
  for(const s of [-1,1]){
    const leg=new THREE.Group(); leg.position.set(s*.23,.92,0); root.add(leg);
    capsule(leg,.155,.43,suit,0,-.23,0);
    const shin=capsule(leg,.125,.34,boot,0,-.59,.015);
    ball(leg,.15,accent,0,-.43,.07,1,.65,.65);
    const foot=box(leg,.34,.19,.55,boot,0,-.84,.12);
    ball(leg,.11,glove,0,-.84,.36);
    legs.push(leg);
  }
  // Torso and jacket layers
  const torso=new THREE.Group(); torso.position.y=1.36; root.add(torso);
  capsule(torso,.36,.63,suit,0,0,0);
  box(torso,.68,.16,.42,accent,0,.25,.015);
  box(torso,.2,.55,.035,glove,0,-.04,.36,false);
  box(torso,.75,.13,.47,dark,0,-.38,0);
  torus(torso,.37,.065,accent,0,.34,0,Math.PI/2);
  ball(torso,.13,glove,0,-.39,.26);
  // Shoulder pads
  for(const s of [-1,1]){
    ball(torso,.22,accent,s*.46,.25,0,1.12,.82,1.1);
    // Arm rig, upper arm, forearm and chunky glove
    const arm=new THREE.Group(); arm.position.set(s*.51,.24,0); torso.add(arm);
    capsule(arm,.145,.35,suit,0,-.22,0);
    ball(arm,.16,accent,0,-.43,.02,1,1.05,1);
    capsule(arm,.13,.28,skin,0,-.62,.02);
    ball(arm,.19,glove,0,-.83,.09,1.1,.95,1.2);
    ball(arm,.105,skin,0,-.86,.22,.9,.7,.65);
    arm.userData.side=s;
    if(!torso.userData.arms)torso.userData.arms=[];
    torso.userData.arms.push(arm);
  }
  // Neck and head
  capsule(root,.13,.16,skin,0,1.88,0);
  const head=new THREE.Group(); head.position.set(0,2.17,0); root.add(head);
  ball(head,.34,skin,0,0,0,.94,1.08,.92);
  // ears
  for(const s of [-1,1]) ball(head,.085,skin,s*.32,-.02,0);
  // Eye whites and pupils on front
  for(const s of [-1,1]){
    ball(head,.065,white,s*.125,.035,.29,1,.9,.45);
    ball(head,.032,eye,s*.125,.035,.323);
    ball(head,.014,white,s*.125+.01,.055,.34);
    const brow=box(head,.14,.035,.035,hair,s*.125,.145,.29);
    brow.rotation.z=s*.12;
  }
  // Hair cap and swept spikes
  ball(head,.34,hair,0,.22,-.015,1.02,.62,.98);
  for(let i=0;i<7;i++){
    const a=(i/6)*Math.PI-.15;
    const spike=mesh(new THREE.ConeGeometry(.13,.43,7),hair,head,Math.cos(a)*.25,.37+Math.sin(a)*.10,-.02);
    spike.rotation.z=-Math.cos(a)*.65; spike.rotation.x=Math.sin(a)*.25;
  }
  // Signature headband / crest
  const band=box(head,.62,.09,.45,accent,0,.14,.12); band.rotation.z=.02;
  ball(head,.09,glove,0,.17,.35);
  // Cape / back flap for a strong silhouette
  const cape=mesh(new THREE.ConeGeometry(.43,.85,4),material(def.suit,.88),root,0,1.15,-.36);
  cape.rotation.x=Math.PI; cape.scale.set(1,.75,.35);
  const aura=torus(root,.72,.025,accent,0,.12,0,Math.PI/2);
  return {root,id,def,torso,head,arms:torso.userData.arms,legs,aura,health:100,meter:0,attack:null,stun:0,vy:0,onGround:true,block:false,walk:0,flash:0,aiCooldown:0,combo:0,lastAttack:'',comboTimer:0};
}

let player=null,cpu=null,selected='nova',arena='sky',difficulty='normal',active=false,paused=false,ended=false;
let seconds=60,lastFrame=performance.now(),elapsed=0,effects=[],projectiles=[];
let lastPortrait=innerHeight>innerWidth;
const keys={};
const joystick={x:0,y:0,pointer:null};
let cpuLevel=1;

function randomOther(id){return Object.keys(fighterDefs).find((k)=>k!==id)||'ember';}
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
  const color=attacker.def.accent;
  const orb=mesh(new THREE.IcosahedronGeometry(.32,2),new THREE.MeshBasicMaterial({color,emissive:color,emissiveIntensity:1.4}),scene,attacker.root.position.x,1.55,.1);
  const halo=torus(orb,.43,.035,new THREE.MeshBasicMaterial({color:0xffffff,emissive:color,emissiveIntensity:1}),0,0,0,Math.PI/2);
  projectiles.push({orb,from:attacker,target,life:1.1,speed:12,damage:28});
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
  if(type==='super'){attacker.meter=0;spawnProjectile(attacker,target);attacker.attack={type,t:0,duration:.65,hit:true};announce('ULTIMATE!');makeBurst(new THREE.Vector3(attacker.root.position.x,1.3,0),attacker.def.accent,28,1.4);setHealthUI();return;}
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
  f.torso.position.y=1.36-(crouch?.25:0);
  f.head.position.y=2.17-(crouch?.25:0);
  const moving=Math.abs(move)>.15;
  f.torso.rotation.z=f.attack?Math.sin((f.attack.t/f.attack.duration)*Math.PI)*.24:Math.sin(f.walk)*.035;
  f.torso.rotation.x=crouch?.12:0;
  for(let i=0;i<2;i++){
    const side=i===0?-1:1;
    f.legs[i].rotation.x=moving?Math.sin(f.walk+(side===1?Math.PI:0))*.48:0;
    f.arms[i].rotation.x=moving?Math.sin(f.walk+(side===1?Math.PI:0))*.11:0;
    f.arms[i].rotation.z=(side===-1?1:-1)*(f.block?.65:0);
  }
  if(f.attack){
    const p=Math.sin(Math.min(1,f.attack.t/f.attack.duration)*Math.PI);
    const a=f.attack.type==='kick'?f.legs[1]:f.arms[1];
    if(f.attack.type==='kick')a.rotation.x=-p*1.65;
    else if(f.attack.type==='grab'){f.arms[0].rotation.x=-p*1.0;f.arms[1].rotation.x=-p*1.0;}
    else {f.arms[1].rotation.x=-p*1.8;f.torso.rotation.x=-p*.16;}
  }
  f.aura.scale.setScalar(f.meter>=100?1.45:1);
  f.aura.material.opacity=f.meter>=100?.95:.52;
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
