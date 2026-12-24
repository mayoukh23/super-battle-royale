import * as THREE from 'three';

const STATE_TAGS = {
  idle: ['idle', 'stand', 'breath'],
  walk: ['walk', 'move'],
  run: ['run', 'sprint', 'jog'],
  punch: ['punch', 'attack', 'jab'],
  kick: ['kick', 'combo'],
  super: ['super', 'special', 'ultimate', 'skill'],
  hitstun: ['hit', 'damage', 'hurt'],
  ko: ['ko', 'death', 'fall'],
  victory: ['victory', 'win', 'taunt'],
};

export function attachGlbMixer(fighter, gltf, model) {
  if (!fighter || !gltf?.animations?.length) return;

  const mixer = new THREE.AnimationMixer(model);
  const actions = {};

  for (const clip of gltf.animations) {
    actions[clip.name.toLowerCase()] = mixer.clipAction(clip);
  }

  fighter.glbMixer = mixer;
  fighter.glbActions = actions;
  fighter.glbFallbackClip = actions[gltf.animations[0].name.toLowerCase()] || null;
  fighter.glbCurrentAction = null;

  if (fighter.glbFallbackClip) {
    fighter.glbFallbackClip.play();
    fighter.glbCurrentAction = fighter.glbFallbackClip;
  }
}

export function updateGlbMixer(fighter, dt) {
  const mixer = fighter?.glbMixer;
  if (!mixer) return;

  mixer.update(dt);

  const tags = STATE_TAGS[fighter.state] || STATE_TAGS.idle;
  const keys = Object.keys(fighter.glbActions || {});
  const matchKey = keys.find((k) => tags.some((t) => k.includes(t)));
  const nextAction = (matchKey && fighter.glbActions[matchKey]) || fighter.glbFallbackClip;

  if (nextAction && nextAction !== fighter.glbCurrentAction) {
    nextAction.reset().fadeIn(0.12).play();
    fighter.glbCurrentAction?.fadeOut(0.12);
    fighter.glbCurrentAction = nextAction;
  }
}
