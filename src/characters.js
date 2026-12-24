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

function makeToonGradient() {
  const data = new Uint8Array([88, 88, 88, 255, 176, 176, 176, 255, 255, 255, 255, 255]);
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

// 3D sculpted anime face facing +X (matching character forward direction)
function build3DFace(headPivot, def, isSmall) {
  const faceGroup = new THREE.Group();
  const r = isSmall ? 0.36 : 0.31;
  faceGroup.position.set(r * 0.86, 0, 0);
  headPivot.add(faceGroup);

  if (def.id === 'gojo') {
    // Sleek 3D black blindfold wrapping front of head
    const blindfold = addOutlined(
      headPivot,
      new THREE.CylinderGeometry(r * 1.04, r * 1.02, 0.17, 20, 1, false, -Math.PI * 0.32, Math.PI * 0.64),
      toonMat('#070a12'),
      1.04
    );
    blindfold.position.set(0.02, 0.04, 0);
    blindfold.rotation.y = Math.PI * 0.5;

    const sheen = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.03, r * 0.9),
      new THREE.MeshBasicMaterial({ color: '#38bdf8', transparent: true, opacity: 0.45 })
    );
    sheen.position.set(r * 1.02, 0.06, 0);
    headPivot.add(sheen);
  } else {
    const whiteMat = new THREE.MeshBasicMaterial({ color: '#ffffff' });
    const irisColor = def.id === 'naruto' ? '#2563eb' : '#0f172a';
    const irisMat = new THREE.MeshBasicMaterial({ color: irisColor });
    const pupilMat = new THREE.MeshBasicMaterial({ color: '#05070e' });
    const browMat = new THREE.MeshBasicMaterial({ color: def.id === 'shinchan' ? '#05070e' : def.hair });

    const eyeY = isSmall ? 0.02 : 0.03;
    const eyeSpread = isSmall ? 0.13 : 0.115;

    for (const side of [-1, 1]) {
      const eye = new THREE.Group();
      eye.position.set(0.02, eyeY, side * eyeSpread);

      const sclera = new THREE.Mesh(new THREE.SphereGeometry(isSmall ? 0.072 : 0.06, 12, 10), whiteMat);
      sclera.scale.set(0.35, 1.05, 0.95);
      eye.add(sclera);

      const iris = new THREE.Mesh(new THREE.SphereGeometry(isSmall ? 0.045 : 0.04, 10, 8), irisMat);
      iris.scale.set(0.35, 1.05, 0.92);
      iris.position.set(0.022, -0.005, 0);
      eye.add(iris);

      const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), pupilMat);
      pupil.scale.set(0.35, 1, 1);
      pupil.position.set(0.034, -0.005, 0);
      eye.add(pupil);

      const shine = new THREE.Mesh(new THREE.SphereGeometry(0.015, 6, 6), whiteMat);
      shine.position.set(0.04, 0.022, side * -0.012);
      eye.add(shine);

      // Eyebrow (signature extra-thick angled brows for Shinchan)
      const brow = new THREE.Mesh(
        new THREE.BoxGeometry(0.045, def.id === 'shinchan' ? 0.075 : 0.032, isSmall ? 0.15 : 0.12),
        browMat
      );
      brow.position.set(0.028, def.id === 'shinchan' ? 0.125 : 0.092, side * 0.005);
      brow.rotation.x = side * (def.id === 'shinchan' ? -0.34 : -0.16);
      eye.add(brow);

      faceGroup.add(eye);
    }

    // Naruto cheek whiskers
    if (def.id === 'naruto') {
      const whiskMat = new THREE.MeshBasicMaterial({ color: '#7c2d12' });
      for (const side of [-1, 1]) {
        for (const oy of [-0.04, -0.01, 0.02]) {
          const w = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.01, 0.09), whiskMat);
          w.position.set(0.01, oy - 0.02, side * 0.19);
          w.rotation.x = side * (oy * 2.2);
          faceGroup.add(w);
        }
      }
    }
  }

  // Mouth / confident smirk
  const mouth = new THREE.Mesh(
    new THREE.BoxGeometry(0.03, isSmall ? 0.035 : 0.024, isSmall ? 0.11 : 0.09),
    new THREE.MeshBasicMaterial({ color: '#7c2d12' })
  );
  mouth.position.set(0.025, isSmall ? -0.12 : -0.1, 0);
  if (def.id !== 'shinchan') mouth.rotation.x = -0.1;
  faceGroup.add(mouth);
}

export function buildCharacterRig(def) {
  const root = new THREE.Group();
  const isSmall = def.id === 'shinchan';
  const scale = isSmall ? 0.84 : 1.04;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  // Tapered anime torso (broader shoulders, narrower waist)
  const torso = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.28 : 0.34, isSmall ? 0.26 : 0.24, 0.72, 14), toonMat(def.primary));
  torso.position.y = 1.28;

  // Pelvis / shorts / waist
  const pelvis = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.27 : 0.26, isSmall ? 0.29 : 0.29, 0.26, 14), toonMat(def.secondary));
  pelvis.position.y = 0.84;

  // Belt / sash
  const belt = addOutlined(bodyPivot, new THREE.CylinderGeometry(isSmall ? 0.29 : 0.28, isSmall ? 0.29 : 0.28, 0.11, 16), toonMat(def.id === 'goku' ? '#1d4ed8' : def.secondary));
  belt.position.y = 0.96;

  // Flowing sash / cloth tails
  const sashPivot = new THREE.Group();
  sashPivot.position.set(-0.24, 0.94, 0);
  bodyPivot.add(sashPivot);

  if (def.id === 'goku') {
    const undershirt = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.24, 0.28, 0.2, 12), toonMat('#1d4ed8'));
    undershirt.position.y = 1.56;
    const tail1 = addOutlined(sashPivot, new THREE.BoxGeometry(0.11, 0.44, 0.08), toonMat('#1d4ed8'));
    tail1.position.set(-0.08, -0.2, 0.09);
    const tail2 = addOutlined(sashPivot, new THREE.BoxGeometry(0.11, 0.38, 0.08), toonMat('#1d4ed8'));
    tail2.position.set(-0.1, -0.16, -0.09);
  } else if (def.id === 'gojo') {
    const collar = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.25, 0.33, 0.24, 14), toonMat('#0f172a'));
    collar.position.y = 1.62;
    const scarf = addOutlined(sashPivot, new THREE.BoxGeometry(0.12, 0.48, 0.1), toonMat('#1e293b'));
    scarf.position.set(-0.06, -0.22, 0);
  } else if (def.id === 'naruto') {
    const jacketTrim = addOutlined(bodyPivot, new THREE.CylinderGeometry(0.32, 0.33, 0.2, 14), toonMat('#0f172a'));
    jacketTrim.position.y = 1.52;
    const tail = addOutlined(sashPivot, new THREE.BoxGeometry(0.09, 0.5, 0.15), toonMat('#1d4ed8'));
    tail.position.set(-0.08, 0.65, 0);
  }

  // Head + 3D anime face
  const headPivot = new THREE.Group();
  headPivot.position.y = isSmall ? 1.94 : 1.96;
  bodyPivot.add(headPivot);

  const headRadius = isSmall ? 0.36 : 0.31;
  addOutlined(headPivot, new THREE.SphereGeometry(headRadius, 22, 18), toonMat(def.skin), 1.045);
  build3DFace(headPivot, def, isSmall);

  // Sculpted layered anime hair
  if (def.id === 'goku') {
    const crown = addOutlined(headPivot, new THREE.SphereGeometry(0.325, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.52), toonMat(def.hair));
    crown.position.y = 0.04;
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.125, 0.5, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.21, 0.24, Math.sin(a) * 0.18);
      spike.rotation.z = -Math.cos(a) * 0.78;
      spike.rotation.x = Math.sin(a) * 0.52;
    }
  } else if (def.id === 'gojo') {
    const hair = addOutlined(headPivot, new THREE.SphereGeometry(0.34, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56), toonMat(def.hair));
    hair.position.y = 0.05;
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.1, 0.36, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.19, 0.29, Math.sin(a) * 0.16);
      spike.rotation.z = -Math.cos(a) * 0.42;
      spike.rotation.x = Math.sin(a) * 0.35;
    }
  } else if (def.id === 'naruto') {
    const cap = addOutlined(headPivot, new THREE.SphereGeometry(0.33, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), toonMat(def.hair));
    cap.position.y = 0.05;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spike = addOutlined(headPivot, new THREE.ConeGeometry(0.115, 0.38, 6), toonMat(def.hair));
      spike.position.set(Math.cos(a) * 0.21, 0.25, Math.sin(a) * 0.17);
      spike.rotation.z = -Math.cos(a) * 0.58;
      spike.rotation.x = Math.sin(a) * 0.45;
    }
    const band = addOutlined(headPivot, new THREE.CylinderGeometry(0.33, 0.33, 0.1, 18), toonMat('#1d4ed8'));
    band.position.y = 0.12;
    const plate = addOutlined(headPivot, new THREE.BoxGeometry(0.09, 0.08, 0.22), toonMat('#cbd5e1', '#94a3b8', 0.2));
    plate.position.set(0.28, 0.12, 0);
  } else {
    const cap = addOutlined(headPivot, new THREE.SphereGeometry(0.375, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48), toonMat(def.hair));
    cap.position.y = 0.05;
  }

  // Articulated arms with shoulder cuffs, wristbands, and fists
  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.56, side * (isSmall ? 0.35 : 0.42));

    const shoulder = addOutlined(pivot, new THREE.SphereGeometry(isSmall ? 0.11 : 0.13, 12, 10), toonMat(def.primary));
    shoulder.position.y = -0.02;

    const upper = addOutlined(pivot, new THREE.CylinderGeometry(0.095, 0.085, 0.34, 10), toonMat(def.primary));
    upper.position.y = -0.18;

    const forearm = new THREE.Group();
    forearm.position.y = -0.36;
    const lower = addOutlined(forearm, new THREE.CylinderGeometry(0.082, 0.075, 0.3, 10), toonMat(def.skin));
    lower.position.y = -0.15;

    const cuff = addOutlined(forearm, new THREE.CylinderGeometry(0.095, 0.095, 0.1, 10), toonMat(def.id === 'goku' ? '#1d4ed8' : def.accent));
    cuff.position.y = -0.26;

    const fist = addOutlined(forearm, new THREE.SphereGeometry(0.11, 10, 10), toonMat(def.skin));
    fist.position.y = -0.34;
    pivot.add(forearm);
    return { pivot, forearm, fist };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  bodyPivot.add(armL.pivot, armR.pivot);

  // Articulated legs with boots
  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.8, side * 0.17);
    const thigh = addOutlined(pivot, new THREE.CylinderGeometry(0.125, 0.105, 0.38, 10), toonMat(def.secondary));
    thigh.position.y = -0.2;

    const shin = new THREE.Group();
    shin.position.y = -0.4;
    const lower = addOutlined(shin, new THREE.CylinderGeometry(0.1, 0.09, 0.34, 10), toonMat(def.id === 'shinchan' ? def.skin : def.secondary));
    lower.position.y = -0.17;
    const boot = addOutlined(shin, new THREE.BoxGeometry(0.27, 0.15, 0.2), toonMat(def.id === 'goku' ? '#1d4ed8' : def.accent));
    boot.position.set(0.05, -0.34, 0);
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

  // Aura ring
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
