// Lullock: one slow rotating puzzle that dims you to sleep.
// Boot, the frame loop, and the session's phases — start, settle, breathe,
// rest. The loop never hurries: the dial sways, the light eases down, and
// the breathing cue keeps its own slow time.

import { closeness, createDial, swayDial } from './dial.js';
import { beginBreath, breathWords, stepBreath } from './breath.js';
import { createBreath } from './breath.js';
import { createDim, dimFromCloseness, veilOpacity } from './dim.js';
import { attachInput } from './input.js';
import { drawScene } from './render.js';
import { applyShot } from './shots.js';
import { createSound, playBreathTone, playSettleChime, setMuted, setQuiet, startSound } from './sound.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const veil = document.getElementById('veil');
const panel = document.getElementById('panel');
const title = document.getElementById('title');
const line = document.getElementById('line');
const hint = document.getElementById('hint');
const beginButton = document.getElementById('begin');
const againButton = document.getElementById('again');
const soundButton = document.getElementById('sound');
const status = document.getElementById('status');

const session = {
  phase: 'start', // 'start' | 'settle' | 'breathe' | 'rest'
  dial: createDial(),
  dim: createDim(),
  breath: createBreath(),
  sound: createSound(),
  seconds: 0,
};

function fitCanvas() {
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.floor(canvas.clientWidth * ratio);
  canvas.height = Math.floor(canvas.clientHeight * ratio);
}
window.addEventListener('resize', fitCanvas);
fitCanvas();

function say(text) {
  status.textContent = text;
}

function showStart() {
  session.phase = 'start';
  title.textContent = 'Lullock';
  line.textContent = 'Turn the moon, gently.';
  hint.textContent = 'Drag the dial, or use the arrow keys. There is nothing to win here.';
  beginButton.hidden = false;
  againButton.hidden = true;
}

function showSettle() {
  session.phase = 'settle';
  title.textContent = 'Lullock';
  line.textContent = 'Three stars are waiting for their places.';
  hint.textContent = 'Turn slowly. The room darkens as you go.';
  beginButton.hidden = true;
  againButton.hidden = true;
}

function showBreathe() {
  session.phase = 'breathe';
  title.textContent = 'Settled.';
  line.textContent = breathWords(session.breath);
  hint.textContent = 'Three slow breaths, then sleep.';
  beginButton.hidden = true;
  againButton.hidden = true;
  say('The puzzle is settled. Three slow breaths now.');
}

function showRest() {
  session.phase = 'rest';
  title.textContent = 'Goodnight.';
  line.textContent = 'The night is yours. Sleep well.';
  hint.textContent = 'The room is dark and quiet now.';
  beginButton.hidden = true;
  againButton.hidden = false;
  say('Goodnight. The session is over.');
}

beginButton.addEventListener('click', () => {
  startSound(session.sound);
  showSettle();
  say('The session has begun. Turn the dial slowly.');
});

againButton.addEventListener('click', () => {
  session.dial = createDial();
  session.dim = createDim();
  session.breath = createBreath();
  showStart();
});

soundButton.addEventListener('click', () => {
  const muted = soundButton.getAttribute('aria-pressed') === 'true';
  setMuted(session.sound, muted);
  soundButton.setAttribute('aria-pressed', String(!muted));
});

attachInput(canvas, session, () => startSound(session.sound));

// A still scene for the screenshots: ?shot=start|settle|breathe poses the
// session at a real moment and holds it there for the picture.
const posed = applyShot(session, null);
if (posed) {
  if (session.phase === 'start') showStart();
  if (session.phase === 'settle') showSettle();
  if (session.phase === 'breathe') {
    showBreathe();
    line.textContent = 'Breathe in…';
  }
  beginButton.hidden = session.phase !== 'start';
}

let last = performance.now();
let settledChimePlayed = false;

function frame(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  session.seconds += dt;

  swayDial(session.dial, session.seconds);

  if (session.phase === 'settle') {
    const close = closeness(session.dial);
    session.dim.level += (dimFromCloseness(close) - session.dim.level) * Math.min(1, dt * 0.5);
    setQuiet(session.sound, session.dim.level);
    if (session.dial.settled) {
      session.dim.level = 0.92;
      if (!settledChimePlayed) {
        settledChimePlayed = true;
        playSettleChime(session.sound);
      }
      beginBreath(session.breath);
      playBreathTone(session.sound, true);
      showBreathe();
    }
  }

  if (session.phase === 'breathe') {
    const change = stepBreath(session.breath, dt);
    if (change === 'in') playBreathTone(session.sound, true);
    if (change === 'out') playBreathTone(session.sound, false);
    if (change === 'done') showRest();
    line.textContent = breathWords(session.breath);
    session.dim.level += (0.97 - session.dim.level) * Math.min(1, dt * 0.2);
    setQuiet(session.sound, session.dim.level);
  }

  veil.style.opacity = String(veilOpacity(session.dim));
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  ctx.scale(ratio, ratio);
  drawScene(ctx, canvas.clientWidth, canvas.clientHeight, session, session.seconds);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
