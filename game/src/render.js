// The drawing: a night sky, a waning moon, and the moon dial itself.
// Everything is drawn from the session's own state, so the picture always
// tells the truth about how far the wind-down has gone.

import { SLOT_ANGLES, STAR_ANGLES, angleGap } from './dial.js';
import { breathFullness } from './breath.js';
import { moonLit, skyColours, starBrightness } from './dim.js';

// A small seeded random, so the stars sit in the same places every night.
function mulberry32(seed) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const STARS = (() => {
  const rand = mulberry32(20261129);
  const stars = [];
  for (let i = 0; i < 110; i += 1) {
    stars.push({ x: rand(), y: rand() * 0.72, r: 0.6 + rand() * 1.4, twinkle: rand() * Math.PI * 2 });
  }
  return stars;
})();

function drawStars(ctx, w, h, dim, seconds) {
  const bright = starBrightness(dim);
  for (const star of STARS) {
    const twinkle = 0.75 + 0.25 * Math.sin(seconds * 0.6 + star.twinkle);
    ctx.globalAlpha = bright * twinkle * 0.9;
    ctx.fillStyle = '#e8e4f5';
    ctx.beginPath();
    ctx.arc(star.x * w, star.y * h, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawWaningMoon(ctx, w, dim) {
  const lit = moonLit(dim);
  const cx = w - 92;
  const cy = 84;
  const r = 34;
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.75 * lit;
  ctx.fillStyle = '#f2d492';
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  // The shadow eats the moon from the right as the night goes on: full
  // while the light lasts, a thin crescent by the end. While the moon is
  // full the shadow sits clear off it, so it is not drawn at all.
  if (lit < 0.97) {
    ctx.fillStyle = '#0b0920';
    ctx.beginPath();
    ctx.arc(cx + lit * 2.1 * r, cy - 4, r * 0.98, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHills(ctx, w, h) {
  ctx.fillStyle = '#0d0a26';
  ctx.beginPath();
  ctx.moveTo(0, h);
  ctx.lineTo(0, h * 0.86);
  ctx.quadraticCurveTo(w * 0.3, h * 0.78, w * 0.55, h * 0.86);
  ctx.quadraticCurveTo(w * 0.8, h * 0.93, w, h * 0.85);
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();
}

function drawDial(ctx, cx, cy, radius, dial, dim, seconds) {
  const glow = 1 - dim.level * 0.55;
  const shownAngle = dial.angle + dial.sway;
  ctx.save();
  ctx.translate(cx, cy);

  // The dial's soft halo.
  const halo = ctx.createRadialGradient(0, 0, radius * 0.4, 0, 0, radius * 1.5);
  halo.addColorStop(0, `rgba(242, 212, 146, ${0.16 * glow})`);
  halo.addColorStop(1, 'rgba(242, 212, 146, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.5, 0, Math.PI * 2);
  ctx.fill();

  // The dial face: a pale moon disc, dimming with the night.
  ctx.globalAlpha = 0.92 - dim.level * 0.25;
  ctx.fillStyle = '#ddd6ee';
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  ctx.strokeStyle = `rgba(90, 78, 140, ${0.5 * glow + 0.2})`;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Faint craters, for the moon's face.
  ctx.fillStyle = 'rgba(120, 110, 165, 0.25)';
  for (const [dx, dy, r] of [[-0.35, -0.3, 0.16], [0.3, 0.1, 0.11], [-0.1, 0.42, 0.13], [0.42, -0.38, 0.08]]) {
    ctx.beginPath();
    ctx.arc(dx * radius, dy * radius, r * radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // The three stars ride on the dial and turn with it.
  ctx.rotate((shownAngle * Math.PI) / 180);
  const radii = [0.55, 0.72, 0.62];
  for (let i = 0; i < 3; i += 1) {
    const a = (STAR_ANGLES[i] * Math.PI) / 180;
    const x = Math.cos(a) * radii[i] * radius;
    const y = Math.sin(a) * radii[i] * radius;
    const near = Math.max(0, 1 - Math.abs(angleGap(shownAngle, 137)) / 45);
    const pulse = 0.85 + 0.15 * Math.sin(seconds * 1.4 + i * 2.1);
    ctx.globalAlpha = (0.55 + 0.45 * near) * pulse;
    ctx.fillStyle = '#8a6d1f';
    drawStar(ctx, x, y, 13 + near * 7);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // The slots wait in the sky, fixed, hollow and patient.
  for (let i = 0; i < 3; i += 1) {
    const a = (SLOT_ANGLES[i] * Math.PI) / 180;
    const x = cx + Math.cos(a) * radiiOf(i) * radius;
    const y = cy + Math.sin(a) * radiiOf(i) * radius;
    const home = dial.settled || Math.abs(angleGap(shownAngle, 137)) < 6;
    ctx.strokeStyle = home ? 'rgba(242, 212, 146, 0.95)' : 'rgba(232, 228, 245, 0.4)';
    ctx.lineWidth = home ? 3 : 1.5;
    ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.arc(x, y, 17, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
}

function radiiOf(i) {
  return [0.55, 0.72, 0.62][i];
}

function drawStar(ctx, x, y, r) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    const px = x + Math.cos(angle) * rad;
    const py = y + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function drawBreathCircle(ctx, cx, cy, dialRadius, breath) {
  const full = breathFullness(breath);
  const maxR = dialRadius * 1.18;
  const r = maxR * (0.55 + 0.45 * full);
  const glow = ctx.createRadialGradient(cx, cy, r * 0.2, cx, cy, r);
  glow.addColorStop(0, 'rgba(242, 212, 146, 0.20)');
  glow.addColorStop(1, 'rgba(242, 212, 146, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 212, 146, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawScene(ctx, w, h, session, seconds) {
  const { dial, dim, breath } = session;
  const colours = skyColours(dim);
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, colours.top);
  sky.addColorStop(1, colours.bottom);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);
  drawStars(ctx, w, h, dim, seconds);
  drawWaningMoon(ctx, w, dim);
  drawHills(ctx, w, h);
  const radius = Math.min(w, h) * 0.3;
  const cx = w / 2;
  const cy = h * 0.44;
  drawDial(ctx, cx, cy, radius, dial, dim, seconds);
  // The breathing circle swells around the settled dial, over it, so the
  // cue is the thing the eye follows at the end of the session.
  if (breath.active || breath.done) drawBreathCircle(ctx, cx, cy, radius, breath);
}
