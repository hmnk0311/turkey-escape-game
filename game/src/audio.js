// Synthesized sound only — WebAudio oscillators, no audio files.
// Gobble, jump chirp, corn crunch, stumble thud, dash whoosh and win/lose stingers.
export function createAudio() {
  let ctx = null;
  let muted = false;
  function ac() {
    if (!ctx) { try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; } }
    if (ctx && ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  function tone(freq, dur, type = 'square', vol = 0.05, slide = 0, delay = 0) {
    if (muted) return;
    const c = ac(); if (!c) return;
    const t0 = c.currentTime + delay;
    const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  return {
    get muted() { return muted; },
    toggleMute() { muted = !muted; return muted; },
    jump() { tone(520, 0.12, 'square', 0.04, 320); },
    doubleJump() { tone(700, 0.12, 'square', 0.04, 420); tone(940, 0.1, 'square', 0.03, 300, 0.05); },
    gobble() { for (let i = 0; i < 4; i++) tone(300 + (i % 2) * 90, 0.07, 'sawtooth', 0.045, -120, i * 0.08); },
    corn() { tone(880, 0.07, 'triangle', 0.06); tone(1320, 0.09, 'triangle', 0.05, 0, 0.05); },
    dash() { tone(220, 0.18, 'sawtooth', 0.03, 500); },
    stumble() { tone(140, 0.22, 'sawtooth', 0.07, -70); tone(90, 0.25, 'square', 0.05, -30, 0.04); },
    nearMiss() { tone(1180, 0.06, 'sine', 0.035, 240); },
    caught() { tone(392, 0.25, 'triangle', 0.06); tone(311, 0.25, 'triangle', 0.06, 0, 0.22); tone(233, 0.5, 'triangle', 0.07, 0, 0.44); },
    escaped() { [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.22, 'triangle', 0.06, 0, i * 0.13)); },
  };
}
