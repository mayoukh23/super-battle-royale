import * as THREE from 'three';

export const ROSTER = [
  {
    id: 'rhea',
    name: 'Rhea Voss',
    title: 'Storm Boxer',
    primary: '#1f2937',
    secondary: '#334155',
    accent: '#14b8a6',
    skin: '#d99a73',
    hair: '#b4532a',
    aura: '#2dd4bf',
    speed: 6.8,
    power: 1.08,
    ultName: 'THUNDER HOOK',
  },
  {
    id: 'gojo',
    name: 'Gojo Satoru',
    title: 'Hollow Purple',
    primary: '#111827',
    secondary: '#1e293b',
    accent: '#c084fc',
    skin: '#f6d6c2',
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
    skin: '#f3c59e',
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
    skin: '#f5ccb0',
    hair: '#111827',
    aura: '#fde047',
    speed: 6.5,
    power: 1.02,
    ultName: 'ACTION SHOCKWAVE',
  },
];

function makeToonGradient() {
  const data = new Uint8Array([
    76, 76, 98, 255,
    168, 168, 188, 255,
    255, 252, 248, 255,
  ]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = THREE.NearestFilter;
  tex.magFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

const TOON_GRADIENT = makeToonGradient();
const OUTLINE_MAT = new THREE.MeshBasicMaterial({ color: '#070913', side: THREE.BackSide });

// Anime toon material with subtle Fresnel rim highlight so dark hair/suits keep readability
function animeToonMat(hex, rimHex = '#bae6fd', rimStrength = 0.28, emissiveHex = '#000000', emissiveIntensity = 0) {
  const mat = new THREE.MeshToonMaterial({
    color: hex,
    gradientMap: TOON_GRADIENT,
    emissive: emissiveHex,
    emissiveIntensity,
  });

  const rimColor = new THREE.Color(rimHex);
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.uRimColor = { value: rimColor };
    shader.uniforms.uRimStrength = { value: rimStrength };

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>
      uniform vec3 uRimColor;
      uniform float uRimStrength;`
    );

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <dithering_fragment>',
      `vec3 viewDirW = normalize(vViewPosition);
      float fres = pow(1.0 - clamp(abs(dot(normalize(normal), viewDirW)), 0.0, 1.0), 3.0);
      gl_FragColor.rgb += uRimColor * fres * uRimStrength;
      #include <dithering_fragment>`
    );
  };
  mat.customProgramCacheKey = () => `anime_rim_${rimHex}_${rimStrength}`;
  return mat;
}

function addOutlined(parent, geometry, material, outlineScale = 1.045) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.castShadow = true;
  mesh.receiveShadow = true;

  const outline = new THREE.Mesh(geometry, OUTLINE_MAT);
  outline.scale.setScalar(outlineScale);
  mesh.add(outline);

  parent.add(mesh);
  return mesh;
}

// High-DPI anime face card (avoids sphere-UV distortion and keeps crisp eyes/brows in portrait)
function makeFaceCardTexture(def, isSmall) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, 512, 512);

  if (def.id === 'gojo') {
    // Blindfold band with subtle anime sheen
    const grad = ctx.createLinearGradient(0, 185, 512, 275);
    grad.addColorStop(0, '#090d16');
    grad.addColorStop(0.5, '#1e293b');
    grad.addColorStop(1, '#090d16');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(24, 182, 464, 96, 26);
    ctx.fill();

    ctx.strokeStyle = '#38bdf8';
    ctx.globalAlpha = 0.45;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(56, 224);
    ctx.lineTo(456, 224);
    ctx.stroke();
    ctx.globalAlpha = 1;
  } else {
    const eyeY = isSmall ? 236 : 244;
    const offsets = [156, 356];

    for (const ex of offsets) {
      // Sclera
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, isSmall ? 54 : 46, isSmall ? 62 : 52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris gradient
      const irisGrad = ctx.createLinearGradient(ex, eyeY - 40, ex, eyeY + 45);
      if (def.id === 'naruto') {
        irisGrad.addColorStop(0, '#60a5fa');
        irisGrad.addColorStop(1, '#1d4ed8');
      } else {
        irisGrad.addColorStop(0, '#334155');
        irisGrad.addColorStop(1, '#090d16');
      }
      ctx.fillStyle = irisGrad;
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + 4, isSmall ? 34 : 29, isSmall ? 44 : 38, 0, 0, Math.PI * 2);
      ctx.fill();

      // Pupil + catchlights
      ctx.fillStyle = '#05070e';
      ctx.beginPath();
      ctx.arc(ex, eyeY + 6, isSmall ? 17 : 15, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - 14, eyeY - 14, 12, 0, Math.PI * 2);
      ctx.arc(ex + 14, eyeY + 18, 6, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash line
      ctx.strokeStyle = '#090d16';
      ctx.lineWidth = isSmall ? 12 : 10;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, isSmall ? 54 : 46, isSmall ? 62 : 52, 0, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }

    // Eyebrows
    ctx.strokeStyle = def.id === 'shinchan' ? '#070913' : def.hair;
    ctx.lineWidth = def.id === 'shinchan' ? 38 : 16;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(92, def.id === 'shinchan' ? 164 : 176);
    ctx.lineTo(212, def.id === 'shinchan' ? 142 : 186);
    ctx.moveTo(420, def.id === 'shinchan' ? 164 : 176);
    ctx.lineTo(300, def.id === 'shinchan' ? 142 : 186);
    ctx.stroke();

    // Whiskers for Naruto
    if (def.id === 'naruto') {
      ctx.strokeStyle = '#7c2d12';
      ctx.lineWidth = 6;
      for (const side of [-1, 1]) {
        for (const row of [-1, 0, 1]) {
          const y = 308 + row * 22;
          ctx.beginPath();
          ctx.moveTo(256 + side * 66, y);
          ctx.lineTo(256 + side * 144, y + row * 6);
          ctx.stroke();
        }
      }
    }
  }

  // Mouth
  ctx.strokeStyle = '#7c2d12';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  if (def.id === 'shinchan') {
    ctx.arc(256, 356, 48, 0.12 * Math.PI, 0.88 * Math.PI);
  } else {
    ctx.moveTo(214, 362);
    ctx.quadraticCurveTo(264, 384, 306, 356);
  }
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addHairLock(parent, mat, x, y, z, rx, ry, rz, len = 0.44, rad = 0.11) {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(len * 0.45, len * 0.35, 0),
    new THREE.Vector3(len, len * 0.65, 0),
  ]);
  const geo = new THREE.TubeGeometry(curve, 6, rad, 7, false);
  const lock = addOutlined(parent, geo, mat, 1.08);
  lock.position.set(x, y, z);
  lock.rotation.set(rx, ry, rz);
  return lock;
}

export function buildCharacterRig(def) {
  if (def.id === 'rhea') return buildRheaRig(def);
  const root = new THREE.Group();
  const isSmall = def.id === 'shinchan';
  const scale = isSmall ? 0.84 : 1.05;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  const primaryMat = animeToonMat(def.primary, def.aura, 0.24);
  const secondaryMat = animeToonMat(def.secondary, '#93c5fd', 0.18);
  const accentMat = animeToonMat(def.accent, '#ffffff', 0.22);
  const skinMat = animeToonMat(def.skin, '#fed7aa', 0.16);
  const hairMat = animeToonMat(def.hair, def.id === 'gojo' ? '#e0e7ff' : def.aura, 0.35);

  // Sculpted torso + chest shading
  const chest = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.3 : 0.36, isSmall ? 0.25 : 0.25, 0.56, 16), primaryMat);
  chest.position.y = 1.38;

  const waist = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.25 : 0.25, isSmall ? 0.28 : 0.28, 0.28, 16), primaryMat);
  waist.position.y = 1.02;

  const pelvis = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.28 : 0.28, isSmall ? 0.26 : 0.25, 0.24, 16), secondaryMat);
  pelvis.position.y = 0.82;

  const belt = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.3, 0.31, 0.12, 18), animeToonMat(def.id === 'goku' ? '#1d4ed8' : def.secondary));
  belt.position.y = 0.94;

  // Flowing cloth sash / scarf tails
  const sashPivot = new THREE.Group();
  sashPivot.position.set(-0.24, 0.94, 0);
  bodyPivot.add(sashPivot);

  if (def.id === 'goku') {
    const collar = addOutlined(bodyPivot, new THREE.TorusGeometry(0.22, 0.055, 10, 18), animeToonMat('#1d4ed8'));
    collar.rotation.x = Math.PI / 2;
    collar.position.set(0.04, 1.64, 0);
    addHairLock(sashPivot, animeToonMat('#1d4ed8'), -0.04, -0.02, 0.1, 0, 0, -1.25, 0.42, 0.055);
    addHairLock(sashPivot, animeToonMat('#1d4ed8'), -0.04, -0.04, -0.1, 0, 0, -1.35, 0.36, 0.055);
  } else if (def.id === 'gojo') {
    const collar = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.24, 0.34, 0.26, 16), animeToonMat('#090d16', '#a855f7', 0.22));
    collar.position.y = 1.64;
    addHairLock(sashPivot, animeToonMat('#1e293b'), -0.02, 0, 0, 0, 0, -1.3, 0.45, 0.06);
  } else if (def.id === 'naruto') {
    const collar = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.26, 0.34, 0.22, 16), animeToonMat('#0f172a'));
    collar.position.y = 1.62;
    addHairLock(sashPivot, animeToonMat('#1d4ed8'), -0.04, 0.62, 0, 0, 0, -1.2, 0.45, 0.055);
  }

  // Head + layered anime hair locks
  const headPivot = new THREE.Group();
  headPivot.position.y = isSmall ? 1.94 : 1.98;
  bodyPivot.add(headPivot);

  const headRadius = isSmall ? 0.35 : 0.3;
  addOutlined(headPivot, new THREE.SphereGeometry(headRadius, 24, 20), skinMat, 1.04);

  // Face decal plane mounted slightly proud of +X
  const facePlane = new THREE.Mesh(
    new THREE.PlaneGeometry(headRadius * 1.68, headRadius * 1.68),
    new THREE.MeshBasicMaterial({ map: makeFaceCardTexture(def, isSmall), transparent: true, depthWrite: false })
  );
  facePlane.rotation.y = Math.PI * 0.5;
  facePlane.position.set(headRadius * 0.89, 0.01, 0);
  headPivot.add(facePlane);

  if (def.id === 'goku') {
    const dome = addOutlined(headPivot, new THREE.SphereGeometry(headRadius * 1.06, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.55), hairMat, 1.04);
    dome.position.y = 0.05;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      addHairLock(headPivot, hairMat, Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16, 0, -a, 0.85, 0.46, 0.095);
    }
  } else if (def.id === 'gojo') {
    const dome = addOutlined(headPivot, new THREE.SphereGeometry(headRadius * 1.08, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6), hairMat, 1.04);
    dome.position.y = 0.07;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      addHairLock(headPivot, hairMat, Math.cos(a) * 0.15, 0.26, Math.sin(a) * 0.15, 0, -a, 0.55, 0.34, 0.08);
    }
  } else if (def.id === 'naruto') {
    const dome = addOutlined(headPivot, new THREE.SphereGeometry(headRadius * 1.05, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.54), hairMat, 1.04);
    dome.position.y = 0.06;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      addHairLock(headPivot, hairMat, Math.cos(a) * 0.16, 0.24, Math.sin(a) * 0.16, 0, -a, 0.72, 0.34, 0.08);
    }
    const band = addOutlined(headPivot, new THREE.CylinderGeometry(headRadius * 1.07, headRadius * 1.07, 0.095, 20), animeToonMat('#1d4ed8'), 1.03);
    band.position.y = 0.11;
    const plate = addOutlined(headPivot, new THREE.BoxGeometry(0.07, 0.075, 0.2), animeToonMat('#e2e8f0', '#ffffff', 0.25), 1.04);
    plate.position.set(headRadius * 1.06, 0.11, 0);
  } else {
    const dome = addOutlined(headPivot, new THREE.SphereGeometry(headRadius * 1.08, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52), hairMat, 1.04);
    dome.position.y = 0.06;
  }

  // Articulated arms
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.56, side * (isSmall ? 0.34 : 0.42));

    addOutlined(pivot, new THREE.SphereGeometry(isSmall ? 0.105 : 0.125, 12, 10), primaryMat, 1.06);
    const upper = addOutlined(pivot, new THREE.CylinderGeometry(0.095, 0.082, 0.34, 12), primaryMat, 1.06);
    upper.position.y = -0.18;

    const forearm = new THREE.Group();
    forearm.position.y = -0.36;
    const lower = addOutlined(forearm, new THREE.CylinderGeometry(0.08, 0.072, 0.3, 12), skinMat, 1.06);
    lower.position.y = -0.15;
    const cuff = addOutlined(forearm, new THREE.CylinderGeometry(0.092, 0.092, 0.09, 12), def.id === 'goku' ? animeToonMat('#1d4ed8') : accentMat, 1.06);
    cuff.position.y = -0.26;
    const fist = addOutlined(forearm, new THREE.SphereGeometry(0.105, 10, 10), skinMat, 1.06);
    fist.position.y = -0.34;
    pivot.add(forearm);
    return { pivot, forearm, fist };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL.pivot, armR.pivot);

  // Articulated legs
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.8, side * 0.17);
    const thigh = addOutlined(pivot, new THREE.CylinderGeometry(0.125, 0.105, 0.38, 12), secondaryMat, 1.06);
    thigh.position.y = -0.2;

    const shin = new THREE.Group();
    shin.position.y = -0.4;
    const lower = addOutlined(shin, new THREE.CylinderGeometry(0.098, 0.088, 0.34, 12), isSmall ? skinMat : secondaryMat, 1.06);
    lower.position.y = -0.17;
    const boot = addOutlined(shin, new THREE.BoxGeometry(0.27, 0.14, 0.2), def.id === 'goku' ? animeToonMat('#1d4ed8') : accentMat, 1.06);
    boot.position.set(0.05, -0.34, 0);
    pivot.add(shin);
    return { pivot, shin };
  };

  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  bodyPivot.add(legL.pivot, legR.pivot);

  // Ultimate energy orb
  const ultOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshBasicMaterial({ color: def.aura, transparent: true, opacity: 0 })
  );
  ultOrb.position.set(0.72, 1.35, 0);
  bodyPivot.add(ultOrb);

  // Ground shadow + aura
  const shadowDisc = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 24),
    new THREE.MeshBasicMaterial({ color: '#000000', transparent: true, opacity: 0.45, depthWrite: false })
  );
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.03;
  root.add(shadowDisc);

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

  sashPivot.rotation.z = Math.min(0.65, Math.max(-0.65, vx * 0.06)) + Math.sin(time * 9) * 0.08;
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

function makeRheaFace() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d');
  g.lineCap = 'round';
  for (const [x, s] of [[180, -1], [332, 1]]) {
    const eye = () => {
      g.beginPath();
      g.moveTo(x - 46, 258);
      g.quadraticCurveTo(x, 212, x + 46, 252);
      g.quadraticCurveTo(x, 306, x - 46, 258);
    };
    g.save(); eye(); g.clip();
    g.fillStyle = '#fff'; g.fillRect(x - 50, 200, 100, 120);
    const iris = g.createLinearGradient(0, 225, 0, 295);
    iris.addColorStop(0, '#7c2d12'); iris.addColorStop(1, '#fbbf24');
    g.fillStyle = iris; g.beginPath(); g.ellipse(x, 258, 25, 33, 0, 0, 7); g.fill();
    g.fillStyle = '#1c0a05'; g.beginPath(); g.ellipse(x, 258, 11, 17, 0, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(x - 10, 245, 8, 0, 7); g.arc(x + 9, 274, 4, 0, 7); g.fill();
    g.restore();
    g.strokeStyle = '#2a0f08'; g.lineWidth = 10;
    g.beginPath(); g.moveTo(x - 48, 256); g.quadraticCurveTo(x, 208, x + 50, 248); g.stroke();
    g.strokeStyle = '#7c2d12'; g.lineWidth = 9;
    g.beginPath(); g.moveTo(x - s * 36, 205); g.lineTo(x + s * 40, 190); g.stroke();
  }
  g.strokeStyle = '#8a3b24'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(258, 304); g.lineTo(250, 316); g.stroke();
  g.beginPath(); g.moveTo(228, 356); g.quadraticCurveTo(260, 370, 288, 350); g.stroke();
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function buildRheaRig(def) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(1.05);
  root.add(bodyPivot);

  const suit = animeToonMat(def.primary, def.aura, 0.3);
  const pants = animeToonMat(def.secondary, '#93c5fd', 0.2);
  const teal = animeToonMat(def.accent, '#ccfbf1', 0.3);
  const skin = animeToonMat(def.skin, '#fed7aa', 0.16);
  const hair = animeToonMat(def.hair, '#fdba74', 0.35);

  const part = (parent, geo, mat, x = 0, y = 0, z = 0) => {
    const m = addOutlined(parent, geo, mat, 1.05);
    m.position.set(x, y, z);
    return m;
  };
  const tube = (top, bottom, h) => new THREE.CylinderGeometry(top, bottom, h, 16);
  const ball = (r) => new THREE.SphereGeometry(r, 16, 12);

  // Tapered athletic torso
  part(bodyPivot, tube(0.29, 0.18, 0.44), suit, 0, 1.42).scale.x = 0.72;
  part(bodyPivot, tube(0.18, 0.21, 0.28), skin, 0, 1.08).scale.x = 0.75;
  part(bodyPivot, tube(0.22, 0.24, 0.22), pants, 0, 0.85).scale.x = 0.8;
  part(bodyPivot, tube(0.23, 0.235, 0.07), teal, 0, 0.96).scale.x = 0.8;
  part(bodyPivot, tube(0.075, 0.085, 0.16), skin, 0, 1.7);

  const sashPivot = new THREE.Group();
  sashPivot.position.set(-0.19, 0.96, 0);
  bodyPivot.add(sashPivot);
  part(sashPivot, new THREE.BoxGeometry(0.04, 0.42, 0.11), teal, -0.03, -0.2, 0.07);
  part(sashPivot, new THREE.BoxGeometry(0.04, 0.32, 0.11), teal, -0.03, -0.15, -0.07);

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.98;
  bodyPivot.add(headPivot);
  const R = 0.27;
  part(headPivot, ball(R), skin);
  // Face wraps around the front of the head so no features sink inside it
  headPivot.add(new THREE.Mesh(
    new THREE.SphereGeometry(R * 1.008, 24, 24, Math.PI - 0.95, 1.9, Math.PI / 2 - 0.95, 1.9),
    new THREE.MeshBasicMaterial({ map: makeRheaFace(), transparent: true, depthWrite: false })
  ));

  const cap = part(headPivot, new THREE.SphereGeometry(R * 1.1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), hair, -0.01, 0.015);
  cap.rotation.z = 0.48;
  // Side-swept bangs and face-framing strands
  [-0.13, -0.04, 0.06].forEach((z, i) => {
    const bang = part(headPivot, new THREE.ConeGeometry(0.065, 0.22 + i * 0.03, 8), hair, R * 0.86, 0.17, z);
    bang.rotation.set(-0.7, 0, Math.PI - 0.25);
  });
  [-1, 1].forEach((s) => {
    const lock = part(headPivot, new THREE.ConeGeometry(0.05, 0.38, 8), hair, 0.09, -0.08, s * R * 0.97);
    lock.rotation.x = Math.PI;
  });
  // Long braid down the back
  for (let i = 0; i < 9; i++) {
    const bead = part(headPivot, ball(0.105 - i * 0.006), hair, -R - 0.04 - Math.sin(i * 0.3) * 0.07, 0.04 - i * 0.12, (i % 2 ? 1 : -1) * 0.018);
    bead.scale.y = 1.15;
  }
  part(headPivot, tube(0.055, 0.055, 0.06), teal, -R - 0.07, -1.03);

  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.57, side * 0.34);
    part(pivot, ball(0.095), skin);
    part(pivot, tube(0.078, 0.062, 0.34), skin, 0, -0.18);
    const forearm = new THREE.Group();
    forearm.position.y = -0.36;
    part(forearm, tube(0.062, 0.052, 0.18), skin, 0, -0.08);
    part(forearm, tube(0.085, 0.11, 0.2), teal, 0, -0.24);
    const fist = part(forearm, ball(0.115), suit, 0, -0.37);
    pivot.add(forearm);
    bodyPivot.add(pivot);
    return { pivot, forearm, fist };
  };

  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.8, side * 0.14);
    part(pivot, tube(0.125, 0.085, 0.42), pants, 0, -0.2);
    const shin = new THREE.Group();
    shin.position.y = -0.4;
    part(shin, ball(0.085), pants);
    part(shin, tube(0.085, 0.06, 0.24), pants, 0, -0.12);
    part(shin, tube(0.085, 0.095, 0.18), teal, 0, -0.27);
    part(shin, new THREE.BoxGeometry(0.28, 0.1, 0.16), suit, 0.06, -0.37);
    pivot.add(shin);
    bodyPivot.add(pivot);
    return { pivot, shin };
  };

  const armL = makeArm(-1), armR = makeArm(1);
  const legL = makeLeg(-1), legR = makeLeg(1);

  const glow = (geo, opacity, extra = {}) => new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: def.aura, transparent: true, opacity, ...extra }));
  const ultOrb = glow(ball(0.24), 0);
  ultOrb.position.set(0.72, 1.35, 0);
  bodyPivot.add(ultOrb);

  const shadowDisc = glow(new THREE.CircleGeometry(0.66, 24), 0.45, { depthWrite: false });
  shadowDisc.material.color.set('#000000');
  shadowDisc.rotation.x = -Math.PI / 2;
  const aura = glow(new THREE.RingGeometry(0.56, 0.96, 32), 0, { side: THREE.DoubleSide });
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.05;
  const auraLight = new THREE.PointLight(def.aura, 0, 8);
  auraLight.position.set(0, 1.4, 0.5);
  root.add(shadowDisc, aura, auraLight);

  return { root, bodyPivot, headPivot, sashPivot, armL, armR, legL, legR, ultOrb, shadowDisc, aura, auraLight, def };
}
