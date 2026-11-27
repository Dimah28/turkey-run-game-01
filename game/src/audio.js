// Tiny WebAudio synth: no sound files, every effect is a few oscillators.
// Audio starts only after a user gesture (browsers demand it); silent is fine.
export function createAudio() {
  let ctx = null;
  function ensure() {
    if (ctx) return ctx;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }
  function tone(freq, dur, type = "sine", vol = 0.12, when = 0) {
    const c = ensure();
    if (!c) return;
    const t0 = c.currentTime + when;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  return {
    unlock() {
      ensure();
    },
    jump() {
      tone(320, 0.12, "square", 0.06);
      tone(520, 0.1, "square", 0.05, 0.05);
    },
    corn() {
      tone(880, 0.07, "sine", 0.09);
      tone(1320, 0.09, "sine", 0.07, 0.05);
    },
    power() {
      [523, 659, 784].forEach((f, i) => tone(f, 0.12, "triangle", 0.09, i * 0.07));
    },
    hit() {
      tone(160, 0.25, "sawtooth", 0.14);
      tone(90, 0.3, "square", 0.1, 0.03);
    },
    caught() {
      [392, 330, 262, 196].forEach((f, i) => tone(f, 0.22, "sawtooth", 0.1, i * 0.16));
    },
    pardoned() {
      [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, 0.18, "triangle", 0.1, i * 0.1));
    },
  };
}
