// The closing breathing cue: three slow breaths, then goodnight.
// In for four counts, out for six — the pace of falling asleep. The cue
// only ever moves forward; it cannot be rushed, skipped or failed.

export const BREATHS = 3;
export const IN_SECONDS = 4;
export const OUT_SECONDS = 6;

export function createBreath() {
  return {
    active: false,
    round: 0, // which breath, 0-based
    phase: 'in', // 'in' | 'out'
    phaseTime: 0, // seconds into the current phase
    done: false,
  };
}

export function beginBreath(breath) {
  breath.active = true;
  breath.round = 0;
  breath.phase = 'in';
  breath.phaseTime = 0;
  breath.done = false;
}

// Advance the cue by dt seconds. Returns 'in' when a breath starts,
// 'out' when the out-breath starts, 'done' when the last breath ends.
export function stepBreath(breath, dt) {
  if (!breath.active || breath.done) return null;
  breath.phaseTime += dt;
  const length = breath.phase === 'in' ? IN_SECONDS : OUT_SECONDS;
  if (breath.phaseTime < length) return null;
  breath.phaseTime = 0;
  if (breath.phase === 'in') {
    breath.phase = 'out';
    return 'out';
  }
  breath.round += 1;
  if (breath.round >= BREATHS) {
    breath.done = true;
    breath.active = false;
    return 'done';
  }
  breath.phase = 'in';
  return 'in';
}

// How full the breathing circle is, 0 to 1, swelling on the in-breath and
// easing back on the out-breath.
export function breathFullness(breath) {
  if (!breath.active && !breath.done) return 0.3;
  const length = breath.phase === 'in' ? IN_SECONDS : OUT_SECONDS;
  const t = Math.max(0, Math.min(1, breath.phaseTime / length));
  const eased = t * t * (3 - 2 * t);
  return breath.phase === 'in' ? 0.3 + 0.7 * eased : 1 - 0.7 * eased;
}

export function breathWords(breath) {
  if (breath.done) return 'Goodnight.';
  if (breath.phase === 'in') return 'Breathe in…';
  return '…and let it out.';
}
