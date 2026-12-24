import * as THREE from 'three';
import { ROSTER, buildCharacterRig, animateRig } from './characters.js';
import { createAIController } from './ai.js';

const ARENA_HALF_W = 8.5;
const GRAVITY = -26;
const JUMP_VEL = 11.6;
const ROUND_DURATION = 140;
const MAX_HP = 150;
const ROUNDS_TO_WIN = 2;
const MAX_ROUNDS = 3;

const STYLE_BY_ID = {
  naruto: { archetype: 'rushdown', startupScale: 0.86, reachBonus: 0.05, parryWindow: 0.14 },
  shinchan: { archetype: 'rushdown', startupScale: 0.88, reachBonus: 0.0, parryWindow: 0.16 },
  sukuna: { archetype: 'rushdown', startupScale: 0.85, reachBonus: 0.18, parryWindow: 0.15 },
  goku: { archetype: 'zoner', startupScale: 1.0, reachBonus: 0.15, parryWindow: 0.16 },
  vegeta: { archetype: 'zoner', startupScale: 0.96, reachBonus: 0.2, parryWindow: 0.15 },
  piccolo: { archetype: 'zoner', startupScale: 1.02, reachBonus: 0.35, parryWindow: 0.16 },
  gojo: { archetype: 'trickster', startupScale: 0.9, reachBonus: 0.18, parryWindow: 0.24 },
  kakashi: { archetype: 'trickster', startupScale: 0.9, reachBonus: 0.12, parryWindow: 0.24 },
};

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.16;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#131b3a');
scene.fog = new THREE.Fog('#1b1940', 22, 64);

const camera = new THREE.PerspectiveCamera(44, 16 / 9, 0.1, 120);
camera.position.set(0, 3.6, 13.5);

function makeSkyDome() {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 256;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0.0, '#090e24');
  g.addColorStop(0.4, '#1e2958');
  g.addColorStop(0.7, '#581c6b');
  g.addColorStop(0.88, '#c2410c');
  g.addColorStop(1.0, '#f59e0b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 4, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  scene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(72, 20, 14),
      new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false })
    )
  );
}
makeSkyDome();

function makeEmberTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, 'rgba(254, 243, 199, 1)');
  g.addColorStop(0.4, 'rgba(251, 191, 36, 0.7)');
  g.addColorStop(1, 'rgba(251, 146, 60, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

function makeStageTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#253252';
  ctx.fillRect(0, 0, 512, 256);
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
  ctx.lineWidth = 3;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 256); ctx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(512, y); ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

scene.add(new THREE.HemisphereLight('#e0e7ff', '#1e293b', 1.25));
const keyLight = new THREE.DirectionalLight('#fff7ed', 2.4);
keyLight.position.set(6, 14, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight('#38bdf8', 1.2);
rimLight.position.set(-9, 6, -8);
scene.add(rimLight);

const stage = new THREE.Mesh(
  new THREE.BoxGeometry(22, 1.2, 8.8),
  new THREE.MeshToonMaterial({ map: makeStageTexture() })
);
stage.position.y = -0.6;
stage.receiveShadow = true;
scene.add(stage);

const centerRing = new THREE.Mesh(
  new THREE.RingGeometry(2.6, 2.95, 48),
  new THREE.MeshBasicMaterial({ color: '#f59e0b', side: THREE.DoubleSide, transparent: true, opacity: 0.78 })
);
centerRing.rotation.x = -Math.PI / 2;
centerRing.position.y = 0.02;
scene.add(centerRing);

const frontTrim = new THREE.Mesh(
  new THREE.BoxGeometry(22.2, 0.16, 0.35),
  new THREE.MeshBasicMaterial({ color: '#f59e0b' })
);
frontTrim.position.set(0, 0.02, 4.4);
scene.add(frontTrim);

for (let i = -2; i <= 2; i++) {
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 6.8 + (2 - Math.abs(i)) * 0.5, 0.95),
    new THREE.MeshToonMaterial({ color: i % 2 === 0 ? '#7f1d1d' : '#1e293b' })
  );
  pillar.position.set(i * 4.4, 3.4, -5.2);
  scene.add(pillar);
}
const beamTop = new THREE.Mesh(
  new THREE.BoxGeometry(21, 0.65, 1.2),
  new THREE.MeshToonMaterial({ color: '#991b1b' })
);
beamTop.position.set(0, 7.1, -5.2);
scene.add(beamTop);

const emberGeo = new THREE.BufferGeometry();
const emberCount = 50;
const emberPos = new Float32Array(emberCount * 3);
for (let i = 0; i < emberCount; i++) {
  emberPos[i * 3] = (Math.random() - 0.5) * 24;
  emberPos[i * 3 + 1] = Math.random() * 8;
  emberPos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
}
emberGeo.setAttribute('position', new THREE.BufferAttribute(emberPos, 3));
const embers = new THREE.Points(
  emberGeo,
  new THREE.PointsMaterial({
    map: makeEmberTexture(),
    size: 0.48,
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
);
scene.add(embers);

let selectedId = ROSTER[0].id;
let selectedDiff = 'hard';
let phase = 'select';
let roundNumber = 1;
let p1Wins = 0;
let p2Wins = 0;
let roundTimer = ROUND_DURATION;
let roundTransitionLock = false;
let hitStop = 0;
let shakeMag = 0;
let superFlash = 0;
let comboCount = 0;
let comboTimer = 0;
let ai = createAIController(selectedDiff);

const vfxList = [];
const particles = [];
const rings = [];
const ghosts = [];
const slashes = [];

const keys = {};
const touch = { x: 0, y: 0, block: false };
let lastTapTime = 0;
let lastTapDir = 0;

function spawnBurst(x, y, color, count = 10, speed = 5.5) {
  const geo = new THREE.SphereGeometry(0.11, 8, 8);
  for (let i = 0; i < count; i++) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, (Math.random() - 0.5) * 0.6);
    const a = Math.random() * Math.PI * 2;
    const spd = speed * (0.4 + Math.random() * 0.8);
    scene.add(mesh);
    particles.push({ mesh, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd + 2, life: 0.36, maxLife: 0.36 });
  }
}

function spawnShockRing(x, y, color, maxScale = 2.8) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.25, 0.42, 24),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.95 })
  );
  mesh.position.set(x, y, 0.35);
  scene.add(mesh);
  rings.push({ mesh, life: 0.28, maxLife: 0.28, maxScale });
}

function spawnSlashArc(f, color, tilt = 0) {
  const mesh = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.86, 18, 1, -Math.PI * 0.45, Math.PI * 0.9),
    new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, transparent: true, opacity: 0.92 })
  );
  mesh.position.set(f.x + f.facing * 1.15, f.y + 1.28, 0.25);
  mesh.rotation.y = f.facing > 0 ? 0 : Math.PI;
  mesh.rotation.z = tilt;
  scene.add(mesh);
  slashes.push({ mesh, life: 0.16, maxLife: 0.16 });
}

function spawnAfterimage(f) {
  const ghost = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.9, 6, 10),
    new THREE.MeshBasicMaterial({ color: f.def.aura, transparent: true, opacity: 0.42 })
  );
  ghost.position.set(f.x, f.y + 1.05, 0);
  scene.add(ghost);
  ghosts.push({ mesh: ghost, life: 0.22, maxLife: 0.22 });
}

function setFighterFlash(f, active) {
  f.rig.bodyPivot.traverse((o) => {
    if (o.isMesh && o.material && o.material.emissive && o.material.color) {
      if (active) {
        if (!o.userData.origEmissive) {
          o.userData.origEmissive = o.material.emissive.getHex();
          o.userData.origEmissiveInt = o.material.emissiveIntensity;
        }
        o.material.emissive.set('#ffffff');
        o.material.emissiveIntensity = 0.65;
      } else if (o.userData.origEmissive !== undefined) {
        o.material.emissive.setHex(o.userData.origEmissive);
        o.material.emissiveIntensity = o.userData.origEmissiveInt;
      }
    }
  });
}

function makeFighter(def, x, facing, isAI) {
  const rig = buildCharacterRig(def);
  rig.root.position.set(x, 0, 0);
  rig.root.rotation.y = facing > 0 ? 0 : Math.PI;
  scene.add(rig.root);

  return {
    def, style: STYLE_BY_ID[def.id] || STYLE_BY_ID.goku,
    rig, x, y: 0, vx: 0, vy: 0, facing, isAI,
    hp: MAX_HP, maxHp: MAX_HP, guard: 100, superMeter: 35,
    state: 'idle', stateTime: 0, blockTime: 0,
    chainStep: 0, attackHit: false, cancelOpen: false,
    invuln: 0, flashTimer: 0, ghostTimer: 0,
  };
}

let p1 = null;
let p2 = null;

function clearVfx() {
  while (vfxList.length) scene.remove(vfxList.pop().mesh);
  while (particles.length) scene.remove(particles.pop().mesh);
  while (rings.length) scene.remove(rings.pop().mesh);
  while (ghosts.length) scene.remove(ghosts.pop().mesh);
  while (slashes.length) scene.remove(slashes.pop().mesh);
}

function clearFighters() {
  if (p1) scene.remove(p1.rig.root);
  if (p2) scene.remove(p2.rig.root);
  p1 = null;
  p2 = null;
  clearVfx();
}

function resetFighterForRound(f, x, facing) {
  f.x = x;
  f.y = 0;
  f.vx = 0;
  f.vy = 0;
  f.facing = facing;
  f.hp = MAX_HP;
  f.guard = 100;
  f.superMeter = Math.max(25, f.superMeter);
  f.state = 'idle';
  f.stateTime = 0;
  f.blockTime = 0;
  f.chainStep = 0;
  f.attackHit = false;
  f.cancelOpen = false;
  f.invuln = 0;
  f.flashTimer = 0;
  f.ghostTimer = 0;
  setFighterFlash(f, false);
  f.rig.root.position.set(x, 0, 0);
  f.rig.root.rotation.y = facing > 0 ? 0 : Math.PI;
}

function spawnUltimateVFX(attacker) {
  const isBeam = ['goku', 'vegeta', 'piccolo'].includes(attacker.def.id);
  const radius = attacker.def.id === 'piccolo' ? 0.24 : 0.48;
  const geo = isBeam ? new THREE.CylinderGeometry(radius, radius * 1.25, 7.6, 16) : new THREE.SphereGeometry(0.95, 18, 18);
  const mat = new THREE.MeshBasicMaterial({ color: attacker.def.aura, transparent: true, opacity: 0.94 });
  const mesh = new THREE.Mesh(geo, mat);
  if (isBeam) {
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(attacker.x + attacker.facing * 4.2, attacker.y + 1.25, 0);
  } else {
    mesh.position.set(attacker.x + attacker.facing * 1.4, attacker.y + 1.25, 0);
  }
  scene.add(mesh);
  vfxList.push({ mesh, vx: isBeam ? 0 : attacker.facing * 11.4, life: isBeam ? 0.48 : 0.65, maxLife: isBeam ? 0.48 : 0.65 });
  spawnShockRing(attacker.x + attacker.facing * 0.9, attacker.y + 1.3, attacker.def.aura, 4.2);
}

let bannerTimeout = null;
function showCenter(text, duration = 0.9) {
  const el = document.getElementById('center-banner');
  el.textContent = text;
  el.classList.remove('hidden');
  if (bannerTimeout) clearTimeout(bannerTimeout);
  bannerTimeout = setTimeout(() => {
    if (el.textContent === text) el.classList.add('hidden');
  }, duration * 1000);
}

function beginRound(num) {
  roundNumber = num;
  roundTimer = ROUND_DURATION;
  roundTransitionLock = false;
  hitStop = 0;
  shakeMag = 0;
  superFlash = 0;
  comboCount = 0;
  comboTimer = 0;
  clearVfx();

  resetFighterForRound(p1, -3.2, 1);
  resetFighterForRound(p2, 3.2, -1);

  document.getElementById('round-label').textContent = `ROUND ${roundNumber} (${p1Wins}-${p2Wins})`;
  phase = 'round_intro';
  showCenter(`ROUND ${roundNumber}`, 0.9);

  setTimeout(() => {
    if (phase === 'round_intro') {
      phase = 'play';
      showCenter('FIGHT!', 0.75);
    }
  }, 950);
}

function startMatch() {
  clearFighters();
  const p1Def = ROSTER.find((c) => c.id === selectedId) || ROSTER[0];
  const pool = ROSTER.filter((c) => c.id !== p1Def.id);
  const p2Def = pool[Math.floor(Math.random() * pool.length)];

  p1 = makeFighter(p1Def, -3.2, 1, false);
  p2 = makeFighter(p2Def, 3.2, -1, true);
  ai = createAIController(selectedDiff);

  p1Wins = 0;
  p2Wins = 0;

  document.getElementById('p1-name').textContent = p1.def.name.toUpperCase();
  document.getElementById('p2-name').textContent = p2.def.name.toUpperCase();
  document.getElementById('difficulty-badge').textContent = ai.preset.label;
  document.getElementById('select-screen').classList.add('hidden');
  document.getElementById('end-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');

  beginRound(1);
}

function triggerDash(f, dir) {
  if (!['idle', 'walk', 'run', 'crouch'].includes(f.state) || f.y > 0) return;
  f.state = 'dash';
  f.stateTime = 0;
  f.chainStep = 0;
  f.invuln = 0.22;
  f.vx = (dir || f.facing) * 15.2;
  spawnBurst(f.x, f.y + 0.5, f.def.aura, 7, 3.5);
  spawnAfterimage(f);
}

function triggerAction(f, action) {
  const canNormal = ['idle', 'walk', 'run', 'jump', 'fall', 'crouch', 'dash'].includes(f.state);
  const canCancel = f.cancelOpen && (
    (f.state === 'punch' && (action === 'punch' || action === 'kick' || action === 'super')) ||
    (f.state === 'kick' && (action === 'grab' || action === 'super'))
  );
  if (!canNormal && !canCancel) return;
  if (action === 'super' && f.superMeter < 100) return;

  if (action === 'punch' && f.state === 'punch' && f.cancelOpen) {
    f.chainStep = Math.min(2, f.chainStep + 1);
  } else if (action !== 'punch') {
    f.chainStep = 0;
  }

  f.state = action;
  f.stateTime = 0;
  f.attackHit = false;
  f.cancelOpen = false;

  const isLauncher = action === 'kick' && f.state === 'crouch';
  const forwardImpulse = action === 'kick' ? 3.2 : action === 'punch' ? 2.1 + f.chainStep * 0.6 : action === 'super' ? 0.6 : 3.2;
  f.vx = f.facing * forwardImpulse;
  if (isLauncher) f.vy = 6.2;

  if (action === 'punch') spawnSlashArc(f, f.def.aura, f.chainStep % 2 === 0 ? -0.35 : 0.35);
  if (action === 'kick') spawnSlashArc(f, '#fde047', -0.85);

  if (action === 'super') {
    f.superMeter = 0;
    f.invuln = 0.28;
    superFlash = 0.35;
    spawnUltimateVFX(f);
    showCenter(f.def.ultName + '!', 0.65);
    shakeMag = 0.4;
  }
}

function resolveHit(att, def, damage, reach, kb, isGrab = false, isSuper = false, launchY = 2.5) {
  const effectiveReach = reach + (isSuper ? 0 : att.style.reachBonus);
  const dx = Math.abs(def.x - att.x);
  const dy = Math.abs(def.y - att.y);
  if (dx > effectiveReach || dy > (isSuper ? 2.8 : 1.75) || def.invuln > 0) return;

  att.attackHit = true;
  att.cancelOpen = true;

  const blocking = def.state === 'block' && !isGrab && def.guard > 0;
  if (blocking) {
    if (def.blockTime <= def.style.parryWindow && !isSuper) {
      att.state = 'hitstun';
      att.stateTime = 0;
      att.vx = -att.facing * 6.5;
      def.superMeter = Math.min(100, def.superMeter + 18);
      hitStop = 0.08;
      shakeMag = 0.24;
      spawnShockRing(def.x, def.y + 1.3, '#fde047', 3.0);
      showCenter('PARRY!', 0.55);
      return;
    }

    const chip = damage * (isSuper ? 0.22 : 0.1);
    def.hp = Math.max(0, def.hp - chip);
    def.guard = Math.max(0, def.guard - (isSuper ? 32 : 14));
    def.vx = att.facing * kb * 0.45;
    hitStop = 0.04;
    shakeMag = Math.max(shakeMag, 0.12);
    spawnShockRing(def.x, def.y + 1.25, '#38bdf8', 2.0);
    spawnBurst(def.x, def.y + 1.2, '#38bdf8', 7, 4);
    if (def.guard <= 0) {
      def.state = 'hitstun';
      def.stateTime = 0;
      showCenter('GUARD BREAK!', 0.6);
    }
    return;
  }

  def.hp = Math.max(0, def.hp - damage * att.def.power);
  def.state = 'hitstun';
  def.stateTime = 0;
  def.flashTimer = 0.11;
  setFighterFlash(def, true);
  def.vx = att.facing * kb;
  def.vy = isSuper ? 6.8 : launchY;
  att.superMeter = Math.min(100, att.superMeter + (isSuper ? 0 : 12));
  def.superMeter = Math.min(100, def.superMeter + 8);

  hitStop = isSuper ? 0.1 : 0.055;
  shakeMag = Math.max(shakeMag, isSuper ? 0.45 : 0.2);
  spawnShockRing(def.x, def.y + 1.25, att.def.aura, isSuper ? 4.4 : 2.4);
  spawnBurst(def.x, def.y + 1.25, att.def.aura, isSuper ? 22 : 12, isSuper ? 8.5 : 5.5);

  if (!att.isAI) {
    comboCount += 1;
    comboTimer = 1.65;
  }
}

function updateFighter(f, other, dt, input) {
  f.stateTime += dt;
  if (f.invuln > 0) f.invuln -= dt;
  if (f.flashTimer > 0) {
    f.flashTimer -= dt;
    if (f.flashTimer <= 0) setFighterFlash(f, false);
  }

  if (f.hp <= 0) {
    f.state = 'ko';
    f.vx *= 0.85;
  } else if (phase === 'end' && other.hp <= 0) {
    f.state = 'victory';
    f.vx = 0;
  } else if (f.y === 0 && ['idle', 'walk', 'run', 'block'].includes(f.state)) {
    f.facing = other.x >= f.x ? 1 : -1;
  }

  if (f.state === 'block') {
    f.blockTime += dt;
  } else {
    f.blockTime = 0;
  }

  if (f.state === 'dash') {
    f.ghostTimer -= dt;
    if (f.ghostTimer <= 0) {
      f.ghostTimer = 0.05;
      spawnAfterimage(f);
    }
    if (f.stateTime > 0.18) f.state = 'idle';
  } else if (f.state === 'hitstun') {
    if (f.stateTime > 0.34) f.state = 'idle';
  } else if (['punch', 'kick', 'grab', 'super'].includes(f.state)) {
    const scale = f.state === 'super' ? 1 : f.style.startupScale;
    const dur = (f.state === 'punch' ? 0.27 : f.state === 'kick' ? 0.36 : f.state === 'grab' ? 0.38 : 0.62) * scale;
    const hitAt = (f.state === 'punch' ? 0.08 : f.state === 'kick' ? 0.13 : f.state === 'grab' ? 0.15 : 0.22) * scale;
    if (!f.attackHit && f.stateTime >= hitAt) {
      if (f.state === 'punch') resolveHit(f, other, 7.5 + f.chainStep * 2.5, 2.05, 3.8 + f.chainStep * 1.4, false, false, f.chainStep === 2 ? 4.4 : 2.1);
      if (f.state === 'kick') resolveHit(f, other, 13.5, 2.45, 6.8, false, false, 4.8);
      if (f.state === 'grab') resolveHit(f, other, 15.5, 1.95, 7.8, true, false, 3.2);
      if (f.state === 'super') resolveHit(f, other, 30, 6.4, 10.8, false, true, 6.8);
    }
    if (f.stateTime >= dur * 0.68 && f.state !== 'super') {
      f.cancelOpen = true;
    }
    if (f.stateTime >= dur) {
      f.state = 'idle';
      f.chainStep = 0;
      f.cancelOpen = false;
    }
  } else if (f.state !== 'ko' && f.state !== 'victory') {
    if (input.block && f.y === 0 && f.guard > 0) {
      f.state = 'block';
      f.vx *= 0.72;
    } else {
      f.guard = Math.min(100, f.guard + 21 * dt);
      if (input.crouch && f.y === 0) {
        f.state = 'crouch';
        f.vx *= 0.75;
      } else if (f.y > 0) {
        f.vx = input.move * f.def.speed * 0.85;
        f.state = f.vy > 0 ? 'jump' : 'fall';
      } else {
        f.vx = input.move * f.def.speed;
        const mag = Math.abs(input.move);
        f.state = mag > 0.75 ? 'run' : mag > 0.12 ? 'walk' : 'idle';
      }
      if (input.jump && f.y === 0) {
        f.vy = JUMP_VEL;
        f.state = 'jump';
        spawnBurst(f.x, 0.05, '#cbd5e1', 6, 2.5);
      }
    }
    if (input.action) triggerAction(f, input.action);
  }

  f.vy += GRAVITY * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y < 0) { f.y = 0; f.vy = 0; }
  f.x = Math.max(-ARENA_HALF_W, Math.min(ARENA_HALF_W, f.x));
  f.vx *= Math.pow(0.08, dt);

  f.rig.root.position.set(f.x, f.y, 0);
  f.rig.root.rotation.y = f.facing > 0 ? 0 : Math.PI;
}

function updateHUD() {
  if (!p1 || !p2) return;
  document.getElementById('p1-hp').style.width = `${(p1.hp / p1.maxHp) * 100}%`;
  document.getElementById('p2-hp').style.width = `${(p2.hp / p2.maxHp) * 100}%`;
  document.getElementById('p1-guard').style.width = `${p1.guard}%`;
  document.getElementById('p2-guard').style.width = `${p2.guard}%`;
  document.getElementById('p1-super').style.width = `${p1.superMeter}%`;
  document.getElementById('p2-super').style.width = `${p2.superMeter}%`;
  document.getElementById('round-timer').textContent = Math.max(0, Math.ceil(roundTimer));
  document.getElementById('round-label').textContent = `ROUND ${roundNumber} (${p1Wins}-${p2Wins})`;

  const comboEl = document.getElementById('combo-banner');
  if (comboCount >= 2 && comboTimer > 0) {
    comboEl.textContent = `${comboCount} HIT COMBO!`;
    comboEl.classList.remove('hidden');
  } else {
    comboEl.classList.add('hidden');
  }
}

function endMatch(title, subtitle) {
  phase = 'end';
  document.getElementById('end-title').textContent = title;
  document.getElementById('end-subtitle').textContent = subtitle;
  document.getElementById('end-screen').classList.remove('hidden');
}

function finishRound() {
  if (roundTransitionLock) return;
  roundTransitionLock = true;

  const p1WonRound = p1.hp >= p2.hp;
  if (p1WonRound) p1Wins += 1;
  else p2Wins += 1;

  const winnerName = p1WonRound ? p1.def.name : p2.def.name;
  updateHUD();

  if (p1Wins >= ROUNDS_TO_WIN || p2Wins >= ROUNDS_TO_WIN || roundNumber >= MAX_ROUNDS) {
    const matchWinner = p1Wins > p2Wins ? p1.def.name : p2.def.name;
    const p1WonMatch = p1Wins > p2Wins;
    showCenter('K.O.!', 1.0);
    setTimeout(() => {
      endMatch(
        p1WonMatch ? 'VICTORY!' : 'DEFEAT',
        `${matchWinner} wins the 3-round clash (${p1Wins}-${p2Wins})!`
      );
    }, 950);
  } else {
    showCenter(`${winnerName.toUpperCase()} TAKES ROUND ${roundNumber}`, 1.2);
    setTimeout(() => {
      if (phase === 'play' || phase === 'round_intro') {
        beginRound(roundNumber + 1);
      }
    }, 1500);
  }
}

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', handleResize);
handleResize();

window.addEventListener('keydown', (e) => {
  const firstPress = !keys[e.code];
  keys[e.code] = true;
  if (phase !== 'play' || !p1) return;

  if (firstPress && (e.code === 'KeyD' || e.code === 'ArrowRight' || e.code === 'KeyA' || e.code === 'ArrowLeft')) {
    const dir = e.code === 'KeyD' || e.code === 'ArrowRight' ? 1 : -1;
    const now = performance.now();
    if (lastTapDir === dir && now - lastTapTime < 240) triggerDash(p1, dir);
    lastTapDir = dir;
    lastTapTime = now;
  }
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') triggerDash(p1, p1.facing);
  if (e.code === 'KeyJ') triggerAction(p1, 'punch');
  if (e.code === 'KeyK') triggerAction(p1, 'kick');
  if (e.code === 'KeyI') triggerAction(p1, 'grab');
  if (e.code === 'KeyL') triggerAction(p1, 'super');
  if (e.code === 'Escape') {
    phase = 'pause';
    endMatch('PAUSED', `Round ${roundNumber} · Score ${p1Wins}-${p2Wins}`);
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

const joyBase = document.getElementById('joystick-base');
const joyStick = document.getElementById('joystick-stick');
let joyActive = false;
joyBase.addEventListener('pointerdown', (e) => { joyActive = true; joyBase.setPointerCapture(e.pointerId); });
joyBase.addEventListener('pointermove', (e) => {
  if (!joyActive) return;
  const r = joyBase.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2);
  const dy = e.clientY - (r.top + r.height / 2);
  const maxR = 36;
  const len = Math.hypot(dx, dy) || 1;
  const clamped = Math.min(len, maxR);
  touch.x = (dx / len) * (clamped / maxR);
  touch.y = (dy / len) * (clamped / maxR);
  joyStick.style.transform = `translate(calc(-50% + ${touch.x * maxR}px), calc(-50% + ${touch.y * maxR}px))`;
});
const resetJoy = () => { joyActive = false; touch.x = 0; touch.y = 0; joyStick.style.transform = 'translate(-50%, -50%)'; };
joyBase.addEventListener('pointerup', resetJoy);
joyBase.addEventListener('pointercancel', resetJoy);

document.querySelectorAll('.act-btn').forEach((btn) => {
  const act = btn.dataset.action;
  btn.addEventListener('pointerdown', () => {
    if (act === 'block') touch.block = true;
    else if (phase === 'play' && p1) triggerAction(p1, act);
  });
  btn.addEventListener('pointerup', () => { if (act === 'block') touch.block = false; });
  btn.addEventListener('pointercancel', () => { if (act === 'block') touch.block = false; });
});

const charGrid = document.getElementById('char-grid');
ROSTER.forEach((c) => {
  const card = document.createElement('div');
  card.className = `char-card ${c.id === selectedId ? 'selected' : ''}`;
  card.innerHTML = `<div class="char-swatch" style="background:${c.primary}"></div><h3>${c.name}</h3><p>${c.title}</p>`;
  card.onclick = () => {
    selectedId = c.id;
    document.querySelectorAll('.char-card').forEach((el) => el.classList.remove('selected'));
    card.classList.add('selected');
  };
  charGrid.appendChild(card);
});

document.querySelectorAll('.diff-btn').forEach((btn) => {
  btn.onclick = () => {
    selectedDiff = btn.dataset.diff;
    document.querySelectorAll('.diff-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
  };
});

document.getElementById('start-btn').onclick = startMatch;
document.getElementById('rematch-btn').onclick = startMatch;
document.getElementById('pause-btn').onclick = () => {
  if (phase === 'play') {
    phase = 'pause';
    endMatch('PAUSED', `Round ${roundNumber} · Score ${p1Wins}-${p2Wins}`);
  }
};
document.getElementById('menu-btn').onclick = () => {
  phase = 'select';
  document.getElementById('end-screen').classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('select-screen').classList.remove('hidden');
};

let last = performance.now();
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += rawDt;

  const posAttr = embers.geometry.attributes.position;
  for (let i = 0; i < emberCount; i++) {
    let py = posAttr.getY(i) + rawDt * (0.4 + (i % 4) * 0.15);
    if (py > 8.5) py = 0.2;
    posAttr.setY(i, py);
  }
  posAttr.needsUpdate = true;

  if ((phase === 'play' || phase === 'round_intro' || phase === 'end') && p1 && p2) {
    if (hitStop > 0 && phase === 'play') {
      hitStop -= rawDt;
    } else {
      if (phase === 'play' && !roundTransitionLock) {
        roundTimer -= rawDt;
        if (comboTimer > 0) comboTimer -= rawDt;
        else comboCount = 0;

        const p1Input = {
          move: (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) + (Math.abs(touch.x) > 0.15 ? touch.x : 0),
          jump: keys['KeyW'] || keys['ArrowUp'] || touch.y < -0.55,
          crouch: keys['KeyS'] || keys['ArrowDown'] || touch.y > 0.55,
          block: keys['Space'] || touch.block,
          action: null,
        };
        p1Input.move = Math.max(-1, Math.min(1, p1Input.move));
        const p2Input = ai.update(rawDt, p2, p1);
        updateFighter(p1, p2, rawDt, p1Input);
        updateFighter(p2, p1, rawDt, p2Input);
      }

      animateRig(p1.rig, p1.state, elapsed, p1.stateTime, p1.vx, p1.vy, p1.y);
      animateRig(p2.rig, p2.state, elapsed, p2.stateTime, p2.vx, p2.vy, p2.y);

      const midX = (p1.x + p2.x) * 0.5;
      const dist = Math.abs(p1.x - p2.x);
      const portraitScale = Math.max(1, 1.48 / Math.max(0.42, camera.aspect));
      const zoomBoost = superFlash > 0 ? -1.8 : 0;
      const targetZ = Math.max(9.6, Math.min(28, (7.8 + dist * 0.72 + zoomBoost) * portraitScale));
      if (superFlash > 0) superFlash -= rawDt;

      camera.position.x += (midX - camera.position.x) * 0.08;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.position.y += ((3.35 + Math.max(p1.y, p2.y) * 0.22) - camera.position.y) * 0.08;
      camera.lookAt(midX, 1.45, 0);

      if (shakeMag > 0.005) {
        camera.position.x += (Math.random() - 0.5) * shakeMag;
        camera.position.y += (Math.random() - 0.5) * shakeMag;
        shakeMag *= 0.82;
      }

      for (let i = vfxList.length - 1; i >= 0; i--) {
        const v = vfxList[i];
        v.life -= rawDt;
        v.mesh.position.x += v.vx * rawDt;
        v.mesh.material.opacity = Math.max(0, v.life / v.maxLife);
        if (v.life <= 0) { scene.remove(v.mesh); vfxList.splice(i, 1); }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i];
        pt.life -= rawDt;
        pt.vy += GRAVITY * 0.45 * rawDt;
        pt.mesh.position.x += pt.vx * rawDt;
        pt.mesh.position.y += pt.vy * rawDt;
        pt.mesh.material.opacity = Math.max(0, pt.life / pt.maxLife);
        if (pt.life <= 0) { scene.remove(pt.mesh); particles.splice(i, 1); }
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        r.life -= rawDt;
        const p = 1 - r.life / r.maxLife;
        r.mesh.scale.setScalar(0.5 + p * r.maxScale);
        r.mesh.material.opacity = Math.max(0, 1 - p);
        if (r.life <= 0) { scene.remove(r.mesh); rings.splice(i, 1); }
      }

      for (let i = slashes.length - 1; i >= 0; i--) {
        const s = slashes[i];
        s.life -= rawDt;
        const p = 1 - s.life / s.maxLife;
        s.mesh.scale.setScalar(0.85 + p * 0.7);
        s.mesh.material.opacity = Math.max(0, 1 - p);
        if (s.life <= 0) { scene.remove(s.mesh); slashes.splice(i, 1); }
      }

      for (let i = ghosts.length - 1; i >= 0; i--) {
        const g = ghosts[i];
        g.life -= rawDt;
        g.mesh.material.opacity = Math.max(0, (g.life / g.maxLife) * 0.42);
        if (g.life <= 0) { scene.remove(g.mesh); ghosts.splice(i, 1); }
      }

      updateHUD();

      if (phase === 'play' && !roundTransitionLock && (p1.hp <= 0 || p2.hp <= 0 || roundTimer <= 0)) {
        finishRound();
      }
    }
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
