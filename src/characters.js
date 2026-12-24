import * as THREE from 'three';

export const ROSTER = [
  {
    id: 'goku',
    name: 'Goku',
    title: 'Kamehameha Burst',
    primary: '#ff6a00',
    secondary: '#1d4ed8',
    accent: '#fb923c',
    skin: '#f6cba5',
    hair: '#0f172a',
    aura: '#38bdf8',
    speed: 6.7,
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
    power: 1.05,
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
    speed: 6.5,
    power: 1.02,
    ultName: 'ACTION SHOCKWAVE',
  },
];

// Crisp 3-band anime cel-shading gradient map
function makeToonGradient() {
  const data = new Uint8Array([92, 92, 92, 255, 178, 178, 178, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const TOON_GRADIENT = makeToonGradient();
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: '#05070e', side: THREE.BackSide });

function toonMat(color, emissive = '#000000', emissiveIntensity = 0) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: TOON_GRADIENT,
    emissive,
    emissiveIntensity,
  });
}

function addOutlined(parent, geometry, material, outlineScale = 1.055) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const outline = new THREE.Mesh(geometry, OUTLINE_MAT);
  outline.scale.setScalar(outlineScale);
  mesh.add(outline);

  parent.add(mesh);
  return mesh;
}

function makeFaceTexture(id, skinHex, hairHex) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = skinHex;
  ctx.fillRect(0, 0, 256, 256);

  if (id === 'gojo') {
    // Sleek black blindfold with subtle cyan sheen
    ctx.fillStyle = '#070a12';
    ctx.fillRect(18, 92, 220, 52);
    ctx.fillStyle = '#38bdf8';
    ctx.globalAlpha = 0.28;
    ctx.fillRect(30, 108, 196, 12);
    ctx.globalAlpha = 1;
  } else {
    // Expressive anime eyes
    for (const ex of [82, 174]) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.ellipse(ex, 122, 22, 24, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = id === 'naruto' ? '#2563eb' : '#0f172a';
      ctx.beginPath();
      ctx.ellipse(ex, 124, 13, 17, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#09090b';
      ctx.beginPath();
      ctx.arc(ex, 125, 7, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 5, 114, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Naruto whiskers
  if (id === 'naruto') {
    ctx.strokeStyle = '#9a3412';
    ctx.lineWidth = 4;
    for (const s of [-1, 1]) {
      for (const oy of [-8, 2, 12]) {
        ctx.beginPath();
        ctx.moveTo(128 + s * 38, 146 + oy);
        ctx.lineTo(128 + s * 74, 148 + oy + (oy === -8 ? -2 : 2));
        ctx.stroke();
      }
    }
  }

  // Eyebrows (extra thick for Shinchan)
  ctx.strokeStyle = id === 'shinchan' ? '#09090b' : hairHex;
  ctx.lineWidth = id === 'shinchan' ? 20 : 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(52, id === 'shinchan' ? 88 : 94);
  ctx.lineTo(112, id === 'shinchan' ? 76 : 100);
  ctx.moveTo(204, id === 'shinchan' ? 88 : 94);
  ctx.lineTo(144, id === 'shinchan' ? 76 : 100);
  ctx.stroke();

  // Confident smirk / grin
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 6;
  ctx.beginPath();
  if (id === 'shinchan') {
    ctx.arc(128, 174, 24, 0.08 * Math.PI, 0.92 * Math.PI);
  } else {
    ctx.moveTo(104, 174);
    ctx.quadraticCurveTo(132, 186, 158, 170);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildCharacterRig(def) {
  const root = new THREE.Group();
  const isSmall = def.id === 'shinchan';
  const scale = isSmall ? 0.8 : 1.04;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  // Torso
  const torso = addOutlined(bodyPivot, new THREE.CapsuleGeometry(0.34, 0.48, 8, 14), toonMat(def.primary));
  torso.position.y = 1.24;

  // Belt / sash
  const belt = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.37, 0.39, 0.16, 16), toonMat(def.secondary));
  belt.position.y = 0.92;

  // Optional trailing sash / cloth tails for dynamic motion
  const sashPivot = new THREE.Group();
  sashPivot.position.set(-0.28, 0.92, 0);
  bodyPivot.add(sashPivot);

  if (def.id === 'goku') {
    const undershirt = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.28, 0.33, 0.24, 12), toonMat('#1d4ed8'));
    undershirt.position.y = 1.56;
    const tail1 = addOutlined(sashPivot, new THREE.BoxGeometry(0.12, 0.46, 0.08), toonMat('#1d4ed8'));
    tail1.position.set(-0.08, -0.22, 0.1);
    const tail2 = addOutlined(sashPivot, new THREE.BoxGeometry(0.12, 0.4, 0.08), toonMat('#1d4ed8'));
    tail2.position.set(-0.1, -0.18, -0.1);
  } else if (def.id === 'gojo') {
    const collar = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.27, 0.36, 0.26, 14), toonMat('#0f172a'));
    collar.position.y = 1.62;
    const scarf = addOutlined(sashPivot, new THREE.BoxGeometry(0.14, 0.5, 0.1), toonMat('#1e293b'));
    scarf.position.set(-0.06, -0.22, 0);
  } else if (def.id === 'naruto') {
    const jacketTrim = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.35, 0.36, 0.22, 14), toonMat('#0f172a'));
    jacketTrim.position.y = 1.52;
    const tail = addOutlined(sashPivot, new THREE.BoxGeometry(0.1, 0.52, 0.16), toonMat('#1d4ed8'));
    tail.position.set(-0.08, 0.65, 0);
  }

  // Head + anime canvas face
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.92;
  bodyPivot.add(headPivot);

  const faceTex = makeFaceTexture(def.id, def.skin, def.hair);
  const headMat = new THREE.MeshToonMaterial({ map: faceTex, gradientMap: TOON_GRADIENT });
  const head = addOutlined(headPivot, new THREE.SphereGeometry(isSmall ? 0.37 : 0.32, 22, 18), headMat, 1.05);
  head.rotation.y = -Math.PI * 0.5;

  // Sculpted character hair
  if (def.id === 'goku') {
    const crown = addOutlined(headPivot, new THREE.SphereGeometry(0.33, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), toonMat(def.hair));
    crown.position.y = 0.04;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.13, 0.52, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.22, 0.26, Math.sin(a) * 0.19);
      spike.rotation.z = -Math.cos(a) * 0.78;
      spike.rotation.x = Math.sin(a) * 0.52;
    }
  } else if (def.id === 'gojo') {
    const hair = addOutlined(headPivot, new THREE.SphereGeometry(0.35, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58), toonMat(def.hair));
    hair.position.y = 0.06;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.11, 0.36, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.2, 0.3, Math.sin(a) * 0.17);
      spike.rotation.z = -Math.cos(a) * 0.42;
      spike.rotation.x = Math.sin(a) * 0.35;
    }
  } else if (def.id === 'naruto') {
    const cap = addOutlined(headPivot, new THREE.SphereGeometry(0.34, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), toonMat(def.hair));
    cap.position.y = 0.06;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.12, 0.38, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.22, 0.26, Math.sin(a) * 0.18);
      spike.rotation.z = -Math.cos(a) * 0.58;
      spike.rotation.x = Math.sin(a) * 0.45;
    }
    const band = addOutlined(headPivot, new THREE.CylinderGeometry(0.338, 0.338, 0.11, 18), toonMat('#1d4ed8'));
    band.position.y = 0.12;
    const plate = addOutlined(headPivot, new THREE.BoxGeometry(0.1, 0.09, 0.24), toonMat('#cbd5e1', '#94a3b8', 0.2));
    plate.position.set(0.28, 0.12, 0);
  } else {
    const cap = addOutlined(headPivot, new THREE.SphereGeometry(0.38, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.46), toonMat(def.hair));
    cap.position.y = 0.06;
  }

  // Articulated arms (upper + forearm + fist)
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.62, side * 0.44);
    const upper = addOutlined(pivot, new THREE.CapsuleGeometry(0.1, 0.26, 6, 10), toonMat(def.primary));
    upper.position.y = -0.22;

    const forearm = new THREE.Group();
    forearm.position.y = -0.44;
    const lower = addOutlined(forearm, new THREE.CapsuleGeometry(0.09, 0.24, 6, 10), toonMat(def.skin));
    lower.position.y = -0.18;
    const bandColor = def.id === 'goku' ? '#1d4ed8' : def.accent;
    const fist = addOutlined(forearm, new THREE.SphereGeometry(0.125, 10, 10), toonMat(bandColor, def.aura, 0.15));
    fist.position.y = -0.34;
    pivot.add(forearm);
    return { pivot, forearm, fist };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL.pivot, armR.pivot);

  // Articulated legs (thigh + shin + boot)
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.86, side * 0.2);
    const thigh = addOutlined(pivot, new THREE.CapsuleGeometry(0.13, 0.28, 6, 10), toonMat(def.secondary));
    thigh.position.y = -0.24;

    const shin = new THREE.Group();
    shin.position.y = -0.48;
    const lower = addOutlined(shin, new THREE.CapsuleGeometry(0.11, 0.26, 6, 10), toonMat(def.secondary));
    lower.position.y = -0.2;
    const boot = addOutlined(shin, new THREE.BoxGeometry(0.28, 0.16, 0.22), toonMat(def.accent));
    boot.position.set(0.05, -0.36, 0);
    shin.add(boot);
    pivot.add(shin);
    return { pivot, shin };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  bodyPivot.add(legL.pivot, legR.pivot);

  // Signature hand orb (visible during super charge)
  const ultOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshBasicMaterial({ color: def.aura, transparent: true, opacity: 0 })
  );
  ultOrb.position.set(0.7, 1.35, 0);
  bodyPivot.add(ultOrb);

  // Ground shadow disc
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.7, 24),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

  // Aura ring + energy pillar
  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.56, 0.96, 32),
    new THREE.MeshBasicMaterial({ color: def.aura, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  root.add(aura);

  const auraLight = new THREE.PointLight(def.aura, 0, 8);
  auraLight.position.set(0, 1.4, 0.5);
  root.add(auraLight);

  return { root, bodyPivot, headPivot, sashPivot, armL, armR, legL, legR, ultOrb, shadowDisc, aura, auraLight, def };
}

export function animateRig(rig, state, time, stateTime, vx, vy, y) {
  const { bodyPivot, headPivot, sashPivot, armL, armR, legL, legR, ultOrb, shadowDisc, aura, auraLight, def } = rig;

  bodyPivot.position.set(0, 0, 0);
  bodyPivot.rotation.set(0, 0, 0);
  headPivot.rotation.set(0, 0, 0);
  sashPivot.rotation.set(0, 0, 0);
  armL.pivot.rotation.set(0, 0, 0);
  armL.forearm.rotation.set(0, 0, 0);
  armR.pivot.rotation.set(0, 0, 0);
  armR.forearm.rotation.set(0, 0, 0);
  legL.pivot.rotation.set(0, 0, 0);
  legL.shin.rotation.set(0, 0, 0);
  legR.pivot.rotation.set(0, 0, 0);
  legR.shin.rotation.set(0, 0, 0);

  // Cloth sash reacts to velocity
  sashPivot.rotation.z = Math.min(0.65, Math.max(-0.65, vx * 0.06)) + Math.sin(time * 9) * 0.08;

  // Ground shadow scales with height
  shadowDisc.position.y = -y + 0.03;
  shadowDisc.scale.setScalar(Math.max(0.35, 1 - y * 0.16));

  ultOrb.material.opacity = 0;
  aura.material.opacity = 0;
  auraLight.intensity = 0;

  if (state === 'idle') {
    const b = Math.sin(time * (def.id === 'shinchan' ? 6.8 : 4.2)) * 0.04;
    bodyPivot.position.y = b;
    armL.pivot.rotation.z = -0.35 + b;
    armL.forearm.rotation.z = -0.5;
    armR.pivot.rotation.z = -0.55 - b;
    armR.forearm.rotation.z = -0.65;
    legL.pivot.rotation.z = 0.12;
    legR.pivot.rotation.z = -0.14;
  } else if (state === 'walk' || state === 'run') {
    const rate = state === 'run' ? 14.5 : 9.8;
    const amp = state === 'run' ? 0.98 : 0.64;
    const w = Math.sin(time * rate);
    bodyPivot.position.y = Math.abs(w) * 0.09;
    bodyPivot.rotation.z = state === 'run' ? -0.24 : -0.1;
    armL.pivot.rotation.z = w * amp;
    armR.pivot.rotation.z = -w * amp;
    legL.pivot.rotation.z = -w * amp;
    legR.pivot.rotation.z = w * amp;
  } else if (state === 'dash') {
    bodyPivot.rotation.z = -0.46;
    armL.pivot.rotation.z = 0.9;
    armR.pivot.rotation.z = 0.9;
    aura.material.opacity = 0.5;
    auraLight.intensity = 1.8;
  } else if (state === 'jump' || state === 'fall') {
    const tuck = vy > 0 ? -0.45 : 0.25;
    legL.pivot.rotation.z = 0.65 + tuck;
    legL.shin.rotation.z = -0.8;
    legR.pivot.rotation.z = -0.35;
    armL.pivot.rotation.z = -1.1;
    armR.pivot.rotation.z = -0.85;
  } else if (state === 'crouch') {
    bodyPivot.position.y = -0.38;
    bodyPivot.rotation.z = -0.22;
    legL.pivot.rotation.z = 0.78;
    legR.pivot.rotation.z = 0.78;
  } else if (state === 'block') {
    bodyPivot.position.y = -0.08;
    armL.pivot.rotation.z = -1.25;
    armL.forearm.rotation.z = -0.9;
    armR.pivot.rotation.z = -1.25;
    armR.forearm.rotation.z = -0.9;
    aura.material.opacity = 0.35;
    auraLight.intensity = 1.2;
  } else if (state === 'punch') {
    const snap = Math.min(1, stateTime * 16);
    bodyPivot.rotation.y = -0.36 * snap;
    armR.pivot.rotation.z = -1.58 * snap;
    armR.forearm.rotation.z = -0.1 * snap;
    armL.pivot.rotation.z = 0.45;
  } else if (state === 'kick') {
    const snap = Math.min(1, stateTime * 14);
    bodyPivot.rotation.z = 0.24 * snap;
    legR.pivot.rotation.z = -1.52 * snap;
    armL.pivot.rotation.z = -0.7;
  } else if (state === 'grab') {
    bodyPivot.rotation.z = -0.26;
    armL.pivot.rotation.z = -1.38;
    armR.pivot.rotation.z = -1.38;
  } else if (state === 'super') {
    const pulse = 0.7 + Math.sin(time * 30) * 0.28;
    aura.material.opacity = pulse;
    aura.scale.setScalar(1.4 + Math.sin(time * 22) * 0.18);
    auraLight.intensity = 3.8;
    ultOrb.material.opacity = 0.92;
    ultOrb.scale.setScalar(0.9 + Math.sin(time * 26) * 0.22);

    if (def.id === 'goku') {
      armL.pivot.rotation.z = -1.48;
      armR.pivot.rotation.z = -1.48;
    } else if (def.id === 'gojo') {
      armR.pivot.rotation.z = -1.68;
      headPivot.rotation.y = -0.25;
    } else if (def.id === 'naruto') {
      bodyPivot.rotation.z = -0.4;
      armR.pivot.rotation.z = -1.35;
    } else {
      bodyPivot.rotation.y = Math.sin(time * 24) * 0.75;
      armL.pivot.rotation.x = -1.25;
      armR.pivot.rotation.x = 1.25;
    }
  } else if (state === 'hitstun') {
    bodyPivot.rotation.z = 0.44;
    headPivot.rotation.z = 0.36;
  } else if (state === 'ko') {
    bodyPivot.rotation.z = Math.PI * 0.46;
    bodyPivot.position.y = -0.65;
  } else if (state === 'victory') {
    bodyPivot.position.y = Math.abs(Math.sin(time * 6)) * 0.2;
    armR.pivot.rotation.z = -2.6;
    armL.pivot.rotation.z = -0.9;
  }
}
