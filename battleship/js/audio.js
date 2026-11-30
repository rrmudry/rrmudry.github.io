// Synthesized sound effects (no audio files). Call unlock() from a user gesture first.
let ctx = null, master = null, noiseBuf = null;
let muted = false;
try { muted = localStorage.getItem('broadside:muted') === '1'; } catch (e) { /* ignore */ }

export function unlock() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    master.connect(comp).connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
}
export const isMuted = () => muted;
export function setMuted(m) {
  muted = m;
  try { localStorage.setItem('broadside:muted', m ? '1' : '0'); } catch (e) { /* ignore */ }
  if (master) master.gain.value = m ? 0 : 0.8;
}

const ok = () => ctx && ctx.state === 'running' && !muted;

function noise(dur, { type = 'lowpass', freq = 800, endFreq = freq, gain = 0.6, attack = 0.005, q = 0.7, delay = 0 } = {}) {
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type; f.Q.value = q;
  f.frequency.setValueAtTime(freq, t);
  f.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(f).connect(g).connect(master);
  src.start(t, Math.random()); src.stop(t + dur + 0.05);
}
function tone(freq, dur, { type = 'sine', endFreq = freq, gain = 0.3, attack = 0.01, delay = 0 } = {}) {
  const t = ctx.currentTime + delay;
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t + dur);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(master);
  o.start(t); o.stop(t + dur + 0.05);
}

export const sfx = {
  click() { if (ok()) tone(660, 0.06, { type: 'triangle', gain: 0.15 }); },
  place() { if (ok()) { noise(0.18, { freq: 500, endFreq: 150, gain: 0.35 }); tone(140, 0.15, { gain: 0.3 }); } },
  cannon() {
    if (!ok()) return;
    tone(90, 0.5, { endFreq: 35, gain: 0.9 });
    noise(0.7, { freq: 2500, endFreq: 120, gain: 0.8 });
  },
  whistle(dur = 1.4) {
    if (!ok()) return;
    tone(2100, dur, { endFreq: 520, gain: 0.07, attack: 0.3 });
    tone(2150, dur, { endFreq: 540, gain: 0.04, attack: 0.3, type: 'triangle' });
  },
  splash() {
    if (!ok()) return;
    noise(0.9, { type: 'bandpass', freq: 1800, endFreq: 400, gain: 0.7, q: 0.6 });
    noise(0.4, { type: 'highpass', freq: 4000, endFreq: 2000, gain: 0.25, delay: 0.05 });
    tone(220, 0.2, { endFreq: 90, gain: 0.25 });
  },
  boom() {
    if (!ok()) return;
    tone(70, 1.1, { endFreq: 28, gain: 1.0 });
    noise(1.6, { freq: 3000, endFreq: 60, gain: 1.0 });
    noise(0.25, { type: 'highpass', freq: 3000, endFreq: 1200, gain: 0.5 });
  },
  sunk() {
    if (!ok()) return;
    tone(55, 2.4, { endFreq: 30, gain: 0.8, attack: 0.05 });
    noise(2.6, { freq: 400, endFreq: 40, gain: 0.7, attack: 0.1 });
    [523, 392, 330, 262].forEach((f, i) => tone(f, 0.5, { type: 'square', gain: 0.06, delay: 0.5 + i * 0.28 }));
  },
  win() {
    if (!ok()) return;
    [392, 523, 659, 784, 659, 784].forEach((f, i) => tone(f, i === 5 ? 0.9 : 0.22, { type: 'square', gain: 0.08, delay: i * 0.18 }));
    [196, 262, 392].forEach((f, i) => tone(f, 1.2, { type: 'triangle', gain: 0.12, delay: 0.9 + i * 0.02 }));
  },
  lose() {
    if (!ok()) return;
    [392, 370, 349, 294].forEach((f, i) => tone(f, i === 3 ? 1.2 : 0.4, { type: 'triangle', gain: 0.14, delay: i * 0.4 }));
  },
  yourTurn() { if (ok()) { tone(880, 0.12, { type: 'triangle', gain: 0.12 }); tone(1175, 0.18, { type: 'triangle', gain: 0.12, delay: 0.12 }); } },
};
