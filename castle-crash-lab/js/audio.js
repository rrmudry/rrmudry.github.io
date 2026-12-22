/* Castle Crash Lab — every sound is made here, no audio files. Sound starts off so 30 Chromebooks stay quiet. */
window.createYardAudio = function () {
  let ac = null, out, buf, roll = null, on = false;
  try { on = localStorage.getItem('rcl_sound') === 'on'; } catch (e) { /* storage blocked */ }
  function start() {
    if (!on) return; if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .6; out.connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const tone = (f, t, d, vol = .15, type = 'triangle', to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
  const noise = (t, d, vol, freq) => { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; f.type = 'lowpass'; f.frequency.value = freq; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + d + .05); };
  const FX = { tick: t => tone(880, t, .06, .06), good: t => [523, 659, 784].forEach((f, i) => tone(f, t + i * .07, .5, .1)), bad: t => tone(196, t, .3, .12, 'triangle', 147), win: t => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .08, 1, .1)) };
  return {
    start, play(n) { if (ac && on && FX[n]) FX[n](ac.currentTime + .005); },
    crash(a) { if (!ac || !on) return; const t = ac.currentTime + .005, k = Math.min(1, a / 120); noise(t, .35 + (1 - k) * .9, .12 + k * .5, 350 + k * 3200); tone(70 + k * 50, t, .5, .15 + k * .35, 'sine', 40); },   // a harder stop is louder and sharper
    roll(v) {
      if (!ac || !on) return;
      if (v > .1 && !roll) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; f.type = 'lowpass'; f.frequency.value = 240; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); roll = { s, g }; }
      if (roll) { roll.g.gain.setTargetAtTime(v > .1 ? .05 + v * .015 : 0, ac.currentTime, .04); if (v <= .1) { roll.s.stop(ac.currentTime + .3); roll = null; } }
    },
    toggle() { on = !on; try { localStorage.setItem('rcl_sound', on ? 'on' : 'off'); } catch (e) { /* storage blocked */ } if (on) start(); else if (roll) { roll.s.stop(); roll = null; } return on; }, get on() { return on; }
  };
};
