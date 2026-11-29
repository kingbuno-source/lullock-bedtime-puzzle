// The input: drag the dial, or nudge it with the arrow keys.
// Nothing here is fast. A drag turns the dial a little; the keys turn it
// a degree at a time, held down for a slow steady turn.

import { DRAG_DEGREES_PER_PIXEL, turnDial } from './dial.js';

export function attachInput(canvas, session, onFirstTouch) {
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let touched = false;

  function firstTouch() {
    if (touched) return;
    touched = true;
    onFirstTouch();
  }

  function angleOf(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height * 0.44;
    return Math.atan2(clientY - cy, clientX - cx) * 180 / Math.PI;
  }

  canvas.addEventListener('pointerdown', (event) => {
    firstTouch();
    dragging = true;
    lastX = event.clientX;
    lastY = event.clientY;
    canvas.classList.add('dragging');
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener('pointermove', (event) => {
    if (!dragging) return;
    // Turning follows the hand around the dial's centre, so it feels like
    // holding the moon itself rather than pushing a slider.
    const before = angleOf(lastX, lastY);
    const after = angleOf(event.clientX, event.clientY);
    let delta = after - before;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    // A straight sideways drag still turns the dial a little, for hands
    // that start outside the dial's edge.
    if (Math.abs(delta) < 0.05) delta = (event.clientX - lastX) * DRAG_DEGREES_PER_PIXEL;
    turnDial(session.dial, delta);
    lastX = event.clientX;
    lastY = event.clientY;
  });

  function endDrag() {
    dragging = false;
    canvas.classList.remove('dragging');
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  window.addEventListener('keydown', (event) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    firstTouch();
    event.preventDefault();
    turnDial(session.dial, event.key === 'ArrowRight' ? 1.2 : -1.2);
  });
}
