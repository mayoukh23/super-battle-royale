import * as THREE from 'three';

export const ROSTER = [
  {
    id: 'goku',
    name: 'Goku',
    title: 'Kamehameha Burst',
    primary: '#ff6a00',
    secondary: '#1d4ed8',
    skin: '#f4c7a1',
    hair: '#111827',
    aura: '#38bdf8',
    speed: 6.4,
    power: 1.08,
    ultName: 'KAMEHAMEHA',
  },
  {
    id: 'gojo',
    name: 'Gojo Satoru',
    title: 'Hollow Purple',
    primary: '#111827',
    secondary: '#1e293b',
    skin: '#f7d9c4',
    hair: '#e2e8f0',
    aura: '#a855f7',
    speed: 6.8,
    power: 1.12,
    ultName: 'HOLLOW PURPLE',
  },
  {
    id: 'naruto',
    name: 'Naruto',
    title: 'Rasengan Dash',
    primary: '#f97316',
    secondary: '#0f172a',
    skin: '#f5caa5',
    hair: '#facc15',
    aura: '#38bdf8',
    speed: 7.0,
    power: 1.0,
    ultName: 'RASENGAN',
  },
  {
    id: 'shinchan',
    name: 'Shinchan',
    title: 'Shockwave Boogie',
    primary: '#ef4444',
    secondary: '#facc15',
    skin: '#f6d1b1',
    hair: '#111827',
    aura: '#fde047',
    speed: 6.2,
    power: 0.96,
    ultName: 'ACTION SHOCKWAVE',
  },
];

function mat(color, roughness = 0.55, metalness = 0.08, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

export function buildCharacterRig(def) {
  const root = new THREE.Group();
  const isSmall = def.id === 'shinchan';
  const scale = isSmall ? 0.78 : 1.0;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(0.66, 0.88, 0.42),
    mat(def.primary, 0.55)
  );
  torso.position.y = 1.25;
  torso.castShadow = true;
  bodyPivot.add(torso);

  // Belt / sash accent
  const belt = new THREE.Mesh(
    new THREE.BoxGeometry(0.7, 0.14, 0.46),
    mat(def.secondary, 0.45)
  );
  belt.position.y = 0.92;
  bodyPivot.add(belt);

  // Head
  const headPivot = new THREE.Group();
  headPivot.position.y = 1.88;
  bodyPivot.add(headPivot);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 18, 16),
    mat(def.skin, 0.5)
  );
  head.castShadow = true;
  headPivot.add(head);

  // Character-specific head details
  if (def.id === 'goku') {
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.44, 6), mat(def.hair, 0.6));
      const angle = (i / 6) * Math.PI * 2;
      spike.position.set(Math.cos(angle) * 0.22, 0.22, Math.sin(angle) * 0.16);
      spike.rotation.z = -Math.cos(angle) * 0.65;
      spike.rotation.x = Math.sin(angle) * 0.45;
      headPivot.add(spike);
    }
  } else if (def.id === 'gojo') {
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.34, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), mat(def.hair, 0.45));
    hair.position.y = 0.05;
    headPivot.add(hair);
    const blindfold = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.34), mat('#090d16', 0.4));
    blindfold.position.set(0, 0.04, 0.16);
    headPivot.add(blindfold);
  } else if (def.id === 'naruto') {
    const hair = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.42, 8), mat(def.hair, 0.55));
    hair.position.y = 0.25;
    headPivot.add(hair);
    const headband = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.34), mat('#1e3a8a', 0.35));
    headband.position.set(0, 0.12, 0.14);
    headPivot.add(headband);
  } else if (def.id === 'shinchan') {
    const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.33, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), mat(def.hair, 0.6));
    hairCap.position.y = 0.04;
    headPivot.add(hairCap);
    // Signature thick eyebrows
    for (const s of [-1, 1]) {
      const brow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.06, 0.04), mat('#09090b', 0.6));
      brow.position.set(s * 0.12, 0.1, 0.29);
      brow.rotation.z = s * -0.18;
      headPivot.add(brow);
    }
  }

  // Arms
  const makeLimb = (w, h, d, color) => {
    const pivot = new THREE.Group();
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, 0.55));
    mesh.position.y = -h * 0.5;
    mesh.castShadow = true;
    pivot.add(mesh);
    return pivot;
  };

  const armL = makeLimb(0.22, 0.66, 0.22, def.primary);
  armL.position.set(-0.46, 1.62, 0);
  bodyPivot.add(armL);

  const armR = makeLimb(0.22, 0.66, 0.22, def.primary);
  armR.position.set(0.46, 1.62, 0);
  bodyPivot.add(armR);

  // Legs
  const legL = makeLimb(0.26, 0.78, 0.26, def.secondary);
  legL.position.set(-0.19, 0.84, 0);
  bodyPivot.add(legL);

  const legR = makeLimb(0.26, 0.78, 0.26, def.secondary);
  legR.position.set(0.19, 0.84, 0);
  bodyPivot.add(legR);

  // Aura ring (shown on ultimate / high charge)
  const aura = new THREE.Mesh(
    new THREE.RingGeometry(0.55, 0.88, 28),
    new THREE.MeshBasicMaterial({ color: def.aura, side: THREE.DoubleSide, transparent: true, opacity: 0.0 })
  );
  aura.rotation.x = -Math.PI / 2;
  aura.position.y = 0.04;
  root.add(aura);

  return {
    root,
    bodyPivot,
    headPivot,
    torso,
    armL,
    armR,
    legL,
    legR,
    aura,
    def,
  };
}

export function animateRig(rig, state, time, stateTime, vx) {
  const { bodyPivot, headPivot, armL, armR, legL, legR, aura, def } = rig;
  const speed = Math.abs(vx);

  // Reset base
  bodyPivot.position.y = 0;
  bodyPivot.rotation.set(0, 0, 0);
  headPivot.rotation.set(0, 0, 0);
  armL.rotation.set(0, 0, 0);
  armR.rotation.set(0, 0, 0);
  legL.rotation.set(0, 0, 0);
  legR.rotation.set(0, 0, 0);
  aura.material.opacity = 0;

  if (state === 'idle') {
    const bob = Math.sin(time * (def.id === 'shinchan' ? 6 : 4.2)) * 0.04;
    bodyPivot.position.y = bob;
    armL.rotation.x = -0.35 + bob;
    armR.rotation.x = -0.55 - bob;
    legL.rotation.x = -0.12;
    legR.rotation.x = 0.12;
  } else if (state === 'move') {
    const s = Math.sin(time * (10 + speed * 0.8));
    bodyPivot.position.y = Math.abs(s) * 0.08;
    bodyPivot.rotation.x = 0.18;
    armL.rotation.x = s * 0.8;
    armR.rotation.x = -s * 0.8;
    legL.rotation.x = -s * 0.9;
    legR.rotation.x = s * 0.9;
  } else if (state === 'jump') {
    armL.rotation.x = -1.2;
    armR.rotation.x = -0.9;
    legL.rotation.x = 0.5;
    legR.rotation.x = -0.35;
  } else if (state === 'crouch') {
    bodyPivot.position.y = -0.35;
    bodyPivot.rotation.x = 0.25;
    legL.rotation.x = -0.7;
    legR.rotation.x = 0.7;
  } else if (state === 'block') {
    bodyPivot.position.y = -0.08;
    armL.rotation.set(-1.35, 0, -0.35);
    armR.rotation.set(-1.35, 0, 0.35);
    aura.material.opacity = 0.25;
  } else if (state === 'punch') {
    const snap = Math.min(1, stateTime * 14);
    bodyPivot.rotation.y = 0.28 * snap;
    armR.rotation.x = -1.55 * snap;
    armL.rotation.x = -0.5;
    legL.rotation.x = -0.2;
    legR.rotation.x = 0.25;
  } else if (state === 'kick') {
    const snap = Math.min(1, stateTime * 12);
    bodyPivot.rotation.x = -0.18 * snap;
    legR.rotation.x = -1.45 * snap;
    armL.rotation.x = -0.8;
    armR.rotation.x = 0.6;
  } else if (state === 'grab') {
    armL.rotation.x = -1.4;
    armR.rotation.x = -1.4;
    bodyPivot.rotation.x = 0.25;
  } else if (state === 'super') {
    const pulse = 0.55 + Math.sin(time * 28) * 0.35;
    aura.material.opacity = pulse;
    aura.scale.setScalar(1.25 + Math.sin(time * 20) * 0.15);
    if (def.id === 'goku') {
      armL.rotation.set(-1.45, 0, -0.25);
      armR.rotation.set(-1.45, 0, 0.25);
      bodyPivot.rotation.x = 0.12;
    } else if (def.id === 'gojo') {
      armR.rotation.set(-1.6, 0, 0);
      headPivot.rotation.y = 0.25;
    } else if (def.id === 'naruto') {
      armR.rotation.set(-1.35, 0, 0.2);
      bodyPivot.rotation.x = 0.32;
    } else {
      bodyPivot.rotation.y = Math.sin(time * 22) * 0.6;
      armL.rotation.z = -1.2;
      armR.rotation.z = 1.2;
    }
  } else if (state === 'hitstun') {
    bodyPivot.rotation.x = -0.35;
    headPivot.rotation.x = -0.3;
    armL.rotation.x = -0.9;
    armR.rotation.x = -0.6;
  }
}
