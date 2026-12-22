/* All sound is synthesised here: no audio files. */
window.createAudio = function () {
  let ac = null, out, wet, music, noiseBuf, muted = localStorage.getItem('svd-muted') === '1', timer = 0, next = 0, step = 0, mood = 'classic', heat = 0;
  const SCALE = { classic: [0, 2, 3, 7, 8], vanish: [0, 1, 5, 7, 8], quantum: [0, 2, 4, 7, 11], dusk: [0, 2, 4, 7, 9] };
  function start() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    ac = new C(); out = ac.createGain(); out.gain.value = muted ? 0 : .8;
    const comp = ac.createDynamicsCompressor(); out.connect(comp).connect(ac.destination);
    const len = ac.sampleRate * 2; noiseBuf = ac.createBuffer(1, len, ac.sampleRate);
    const n = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) n[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2); }
    wet = ac.createConvolver(); wet.buffer = ir; const wg = ac.createGain(); wg.gain.value = .3; wet.connect(wg).connect(out);
    music = ac.createGain(); music.gain.value = .5; music.connect(out); music.connect(wet);
    next = ac.currentTime + .2; timer = setInterval(tick, 60);
  }
  const env = (g, t, a, peak, d) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function tone(f, t, d, { type = 'sine', vol = .2, a = .004, to, dest, rev = true } = {}) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
    env(g, t, a, vol, d); o.connect(g); g.connect(dest || out); if (rev && !dest) g.connect(wet); o.start(t); o.stop(t + a + d + .05);
  }
  function noise(t, d, { f = 1000, to, q = 1, vol = .3, a = .01, type = 'bandpass' } = {}) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.Q.value = q;
    b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + a + d); env(g, t, a, vol, d);
    s.connect(b).connect(g); g.connect(out); g.connect(wet); s.start(t, Math.random()); s.stop(t + a + d + .05);
  }
  const drum = (t, f = 95, vol = .7, dest) => tone(f, t, .38, { to: f * .42, vol, dest });
  function pluck(f, t, vol = .12) { tone(f, t, 1.1, { type: 'triangle', vol, dest: music }); tone(f * 2.003, t, .5, { vol: vol * .5, dest: music }); tone(f * 4.01, t, .12, { vol: vol * .35, dest: music }); }
  function tick() {
    if (!ac || muted || document.hidden) { if (ac) next = Math.max(next, ac.currentTime + .1); return; }
    while (next < ac.currentTime + .25) {
      const s = step++ % 32, sc = SCALE[mood] || SCALE.classic, root = mood === 'quantum' ? 196 : mood === 'vanish' ? 185 : 220;
      const hz = k => root * 2 ** ((sc[((k % 5) + 5) % 5] + 12 * Math.floor(k / 5)) / 12);
      if (s % 16 === 0) { tone(hz(0) / 4, next, 3.4, { type: 'triangle', vol: .16, a: .5, dest: music }); tone(hz(3) / 4, next, 3.2, { vol: .09, a: .8, dest: music }); }
      const p = [0, 3, 6, 8, 11, 14, 16, 19, 22, 24, 27, 30].includes(s);
      if (p && Math.random() < .5 + heat * .3) pluck(hz(Math.floor(Math.random() * 8) + (s < 16 ? 0 : 2)), next, .07 + (s % 8 ? 0 : .04));
      if (s % 16 === 0) drum(next, 70, .28, music); if (heat > .35 && (s % 16 === 10 || s % 16 === 6)) drum(next, 88, .17, music); if (heat > .7 && s % 4 === 2) drum(next, 130, .08, music);
      next += .19;
    }
  }
  const fx = {
    whoosh: t => noise(t, .42, { f: 300, to: 2600, q: 1.6, vol: .22, a: .12 }),
    clang: (t, k) => { const b = k ? 1 : 1.19; [523, 871, 1390, 2093, 2917, 4186].forEach((f, i) => tone(f * b, t, 1.3 / (1 + i * .55), { vol: .13 / (1 + i * .4), type: i < 2 ? 'triangle' : 'sine' })); noise(t, .09, { f: 5200, q: .7, vol: .34, a: .002 }); drum(t, 120, .65); },
    draw: t => { noise(t, .5, { f: 2200, to: 7800, q: 5, vol: .2, a: .05 }); tone(1500, t, .6, { to: 2900, vol: .04 }); },
    dragon: t => { noise(t, .9, { f: 1700, to: 260, q: 2.2, vol: .26, a: .16 }); [392, 523, 784].forEach((f, i) => tone(f, t + .35 + i * .08, .8, { vol: .06 })); },
    thud: t => { drum(t, 82, .8); noise(t, .25, { f: 380, q: .8, vol: .2 }); },
    ghost: t => [659, 988, 1319].forEach((f, i) => tone(f, t + i * .06, .9, { vol: .06, a: .05, to: f * 1.01 })),
    collapse: t => { noise(t, .7, { f: 200, to: 6000, q: 3, vol: .2, a: .4 }); [330, 415, 494, 659, 831, 988].forEach((f, i) => tone(f, t + i * .055, 1, { type: 'triangle', vol: .08 })); },
    chime: (t, k) => tone([587, 740, 988][k] || 587, t, 1.2, { type: 'triangle', vol: .17 }),
    fuse: t => { [294, 440, 587, 880].forEach(f => tone(f, t, 1.6, { type: 'triangle', vol: .1 })); noise(t, .5, { f: 6000, q: 1, vol: .16, a: .02 }); },
    cleave: t => { [58, 41].forEach(f => tone(f * 2, t, 1.5, { to: f * .55, vol: .9 })); noise(t, 1.5, { f: 2400, to: 90, q: .5, vol: .75, a: .003 }); fx.clang(t, 1); for (let i = 0; i < 6; i++) noise(t + .3 + i * .16 + Math.random() * .1, .2, { f: 240 + Math.random() * 300, q: 1, vol: .2 }); },
    rumble: t => noise(t, 1.8, { f: 70, to: 160, q: .8, vol: .9, a: .7, type: 'lowpass' }),
    roar: t => {
      const g = ac.createGain(), f = ac.createBiquadFilter(), f2 = ac.createBiquadFilter(), sh = ac.createWaveShaper(), cv = new Float32Array(256);
      for (let i = 0; i < 256; i++) cv[i] = Math.tanh((i / 128 - 1) * 4); sh.curve = cv; f.type = 'bandpass'; f.Q.value = 1.3; f2.type = 'lowpass'; f2.frequency.value = 2300;
      f.frequency.setValueAtTime(260, t); f.frequency.linearRampToValueAtTime(980, t + .5); f.frequency.linearRampToValueAtTime(240, t + 2); env(g, t, .16, .75, 2);
      [58, 61.5, 87].forEach(b => { const o = ac.createOscillator(), l = ac.createOscillator(), lg = ac.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(b, t); o.frequency.linearRampToValueAtTime(b * 2, t + .45); o.frequency.linearRampToValueAtTime(b * .8, t + 2.1); l.frequency.value = 24 + b / 9; lg.gain.value = b * .35; l.connect(lg).connect(o.frequency); o.connect(sh); o.start(t); l.start(t); o.stop(t + 2.3); l.stop(t + 2.3); });
      sh.connect(f).connect(f2).connect(g); g.connect(out); g.connect(wet); noise(t, 1.9, { f: 700, to: 300, q: .8, vol: .4, a: .2 });
    },
    draw_end: t => [440, 554, 659, 880].forEach((f, i) => tone(f, t + i * .2, 2, { type: 'triangle', vol: .1 })),
    tick: t => tone(880, t, .07, { type: 'triangle', vol: .07 }), pick: t => tone(660, t, .16, { type: 'triangle', vol: .13, to: 990 }),
  };
  return {
    start, play(n, k = 0) { if (ac && !muted && fx[n]) fx[n](ac.currentTime + .005, k); },
    mood(m) { mood = m; }, heat(h) { heat = h; }, get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('svd-muted', muted ? '1' : '0'); start(); if (out) out.gain.setTargetAtTime(muted ? 0 : .8, ac.currentTime, .05); return muted; },
  };
};
