// The dimming curve: how the light leaves the scene as the session goes.
// Everything here is a smooth function of closeness (0 at the start, 1 when
// the dial settles), so the scene never jumps — it only ever grows darker,
// slower and quieter.

export function createDim() {
  return { level: 0 }; // 0 = evening light, 1 = the room nearly dark
}

// Ease the raw closeness so the dimming starts slowly, deepens in the
// middle of the session and gentles again as the dial settles.
export function dimFromCloseness(close) {
  const c = Math.max(0, Math.min(1, close));
  return c * c * (3 - 2 * c);
}

// The veil over the page, 0 to 0.62: the scene ends dark, never black.
export function veilOpacity(dim) {
  return dim.level * 0.62;
}

// The sky's own colours, from dusky violet evening to deep night.
export function skyColours(dim) {
  const t = dim.level;
  const mix = (a, b) => Math.round(a + (b - a) * t);
  return {
    top: `rgb(${mix(46, 8, 38)}, ${mix(35, 22, 3)}, ${mix(84, 13, 30)})`,
    bottom: `rgb(${mix(24, 11, 5)}, ${mix(20, 16, 10)}, ${mix(58, 10, 26)})`,
  };
}

// Stars fade in as the evening deepens, then soften again near the end.
export function starBrightness(dim) {
  return 0.35 + 0.65 * Math.sin(Math.min(dim.level * 1.25, 1) * Math.PI * 0.5);
}

// The dial's own glow fades with the light, so nothing shines hard at the end.
export function dialGlow(dim) {
  return 1 - dim.level * 0.55;
}

// The waning moon in the corner: how much of it is still lit.
export function moonLit(dim) {
  return 1 - dim.level * 0.8;
}
