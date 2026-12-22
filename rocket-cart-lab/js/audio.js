/* Rocket Cart Lab — every sound is made here, no audio files. Sound starts off so 30 Chromebooks stay quiet. */
window.createRailAudio = function () {
  let ac = null, out, buf, burn = null, on = false;
  try { on = localStorage.getItem('rcl_sound') === 'on'; } catch (e) { /* storage blocked */ }
  function start() {
    if (!on) return; if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return; ac = new C(); out = ac.createGain(); out.gain.value = .6; out.connect(ac.destination);
    buf = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const tone = (f, t, d, vol = .15, type = 'triangle', to) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .01); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(out); o.start(t); o.stop(t + d + .05); };
  const FX = { tick: t => tone(880, t, .06, .06), good: t => [523, 659, 784].forEach((f, i) => tone(f, t + i * .07, .5, .1)), bad: t => tone(196, t, .3, .12, 'triangle', 147), cut: t => tone(110, t, .25, .2, 'sine', 50),
    gate: t => [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, t + i * .08, 1, .1)), shut: t => { tone(90, t, .5, .4, 'sine', 45); tone(180, t, .2, .15, 'square', 70); } };
  return {
    start, play(n) { if (ac && on && FX[n]) FX[n](ac.currentTime + .005); },
    thrust(F) {                                              // steady rocket noise that follows the real thrust
      if (!ac || !on) return;
      if (F > .1 && !burn) { const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = buf; s.loop = true; f.type = 'lowpass'; g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); burn = { s, f, g }; }
      if (burn) { burn.g.gain.setTargetAtTime(F > .1 ? .12 + F * .014 : 0, ac.currentTime, .04); burn.f.frequency.setTargetAtTime(260 + F * 34, ac.currentTime, .05); if (F <= .1) { burn.s.stop(ac.currentTime + .3); burn = null; } }
    },
    toggle() { on = !on; try { localStorage.setItem('rcl_sound', on ? 'on' : 'off'); } catch (e) { /* storage blocked */ } if (on) start(); else { if (burn) { burn.s.stop(); burn = null; } } return on; }, get on() { return on; }
  };
};
