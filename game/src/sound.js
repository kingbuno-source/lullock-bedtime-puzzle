// The sound: a soft pad made by the browser itself, no audio files.
// Two low sines and a slow shimmer, kept very quiet, fading with the light
// until it is barely there. It only starts after the player begins, so the
// browser's autoplay rules are never fought.

export function createSound() {
  return {
    context: null,
    padGain: null,
    muted: false,
    started: false,
  };
}

function ensureContext(sound) {
  if (sound.context) return true;
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return false;
  const context = new AudioContext();
  const padGain = context.createGain();
  padGain.gain.value = 0;
  padGain.connect(context.destination);
  // A low fifth, slightly detuned, through a gentle low-pass filter.
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(padGain);
  for (const [frequency, detune] of [[110, 0], [164.81, 4], [220, -5]]) {
    const voice = context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    voice.detune.value = detune;
    const voiceGain = context.createGain();
    voiceGain.gain.value = frequency === 110 ? 0.5 : 0.25;
    voice.connect(voiceGain);
    voiceGain.connect(filter);
    voice.start();
  }
  sound.context = context;
  sound.padGain = padGain;
  return true;
}

export function startSound(sound) {
  if (sound.started) return;
  if (!ensureContext(sound)) return;
  sound.context.resume();
  sound.started = true;
}

// The pad's volume follows the dimming: full (still very quiet) at the
// start, a whisper by the time the dial settles.
export function setQuiet(sound, dimLevel) {
  if (!sound.started || !sound.padGain) return;
  const target = sound.muted ? 0 : 0.05 * (1 - dimLevel * 0.85);
  sound.padGain.gain.setTargetAtTime(target, sound.context.currentTime, 1.2);
}

export function setMuted(sound, muted) {
  sound.muted = muted;
  if (sound.started && sound.padGain) {
    sound.padGain.gain.setTargetAtTime(muted ? 0 : 0.05, sound.context.currentTime, 0.4);
  }
}

// The settling chime: two soft notes, low and slow, played once.
export function playSettleChime(sound) {
  if (!sound.started || sound.muted) return;
  const now = sound.context.currentTime;
  for (const [frequency, at] of [[659.25, 0], [493.88, 0.9]]) {
    const voice = sound.context.createOscillator();
    voice.type = 'sine';
    voice.frequency.value = frequency;
    const gain = sound.context.createGain();
    gain.gain.setValueAtTime(0, now + at);
    gain.gain.linearRampToValueAtTime(0.06, now + at + 0.4);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + at + 3.2);
    voice.connect(gain);
    gain.connect(sound.context.destination);
    voice.start(now + at);
    voice.stop(now + at + 3.4);
  }
}

// One breath's soft tone, rising with the in-breath, falling with the out.
export function playBreathTone(sound, rising) {
  if (!sound.started || sound.muted) return;
  const now = sound.context.currentTime;
  const voice = sound.context.createOscillator();
  voice.type = 'sine';
  voice.frequency.setValueAtTime(rising ? 196 : 246.9, now);
  voice.frequency.linearRampToValueAtTime(rising ? 246.9 : 196, now + (rising ? 4 : 6));
  const gain = sound.context.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.03, now + 1.2);
  gain.gain.linearRampToValueAtTime(0, now + (rising ? 4 : 6));
  voice.connect(gain);
  gain.connect(sound.context.destination);
  voice.start(now);
  voice.stop(now + 6.2);
}
