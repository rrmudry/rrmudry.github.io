export class SoundManager {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.noiseBuffer = null;
    this.gritCurve = null;

    // Atmosphere & Music layer
    this.ambienceStarted = false;
    this.ambienceMaster = null;
    this.musicTimer = null;
    this.musicStep = 0;
    this.bossMode = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
        this.buildBuffers();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  buildBuffers() {
    // 2-second white noise buffer for organic Foley (blasts, snow crunch, static, wind, wood)
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    // Warm analog soft-clip waveshaper curve for gritty saturation
    const samples = 256;
    this.gritCurve = new Float32Array(samples);
    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      this.gritCurve[i] = Math.tanh(x * 3.2);
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.ambienceMaster && this.ctx) {
      this.ambienceMaster.gain.setTargetAtTime(
        this.muted ? 0.0001 : 1.0,
        this.ctx.currentTime,
        0.08
      );
    }
    return this.muted;
  }

  setBossMode(isBoss) {
    this.bossMode = !!isBoss;
  }

  /**
   * Starts subtle continuous Arctic wind ambience + a gentle D-minor winter music-box & pad soundtrack.
   */
  startAmbience() {
    if (this.ambienceStarted) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;
    this.ambienceStarted = true;

    const now = this.ctx.currentTime;
    this.ambienceMaster = this.ctx.createGain();
    this.ambienceMaster.gain.setValueAtTime(this.muted ? 0.0001 : 0.0001, now);
    if (!this.muted) {
      this.ambienceMaster.gain.linearRampToValueAtTime(1.0, now + 2.2);
    }
    this.ambienceMaster.connect(this.ctx.destination);

    // 1. Swirling Arctic Wind (looped noise -> LFO-modulated bandpass)
    const windSrc = this.ctx.createBufferSource();
    windSrc.buffer = this.noiseBuffer;
    windSrc.loop = true;

    const windFilter = this.ctx.createBiquadFilter();
    windFilter.type = 'bandpass';
    windFilter.frequency.setValueAtTime(340, now);
    windFilter.Q.setValueAtTime(2.6, now);

    const windLfo = this.ctx.createOscillator();
    windLfo.type = 'sine';
    windLfo.frequency.setValueAtTime(0.09, now); // Slow ~11s Arctic gust swell
    const windLfoGain = this.ctx.createGain();
    windLfoGain.gain.setValueAtTime(170, now);
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = this.ctx.createGain();
    windGain.gain.setValueAtTime(0.032, now);

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(this.ambienceMaster);
    windSrc.start(now);
    windLfo.start(now);

    // 2. Deep Low Winter Night Bed (gives warmth & depth so the scene never feels hollow)
    const bedSrc = this.ctx.createBufferSource();
    bedSrc.buffer = this.noiseBuffer;
    bedSrc.loop = true;

    const bedFilter = this.ctx.createBiquadFilter();
    bedFilter.type = 'lowpass';
    bedFilter.frequency.setValueAtTime(115, now);

    const bedGain = this.ctx.createGain();
    bedGain.gain.setValueAtTime(0.045, now);

    bedSrc.connect(bedFilter);
    bedFilter.connect(bedGain);
    bedGain.connect(this.ambienceMaster);
    bedSrc.start(now);

    // 3. Subtle Festive-Gothic Winter Music Sequencer (~86 BPM eighth-note pulse)
    this.musicStep = 0;
    this.musicTimer = setInterval(() => this.tickMusic(), 345);
  }

  tickMusic() {
    if (this.muted || !this.ctx || !this.ambienceMaster || this.ctx.state !== 'running') return;

    // 4-bar D-minor winter carillon progression: Dm -> Bb -> C -> A (8 steps per bar = 32 steps)
    const step = this.musicStep % 32;
    const bar = Math.floor(step / 8);
    const beatInBar = step % 8;

    // Warm resonant low tubular chime + subtle pad on the downbeat of each bar
    if (beatInBar === 0) {
      const barRoots = [146.83, 116.54, 130.81, 110.0]; // D3, Bb2, C3, A2
      const chords = [
        [146.83, 220.0, 293.66], // Dm
        [116.54, 174.61, 233.08], // Bb
        [130.81, 196.0, 261.63], // C
        [110.0, 164.81, 220.0]   // A
      ];
      // Deep church/carillon bass bell tolling softly on bar downbeats
      this.playBellNote(barRoots[bar] * 2, 2.5, 0.022, true);
      chords[bar].forEach((freq) => this.playPadNote(freq, 2.7, 0.011));
    }

    // Haunting festive winter carillon bell motif (cascading Carol-of-the-Bells style)
    const motif = [
      // Bar 0 (Dm)
      587.33, 523.25, 587.33, 440.0, 587.33, 523.25, 587.33, 440.0,
      // Bar 1 (Bb)
      587.33, 523.25, 466.16, 440.0, 587.33, 523.25, 466.16, 0,
      // Bar 2 (C)
      523.25, 466.16, 523.25, 392.0, 523.25, 466.16, 523.25, 392.0,
      // Bar 3 (A)
      440.0, 392.0, 349.23, 329.63, 440.0, 0, 523.25, 0
    ];

    const noteFreq = motif[step];
    if (noteFreq > 0) {
      const accent = beatInBar === 0 || beatInBar === 4 ? 1.15 : 0.85;
      this.playBellNote(noteFreq, 1.9, 0.024 * accent, false);
    }

    // Delicate distant sleigh-bell shimmer on beat 4 of each bar
    if (beatInBar === 4) {
      this.playSleighShimmer(0.014);
    }

    // Subtle low heartbeat war-drum pulse during Krampus boss waves
    if (this.bossMode && (beatInBar === 0 || beatInBar === 3 || beatInBar === 6)) {
      this.playBossPulse(beatInBar === 0 ? 0.065 : 0.038);
    }

    this.musicStep++;
  }

  playPadNote(freq, duration, volume) {
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t0);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(380, t0);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0006, t0 + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.ambienceMaster);
    osc.start(t0);
    osc.stop(t0 + duration + 0.05);
  }

  /**
   * Authentic cast/carillon metal bell synthesis using inharmonic bell partials + clapper strike.
   */
  playBellNote(freq, duration, volume, isDeepBell = false) {
    const t0 = this.ctx.currentTime;

    // Classic cast-bell partial ratios: [ratio, relativeGain, decayFraction]
    const partials = isDeepBell
      ? [
        [0.5, 0.45, 1.0],
        [1.0, 1.0, 0.95],
        [1.183, 0.32, 0.65],
        [1.506, 0.28, 0.55],
        [2.0, 0.4, 0.45],
        [2.756, 0.16, 0.22]
      ]
      : [
        [1.0, 1.0, 1.0],
        [2.0, 0.52, 0.62],
        [2.756, 0.26, 0.34],
        [3.0, 0.18, 0.25],
        [4.07, 0.12, 0.14]
      ];

    for (const [ratio, relGain, decayFrac] of partials) {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * ratio, t0);

      const g = this.ctx.createGain();
      const peak = volume * relGain;
      const dur = duration * decayFrac;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(peak, t0 + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + dur);

      osc.connect(g);
      g.connect(this.ambienceMaster);
      osc.start(t0);
      osc.stop(t0 + dur + 0.03);
    }

    // Crisp metallic clapper strike transient (18ms high-frequency ping)
    if (this.noiseBuffer) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(Math.min(7200, freq * 5.2), t0);
      bp.Q.setValueAtTime(4.5, t0);

      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.linearRampToValueAtTime(volume * 0.55, t0 + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.035);

      src.connect(bp);
      bp.connect(g);
      g.connect(this.ambienceMaster);
      src.start(t0, Math.random() * 1.5, 0.045);
    }
  }

  /** Soft distant sleigh-bell jingle accent */
  playSleighShimmer(volume) {
    if (!this.noiseBuffer) return;
    const t0 = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const hp = this.ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(6400, t0);
    hp.Q.setValueAtTime(3.2, t0);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(volume, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0004, t0 + 0.24);

    src.connect(hp);
    hp.connect(g);
    g.connect(this.ambienceMaster);
    src.start(t0, Math.random() * 1.2, 0.26);
  }

  /** Loud, deep sub-bass rumble + valley thunder echo for Sleigh Strike present impacts */
  playSleighImpact(intensity = 1.0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const t0 = this.ctx.currentTime;
    const v = Math.max(0.4, Math.min(1.3, intensity));

    // Master bus with gentle compressor so loud sub + echoes stay clean and massive
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.setValueAtTime(-10, t0);
    comp.knee.setValueAtTime(14, t0);
    comp.ratio.setValueAtTime(5, t0);
    comp.connect(this.ctx.destination);

    // Canyon / snowy-valley feedback echo bus (240 ms delay, warm lowpass decay)
    const delay = this.ctx.createDelay(1.0);
    delay.delayTime.setValueAtTime(0.24, t0);
    const echoFilter = this.ctx.createBiquadFilter();
    echoFilter.type = 'lowpass';
    echoFilter.frequency.setValueAtTime(340, t0);
    const fbGain = this.ctx.createGain();
    fbGain.gain.setValueAtTime(0.54, t0);
    const wetGain = this.ctx.createGain();
    wetGain.gain.setValueAtTime(0.65, t0);

    delay.connect(echoFilter);
    echoFilter.connect(fbGain);
    fbGain.connect(delay);
    echoFilter.connect(wetGain);
    wetGain.connect(comp);

    // 1. Massive sub-bass chest-thump drop (92 Hz -> 22 Hz)
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(92 + Math.random() * 10, t0);
    sub.frequency.exponentialRampToValueAtTime(22, t0 + 0.85);

    const subGain = this.ctx.createGain();
    subGain.gain.setValueAtTime(0.0001, t0);
    subGain.gain.linearRampToValueAtTime(0.72 * v, t0 + 0.012);
    subGain.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.92);

    sub.connect(subGain);
    subGain.connect(comp);
    subGain.connect(delay);
    sub.start(t0);
    sub.stop(t0 + 0.95);

    // 2. Heavy low-end harmonic body (64 Hz -> 20 Hz)
    const body = this.ctx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(64 + Math.random() * 8, t0);
    body.frequency.exponentialRampToValueAtTime(20, t0 + 0.95);

    const bodyGain = this.ctx.createGain();
    bodyGain.gain.setValueAtTime(0.0001, t0);
    bodyGain.gain.linearRampToValueAtTime(0.36 * v, t0 + 0.02);
    bodyGain.gain.exponentialRampToValueAtTime(0.0005, t0 + 1.0);

    body.connect(bodyGain);
    bodyGain.connect(comp);
    bodyGain.connect(delay);
    body.start(t0);
    body.stop(t0 + 1.02);

    // 3. Primary roaring explosion noise + echoed valley thunder tail
    if (this.noiseBuffer) {
      const makeRumble = (startDelay, dur, vol, startHz, endHz) => {
        const src = this.ctx.createBufferSource();
        src.buffer = this.noiseBuffer;
        const maxOff = Math.max(0.01, this.noiseBuffer.duration - dur - 0.05);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.Q.setValueAtTime(1.8, t0 + startDelay);
        lp.frequency.setValueAtTime(startHz, t0 + startDelay);
        lp.frequency.exponentialRampToValueAtTime(endHz, t0 + startDelay + dur);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, t0 + startDelay);
        g.gain.linearRampToValueAtTime(vol, t0 + startDelay + 0.018);
        g.gain.exponentialRampToValueAtTime(0.0006, t0 + startDelay + dur);

        src.connect(lp);
        if (this.gritCurve) {
          const shaper = this.ctx.createWaveShaper();
          shaper.curve = this.gritCurve;
          lp.connect(shaper);
          shaper.connect(g);
        } else {
          lp.connect(g);
        }
        g.connect(comp);
        g.connect(delay);
        src.start(t0 + startDelay, Math.random() * maxOff, dur + 0.03);
      };

      makeRumble(0, 1.05, 0.54 * v, 300, 48);
      makeRumble(0.28, 1.15, 0.28 * v, 190, 42);
    }
  }

  playBossPulse(volume) {
    const t0 = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(78, t0);
    osc.frequency.exponentialRampToValueAtTime(34, t0 + 0.22);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0006, t0 + 0.24);

    osc.connect(gain);
    gain.connect(this.ambienceMaster);
    osc.start(t0);
    osc.stop(t0 + 0.26);
  }

  /** Helper: filtered noise burst with pitch/filter sweep & optional grit */
  playNoise({
    duration = 0.2,
    filterType = 'lowpass',
    startFreq = 1200,
    endFreq = 250,
    q = 1.0,
    volume = 0.14,
    attack = 0.006,
    delay = 0,
    distort = false
  }) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.noiseBuffer) return;

    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const maxOffset = Math.max(0.01, this.noiseBuffer.duration - duration - 0.05);
    const offset = Math.random() * maxOffset;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, t0);
    filter.frequency.setValueAtTime(Math.max(30, startFreq), t0);
    if (endFreq !== startFreq) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + duration);
    }

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + attack);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);

    let lastNode = filter;
    src.connect(filter);

    if (distort && this.gritCurve) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.gritCurve;
      lastNode.connect(shaper);
      lastNode = shaper;
    }

    lastNode.connect(gain);
    gain.connect(this.ctx.destination);

    src.start(t0, offset, duration + 0.02);
  }

  /** Helper: physical low-end punch / woody thump / metallic partial */
  playBody({
    startFreq = 140,
    endFreq = 42,
    duration = 0.18,
    type = 'sine',
    volume = 0.14,
    delay = 0,
    distort = false
  }) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, t0);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.linearRampToValueAtTime(volume, t0 + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0008, t0 + duration);

    if (distort && this.gritCurve) {
      const shaper = this.ctx.createWaveShaper();
      shaper.curve = this.gritCurve;
      osc.connect(shaper);
      shaper.connect(gain);
    } else {
      osc.connect(gain);
    }

    gain.connect(this.ctx.destination);
    osc.start(t0);
    osc.stop(t0 + duration + 0.02);
  }

  /** Helper: natural pitch jitter so repeated sounds never feel robotic */
  jitter(base, amount = 0.09) {
    return base * (1 + (Math.random() - 0.5) * 2 * amount);
  }

  /* ============================================================
     WEAPON FIRING SOUNDS (DIRTY, PHYSICAL, NON-ARCADE)
     ============================================================ */
  playShoot(towerType, tierIndex = 0) {
    if (towerType === 'snowball') {
      // Heavy hollow mortar THOOMP + pressurized cold air/snow PFFSH
      this.playBody({
        startFreq: this.jitter(145 - tierIndex * 12),
        endFreq: 42,
        duration: 0.18,
        type: 'sine',
        volume: 0.16,
        distort: true
      });
      this.playNoise({
        duration: 0.16,
        filterType: 'bandpass',
        startFreq: this.jitter(950),
        endFreq: 260,
        q: 1.4,
        volume: 0.12
      });
    } else if (towerType === 'candycane') {
      // Tactile wooden crossbow THWACK + tight bowstring snap
      this.playNoise({
        duration: 0.065,
        filterType: 'bandpass',
        startFreq: this.jitter(2200),
        endFreq: 750,
        q: 2.2,
        volume: 0.095
      });
      this.playBody({
        startFreq: this.jitter(290 + tierIndex * 25),
        endFreq: 95,
        duration: 0.07,
        type: 'triangle',
        volume: 0.075,
        distort: true
      });
    } else if (towerType === 'tinsel') {
      // Gritty high-voltage electrical arc CRACK-ZAP + crisp thunder snap
      this.playNoise({
        duration: 0.16 + tierIndex * 0.04,
        filterType: 'bandpass',
        startFreq: this.jitter(3600 - tierIndex * 450),
        endFreq: 680,
        q: 2.4,
        volume: 0.11 + tierIndex * 0.02,
        distort: true
      });
      this.playNoise({
        duration: 0.08,
        filterType: 'highpass',
        startFreq: 2400,
        endFreq: 1200,
        q: 1.2,
        volume: 0.075,
        delay: 0.035,
        distort: true
      });
      // Deep thunder undertone on Tier 2 & 3
      if (tierIndex >= 1) {
        this.playBody({
          startFreq: this.jitter(115),
          endFreq: 38,
          duration: 0.22,
          type: 'sine',
          volume: 0.11,
          distort: true
        });
      }
    } else if (towerType === 'snowglobe') {
      // Biting icy winter wind gust + subtle crystalline glass chime
      this.playNoise({
        duration: 0.34,
        filterType: 'bandpass',
        startFreq: this.jitter(1900),
        endFreq: 520,
        q: 3.2,
        volume: 0.09,
        attack: 0.04
      });
      this.playBody({
        startFreq: this.jitter(1480),
        endFreq: 1420,
        duration: 0.24,
        type: 'sine',
        volume: 0.032
      });
    } else if (towerType === 'nutcracker') {
      // Dirty black-powder artillery cannon BOOM + roaring coal smoke tail
      this.playBody({
        startFreq: this.jitter(125 - tierIndex * 10),
        endFreq: 28,
        duration: 0.34 + tierIndex * 0.05,
        type: 'sine',
        volume: 0.22,
        distort: true
      });
      this.playNoise({
        duration: 0.36 + tierIndex * 0.06,
        filterType: 'lowpass',
        startFreq: this.jitter(1650),
        endFreq: 140,
        q: 0.9,
        volume: 0.18,
        distort: true
      });
    }
  }

  /* ============================================================
     IMPACT & FRACTURE SOUNDS
     ============================================================ */
  playImpact(style) {
    if (style === 'snowball') {
      // Heavy wet snowpack CRUMP + brittle ice crunch
      this.playNoise({
        duration: 0.18,
        filterType: 'bandpass',
        startFreq: this.jitter(1100),
        endFreq: 220,
        q: 1.1,
        volume: 0.1
      });
      this.playBody({
        startFreq: 95,
        endFreq: 38,
        duration: 0.11,
        type: 'sine',
        volume: 0.09
      });
    } else if (style === 'nutcracker') {
      // Earthen crater blast rumble + gritty debris crackle
      this.playBody({
        startFreq: this.jitter(95),
        endFreq: 26,
        duration: 0.32,
        type: 'sine',
        volume: 0.18,
        distort: true
      });
      this.playNoise({
        duration: 0.3,
        filterType: 'lowpass',
        startFreq: 1100,
        endFreq: 120,
        q: 0.8,
        volume: 0.14,
        distort: true
      });
    }
  }

  playSplit() {
    // Heavy rock CRACK + tumbling coal gravel
    this.playBody({
      startFreq: 130,
      endFreq: 36,
      duration: 0.24,
      type: 'triangle',
      volume: 0.16,
      distort: true
    });
    this.playNoise({
      duration: 0.26,
      filterType: 'bandpass',
      startFreq: 1800,
      endFreq: 320,
      q: 1.6,
      volume: 0.14,
      distort: true
    });
  }

  /* ============================================================
     UI, BUILD, KILL & WAVE SOUNDS
     ============================================================ */
  playBuild() {
    // Heavy timber thud + metallic wrench clink
    this.playBody({ startFreq: 165, endFreq: 68, duration: 0.12, type: 'triangle', volume: 0.14, distort: true });
    this.playNoise({ duration: 0.09, filterType: 'bandpass', startFreq: 1400, endFreq: 480, q: 1.8, volume: 0.08 });
  }

  playUpgrade() {
    // Anvil hammer strike + warm brassy chime chord
    this.playNoise({ duration: 0.1, filterType: 'bandpass', startFreq: 2600, endFreq: 900, q: 2.5, volume: 0.08 });
    [392, 493.88, 587.33].forEach((freq, i) => {
      this.playBody({
        startFreq: freq,
        endFreq: freq * 0.995,
        duration: 0.32,
        type: 'triangle',
        volume: 0.065,
        delay: i * 0.06
      });
    });
  }

  playSell() {
    // Metallic coin clink
    this.playNoise({ duration: 0.06, filterType: 'highpass', startFreq: 3200, endFreq: 2200, volume: 0.05 });
    this.playBody({ startFreq: 1280, endFreq: 1120, duration: 0.12, type: 'sine', volume: 0.05 });
  }

  playKill() {
    // Subtle gritty crunch/poof
    this.playNoise({
      duration: 0.11,
      filterType: 'bandpass',
      startFreq: this.jitter(1350),
      endFreq: 380,
      q: 1.5,
      volume: 0.065
    });
  }

  playWaveStart(isBoss = false) {
    if (isBoss) {
      // Terrifying guttural Krampus roar + rattling heavy iron chains!
      this.playBody({
        startFreq: 96,
        endFreq: 42,
        duration: 0.85,
        type: 'sawtooth',
        volume: 0.16,
        distort: true
      });
      this.playNoise({
        duration: 0.9,
        filterType: 'bandpass',
        startFreq: 480,
        endFreq: 140,
        q: 2.2,
        volume: 0.18,
        attack: 0.06,
        distort: true
      });
      // Rattling iron chain clanks
      for (let i = 0; i < 4; i++) {
        this.playNoise({
          duration: 0.09,
          filterType: 'bandpass',
          startFreq: 2800 + i * 250,
          endFreq: 1400,
          q: 3.5,
          volume: 0.075,
          delay: 0.14 + i * 0.13
        });
      }
    } else {
      // Deep haunting Alpine war-horn
      this.playBody({
        startFreq: 164,
        endFreq: 156,
        duration: 0.55,
        type: 'sawtooth',
        volume: 0.085,
        distort: true
      });
      this.playNoise({
        duration: 0.5,
        filterType: 'bandpass',
        startFreq: 640,
        endFreq: 420,
        q: 4.5,
        volume: 0.075,
        attack: 0.08
      });
    }
  }

  playWorkshopHit() {
    // Heavy wooden door slam / breach thud
    this.playBody({ startFreq: 115, endFreq: 32, duration: 0.28, type: 'sine', volume: 0.2, distort: true });
    this.playNoise({ duration: 0.22, filterType: 'lowpass', startFreq: 720, endFreq: 130, volume: 0.15, distort: true });
  }
}
