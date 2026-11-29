// The puzzle: one moon dial, three star-dots, three quiet slots.
// The dial turns as a single piece. Turn it until every star sits in its
// slot; then the dial settles and the session winds down. There is no
// score, no timer and no fail state — only closeness, felt as light.

export const SOLUTION_ANGLE = 137; // degrees the dial must turn to settle
export const SETTLE_TOLERANCE = 4; // degrees either side of the solution
export const DRAG_DEGREES_PER_PIXEL = 0.35;

// Where the three stars sit on the dial, in degrees around its face.
export const STAR_ANGLES = [20, 140, 260];
// Where their slots wait in the sky, one solution-turn away from each star.
export const SLOT_ANGLES = STAR_ANGLES.map((a) => (a + SOLUTION_ANGLE) % 360);

function wrapDegrees(angle) {
  let a = angle % 360;
  if (a < 0) a += 360;
  return a;
}

// Shortest signed distance between two angles, in degrees.
export function angleGap(from, to) {
  const d = wrapDegrees(to - from);
  return d > 180 ? d - 360 : d;
}

export function createDial() {
  return {
    angle: 0, // degrees the player has turned the dial
    settled: false,
    sway: 0, // the dial's own slow breathing sway, never enough to settle it
  };
}

// How close the dial is to settled, 0 at the start, 1 when every star is home.
// Eased so the first turns feel roomy and the last few degrees feel tender.
export function closeness(dial) {
  const gap = Math.abs(angleGap(dial.angle, SOLUTION_ANGLE));
  const raw = Math.max(0, 1 - gap / 150);
  return raw * raw * (3 - 2 * raw);
}

// One star's glow: brighter the nearer it is to its own slot.
export function starGlow(dial, index) {
  const starAt = wrapDegrees(STAR_ANGLES[index] + dial.angle);
  const gap = Math.abs(angleGap(starAt, SLOT_ANGLES[index]));
  return Math.max(0, 1 - gap / 45);
}

export function turnDial(dial, degrees) {
  if (dial.settled) return;
  dial.angle = wrapDegrees(dial.angle + degrees);
  if (Math.abs(angleGap(dial.angle, SOLUTION_ANGLE)) <= SETTLE_TOLERANCE) {
    dial.angle = SOLUTION_ANGLE;
    dial.settled = true;
  }
}

// The dial's slow sway: a breath of a few degrees either way, so the piece
// always feels alive but can never settle on its own.
export function swayDial(dial, seconds) {
  dial.sway = Math.sin(seconds * 0.11) * 5;
}
