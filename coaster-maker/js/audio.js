// Coaster Forge 3D — Procedural Web Audio synthesizer (chain clacks, rail rush, LSM hum, brake hiss, finish chime).
(function () {
  let ctx = null;
  let muted = false;
  let windGain = null;
  let windFilter = null;
  let boostGain = null;
  let boostOsc = null;
  let clackAccum = 0;

  function ensure() {
    if (muted) return null;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      buildContinuous();
    }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }

  function buildContinuous() {
    if (!ctx || windGain) return;
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;
    src.loop = true;

    windFilter = ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.value = 260;
    windFilter.Q.value = 1.1;

    windGain = ctx.createGain();
    windGain.gain.value = 0;

    src.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(ctx.destination);
    src.start();

    boostOsc = ctx.createOscillator();
    boostOsc.type = 'sawtooth';
    boostOsc.frequency.value = 140;
    const bFilter = ctx.createBiquadFilter();
    bFilter.type = 'lowpass';
    bFilter.frequency.value = 480;
    boostGain = ctx.createGain();
    boostGain.gain.value = 0;
    boostOsc.connect(bFilter);
    bFilter.connect(boostGain);
    boostGain.connect(ctx.destination);
    boostOsc.start();
  }

  function clack() {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.045);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  function updateRide(run, dt) {
    if (muted || !ctx || !windGain) return;
    const active = run && run.phase === 'running';
    const spd = active ? Math.abs(run.v) : 0;
    const now = ctx.currentTime;

    const targetWind = active && run.zone !== 'lift' ? Math.min(0.11, (spd / 38) * 0.095) : 0;
    const targetFreq = run && run.zone === 'brake' ? 1400 : 200 + spd * 26;
    windGain.gain.setTargetAtTime(targetWind, now, 0.06);
    windFilter.frequency.setTargetAtTime(targetFreq, now, 0.06);

    const boosting = active && run.zone === 'boost';
    boostGain.gain.setTargetAtTime(boosting ? 0.055 : 0, now, 0.04);
    boostOsc.frequency.setTargetAtTime(130 + spd * 8, now, 0.05);

    if (active && run.zone === 'lift') {
      clackAccum += dt * spd;
      if (clackAccum >= 1.9) {
        clackAccum = 0;
        clack();
      }
    }
  }

  function silence() {
    if (!ctx || !windGain) return;
    const now = ctx.currentTime;
    windGain.gain.setTargetAtTime(0, now, 0.04);
    boostGain.gain.setTargetAtTime(0, now, 0.04);
  }

  function clickPop(freq = 520) {
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.25, now + 0.055);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  }

  function fanfare() {
    silence();
    const c = ensure();
    if (!c) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    const base = c.currentTime;
    notes.forEach((f, i) => {
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, base + i * 0.09);
      gain.gain.setValueAtTime(0.08, base + i * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.001, base + i * 0.09 + 0.25);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(base + i * 0.09);
      osc.stop(base + i * 0.09 + 0.26);
    });
  }

  function stallSlide() {
    silence();
    const c = ensure();
    if (!c) return;
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.42);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(now);
    osc.stop(now + 0.46);
  }

  function setMuted(next) {
    muted = !!next;
    if (muted) silence();
  }

  window.CoasterAudio = {
    ensure,
    updateRide,
    silence,
    clickPop,
    fanfare,
    stallSlide,
    setMuted,
    get muted() { return muted; }
  };
})();
