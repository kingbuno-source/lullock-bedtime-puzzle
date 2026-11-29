// The screenshot scenes behind ?shot=start|settle|breathe.
// Each one sets the real session to a fixed moment — the opening evening,
// the dial nearly home in a dimmed room, the breathing cue under way —
// so a picture of the game is a picture of the game itself, at a moment
// a player really reaches.

import { SOLUTION_ANGLE } from './dial.js';
import { beginBreath } from './breath.js';
import { dimFromCloseness } from './dim.js';
import { closeness } from './dial.js';

export function applyShot(session, shot) {
  const params = new URLSearchParams(window.location.search);
  const name = shot || params.get('shot');
  if (!name) return false;
  if (name === 'start') {
    session.phase = 'start';
    session.dial.angle = 0;
    session.dim.level = 0;
    return true;
  }
  if (name === 'settle') {
    session.phase = 'settle';
    // Nearly home: one gentle turn from settled, the room well dimmed.
    session.dial.angle = SOLUTION_ANGLE - 12;
    session.dim.level = dimFromCloseness(closeness(session.dial));
    return true;
  }
  if (name === 'breathe') {
    session.phase = 'breathe';
    session.dial.angle = SOLUTION_ANGLE;
    session.dial.settled = true;
    session.dim.level = 0.92;
    beginBreath(session.breath);
    session.breath.phaseTime = 2; // halfway through the first slow in-breath
    return true;
  }
  return false;
}
