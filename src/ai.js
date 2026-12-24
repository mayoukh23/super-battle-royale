export const AI_PRESETS = {
  normal: {
    label: 'NORMAL AI',
    reaction: 0.26,
    blockChance: 0.22,
    comboChance: 0.25,
    ultChance: 0.35,
    aggression: 0.58,
  },
  hard: {
    label: 'HARD AI',
    reaction: 0.14,
    blockChance: 0.48,
    comboChance: 0.58,
    ultChance: 0.62,
    aggression: 0.76,
  },
  extreme: {
    label: 'EXTREME AI',
    reaction: 0.07,
    blockChance: 0.68,
    comboChance: 0.82,
    ultChance: 0.88,
    aggression: 0.9,
  },
};

export function createAIController(difficulty = 'hard') {
  const preset = AI_PRESETS[difficulty] || AI_PRESETS.hard;
  let thinkTimer = 0;
  let intent = { move: 0, jump: false, crouch: false, block: false, action: null };

  return {
    preset,
    update(dt, self, target) {
      thinkTimer -= dt;
      intent.jump = false;
      intent.action = null;

      const dist = Math.abs(target.x - self.x);
      const dir = Math.sign(target.x - self.x) || 1;
      const targetAttacking = ['punch', 'kick', 'grab', 'super'].includes(target.state);

      if (thinkTimer > 0) return intent;
      thinkTimer = preset.reaction * (0.75 + Math.random() * 0.5);

      intent.block = false;
      intent.crouch = false;

      // Defensive reaction to incoming attacks
      if (targetAttacking && dist < 2.6 && self.guard > 18 && Math.random() < preset.blockChance) {
        intent.move = 0;
        intent.block = true;
        return intent;
      }

      // Use Super when ready and in effective range
      if (self.superMeter >= 100 && dist < 5.5 && Math.random() < preset.ultChance) {
        intent.move = 0;
        intent.action = 'super';
        return intent;
      }

      // Close-range combat decisions
      if (dist < 1.95) {
        intent.move = 0;
        const r = Math.random();
        if (target.state === 'block' && r < 0.35) {
          intent.action = 'grab';
        } else if (r < preset.comboChance) {
          intent.action = r < preset.comboChance * 0.55 ? 'punch' : 'kick';
        } else if (r < 0.9) {
          intent.move = -dir; // backstep spacing
        }
        return intent;
      }

      // Mid/far spacing & punish
      if (Math.random() < preset.aggression) {
        intent.move = dir;
        if (dist > 3.2 && dist < 5.2 && Math.random() < 0.14) {
          intent.jump = true;
        }
      } else {
        intent.move = -dir * 0.5;
      }

      return intent;
    },
  };
}
