import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export const ROSTER = [
  {
    id: 'goku',
    name: 'Goku',
    title: 'Kamehameha Burst',
    primary: '#ff6a00',
    secondary: '#1d4ed8',
    accent: '#fb923c',
    skin: '#f4c7a1',
    hair: '#0f172a',
    aura: '#38bdf8',
    speed: 6.6,
    power: 1.1,
    ultName: 'KAMEHAMEHA',
  },
  {
    id: 'gojo',
    name: 'Gojo Satoru',
    title: 'Hollow Purple',
    primary: '#111827',
    secondary: '#1e293b',
    accent: '#c084fc',
    skin: '#f7d9c4',
    hair: '#e2e8f0',
    aura: '#a855f7',
    speed: 7.0,
    power: 1.14,
    ultName: 'HOLLOW PURPLE',
  },
  {
    id: 'naruto',
    name: 'Naruto',
    title: 'Rasengan Dash',
    primary: '#f97316',
    secondary: '#0f172a',
    accent: '#38bdf8',
    skin: '#f5caa5',
    hair: '#facc15',
    aura: '#38bdf8',
    speed: 7.2,
    power: 1.04,
    ultName: 'RASENGAN',
  },
  {
    id: 'shinchan',
    name: 'Shinchan',
    title: 'Shockwave Boogie',
    primary: '#ef4444',
    secondary: '#facc15',
    accent: '#fde047',
    skin: '#f6d1b1',
    hair: '#111827',
    aura: '#fde047',
    speed: 6.4,
    power: 1.0,
    ultName: 'ACTION SHOCKWAVE',
  },
];

function makeFaceTexture(id, skinHex, hairHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  // Eyes
  ctx.fillStyle = '#0f172a';
  if (id === 'gojo') {
    ctx.fillStyle = '#090d16';
    ctx.fillRect(26, 98, 204, 44);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.25;
    ctx.fillRect(36, 108, 184, 24);
    ctx.globalAlpha = 1;
  } else {
    for (const ex of [84, 172]) {
      ctx.beginPath();
      ctx.ellipse(ex, 122, 18, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, 114, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0f172a';
    }
  }

  // Eyebrows
  ctx.strokeStyle = id === 'shinchan' ? '#09090b' : hairHex;
  ctx.lineWidth = id === 'shinchan' ? 18 : 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(58, 92);
  ctx.lineTo(112, id === 'shinchan' ? 84 : 96);
  ctx.moveTo(198, 92);
  ctx.lineTo(144, id === 'shinchan' ? 84 : 96);
  ctx.stroke();

  // Mouth
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(128, 172, 22, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function mat(color, roughness = 0.45, metalness = 0.12, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

export function buildCharacterRig(def) {
  const root = new THREE.Group();
  const isSmall = def.id === 'shinchan';
  const scale = isSmall ? 0.8 : 1.02;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  // Sculpted torso + chest armor/collar
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.46, 8, 14), mat(def.primary, 0.45));
  torso.position.y = 1.24;
  torso.castShadow = true;
  bodyPivot.add(torso);

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.37, 0.39, 0.16, 16), mat(def.secondary, 0.4));
  belt.position.y = 0.92;
  bodyPivot.add(belt);

  if (def.id === 'gojo') {
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.36, 0.24, 14), mat(def.primary, 0.35));
    collar.position.y = 1.62;
    bodyPivot.add(collar);
  } else if (def.id === 'naruto') {
    const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.12, 0.48), mat(def.accent, 0.4, 0.1, def.accent, 0.25));
    scarf.position.y = 1.56;
    bodyPivot.add(scarf);
  }

  // Head + anime face texture
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.92;
  bodyPivot.add(headPivot);

  const faceTex = makeFaceTexture(def.id, def.skin, def.hair);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 22, 18),
    new THREE.MeshStandardMaterial({ map: faceTex, roughness: 0.48 })
  );
  head.rotation.y = -Math.PI * 0.5;
  head.castShadow = true;
  headPivot.add(head);

  if (def.id === 'goku') {
    for (let i = 0; i < 9; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.48, 7), mat(def.hair, 0.5));
      const a = (i / 9) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 0.22, 0.24, Math.sin(a) * 0.18);
      spike.rotation.z = -Math.cos(a) * 0.72;
      spike.rotation.x = Math.sin(a) * 0.5;
      headPivot.add(spike);
    }
  } else if (def.id === 'gojo') {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.35, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62), mat(def.hair, 0.35));
    hair.position.y = 0.05;
    headPivot.add(hair);
  } else if (def.id === 'naruto') {
    const hair = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.48, 10), mat(def.hair, 0.45));
    hair.position.y = 0.27;
    headPivot.add(hair);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.335, 0.335, 0.12, 18), mat('#1d4ed8', 0.35));
    band.position.y = 0.11;
    headPivot.add(band);
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.24), mat('#cbd5e1', 0.2, 0.85));
    plate.position.set(0.28, 0.11, 0);
    headPivot.add(plate);
  } else {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), mat(def.hair, 0.55));
    cap.position.y = 0.05;
    headPivot.add(cap);
  }

  // Articulated arms (upper + forearm/fist)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.62, side * 0.44);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.26, 6, 10), mat(def.primary, 0.45));
    upper.position.y = -0.22;
    upper.castShadow = true;
    pivot.add(upper);

    const forearm = new THREE.Group();
    forearm.position.y = -0.44;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.24, 6, 10), mat(def.skin, 0.5));
    lower.position.y = -0.18;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), mat(def.accent, 0.35, 0.15, def.accent, 0.15));
    fist.position.y = -0.34;
    forearm.add(lower, fist);
    pivot.add(forearm);
    return { pivot, forearm };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL.pivot, armR.pivot);

  // Articulated legs (thigh + shin/boot)
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.86, side * 0.2);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 6, 10), mat(def.secondary, 0.5));
    thigh.position.y = -0.24;
    thigh.castShadow = true;
    pivot.add(thigh);

    const shin = new THREE.Group();
    shin.position.y = -0.48;
    const lower = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.26, 6, 10), mat(def.secondary, 0.5));
    lower.position.y = -0.2;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.22), mat(def.accent, 0.35));
    boot.position.set(0.05, -0.36, 0);
    shin.add(lower, boot);
    pivot.add(shin);
    return { pivot, shin };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  bodyPivot.add(legL.pivot, legR.pivot);

  // Ground shadow disc + aura light
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 24),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.42, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.56, 0.92, 32),
    new THREE.MeshBasicMaterial({ color: def.aura, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  root.add(aura);

  const auraLight = new THREE.PointLight(def.aura, 0, 7);
  auraLight.position.set(0, 1.4, 0.4);
  root.add(auraLight);

  return { root, bodyPivot, headPivot, armL, armR, legL, legR, shadowDisc, aura, auraLight, def };
}

// Optional external GLB override (gracefully ignored if missing)
const gltfLoader = new GLTFLoader();
export function tryLoadExternalModel(rig, id, onLoaded) {
  gltfLoader.load(
    `assets/models/${id}.glb`,
    (gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(1.2);
      model.traverse((o) => {
        if (o.isMesh) {
          o.castShadow = true;
          o.receiveShadow = true;
        }
      });
      rig.bodyPivot.clear();
      rig.bodyPivot.add(model);
      if (onLoaded) onLoaded(gltf);
    },
    undefined,
    () => {}
  );
}

export function animateRig(rig, state, time, stateTime, vx, vy, y) {
  const { bodyPivot, headPivot, armL, armR, legL, legR, shadowDisc, aura, auraLight, def } = rig;

  bodyPivot.position.set(0, 0, 0);
  bodyPivot.rotation.set(0, 0, 0);
  headPivot.rotation.set(0, 0, 0);
  armL.pivot.rotation.set(0, 0, 0);
  armL.forearm.rotation.set(0, 0, 0);
  armR.pivot.rotation.set(0, 0, 0);
  armR.forearm.rotation.set(0, 0, 0);
  legL.pivot.rotation.set(0, 0, 0);
  legL.shin.rotation.set(0, 0, 0);
  legR.pivot.rotation.set(0, 0, 0);
  legR.shin.rotation.set(0, 0, 0);

  // Ground contact shadow scales with height
  const s = Math.max(0.35, 1 - y * 0.16);
  shadowDisc.position.y = -y + 0.03;
  shadowDisc.scale.setScalar(s);

  aura.material.opacity = 0;
  auraLight.intensity = 0;

  if (state === 'idle') {
    const b = Math.sin(time * (def.id === 'shinchan' ? 6.5 : 4.2)) * 0.04;
    bodyPivot.position.y = b;
    armL.pivot.rotation.z = -0.35 + b;
    armL.forearm.rotation.z = -0.5;
    armR.pivot.rotation.z = -0.55 - b;
    armR.forearm.rotation.z = -0.65;
    legL.pivot.rotation.z = 0.12;
    legR.pivot.rotation.z = -0.14;
  } else if (state === 'walk' || state === 'run') {
    const rate = state === 'run' ? 14 : 9.5;
    const amp = state === 'run' ? 0.95 : 0.62;
    const w = Math.sin(time * rate);
    bodyPivot.position.y = Math.abs(w) * 0.08;
    bodyPivot.rotation.z = state === 'run' ? -0.22 : -0.1;
    armL.pivot.rotation.z = w * amp;
    armR.pivot.rotation.z = -w * amp;
    legL.pivot.rotation.z = -w * amp;
    legR.pivot.rotation.z = w * amp;
  } else if (state === 'dash') {
    bodyPivot.rotation.z = -0.45;
    armL.pivot.rotation.z = 0.85;
    armR.pivot.rotation.z = 0.85;
    aura.material.opacity = 0.45;
    auraLight.intensity = 1.6;
  } else if (state === 'jump' || state === 'fall') {
    const tuck = vy > 0 ? -0.45 : 0.25;
    legL.pivot.rotation.z = 0.65 + tuck;
    legL.shin.rotation.z = -0.8;
    legR.pivot.rotation.z = -0.35;
    armL.pivot.rotation.z = -1.1;
    armR.pivot.rotation.z = -0.85;
  } else if (state === 'crouch') {
    bodyPivot.position.y = -0.38;
    bodyPivot.rotation.z = -0.2;
    legL.pivot.rotation.z = 0.75;
    legR.pivot.rotation.z = 0.75;
  } else if (state === 'block') {
    bodyPivot.position.y = -0.08;
    armL.pivot.rotation.z = -1.25;
    armL.forearm.rotation.z = -0.9;
    armR.pivot.rotation.z = -1.25;
    armR.forearm.rotation.z = -0.9;
    aura.material.opacity = 0.3;
    auraLight.intensity = 1.1;
  } else if (state === 'punch') {
    const snap = Math.min(1, stateTime * 15);
    bodyPivot.rotation.y = -0.32 * snap;
    armR.pivot.rotation.z = -1.55 * snap;
    armR.forearm.rotation.z = -0.15 * snap;
    armL.pivot.rotation.z = 0.45;
  } else if (state === 'kick') {
    const snap = Math.min(1, stateTime * 13);
    bodyPivot.rotation.z = 0.22 * snap;
    legR.pivot.rotation.z = -1.5 * snap;
    legR.shin.rotation.z = -0.1;
    armL.pivot.rotation.z = -0.7;
  } else if (state === 'grab') {
    bodyPivot.rotation.z = -0.25;
    armL.pivot.rotation.z = -1.35;
    armR.pivot.rotation.z = -1.35;
  } else if (state === 'super') {
    const pulse = 0.65 + Math.sin(time * 28) * 0.3;
    aura.material.opacity = pulse;
    aura.scale.setScalar(1.35 + Math.sin(time * 22) * 0.16);
    auraLight.intensity = 3.2;
    if (def.id === 'goku') {
      armL.pivot.rotation.z = -1.45;
      armR.pivot.rotation.z = -1.45;
    } else if (def.id === 'gojo') {
      armR.pivot.rotation.z = -1.65;
      headPivot.rotation.y = -0.25;
    } else if (def.id === 'naruto') {
      bodyPivot.rotation.z = -0.38;
      armR.pivot.rotation.z = -1.35;
    } else {
      bodyPivot.rotation.y = Math.sin(time * 24) * 0.7;
      armL.pivot.rotation.x = -1.2;
      armR.pivot.rotation.x = 1.2;
    }
  } else if (state === 'hitstun') {
    bodyPivot.rotation.z = 0.42;
    headPivot.rotation.z = 0.35;
  } else if (state === 'ko') {
    bodyPivot.rotation.z = Math.PI * 0.46;
    bodyPivot.position.y = -0.65;
  } else if (state === 'victory') {
    bodyPivot.position.y = Math.abs(Math.sin(time * 6)) * 0.18;
    armR.pivot.rotation.z = -2.6;
    armL.pivot.rotation.z = -0.9;
  }
}
