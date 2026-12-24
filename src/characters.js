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
    glb: { targetHeight: 1.95, yaw: 0, yOffset: 0 },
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
    glb: { targetHeight: 2.02, yaw: 0, yOffset: 0 },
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
    glb: { targetHeight: 1.88, yaw: 0, yOffset: 0 },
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
    glb: { targetHeight: 1.45, yaw: 0, yOffset: 0 },
  },
];

function mat(color, roughness = 0.45, metalness = 0.12, emissive = 0x000000, emissiveIntensity = 0) {
  return new THREE.MeshStandardMaterial({ color, roughness, metalness, emissive, emissiveIntensity });
}

export function buildCharacterRig(def) {
  const root = new THREE.Group();
  const scale = def.id === 'shinchan' ? 0.8 : 1.02;

  const bodyPivot = new THREE.Group();
  bodyPivot.scale.setScalar(scale);
  root.add(bodyPivot);

  const fallbackGroup = new THREE.Group();
  bodyPivot.add(fallbackGroup);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.46, 8, 14), mat(def.primary, 0.45));
  torso.position.y = 1.24;
  torso.castShadow = true;
  fallbackGroup.add(torso);

  const headPivot = new THREE.Group();
  headPivot.position.y = 1.92;
  fallbackGroup.add(headPivot);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), mat(def.skin, 0.5));
  head.castShadow = true;
  headPivot.add(head);

  const makeArm = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 1.62, side * 0.44);
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.26, 6, 10), mat(def.primary, 0.45));
    upper.position.y = -0.22;
    pivot.add(upper);
    const forearm = new THREE.Group();
    forearm.position.y = -0.44;
    const fist = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 10), mat(def.accent, 0.35));
    fist.position.y = -0.28;
    forearm.add(fist);
    pivot.add(forearm);
    return { pivot, forearm };
  };

  const makeLeg = (side) => {
    const pivot = new THREE.Group();
    pivot.position.set(0, 0.86, side * 0.2);
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.28, 6, 10), mat(def.secondary, 0.5));
    thigh.position.y = -0.24;
    pivot.add(thigh);
    const shin = new THREE.Group();
    shin.position.y = -0.48;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.22), mat(def.accent, 0.4));
    boot.position.set(0.05, -0.32, 0);
    shin.add(boot);
    pivot.add(shin);
    return { pivot, shin };
  };

  const armL = makeArm(-1);
  const armR = makeArm(1);
  const legL = makeLeg(-1);
  const legR = makeLeg(1);
  fallbackGroup.add(armL.pivot, armR.pivot, legL.pivot, legR.pivot);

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

  return {
    root,
    bodyPivot,
    fallbackGroup,
    headPivot,
    armL,
    armR,
    legL,
    legR,
    shadowDisc,
    aura,
    auraLight,
    def,
    hasExternalModel: false,
  };
}

const gltfLoader = new GLTFLoader();
const modelCache = new Map();

function showLoadError(msg) {
  let el = document.getElementById('glb-debug');
  if (!el) {
    el = document.createElement('div');
    el.id = 'glb-debug';
    el.style.cssText = 'position:fixed;bottom:4px;left:4px;z-index:99;background:rgba(0,0,0,0.78);color:#fda4af;font:11px monospace;padding:4px 8px;border-radius:6px;max-width:95vw;';
    document.body.appendChild(el);
  }
  el.textContent = msg;
}

export function tryLoadExternalModel(rig, def, onLoaded) {
  const url = `assets/models/${def.id}.glb`;

  const attachGltf = (gltf) => {
    const model = SkeletonUtils.clone(gltf.scene);
    const cfg = def.glb || { targetHeight: 1.95, yaw: 0, yOffset: 0 };

    model.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(model);
    const size = new THREE.Vector3();
    const center = new THREE.Vector3();
    box.getSize(size);
    box.getCenter(center);

    const height = Math.max(0.001, size.y);
    const factor = cfg.targetHeight / height;

    model.scale.setScalar(factor);
    model.position.set(
      -center.x * factor,
      -box.min.y * factor + (cfg.yOffset || 0),
      -center.z * factor
    );
    model.rotation.y += cfg.yaw || 0;

    model.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
        if (o.material) {
          o.material.side = THREE.DoubleSide;
          o.material.needsUpdate = true;
        }
      }
    });

    rig.fallbackGroup.visible = false;
    rig.bodyPivot.add(model);
    rig.hasExternalModel = true;
    if (onLoaded) onLoaded(gltf, model);
  };

  if (modelCache.has(url)) {
    modelCache.get(url).then(attachGltf).catch((err) => {
      showLoadError(`${def.id}: ${err?.message || err}`);
    });
    return;
  }

  const promise = new Promise((resolve, reject) => {
    gltfLoader.load(url, resolve, undefined, reject);
  });
  modelCache.set(url, promise);
  promise.then(attachGltf).catch((err) => {
    showLoadError(`${def.id}: ${err?.message || err}`);
    rig.fallbackGroup.visible = true;
  });
}

export function animateRig(rig, state, time, stateTime, vx, vy, y) {
  const { bodyPivot, headPivot, armL, armR, legL, legR, shadowDisc, aura, auraLight, def } = rig;
  const s = Math.max(0.35, 1 - y * 0.16);
  shadowDisc.position.y = -y + 0.03;
  shadowDisc.scale.setScalar(s);

  aura.material.opacity =
    state === 'super' ? 0.65 + Math.sin(time * 28) * 0.3 : state === 'dash' || state === 'block' ? 0.3 : 0;
  auraLight.intensity = state === 'super' ? 3.2 : state === 'dash' || state === 'block' ? 1.3 : 0;

  if (rig.hasExternalModel) {
    const targetRotZ = state === 'ko' ? Math.PI * 0.46 : state === 'hitstun' ? 0.22 : 0;
    bodyPivot.rotation.z += (targetRotZ - bodyPivot.rotation.z) * 0.25;
    bodyPivot.position.y = state === 'ko' ? -0.55 : state === 'crouch' ? -0.22 : 0;
    return;
  }

  bodyPivot.position.set(0, 0, 0);
  bodyPivot.rotation.set(0, 0, 0);
  headPivot.rotation.set(0, 0, 0);
  armL.pivot.rotation.set(0, 0, 0);
  armR.pivot.rotation.set(0, 0, 0);
  legL.pivot.rotation.set(0, 0, 0);
  legR.pivot.rotation.set(0, 0, 0);

  if (state === 'walk' || state === 'run') {
    const w = Math.sin(time * (state === 'run' ? 14 : 9.5));
    armL.pivot.rotation.z = w * 0.8;
    armR.pivot.rotation.z = -w * 0.8;
    legL.pivot.rotation.z = -w * 0.8;
    legR.pivot.rotation.z = w * 0.8;
  } else if (state === 'punch') {
    armR.pivot.rotation.z = -1.55 * Math.min(1, stateTime * 15);
  } else if (state === 'kick') {
    legR.pivot.rotation.z = -1.5 * Math.min(1, stateTime * 13);
  } else if (state === 'block') {
    armL.pivot.rotation.z = -1.25;
    armR.pivot.rotation.z = -1.25;
  } else if (state === 'ko') {
    bodyPivot.rotation.z = Math.PI * 0.46;
    bodyPivot.position.y = -0.65;
  } else if (state === 'victory') {
    bodyPivot.position.y = Math.abs(Math.sin(time * 6)) * 0.18;
    armR.pivot.rotation.z = -2.5;
  }
}
