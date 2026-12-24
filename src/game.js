import * as THREE from 'three';
import { ROSTER, buildCharacterRig, animateRig } from './characters.js';
import { createAIController } from './ai.js';

const ARENA_HALF_W = 8.5;
const GRAVITY = -26;
const JUMP_VEL = 11.4;

const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#10172d');
scene.fog = new THREE.Fog('#10172d', 16, 42);

const camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 80);
camera.position.set(0, 3.6, 12.2);

// Lighting
const hemi = new THREE.HemisphereLight('#c7d2fe', '#1e293b', 1.15);
scene.add(hemi);
const keyLight = new THREE.DirectionalLight('#fff7ed', 2.0);
keyLight.position.set(6, 14, 10);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(1024, 1024);
scene.add(keyLight);

// Arena floor + backdrop pillars
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(22, 1, 8),
  new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.72, metalness: 0.15 })
);
floor.position.y = -0.5;
floor.receiveShadow = true;
scene.add(floor);

const trim = new THREE.Mesh(
  new THREE.BoxGeometry(22.2, 0.16, 0.4),
  new THREE.MeshStandardMaterial({ color: '#f59e0b', emissive: '#b45309', emissiveIntensity: 0.4 })
);
trim.position.set(0, 0.02, 4.0);
scene.add(trim);

for (let i = -3; i <= 3; i++) {
  const pillar = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 6 + Math.abs(i) * 0.6, 1.1),
    new THREE.MeshStandardMaterial({ color: '#16213e', roughness: 0.85 })
  );
  pillar.position.set(i * 3.4, 3, -4.6);
  scene.add(pillar);
}

// Game State
let selectedId = ROSTER[0].id;
let selectedDiff = 'hard';
let phase = 'select';
let roundTimer = 99;
let hitStop = 0;
let shakeMag = 0;
let comboCount = 0;
let comboTimer = 0;
let ai = createAIController(selectedDiff);
const vfxList = [];

const keys = {};
const touch = { x: 0, y: 0, block: false };

function makeFighter(def, x, facing, isAI) {
  const rig = buildCharacterRig(def);
  rig.root.position.set(x, 0, 0);
  rig.root.rotation.y = facing > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
  scene.add(rig.root);
  return {
    def,
    rig,
    x,
    y: 0,
    vx: 0,
    vy: 0,
    facing,
    isAI,
    hp: 100,
    maxHp: 100,
    guard: 100,
    superMeter: 35,
    state: 'idle',
    stateTime: 0,
    attackHit: false,
    cancelOpen: false,
    invuln: 0,
  };
}

let p1 = null;
let p2 = null;

function clearFighters() {
  if (p1) scene.remove(p1.rig.root);
  if (p2) scene.remove(p2.rig.root);
  p1 = null;
  p2 = null;
  while (vfxList.length) scene.remove(vfxList.pop().mesh);
}

function spawnUltimateVFX(attacker) {
  const isBeam = attacker.def.id === 'goku';
  const geo = isBeam ? new THREE.CylinderGeometry(0.45, 0.55, 6.8, 14) : new THREE.SphereGeometry(isBeam ? 0.6 : 0.95, 16, 16);
  const mat = new THREE.MeshBasicMaterial({ color: attacker.def.aura, transparent: true, opacity: 0.9 });
  const mesh = new THREE.Mesh(geo, mat);
  if (isBeam) {
    mesh.rotation.z = Math.PI / 2;
    mesh.position.set(attacker.x + attacker.facing * 3.8, attacker.y + 1.25, 0);
  } else {
    mesh.position.set(attacker.x + attacker.facing * 1.4, attacker.y + 1.25, 0);
  }
  scene.add(mesh);
  vfxList.push({
    mesh,
    vx: isBeam ? 0 : attacker.facing * 10.5,
    life: isBeam ? 0.45 : 0.65,
    maxLife: isBeam ? 0.45 : 0.65,
  });
}

function showCenter(text, duration = 0.9) {
  const el = document.getElementById('center-banner');
  el.textContent = text;
  el.classList.remove('hidden');
  setTimeout(() => {
    if (el.textContent === text) el.classList.add('hidden');
  }, duration * 1000);
}

function startMatch() {
  clearFighters();
  const p1Def = ROSTER.find((c) => c.id === selectedId) || ROSTER[0];
  const pool = ROSTER.filter((c) => c.id !== p1Def.id);
  const p2Def = pool[Math.floor(Math.random() * pool.length)];

  p1 = makeFighter(p1Def, -3.2, 1, false);
  p2 = makeFighter(p2Def, 3.2, -1, true);
  ai = createAIController(selectedDiff);

  roundTimer = 99;
  comboCount = 0;
  comboTimer = 0;
  phase = 'play';

  document.getElementById('p1-name').textContent = p1.def.name.toUpperCase();
  document.getElementById('p2-name').textContent = p2.def.name.toUpperCase();
  document.getElementById('difficulty-badge').textContent = ai.preset.label;
  document.getElementById('select-screen').classList.add('hidden');
  document.getElementById('end-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
  showCenter('FIGHT!', 0.85);
}

function triggerAction(f, action) {
  const canNormal = ['idle', 'move', 'jump', 'crouch'].includes(f.state);
  const canCancel = f.cancelOpen && ((f.state === 'punch' && (action === 'kick' || action === 'super')) || (f.state === 'kick' && action === 'super'));
  if (!canNormal && !canCancel) return;
  if (action === 'super' && f.superMeter < 100) return;

  f.state = action;
  f.stateTime = 0;
  f.attackHit = false;
  f.cancelOpen = false;
  f.vx = f.facing * (action === 'kick' ? 2.4 : action === 'punch' ? 1.8 : action === 'super' ? 0.6 : 2.8);

  if (action === 'super') {
    f.superMeter = 0;
    f.invuln = 0.25;
    spawnUltimateVFX(f);
    showCenter(f.def.ultName + '!', 0.65);
    shakeMag = 0.36;
  }
}

function resolveHit(att, def, damage, reach, kb, isGrab = false, isSuper = false) {
  const dx = Math.abs(def.x - att.x);
  const dy = Math.abs(def.y - att.y);
  if (dx > reach || dy > (isSuper ? 2.8 : 1.7) || def.invuln > 0) return;

  att.attackHit = true;
  att.cancelOpen = true;

  const blocking = def.state === 'block' && !isGrab && def.guard > 0;
  if (blocking) {
    const chip = damage * (isSuper ? 0.28 : 0.14);
    def.hp = Math.max(0, def.hp - chip);
    def.guard = Math.max(0, def.guard - (isSuper ? 36 : 16));
    def.vx = att.facing * kb * 0.45;
    hitStop = 0.04;
    shakeMag = Math.max(shakeMag, 0.1);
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
  def.vx = att.facing * kb;
  def.vy = isSuper ? 6.5 : 2.4;
  att.superMeter = Math.min(100, att.superMeter + (isSuper ? 0 : 14));
  def.superMeter = Math.min(100, def.superMeter + 9);

  hitStop = isSuper ? 0.095 : 0.05;
  shakeMag = Math.max(shakeMag, isSuper ? 0.42 : 0.18);

  if (!att.isAI) {
    comboCount += 1;
    comboTimer = 1.6;
  }
}

function updateFighter(f, other, dt, input) {
  f.stateTime += dt;
  if (f.invuln > 0) f.invuln -= dt;

  // Always face opponent when grounded and idle/moving
  if (f.y === 0 && ['idle', 'move', 'block'].includes(f.state)) {
    f.facing = other.x >= f.x ? 1 : -1;
  }

  if (f.state === 'hitstun') {
    if (f.stateTime > 0.34) f.state = 'idle';
  } else if (['punch', 'kick', 'grab', 'super'].includes(f.state)) {
    const dur = f.state === 'punch' ? 0.28 : f.state === 'kick' ? 0.36 : f.state === 'grab' ? 0.38 : 0.62;
    const hitAt = f.state === 'punch' ? 0.09 : f.state === 'kick' ? 0.14 : f.state === 'grab' ? 0.16 : 0.22;
    if (!f.attackHit && f.stateTime >= hitAt) {
      if (f.state === 'punch') resolveHit(f, other, 8, 2.0, 4.2);
      if (f.state === 'kick') resolveHit(f, other, 12, 2.35, 6.2);
      if (f.state === 'grab') resolveHit(f, other, 14, 1.85, 7.5, true);
      if (f.state === 'super') resolveHit(f, other, 28, 6.2, 10.5, false, true);
    }
    if (f.stateTime >= dur) {
      f.state = 'idle';
      f.cancelOpen = false;
    }
  } else {
    if (input.block && f.y === 0 && f.guard > 0) {
      f.state = 'block';
      f.vx *= 0.72;
    } else {
      f.guard = Math.min(100, f.guard + 20 * dt);
      if (input.crouch && f.y === 0) {
        f.state = 'crouch';
        f.vx *= 0.75;
      } else {
        f.vx = input.move * f.def.speed;
        f.state = Math.abs(input.move) > 0.1 ? 'move' : 'idle';
      }
      if (input.jump && f.y === 0) {
        f.vy = JUMP_VEL;
        f.state = 'jump';
      }
    }
    if (input.action) triggerAction(f, input.action);
  }

  // Physics
  f.vy += GRAVITY * dt;
  f.x += f.vx * dt;
  f.y += f.vy * dt;
  if (f.y < 0) {
    f.y = 0;
    f.vy = 0;
  }
  f.x = Math.max(-ARENA_HALF_W, Math.min(ARENA_HALF_W, f.x));
  f.vx *= Math.pow(0.08, dt);

  f.rig.root.position.set(f.x, f.y, 0);
  f.rig.root.rotation.y = f.facing > 0 ? Math.PI * 0.5 : -Math.PI * 0.5;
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

function handleResize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', handleResize);
handleResize();

// Keyboard input
window.addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (phase !== 'play' || !p1) return;
  if (e.code === 'KeyJ') triggerAction(p1, 'punch');
  if (e.code === 'KeyK') triggerAction(p1, 'kick');
  if (e.code === 'KeyI') triggerAction(p1, 'grab');
  if (e.code === 'KeyL') triggerAction(p1, 'super');
  if (e.code === 'Escape') {
    phase = 'pause';
    endMatch('PAUSED', 'Take a breather.');
  }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });

// Mobile joystick & buttons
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
  const nx = (dx / len) * (clamped / maxR);
  const ny = (dy / len) * (clamped / maxR);
  touch.x = nx;
  touch.y = ny;
  joyStick.style.transform = `translate(calc(-50% + ${nx * maxR}px), calc(-50% + ${ny * maxR}px))`;
});
const resetJoy = () => {
  joyActive = false;
  touch.x = 0;
  touch.y = 0;
  joyStick.style.transform = 'translate(-50%, -50%)';
};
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

// Character select UI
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
    endMatch('PAUSED', 'Ready to jump back in?');
  }
};
document.getElementById('menu-btn').onclick = () => {
  phase = 'select';
  document.getElementById('end-screen').classList.add('hidden');
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('select-screen').classList.remove('hidden');
};

// Main loop
let last = performance.now();
let elapsed = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const rawDt = Math.min(0.05, (now - last) / 1000);
  last = now;
  elapsed += rawDt;

  if (phase === 'play' && p1 && p2) {
    if (hitStop > 0) {
      hitStop -= rawDt;
    } else {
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

      animateRig(p1.rig, p1.state, elapsed, p1.stateTime, p1.vx);
      animateRig(p2.rig, p2.state, elapsed, p2.stateTime, p2.vx);

      // Dynamic camera
      const midX = (p1.x + p2.x) * 0.5;
      const dist = Math.abs(p1.x - p2.x);
      const targetZ = Math.max(9.8, Math.min(15.2, 7.6 + dist * 0.72));
      camera.position.x += (midX - camera.position.x) * 0.08;
      camera.position.z += (targetZ - camera.position.z) * 0.08;
      camera.position.y += ((3.3 + Math.max(p1.y, p2.y) * 0.25) - camera.position.y) * 0.08;
      camera.lookAt(midX, 1.4, 0);

      if (shakeMag > 0.005) {
        camera.position.x += (Math.random() - 0.5) * shakeMag;
        camera.position.y += (Math.random() - 0.5) * shakeMag;
        shakeMag *= 0.82;
      }

      // VFX update
      for (let i = vfxList.length - 1; i >= 0; i--) {
        const v = vfxList[i];
        v.life -= rawDt;
        v.mesh.position.x += v.vx * rawDt;
        v.mesh.material.opacity = Math.max(0, v.life / v.maxLife);
        if (v.life <= 0) {
          scene.remove(v.mesh);
          vfxList.splice(i, 1);
        }
      }

      updateHUD();

      if (p1.hp <= 0 || p2.hp <= 0 || roundTimer <= 0) {
        const p1Won = p1.hp > p2.hp;
        endMatch(p1Won ? 'VICTORY!' : 'DEFEAT', `${p1Won ? p1.def.name : p2.def.name} wins the clash!`);
      }
    }
  }

  renderer.render(scene, camera);
}
requestAnimationFrame(animate);
