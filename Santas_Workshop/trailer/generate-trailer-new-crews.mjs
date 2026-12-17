import http from 'http';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { once } from 'events';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

/**
 * Santa's Workshop "New Crews" trailer: the snowman mortars, elf ballistas and twin deck guns
 *
 *   node trailer/generate-trailer-new-crews.mjs                 full 1080p60 render
 *   PREVIEW=3.2,17,40 node trailer/generate-trailer-new-crews.mjs   still frames only (fast)
 *
 * Same film engine as the v1.3 trailer: cuts land on the beat, and every sound the simulation
 * triggers is logged with its frame time, then replayed through the real SoundManager.
 * All reviewers are fictional characters.
 */
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_DIR, 'dist');
const rootRequire = createRequire(path.resolve(PROJECT_DIR, '..', 'package.json'));
const localRequire = createRequire(path.join(__dirname, 'package.json'));
const puppeteer = rootRequire('puppeteer');
const ffmpegPath = localRequire('ffmpeg-static');

const FPS = 60;
const BAR = (60 / 140) * 4; // Every cut lands on a bar (or half bar) of the 140 BPM score
const TOTAL_BARS = 43;
const TOTAL_FRAMES = Math.round((TOTAL_BARS * BAR + 0.6) * FPS);
const TOTAL_DURATION = TOTAL_FRAMES / FPS;
const PREVIEW = (process.env.PREVIEW || '').split(',').filter(Boolean).map(Number);
const PREVIEW_DIR = process.env.PREVIEW_DIR || path.join(os.tmpdir(), 'santas-trailer-new-crews');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2'
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      let filePath = path.join(rootDir, urlPath === '/' ? 'index.html' : urlPath);
      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        filePath = path.join(rootDir, 'index.html');
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'application/octet-stream' });
      fs.createReadStream(filePath).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, url: `http://127.0.0.1:${port}/` });
    });
  });
}

// ============================================================
// SOUND: score + replayed game effects -> 48 kHz stereo WAV
// ============================================================
async function renderSoundtrackWav({ totalDuration, events, stem }) {
  const sampleRate = 48000;
  const totalSamples = Math.ceil(sampleRate * totalDuration);
  const audioCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

  // Master bus: Warm soft-clip saturator -> hard festival limiter/compressor
  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.95, 0);

  const saturator = audioCtx.createWaveShaper();
  const satCurve = new Float32Array(512);
  for (let i = 0; i < 512; i++) {
    const x = (i * 2) / 512 - 1;
    satCurve[i] = Math.tanh(x * 1.85);
  }
  saturator.curve = satCurve;
  saturator.oversample = '2x';

  const compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-9, 0);
  compressor.knee.setValueAtTime(8, 0);
  compressor.ratio.setValueAtTime(6.5, 0);
  compressor.attack.setValueAtTime(0.002, 0);
  compressor.release.setValueAtTime(0.095, 0);

  masterGain.connect(saturator);
  saturator.connect(compressor);
  compressor.connect(audioCtx.destination);

  // Sidechain-pumped bus (harder, punchier festival pump!)
  const sidechainBus = audioCtx.createGain();
  sidechainBus.gain.setValueAtTime(1.0, 0);
  sidechainBus.connect(masterGain);

  function duckSidechain(time, depth = 0.16, release = 0.15) {
    sidechainBus.gain.cancelScheduledValues(time);
    sidechainBus.gain.setValueAtTime(1.0, Math.max(0, time - 0.002));
    sidechainBus.gain.linearRampToValueAtTime(depth, time + 0.005);
    sidechainBus.gain.exponentialRampToValueAtTime(1.0, time + release);
  }

  // Arena Shimmer Reverb Bus
  const reverbLen = Math.floor(sampleRate * 1.45);
  const reverbBuf = audioCtx.createBuffer(2, reverbLen, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = reverbBuf.getChannelData(ch);
    for (let i = 0; i < reverbLen; i++) {
      const decay = Math.pow(1 - i / reverbLen, 2.5);
      data[i] = (Math.random() * 2 - 1) * decay * 0.45;
    }
  }
  const convolver = audioCtx.createConvolver();
  convolver.buffer = reverbBuf;
  const reverbSend = audioCtx.createGain();
  reverbSend.gain.setValueAtTime(0.26, 0);
  reverbSend.connect(convolver);
  convolver.connect(sidechainBus);

  // Shared white noise buffer
  const noiseLen = sampleRate * 2;
  const noiseBuf = audioCtx.createBuffer(1, noiseLen, sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;

  // Gritty bass saturator
  const bassDrive = audioCtx.createWaveShaper();
  const bdCurve = new Float32Array(256);
  for (let i = 0; i < 256; i++) {
    const x = (i * 2) / 256 - 1;
    bdCurve[i] = Math.tanh(x * 3.4);
  }
  bassDrive.curve = bdCurve;
  bassDrive.connect(sidechainBus);

  function playCarillonBell(time, freq, dur, vol, bright = false) {
    const partials = [
      [1.0, 1.0, 1.0],
      [2.0, 0.52, 0.55],
      [3.0, 0.22, 0.30]
    ];
    for (const [ratio, rg, df] of partials) {
      const osc = audioCtx.createOscillator();
      osc.type = bright && ratio === 1.0 ? 'sawtooth' : 'sine';
      osc.frequency.setValueAtTime(freq * ratio, time);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * rg, time + 0.003);
      g.gain.exponentialRampToValueAtTime(0.0002, time + dur * df);
      osc.connect(g);
      g.connect(masterGain);
      g.connect(reverbSend);
      osc.start(time);
      osc.stop(time + dur * df + 0.03);
    }
  }

  // Aggressive driven electro-house bass (sub + gritty resonant saw!)
  function playAggressiveBass(time, freq, dur, vol = 0.44, grit = 1.0) {
    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, time);
    const subG = audioCtx.createGain();
    subG.gain.setValueAtTime(0.0001, time);
    subG.gain.linearRampToValueAtTime(vol * 0.95, time + 0.005);
    subG.gain.exponentialRampToValueAtTime(0.0004, time + dur);
    sub.connect(subG);
    subG.connect(sidechainBus);
    sub.start(time);
    sub.stop(time + dur + 0.02);

    for (const det of [-10, 0, 10]) {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(det, time);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2400 * grit, time);
      lp.frequency.exponentialRampToValueAtTime(340, time + dur * 0.88);
      lp.Q.setValueAtTime(2.6, time);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * 0.34, time + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0004, time + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(bassDrive);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }
  }

  // Screaming stacked supersaw lead (5 detuned voices!)
  function playScreamingLead(time, freq, dur, vol = 0.17) {
    for (const det of [-14, -6, 0, 6, 14]) {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(det, time);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(6200, time);
      lp.frequency.exponentialRampToValueAtTime(2200, time + dur);
      lp.Q.setValueAtTime(1.5, time);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * 0.32, time + 0.006);
      g.gain.setValueAtTime(vol * 0.28, time + dur * 0.68);
      g.gain.exponentialRampToValueAtTime(0.0003, time + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(sidechainBus);
      g.connect(reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }
  }

  // Crisp 16th-note hyper-arp pluck for high-energy adrenaline!
  function playArpPluck(time, freq, dur, vol = 0.11) {
    const osc = audioCtx.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(freq, time);
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.min(5500, freq * 2.5), time);
    bp.Q.setValueAtTime(1.6, time);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0003, time + dur);
    osc.connect(bp);
    bp.connect(g);
    g.connect(sidechainBus);
    g.connect(reverbSend);
    osc.start(time);
    osc.stop(time + dur + 0.02);
  }

  // Massive cinematic brass / horn power-chord stab!
  function playBrassStab(time, freqs, dur, vol = 0.095) {
    for (const freq of freqs) {
      for (const det of [-14, 14]) {
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(det, time);
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(520, time);
        filt.frequency.exponentialRampToValueAtTime(3800, time + 0.07);
        filt.frequency.exponentialRampToValueAtTime(1400, time + dur);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(vol, time + 0.015);
        g.gain.setValueAtTime(vol * 0.82, time + dur * 0.6);
        g.gain.exponentialRampToValueAtTime(0.0002, time + dur);
        osc.connect(filt);
        filt.connect(g);
        g.connect(sidechainBus);
        g.connect(reverbSend);
        osc.start(time);
        osc.stop(time + dur + 0.04);
      }
    }
  }

  function playSupersawPad(time, freqs, dur, vol, bright = 2400) {
    for (const freq of freqs) {
      for (const det of [-13, 13]) {
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(det, time);
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(bright * 0.55, time);
        filt.frequency.linearRampToValueAtTime(bright, time + Math.min(0.18, dur * 0.3));
        filt.frequency.linearRampToValueAtTime(bright * 0.78, time + dur);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(vol, time + 0.03);
        g.gain.setValueAtTime(vol * 0.85, time + dur * 0.72);
        g.gain.exponentialRampToValueAtTime(0.0002, time + dur);
        osc.connect(filt);
        filt.connect(g);
        g.connect(sidechainBus);
        g.connect(reverbSend);
        osc.start(time);
        osc.stop(time + dur + 0.04);
      }
    }
  }

  // Harder-hitting Big-Room Festival Kick
  function playFestivalKick(time, vol = 0.86, duck = true) {
    if (duck) duckSidechain(time, 0.16, 0.15);
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(195, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.095);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0004, time + 0.25);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.27);

    // Punchy beater click
    const click = audioCtx.createBufferSource();
    click.buffer = noiseBuf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3800, time);
    const cg = audioCtx.createGain();
    cg.gain.setValueAtTime(vol * 0.42, time);
    cg.gain.exponentialRampToValueAtTime(0.0004, time + 0.016);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    click.start(time, 0.1, 0.022);
  }

  // Pitchable snare/clap for escalating festival snare rolls!
  function playFestivalClap(time, vol = 0.48, isBuild = false, pitchMult = 1.0) {
    const offsets = isBuild ? [0] : [0, 0.010, 0.020];
    for (const off of offsets) {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime((isBuild ? 1900 : 1650) * pitchMult, time + off);
      bp.Q.setValueAtTime(1.15, time + off);
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, time + off);
      ng.gain.linearRampToValueAtTime(vol * (isBuild ? 0.85 : 0.68), time + off + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0004, time + off + (isBuild ? 0.12 : 0.21));
      src.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      ng.connect(reverbSend);
      src.start(time + off, Math.random() * 0.8, 0.24);
    }

    const body = audioCtx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(210 * pitchMult, time);
    body.frequency.exponentialRampToValueAtTime(135 * pitchMult, time + 0.055);
    const bg = audioCtx.createGain();
    bg.gain.setValueAtTime(vol * 0.56, time);
    bg.gain.exponentialRampToValueAtTime(0.0004, time + 0.085);
    body.connect(bg);
    bg.connect(masterGain);
    body.start(time);
    body.stop(time + 0.10);
  }

  function playHatOrSleigh(time, vol = 0.11, isSleigh = false) {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isSleigh ? 7400 : 10800, time);
    bp.Q.setValueAtTime(isSleigh ? 2.5 : 1.5, time);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0003, time + (isSleigh ? 0.11 : 0.045));
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(time, Math.random() * 1.1, isSleigh ? 0.13 : 0.055);
  }

  function playDropImpact(time, vol = 0.95) {
    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(130, time);
    sub.frequency.exponentialRampToValueAtTime(28, time + 0.95);
    const sg = audioCtx.createGain();
    sg.gain.setValueAtTime(vol, time);
    sg.gain.exponentialRampToValueAtTime(0.0003, time + 1.25);
    sub.connect(sg);
    sg.connect(masterGain);
    sub.start(time);
    sub.stop(time + 1.3);

    const crash = audioCtx.createBufferSource();
    crash.buffer = noiseBuf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2400, time);
    const cg = audioCtx.createGain();
    cg.gain.setValueAtTime(vol * 0.52, time);
    cg.gain.exponentialRampToValueAtTime(0.0003, time + 1.2);
    crash.connect(hp);
    hp.connect(cg);
    cg.connect(masterGain);
    cg.connect(reverbSend);
    crash.start(time, 0, 1.25);
  }

  function playRiser(time, dur = 3.2, vol = 0.34) {
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(146.83, time);
    osc.frequency.exponentialRampToValueAtTime(1479.98, time + dur);
    const filt = audioCtx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(380, time);
    filt.frequency.exponentialRampToValueAtTime(6400, time + dur);
    filt.Q.setValueAtTime(2.8, time);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.exponentialRampToValueAtTime(vol, time + dur - 0.03);
    g.gain.linearRampToValueAtTime(0.0001, time + dur);
    osc.connect(filt);
    filt.connect(g);
    g.connect(masterGain);
    g.connect(reverbSend);
    osc.start(time);
    osc.stop(time + dur + 0.03);

    const n = audioCtx.createBufferSource();
    n.buffer = noiseBuf;
    n.loop = true;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(500, time);
    bp.frequency.exponentialRampToValueAtTime(8200, time + dur);
    bp.Q.setValueAtTime(2.0, time);
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.0001, time);
    ng.gain.exponentialRampToValueAtTime(vol * 0.78, time + dur - 0.03);
    ng.gain.linearRampToValueAtTime(0.0001, time + dur);
    n.connect(bp);
    bp.connect(ng);
    ng.connect(masterGain);
    n.start(time);
    n.stop(time + dur + 0.03);
  }

  function playVinylStop(time) {
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(250, time);
    osc.frequency.exponentialRampToValueAtTime(28, time + 0.36);
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, time);
    lp.frequency.exponentialRampToValueAtTime(110, time + 0.36);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.42, time);
    g.gain.exponentialRampToValueAtTime(0.0004, time + 0.40);
    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.42);
  }

  // ================================================================
  // 140 BPM CAROL OF THE BELLS ELECTRO SCORE, CUT TO THE NEW CREWS STORYBOARD
  // ================================================================
  const BPM = 140;
  const BEAT = 60 / BPM;       // 0.42857s
  const EIGHTH = BEAT / 2;     // 0.21428s
  const SIXTEENTH = BEAT / 4;  // 0.10714s
  const BAR = BEAT * 4;        // 1.71428s

  const PROG = [
    { root: 73.42, chord: [146.83, 220.0, 293.66, 349.23], arp: [587.33, 698.46, 880.0, 1174.66] }, // Dm
    { root: 65.41, chord: [130.81, 196.0, 261.63, 329.63], arp: [523.25, 659.25, 783.99, 1046.5] }, // C
    { root: 58.27, chord: [116.54, 174.61, 233.08, 293.66], arp: [466.16, 587.33, 698.46, 932.33] }, // Bb
    { root: 55.00, chord: [110.0, 164.81, 220.0, 277.18], arp: [440.0, 554.37, 659.25, 880.0] }      // A
  ];
  const CAROL_LOW = [587.33, 523.25, 587.33, 440.0];
  const CAROL_MID = [698.46, 659.25, 698.46, 587.33];
  const CAROL_HIGH = [880.0, 783.99, 880.0, 698.46];
  const CAROL_PEAK = [1174.66, 1046.5, 880.0, 783.99];

  // Same storyboard clock as the picture: T(bar)
  const T = (b) => b * BAR;

  // 0-2: cozy music box (everything is fine)
  for (let i = 0; i < 16; i++) {
    playCarillonBell(0.05 + i * EIGHTH, [587.33, 739.99, 880, 739.99, 659.25, 783.99, 987.77, 783.99][i % 8], 1.3, 0.075, false);
  }
  playSupersawPad(0.05, [146.83, 220, 293.66, 369.99], BAR, 0.03, 900);
  playSupersawPad(T(1), [164.81, 246.94, 329.63], BAR, 0.03, 900);
  // 2-4: record stop, then the snowmen stomp in
  playVinylStop(T(2) - 0.12);
  for (let i = 0; i < 4; i++) {
    playFestivalKick(T(2) + i * BEAT * 2, 0.8, false);
    playBrassStab(T(2) + i * BEAT * 2, [73.42, 110, 146.83], BEAT * 1.6, 0.07);
  }
  for (let i = 0; i < 16; i++) playCarillonBell(T(2) + i * EIGHTH, CAROL_LOW[i % 4], 0.8, 0.06 + i * 0.002, false);

  // 4-6: snare-roll build into drop 1
  const build = (from, to, rollBars = 1) => {
    playRiser(T(from), T(to) - T(from) - BEAT, 0.34);
    for (let t = T(from); t < T(to - rollBars); t += BEAT) {
      playFestivalKick(t, 0.66, false);
      playFestivalClap(t, 0.32, true, 1.05);
    }
    let n = 0;
    for (let t = T(to - rollBars); t < T(to) - BEAT - 0.01; t += SIXTEENTH) playFestivalClap(t, 0.34 + n * 0.02, true, 1.1 + n++ * 0.07);
  };
  build(4, 6);
  for (let i = 0; i < 14; i++) playCarillonBell(T(4) + i * EIGHTH, CAROL_HIGH[i % 4], 0.4, 0.08, true);
  playDropImpact(T(6), 0.95);

  // Full groove
  const drop = (from, to, level) => {
    let s = 0;
    for (let t = T(from); t < T(to) - 0.01; t += EIGHTH, s++) {
      const barIdx = Math.floor(s / 8) % 4;
      const sub = s % 8;
      const prog = PROG[barIdx];
      if (sub % 2 === 0) playFestivalKick(t, 0.8 + level * 0.03, true);
      if (sub === 2 || sub === 6) playFestivalClap(t, 0.46 + level * 0.03, false);
      playHatOrSleigh(t, sub % 2 ? 0.13 : 0.06, sub % 2 === 1);
      playAggressiveBass(t, sub % 2 ? prog.root * 2 : prog.root, EIGHTH * 0.92, 0.4 + level * 0.025, 1 + level * 0.12);
      if (sub === 0 || (level > 1 && sub === 5)) playBrassStab(t, prog.chord, BEAT * 1.8, 0.08);
      const motif = level === 1 ? (barIdx > 1 ? CAROL_HIGH : CAROL_MID) : barIdx === 3 ? CAROL_PEAK : CAROL_HIGH;
      playScreamingLead(t, motif[sub % 4], EIGHTH * 0.94, 0.12 + level * 0.018);
      playCarillonBell(t, motif[sub % 4], 0.42, 0.08, true);
      if (level > 1) {
        playArpPluck(t, prog.arp[sub % 4], SIXTEENTH * 0.85, 0.09);
        playArpPluck(t + SIXTEENTH, prog.arp[(sub + 1) % 4], SIXTEENTH * 0.85, 0.09);
      }
    }
  };
  // Half-time bed under the review cards
  const bed = (from, to) => {
    let s = 0;
    for (let t = T(from); t < T(to) - 0.01; t += EIGHTH, s++) {
      const prog = PROG[Math.floor(s / 8) % 4];
      const sub = s % 8;
      if (sub === 0) {
        playSupersawPad(t, prog.chord, BAR * 0.96, 0.05, 1300);
        playFestivalKick(t, 0.5, true);
      }
      if (sub === 4) playFestivalClap(t, 0.32, false);
      playCarillonBell(t, CAROL_MID[sub % 4], 0.85, 0.08, false);
    }
  };

  drop(6, 10, 1);          // mortars
  playVinylStop(T(10) - 0.05);
  bed(10, 12);
  playDropImpact(T(12), 0.8);
  drop(12, 16, 2);         // ballistas
  playVinylStop(T(16) - 0.05);
  bed(16, 18);
  playDropImpact(T(18), 0.9);
  drop(18, 22, 2);         // twin guns
  playVinylStop(T(22) - 0.05);
  bed(22, 24);
  // Roll call: the beat stops dead for each portrait
  for (const b of [24, 25, 26]) {
    playVinylStop(T(b));
    playBrassStab(T(b) + 0.06, [146.83, 220, 293.66, 440], BEAT * 1.4, 0.08);
    playCarillonBell(T(b) + 0.06, 1174.66, 0.9, 0.1, false);
    playDropImpact(T(b + 0.5), 0.6);
    drop(b + 0.5, b + 1, 2);
  }
  // 27-28: something in the garage. Heartbeat, riser, held breath
  for (let i = 0; i < 2; i++) {
    playFestivalKick(T(27) + i * BEAT * 2, 0.72, false);
    playFestivalKick(T(27) + i * BEAT * 2 + SIXTEENTH * 1.6, 0.42, false);
  }
  playRiser(T(27.1), T(27.84) - T(27.1), 0.34);
  playDropImpact(T(28), 1);
  // 28-33: the Nutcrawler, with holes where the freeze frames sit
  drop(28, 29.5, 2);
  drop(30, 30.5, 2);
  drop(31, 31.5, 2);
  drop(32, 33, 2);
  for (const b of [29.5, 30.5, 31.5]) {
    playVinylStop(T(b));
    playBrassStab(T(b) + 0.06, [146.83, 220, 293.66, 440], BEAT * 1.4, 0.08);
    playCarillonBell(T(b) + 0.06, 1174.66, 0.9, 0.1, false);
    playDropImpact(T(b + 0.5), 0.6);
  }
  build(33, 34, 0.75);
  playDropImpact(T(34), 1);
  drop(34, 38, 3);
  // 32-34: silence for the fruitcake
  playVinylStop(T(38));
  [587.33, 523.25, 587.33, 440, 587.33, 523.25, 587.33, 698.46].forEach((f, i) => playCarillonBell(T(38.35) + i * BEAT * 0.8, f, 0.9, 0.08, false));
  playRiser(T(39.2), T(39.9) - T(39.2), 0.3);
  // 34-37: D-major finish
  playDropImpact(T(40), 0.95);
  playBrassStab(T(40), [146.83, 185, 220, 293.66, 369.99], BAR * 2.6, 0.09);
  for (let i = 0; i < 10; i++) {
    const t = T(40) + i * BEAT;
    playFestivalKick(t, 0.76, true);
    if (i % 2) playFestivalClap(t, 0.46, false);
    playAggressiveBass(t, i % 4 === 3 ? 55 : 73.42, BEAT * 0.9, 0.38, 1.1);
  }
  [587.33, 739.99, 880, 1174.66, 1479.98, 1174.66, 880, 1174.66].forEach((f, i) => {
    playCarillonBell(T(40) + i * EIGHTH, f, 1.8, 0.1, false);
    playScreamingLead(T(40) + i * EIGHTH, f, 0.2, 0.12);
  });
  playCarillonBell(T(42.5), 587.33, 2, 0.12, false);
  playCarillonBell(T(42.5), 1174.66, 2, 0.09, false);

  /* ---- The game's own sound effects, replayed at their exact frame times ---- */
  const sfxBus = audioCtx.createGain();
  sfxBus.gain.value = 3.4;
  const sfxComp = audioCtx.createDynamicsCompressor();
  sfxComp.threshold.value = -16;
  sfxComp.ratio.value = 5;
  sfxBus.connect(sfxComp);
  sfxComp.connect(audioCtx.destination);
  // Pull combat noise down while a review card or the bank is on screen
  for (const [from, to] of [[10, 12], [16, 18], [22, 24], [38, 43]]) {
    sfxBus.gain.setTargetAtTime(0.9, T(from), 0.05);
    sfxBus.gain.setTargetAtTime(3.4, T(to), 0.03);
  }
  // Duck the score a touch under the tower scenes so the guns read
  masterGain.gain.setValueAtTime(0.95, 0);
  masterGain.gain.setTargetAtTime(0.8, T(6), 0.05);
  masterGain.gain.setTargetAtTime(0.95, T(34), 0.1);

  // Sleigh bombs are mixed for a solo moment in the game; sit them under the rest here
  const sleighBus = audioCtx.createGain();
  sleighBus.gain.value = 0.16;
  sleighBus.connect(sfxBus);
  let output = sfxBus;
  const ctxProxy = new Proxy(audioCtx, {
    get(target, key) {
      if (key === 'state') return 'running';
      if (key === 'destination') return output;
      const v = target[key];
      return typeof v === 'function' ? v.bind(target) : v;
    }
  });
  const sfx = new window.__game.sound.constructor();
  sfx.ctx = ctxProxy;
  sfx.buildBuffers();
  // The effects are written to be fired "now", so pause the offline render at each event
  // and trigger them there instead of scheduling them ahead of time.
  const QUANTUM = 128 / sampleRate;
  const slots = new Map();
  const lastPlayed = {};
  let played = 0;
  for (const [t, method, args] of [...events].sort((a, b) => a[0] - b[0])) {
    if (method !== 'updateEngine') {
      // Thin out machine-gun repeats of the same sound
      const key = method + (args[0] ?? '');
      if (t - (lastPlayed[key] ?? -9) < 0.06) continue;
      lastPlayed[key] = t;
      played++;
    }
    const slot = Math.max(1, Math.round(t / QUANTUM));
    if (!slots.has(slot)) slots.set(slot, []);
    slots.get(slot).push([method, args]);
  }
  for (const [slot, calls] of slots) {
    const at = slot * QUANTUM;
    if (at >= totalDuration - 0.02) continue;
    audioCtx.suspend(at).then(() => {
      for (const [method, args] of calls) {
        output = method === 'playSleighImpact' ? sleighBus : sfxBus;
        sfx[method](...args);
      }
      audioCtx.resume();
    });
  }
  console.log(`${played} game sound effects mixed`);

  // STEM=music|sfx previews one side of the mix on its own
  if (stem === 'music') sfxComp.disconnect();
  if (stem === 'sfx') compressor.disconnect();

  masterGain.gain.setValueAtTime(0.9, totalDuration - 1.3);
  masterGain.gain.linearRampToValueAtTime(0.0001, totalDuration - 0.05);

  const rendered = await audioCtx.startRendering();

  // Encode stereo 16-bit PCM WAV
  const numChannels = 2;
  const length = rendered.length;
  const dataBytes = length * numChannels * 2;
  const wavBuf = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(wavBuf);

  const writeStr = (off, s) => { for (let i = 0; i < s.length; i++) view.setUint8(off + i, s.charCodeAt(i)); };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataBytes, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataBytes, true);

  const left = rendered.getChannelData(0);
  const right = rendered.getChannelData(1);
  // Normalize in float first: the bus compressors can push well past full scale
  let peak = 0;
  for (let i = 0; i < length; i++) peak = Math.max(peak, Math.abs(left[i]), Math.abs(right[i]));
  const norm = 0.92 / (peak || 1);
  console.log(`mix peak ${peak.toFixed(2)}`);
  for (let i = 0; i < length; i++) {
    left[i] *= norm;
    right[i] *= norm;
  }
  let pos = 44;
  for (let i = 0; i < length; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(pos, l < 0 ? l * 0x8000 : l * 0x7fff, true);
    pos += 2;
    view.setInt16(pos, r < 0 ? r * 0x8000 : r * 0x7fff, true);
    pos += 2;
  }

  const bytes = new Uint8Array(wavBuf);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

// ============================================================
// PICTURE
// ============================================================
async function renderFrames({ fps, totalFrames, preview, BAR }) {
  const W = 1280; // Design space. The canvas itself is 1920x1080.
  const H = 720;
  const OUT_W = 1920;
  const OUT_H = 1080;
  const DT = 1 / fps;
  const T = (b) => b * BAR;

  const game = window.__game;
  await Promise.all(['900 40px "Cinzel Decorative"', '900 20px Nunito', '800 20px Nunito', '700 20px Nunito'].map((f) => document.fonts.load(f)));
  await document.fonts.ready;
  game.clearAttractMode();
  window.requestAnimationFrame = () => 0;
  // Everything before this ran in real time; start the film from a known state
  game.elapsedTime = 0;
  game.world.garageOpen = false;
  game.world.garageDoor.rotation.x = 0;

  let simDt = DT;
  game.clock.getDelta = () => simDt;
  for (const el of document.querySelectorAll('body *')) {
    if (el !== game.canvas && !el.contains(game.canvas)) el.style.display = 'none';
  }
  game.applyQualityMode(false, false);
  game.perfLowFrames = -999999;
  game.perfDegraded = false;
  game.renderer.setPixelRatio(1);
  game.renderer.setSize(OUT_W, OUT_H, false);
  game.camera.aspect = W / H;
  game.controls.enabled = false;
  game.controls.update = () => {};
  game.started = true;
  game.gold = 99999;
  game.ui.showVictory = game.ui.showGameOver = game.ui.showPowerupDraft = () => {};
  game.ui.spawnFloatingText = () => {};
  // The game's muzzle flashes are sized for a far-off camera; shrink them for close-ups
  const flash = game.effects.spawnMuzzleFlash.bind(game.effects);
  game.effects.spawnMuzzleFlash = (pos, color, size) => flash(pos, color, (size ?? 0.55) * (now >= T(34) ? 1 : now > T(18) && now < T(26) ? 0.28 : 0.5));
  game.checkWaveCompletion = () => {};
  game.waveManager.update = () => {};
  game.spawnWorldPopup = (pos, text, color) => {
    if (popups.length && now - popups.at(-1).born < 0.4) return;
    if (/BONK|JINGLE|DELIVERY|WAY|MELT/.test(text)) popups.push({ pos: pos.clone(), text, color, born: now });
  };
  const V = (x, y, z) => new game.camera.position.constructor(x, y, z);

  // Log every sound the simulation asks for, instead of playing it
  const events = [];
  let now = 0;
  let recording = false;
  for (const name of Object.getOwnPropertyNames(Object.getPrototypeOf(game.sound))) {
    if (/^play(Shoot|Impact|Build|Upgrade|Kill|SleighImpact|Nut|Skid|Susp|Bonk|Elf|Split|WaveStart)/.test(name)) {
      game.sound[name] = (...args) => recording && events.push([now, name, args]);
    }
  }
  game.sound.updateEngine = () => {};

  // Trees that stand between the low cameras and the road
  game.scene.traverse((o) => {
    if (!o.isInstancedMesh) return;
    const isTrunk = o.geometry.type === 'CylinderGeometry' && o.geometry.parameters.radiusTop === 0.18;
    if (!isTrunk && o.geometry.type !== 'ConeGeometry') return;
    const m = o.matrix.clone();
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m);
      const [x, z] = [m.elements[12], m.elements[14]];
      if (z > 9 && x > -19 && x < 16) {
        m.makeScale(0, 0, 0);
        o.setMatrixAt(i, m);
      }
    }
    o.instanceMatrix.needsUpdate = true;
  });

  /* ---------- Stage helpers ---------- */
  const pads = new Map(game.padMeshes.map((m) => [m.userData.padId, m.userData.padData]));
  function tower(padId, type, tier = 0, oc = 0) {
    if (!game.padOccupied.get(padId)) game.tryBuildTower(type, pads.get(padId));
    const tw = game.padOccupied.get(padId);
    for (let i = 0; i < 12 && (tw.tierIndex < tier || (oc && tw.overclockLevel < oc && tw.canOverclock)); i++) {
      game.gold = 99999;
      game.inspectedTower = tw;
      game.upgradeInspectedTower();
    }
    game.clearInspection();
    game.hideRangeRing();
    return tw;
  }

  // Enemy class comes from a throwaway wave spawn
  game.waveManager.constructor.prototype.update.call(game.waveManager, 0, () => {});
  let EnemyClass = null;
  {
    const push = game.enemies.push;
    game.enemies.push = function (e) { EnemyClass = e.constructor; return push.call(this, e); };
    const realRandom = Math.random;
    game.updateAttractMode(0);
    if (!EnemyClass) for (let i = 0; i < 4000 && !EnemyClass; i++) game.updateAttractMode(0.05);
    Math.random = realRandom;
    delete game.enemies.push;
    game.nutcrawler.cancel();
    game.enemies.length = 0;
    game.effects.clear();
  }

  const route = game.world.constructor && (() => {
    const pts = window.__route;
    let total = 0;
    const segs = pts.slice(1).map((p, i) => {
      const len = Math.hypot(p.x - pts[i].x, p.z - pts[i].z);
      total += len;
      return { a: pts[i], b: p, len, start: total - len, i: i + 1 };
    });
    return { segs, total };
  })();
  /** Put an enemy on the road, `s` units from the portal */
  function enemyAt(type, s, { hp = 1, speed = 1, lane = null } = {}) {
    const e = new EnemyClass(type, { hp, speed, reward: 1 }, game.scene);
    const seg = route.segs.find((q) => s < q.start + q.len) || route.segs.at(-1);
    const u = (s - seg.start) / seg.len;
    e.position.x = seg.a.x + (seg.b.x - seg.a.x) * u;
    e.position.z = seg.a.z + (seg.b.z - seg.a.z) * u;
    e.waypointIndex = seg.i;
    e.pathProgress = s;
    if (lane !== null) e.laneOffset = lane;
    e.meshRoot.rotation.y = Math.atan2(seg.b.x - seg.a.x, seg.b.z - seg.a.z);
    e.currentLateral.set((-(seg.b.z - seg.a.z) / seg.len) * e.laneOffset, ((seg.b.x - seg.a.x) / seg.len) * e.laneOffset);
    e.group.position.set(e.position.x + e.currentLateral.x, 0.1, e.position.z + e.currentLateral.y);
    game.enemies.push(e);
    return e;
  }
  const horde = (types, from, gap, opt) => types.forEach((t, i) => enemyAt(t, from + i * gap, opt));
  function clearStage({ towers = false } = {}) {
    game.enemies.length = 0;
    game.effects.clear();
    if (towers) {
      for (const tw of game.towers) game.scene.remove(tw.group);
      game.towers.length = 0;
      game.padOccupied.clear();
    }
  }
  function strike(x, z) {
    game.sleighLevel = 3;
    game.sleighCooldown = 0;
    game.waveManager.waveNumber = 6;
    game.castSleighStrike(V(x, 0, z));
  }
  const nutTiers = window.__nutTiers;

  /* ---------- Cameras ---------- */
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const lerp = (a, b, u) => a + (b - a) * u;
  const ease = (u) => { u = clamp01(u); return u * u * (3 - 2 * u); };
  const outCubic = (u) => 1 - Math.pow(1 - clamp01(u), 3);
  let shakeAmt = 0;
  function look(p, l, fov = 45) {
    const s = shakeAmt;
    game.camera.fov = fov;
    game.camera.position.set(p[0] + Math.sin(now * 83) * s, p[1] + Math.cos(now * 97) * s * 0.7, p[2] + Math.sin(now * 71) * s * 0.6);
    game.camera.lookAt(l[0], l[1], l[2]);
    game.camera.updateProjectionMatrix();
  }
  const pan = (p0, p1, l0, l1, f0 = 45, f1 = f0) => (u) => {
    u = ease(u);
    look(p0.map((v, i) => lerp(v, p1[i], u)), l0.map((v, i) => lerp(v, l1[i], u)), lerp(f0, f1, u));
  };
  // Smoothed follow rig for the jeep: offsets are in "direction of travel" space
  const rig = { x: 0, z: 0, yaw: 0, y: 0, ready: false };
  const chase = (side, up, back, fov = 50, aim = 1.3, ahead = 0) => (u, first) => {
    const n = game.nutcrawler;
    const dir = n.heading;
    if (first || !rig.ready) Object.assign(rig, { x: n.pos.x, z: n.pos.z, yaw: dir, y: n.air, ready: true });
    const k = 1 - Math.exp(-simDt * 9);
    rig.x += (n.pos.x - rig.x) * (1 - Math.exp(-simDt * 16));
    rig.z += (n.pos.z - rig.z) * (1 - Math.exp(-simDt * 16));
    rig.y += (n.air - rig.y) * k;
    let d = dir - rig.yaw;
    while (d > Math.PI) d -= Math.PI * 2;
    while (d < -Math.PI) d += Math.PI * 2;
    rig.yaw += d * (1 - Math.exp(-simDt * 4.5));
    const f = [Math.sin(rig.yaw), Math.cos(rig.yaw)];
    const r = [f[1], -f[0]];
    look(
      [rig.x + r[0] * side - f[0] * back, up + rig.y * 0.4, rig.z + r[1] * side - f[1] * back],
      [rig.x + f[0] * ahead, aim + rig.y * 0.7, rig.z + f[1] * ahead],
      fov
    );
  };
  // Trackside camera that whips around to follow the jeep
  const track = (p, fov) => () => {
    const n = game.nutcrawler.pos;
    look(p, [n.x, 1.4 + game.nutcrawler.air * 0.6, n.z], fov);
  };
  /* Tower-space cameras: x is the gunner's left/right, z is the way the gun points */
  const AIM = { 6: -Math.PI / 2, 0: 0, 1: Math.PI / 2 }; // toward the crossing
  const at = (pad, [x, y, z]) => {
    const { x: px, z: pz } = pads.get(pad);
    const s = Math.sin(AIM[pad]);
    const c = Math.cos(AIM[pad]);
    return [px + x * c + z * s, y + 0.3, pz - x * s + z * c];
  };
  const hero = (pad, p0, p1, l0, l1, f0, f1) => pan(at(pad, p0), at(pad, p1), at(pad, l0), at(pad, l1), f0, f1);
  const member = (pad, role) => game.padOccupied.get(pad).modelParts.crewRig.crew.find((n) => n.role === role);
  // Freeze-frame portrait: the star turns to the lens
  const portrait = (pad, role, from, turn, drop = 0.05, fov = 38) => {
    let l;
    let p;
    return (u, first) => {
      const n = member(pad, role);
      n.torso.rotation.y = turn;
      if (first) {
        n.head.updateWorldMatrix(true, false);
        l = n.head.getWorldPosition(V(0, 0, 0));
        const o = at(pad, [0, 0, 0]);
        const q = at(pad, from);
        p = [l.x + q[0] - o[0], l.y + from[1], l.z + q[2] - o[2]];
      }
      const z = 1 - 0.14 * outCubic(u);
      look([lerp(l.x, p[0], z), lerp(l.y, p[1], z), lerp(l.z, p[2], z)], [l.x, l.y - drop, l.z], fov);
    };
  };

  // Freeze-frame portrait of one Nutcrawler elf
  const jeepPortrait = (getElf, side, dist = 2.6, height = 0.35, turn = 0.55) => {
    let p, l;
    return (u, first) => {
      if (first) {
        const elf = getElf();
        const head = elf.head;
        // Pose for the photo: star turns to the lens, everyone else aims somewhere else
        for (const g of crew().gunners) g.elf.root.rotation.y = g.elf === elf ? side - turn * Math.sign(side) : side + Math.PI * 0.9;
        head.updateWorldMatrix(true, false);
        l = head.getWorldPosition(V(0, 0, 0));
        const yaw = game.nutcrawler.yaw + side;
        p = [l.x + Math.sin(yaw) * dist, l.y + height, l.z + Math.cos(yaw) * dist];
      }
      const z = 1 - 0.14 * outCubic(u);
      look([lerp(l.x, p[0], z), lerp(l.y, p[1], z), lerp(l.z, p[2], z)], [l.x, l.y - 0.12, l.z], 40);
    };
  };

  const crew = () => game.nutcrawler.model;

  // [startBar, endBar, camera, timeScale]
  const SHOTS = [
    // One lonely elf
    [0, 1.05, hero(0, [1.7, 1.9, 3.4], [1.3, 1.75, 2.9], [0, 0.85, 0], [0, 0.9, 0], 38, 35), 1],
    [1.05, 2, hero(0, [-1.6, 1.5, 1.9], [-1.2, 1.35, 1.8], [0, 0.95, 0.35], [0, 0.95, 0.45], 36, 32), 1],
    [2, 3.1, pan([-5.2, 1.0, 0.6], [-4.9, 1.1, 0.2], [-13.2, 2.5, 7.9], [-12.6, 2.4, 7.2], 46, 42), 1],
    [3.1, 4, hero(0, [0.9, 1.5, 2.5], [0.6, 1.4, 2.0], [0, 1.0, -0.2], [0, 1.0, -0.4], 38, 34), 0.5],
    [4, 6, pan([-24, 7, 15], [-6, 19, 21], [-12, 1, 4], [-2, 0, -1], 50, 46), 1],
    // Snowman mortars (pad 6, workshop behind)
    [6, 7, hero(6, [2.5, 1.9, 2.5], [2.0, 1.7, 2.4], [0, 0.8, 0], [0, 0.85, 0], 42, 39), 1],
    [7, 8, hero(6, [-2.3, 2.0, 2.6], [-2.7, 1.8, 2.1], [0, 0.9, 0], [0, 0.95, 0], 42, 39), 1],
    [8, 8.5, hero(6, [2.2, 1.5, 3.2], [1.9, 1.3, 3.0], [0, 0.8, 0], [0, 0.85, 0], 43, 41), 1],
    [8.5, 9.25, hero(6, [3.2, 2.2, -1.5], [2.5, 2.0, -2.3], [0.1, 0.75, -0.2], [0.1, 0.8, -0.2], 44, 41), 1],
    [9.25, 10, hero(6, [-1.9, 2.6, -3.4], [-1.4, 2.9, -3.0], [0, 1.0, 2.5], [0, 0.9, 3.0], 52, 50), 0.9],
    [10, 12, pan([-13, 7, 10], [-9, 8, 12], [-7, 1, 1], [-6, 1, 1], 44), 0.6],
    // Elf ballistas (pad 0, forest behind)
    [12, 13, hero(0, [2.1, 1.8, 2.4], [1.7, 1.6, 2.5], [0, 0.85, 0.2], [0, 0.9, 0.2], 42, 39), 1],
    [13, 14, hero(0, [-2.6, 1.9, 1.7], [-2.2, 1.8, 2.2], [0, 1.0, 0.1], [0, 1.0, 0.1], 42, 39), 1],
    [14, 15, hero(0, [3.0, 1.9, 1.8], [2.6, 1.6, 2.3], [0, 0.85, 0.2], [0, 0.9, 0.2], 44, 41), 1],
    [15, 16, hero(0, [-2.3, 1.6, -2.4], [-1.7, 1.5, -2.8], [0, 1.6, 1.5], [0, 1.9, 2.0], 52, 50), 1],
    [16, 18, pan([1, 9, 9], [-2, 8, 11], [-5, 1.6, 0], [-5, 1.6, 0], 46), 0.6],
    // Twin deck guns (pad 1, portal behind)
    [18, 19, hero(1, [2.6, 1.9, 2.5], [2.1, 1.7, 2.7], [0, 0.95, 0.2], [0, 1.0, 0.2], 43, 40), 1],
    [19, 20, hero(1, [2.9, 1.8, -1.7], [2.5, 1.9, -2.2], [0, 1.1, 0.2], [0, 1.1, 0.3], 43, 40), 1],
    [20, 21, hero(1, [1.9, 1.7, 4.2], [1.5, 1.5, 3.9], [0, 1.1, 0.2], [0, 1.15, 0.2], 44, 41), 1],
    [21, 22, hero(1, [1.7, 2.5, -3.2], [1.2, 2.7, -3.4], [0, 1.2, 2.2], [0, 1.1, 2.6], 52, 50), 1],
    [22, 24, pan([-23, 5, 13], [-19, 5.5, 14.5], [-14, 1.4, 7], [-12, 1.4, 6], 46), 0.55],
    // Roll call
    [24, 24.5, portrait(6, 'loader', [2.3, 0.35, -1.5], 2.5, 0.1), 0],
    [24.5, 25, hero(6, [2.9, 2.0, -2.0], [2.6, 1.9, -2.2], [0.1, 1.1, -0.1], [0.1, 1.1, 0], 44, 42), 1],
    [25, 25.5, portrait(1, 'captain', [1.2, 0.3, -2.0], 2.6), 0],
    [25.5, 26, hero(1, [2.9, 1.8, 1.8], [2.6, 1.7, 2.1], [0, 1.1, 0], [0, 1.1, 0], 44, 42), 1],
    [26, 26.5, portrait(0, 'lookout', [0.9, 0.15, 1.9], 0.15), 0],
    [26.5, 27, hero(0, [2.7, 1.8, 2.3], [2.4, 1.6, 2.6], [0, 1.0, 0.1], [0, 1.0, 0.1], 44, 42), 1],
    // The Nutcrawler crew
    [27, 28, pan([13.4, 2.0, -2.2], [14.7, 1.5, -3.4], [20.6, 1.9, -4], [20.6, 1.8, -4], 44, 34), 1],
    [28, 28.75, pan([12.6, 0.8, -3.4], [10.6, 0.7, -2.8], [18.2, 1.9, -4], [14.5, 1.6, -4], 50, 56), 0.42],
    [28.75, 29.5, chase(3.9, 1.9, -5.0, 52, 1.35, -0.5), 1],
    [29.5, 30, jeepPortrait(() => crew().driver, 0.95, 2.4, 0.55), 0],
    [30, 30.5, chase(4.6, 2.5, 4.4, 54, 1.2, 1.5), 1],
    [30.5, 31, jeepPortrait(() => crew().gunners[0].elf, -0.8, 2.9), 0],
    [31, 31.5, chase(-5.6, 2.0, -1.0, 50, 1.4), 1],
    [31.5, 32, jeepPortrait(() => crew().gunners[1].elf, 1.35, 2.5, 0.5, 0.75), 0],
    [32, 32.4, chase(-3.6, 2.6, -5.8, 54, 1.2), 1],
    [32.4, 33, track([-14.6, 1.9, -11.4], 44), 1],
    [33, 34, pan([-5, 2.2, 13.5], [-5, 5.5, 16], [-5, 1.6, 0], [-5, 1.6, 0], 48, 46), 0.7],
    // Everything at once
    [34, 35, pan([-3.6, 1.7, -0.9], [-4.4, 1.9, -0.2], [-13.2, 2.7, 8.0], [-12.0, 2.6, 7.0], 42, 38), 1],
    [35, 36, pan([1.5, 5.5, 10.5], [3.0, 6.5, 11.5], [-4, 1.0, 0], [-3, 1.0, 0], 52, 50), 1],
    [36, 37, pan([-1.2, 3.5, 10.8], [-2.2, 3.0, 9.8], [-6.2, 1.1, 6.5], [-6.6, 1.2, 6.0], 48, 45), 1],
    [37, 38, pan([2, 8, 15], [3, 13, 20], [-4, 0.8, 0], [-3, 0.5, 0], 48), 0.8],
    [38, 40, pan([4.2, 4.2, 4.6], [3.6, 4.0, 4.4], [-1, 1.2, 0], [-1, 1.2, 0], 44, 40), 0.35],
    [40, 99, pan([4, 13, 22], [-4, 25, 25], [0, 0.5, 0], [-1, 0, -0.5], 46), 1]
  ];

  /* ---------- Choreography (bar, action) ---------- */
  // Put one tower alone on stage, already pointing at the crossing
  function star(pad, type, tier) {
    const tw = tower(pad, type, tier);
    tw.modelParts.turret.rotation.y = AIM[pad];
    tw.idleBaseYaw = AIM[pad];
    return tw;
  }
  const solo = (pad, type, tier, foes, from = 13, gap = 1.5, opt = {}) => () => {
    clearStage({ towers: tier === 0 });
    star(pad, type, tier);
    foes.forEach((f, i) => enemyAt(f, from + i * gap, { hp: 6, speed: 0.4, lane: i % 2 ? 0.5 : -0.5, ...opt }));
  };
  const MOB = ['evilSnowman', 'imp', 'gingerbread', 'imp'];
  const BATS = ['snowBat', 'snowBat', 'krampusCrow', 'snowBat', 'snowBat'];
  const frostLine = ['evilSnowman', 'wraith', 'evilSnowman', 'snowBat', 'evilSnowman'];
  const CUES = [
    [2, () => {
      clearStage();
      [['imp', 11.2, -0.75], ['krampus', 7.6, 0.1], ['imp', 10.4, 0.8], ['evilSnowman', 5.6, 0.9], ['evilSnowman', 4.6, -0.9], ['coalGolem', 3.0, 0]].forEach(([e, s, lane]) => enemyAt(e, s, { speed: 0.7, lane, hp: 3 }));
    }],
    [3.1, solo(0, 'candycane', 0, MOB, 14, 1.4)],
    [4, () => {
      clearStage({ towers: true });
      star(6, 'snowball', 0);
      star(0, 'candycane', 0);
      star(1, 'nutcracker', 0);
      horde(['imp', 'imp', 'gingerbread', 'evilSnowman', 'imp', 'wraith', 'coalGolem', 'imp', 'evilSnowman', 'imp'], 4, 2.3);
    }],
    [6, solo(6, 'snowball', 0, MOB)],
    [7, solo(6, 'snowball', 1, MOB)],
    [8, solo(6, 'snowball', 2, MOB)],
    [9.25, solo(6, 'snowball', 2, ['imp', 'evilSnowman', 'coalGolem', 'imp', 'gingerbread', 'evilSnowman'], 12, 1.3, { hp: 1.6 })],
    [10, () => horde([...frostLine, ...frostLine], 5, 1.5, { hp: 3 })],
    [12, solo(0, 'candycane', 0, MOB)],
    [13, solo(0, 'candycane', 1, MOB)],
    [14, solo(0, 'candycane', 2, MOB)],
    [15, solo(0, 'candycane', 2, BATS, 12, 1.5, { hp: 2 })],
    [16, () => horde(BATS, 8, 1.9, { hp: 4 })],
    [18, solo(1, 'nutcracker', 0, MOB, 15)],
    [19, solo(1, 'nutcracker', 1, MOB, 15)],
    [20, solo(1, 'nutcracker', 2, MOB, 14, 1.2)],
    [21, solo(1, 'nutcracker', 2, ['imp', 'evilSnowman', 'coalGolem', 'imp', 'gingerbread', 'evilSnowman'], 14, 1.3, { hp: 1.5 })],
    [22, () => {
      clearStage();
      star(6, 'snowball', 2);
      star(0, 'candycane', 2);
      horde(['krampus', 'imp', 'imp', 'evilSnowman', 'imp'], 2, 2.0, { hp: 3 });
    }],
    [23.5, () => { clearStage(); MOB.forEach((f, i) => enemyAt(f, 15 + i * 1.2, { hp: 30, speed: 0.15 })); }],
    [24.5, () => { member(6, 'loader').torso.rotation.y = 0; }],
    [25.5, () => { member(1, 'captain').torso.rotation.y = 0; }],
    [27.15, () => events.push([now, 'playBonk', []], [now + 0.3, 'playSuspensionThump', [0.9]])],
    [27.5, () => events.push([now, 'playSuspensionThump', [1.1]], [now + 0.22, 'playBonk', []])],
    [27.93, () => {
      clearStage();
      horde(['imp', 'imp', 'gingerbread', 'imp', 'coalGolem', 'imp', 'evilSnowman', 'imp', 'imp', 'gingerbread', 'evilSnowman', 'imp', 'imp', 'wraith', 'coalGolem', 'imp', 'imp', 'evilSnowman', 'imp'], 8, 3.9, { hp: 2, speed: 0.8 });
      game.nutcrawler.launch(nutTiers[2], 1);
    }],
    [33, () => { clearStage(); game.nutcrawler.cancel(); horde(MOB, 12, 1.6, { hp: 20, speed: 0.3 }); }],
    [33.95, () => {
      clearStage();
      // Every pad filled
      [[0, 'candycane'], [1, 'nutcracker'], [6, 'snowball'], [4, 'nutcracker'], [2, 'snowball'], [3, 'candycane'], [5, 'snowball'], [7, 'tinsel'], [8, 'candycane'], [9, 'cocoa'], [10, 'nutcracker'], [11, 'tinsel'], [12, 'cocoa'], [13, 'snowglobe']].forEach(([p, type]) => tower(p, type, 2, p === 1 || p === 6 || p === 0 ? 4 : 1));
      enemyAt('krampus', 7.5, { hp: 5, speed: 1.2 });
      enemyAt('krampus', 3, { hp: 5, speed: 1.2 });
      // Leave the crossing empty so the boss close-up is clear
      ['imp', 'evilSnowman', 'acolyte', 'krampusCrow', 'coalGolem', 'imp', 'evilSnowman', 'krampusCrow', 'gingerbread', 'imp', 'wraith', 'evilSnowman', 'snowBat', 'imp', 'coalGolem', 'evilSnowman', 'imp', 'wraith', 'evilSnowman', 'imp', 'gingerbread', 'imp', 'evilSnowman', 'coalGolem', 'imp', 'wraith'].forEach((type, i) => enemyAt(type, i < 12 ? 24 + i * 1.9 : 66 + (i - 12) * 1.8, { hp: 9 }));
      console.log(`mix note: ${game.towers.length} towers, ${game.towers.reduce((n, tw) => n + (tw.modelParts.crewRig?.crew?.length ?? (tw.modelParts.crewRig ? 1 : 0)), 0)} crew`);
    }],
    [34.9, () => horde(['imp', 'evilSnowman', 'gingerbread', 'snowBat', 'imp', 'wraith', 'coalGolem', 'imp', 'evilSnowman'], 12, 1.7, { hp: 5 })],
    [36.8, () => {
      game.nutcrawler.launch(nutTiers[3], 2);
      game.nutcrawler.s = 47;
      game.nutcrawler.travel = 47;
      game.nutcrawler.v = 11;
      game.nutcrawler.air = 0;
    }],
    [37.1, () => strike(-6, -8)],
    [38, () => horde(frostLine, 14, 1.6, { hp: 6 })],
    [40, () => {
      horde(['imp', 'evilSnowman', 'imp', 'gingerbread', 'wraith', 'imp', 'evilSnowman', 'imp', 'coalGolem', 'imp'], 8, 5, { hp: 3 });
      if (!game.nutcrawler.active) game.nutcrawler.launch(nutTiers[3], 2);
    }],
    [40.8, () => strike(3, 4)]
  ];
  // Pull the trigger on the beat (one beat is a quarter bar)
  const onBeat = (pad, from, to, step) => {
    for (let b = from; b < to - 0.01; b += step) CUES.push([b, () => { const tw = game.padOccupied.get(pad); if (tw) tw.cooldown = 0; }]);
  };
  onBeat(0, 3.35, 4, 0.5);
  onBeat(6, 6.25, 10, 0.5);
  onBeat(0, 12.25, 14, 0.25);
  onBeat(1, 18.25, 22, 0.25);
  onBeat(6, 24.5, 25, 0.5);
  onBeat(1, 25.5, 26, 0.25);
  CUES.sort((a, b) => a[0] - b[0]);
  const SHAKES = [[2.0, 0.08, 0.3], [6, 0.3, 0.4], [8, 0.16, 0.3], [12, 0.25, 0.4], [14, 0.12, 0.3], [18, 0.3, 0.4], [20, 0.16, 0.3], [28, 0.3, 0.5], [28.75, 0.15, 0.3], [34, 0.35, 0.5], [35, 0.2, 0.3], [36, 0.2, 0.3], [37, 0.25, 0.5], [40, 0.25, 0.4]];
  const FLASHES = [6, 12, 18, 28, 34, 40];
  // Softer pop on every level-up cut
  const LEVEL_UPS = [7, 8, 13, 14, 19, 20];

  /* ---------- 2D ---------- */
  const comp = document.createElement('canvas');
  comp.width = OUT_W;
  comp.height = OUT_H;
  const ctx = comp.getContext('2d');
  ctx.scale(OUT_W / W, OUT_H / H);
  const popups = [];
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const env = (t, a, b, i = 0.2, o = 0.2) => (t < a || t > b ? 0 : Math.min(clamp01((t - a) / i), clamp01((b - t) / o)));
  const DISPLAY = '"Cinzel Decorative", Georgia, serif';
  const BODY = '"Nunito", sans-serif';
  const gold = (y0, y1) => {
    const g = ctx.createLinearGradient(0, y0, 0, y1);
    g.addColorStop(0, '#fffbeb');
    g.addColorStop(0.5, '#fde047');
    g.addColorStop(1, '#f59e0b');
    return g;
  };

  const flakes = Array.from({ length: 60 }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 1 + Math.random() * 2.3, vx: -20 - Math.random() * 26, vy: 28 + Math.random() * 40, a: 0.2 + Math.random() * 0.5 }));
  function drawSnow() {
    for (const f of flakes) {
      f.x += f.vx * DT;
      f.y += f.vy * DT;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W * 1.1; }
      if (f.x < -5) f.x = W + 5;
      ctx.fillStyle = `rgba(240,249,255,${f.a})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, 7);
      ctx.fill();
    }
  }
  function drawFrameBars() {
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.4, W / 2, H / 2, W * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(6,6,20,0.5)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#070610';
    ctx.fillRect(0, 0, W, 44);
    ctx.fillRect(0, H - 44, W, 44);
  }

  /** Headline that slams in on the beat */
  function slam(t, from, to, text, { y = H * 0.5, size = 62, sub = '', color = null, accent = '#fde047', tilt = 0 } = {}) {
    const a = env(t, from, to, 0.07, 0.14);
    if (a <= 0) return;
    const u = clamp01((t - from) / 0.2);
    const s = 1 + (1 - outCubic(u)) * 0.75 + (t - from) * 0.012;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, y);
    ctx.rotate(tilt);
    ctx.scale(s, s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 ${size}px ${DISPLAY}`;
    const tw = ctx.measureText(text).width;
    if (tw > W * 0.88) ctx.scale((W * 0.88) / tw, (W * 0.88) / tw);
    ctx.lineJoin = 'round';
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.shadowBlur = 24;
    ctx.lineWidth = size * 0.17;
    ctx.strokeStyle = '#140b1c';
    ctx.strokeText(text, 0, 0);
    ctx.shadowBlur = 0;
    ctx.fillStyle = color || gold(-size * 0.45, size * 0.45);
    ctx.fillText(text, 0, 0);
    if (sub) {
      ctx.font = `900 ${Math.max(20, size * 0.4)}px ${BODY}`;
      ctx.lineWidth = 7;
      ctx.strokeText(sub, 0, size * 0.92);
      ctx.fillStyle = accent;
      ctx.fillText(sub, 0, size * 0.92);
    }
    ctx.restore();
  }

  function feature(t, from, to, kicker, title, line) {
    const a = env(t, from, to, 0.25, 0.25);
    if (a <= 0) return;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(56 - (1 - outCubic((t - from) / 0.35)) * 90, H - 182);
    ctx.font = `900 34px ${DISPLAY}`;
    const w1 = ctx.measureText(title).width;
    ctx.font = `800 19px ${BODY}`;
    const w = Math.max(w1, ctx.measureText(line).width) + 64;
    rr(0, 0, w, 112, 14);
    ctx.fillStyle = 'rgba(20,9,26,0.88)';
    ctx.fill();
    ctx.save();
    ctx.clip();
    for (let i = -1; i < 8; i++) { // candy-stripe spine
      ctx.fillStyle = i % 2 ? '#fff5f5' : '#dc2626';
      ctx.beginPath();
      ctx.moveTo(0, i * 18); ctx.lineTo(16, i * 18 - 12); ctx.lineTo(16, i * 18 + 6); ctx.lineTo(0, i * 18 + 18);
      ctx.fill();
    }
    ctx.restore();
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 14px ${BODY}`;
    ctx.fillStyle = '#86efac';
    ctx.fillText(kicker, 34, 28);
    ctx.font = `900 34px ${DISPLAY}`;
    ctx.fillStyle = gold(34, 66);
    ctx.fillText(title, 34, 64);
    ctx.font = `800 19px ${BODY}`;
    ctx.fillStyle = '#f8fafc';
    ctx.fillText(line, 34, 94);
    ctx.restore();
  }

  /** Level counter in the corner; a pip fills in with each upgrade */
  function levelTag(t, from, to, level, crewLine) {
    const a = env(t, from, to, 0.04, 0.06);
    if (a <= 0) return;
    const pop = 1 + 0.3 * (1 - outCubic((t - from) / 0.22));
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W - 56, 76);
    ctx.scale(pop, pop);
    ctx.font = `900 24px ${BODY}`;
    const w = Math.max(250, ctx.measureText(crewLine).width + 48);
    rr(-w, 0, w, 104, 16);
    ctx.fillStyle = 'rgba(20,9,26,0.88)';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#f5b935';
    ctx.stroke();
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(crewLine, -24, 76);
    ctx.font = `900 32px ${DISPLAY}`;
    ctx.fillStyle = gold(16, 50);
    ctx.fillText(`Level ${level}`, -24, 36);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(-w + 34 + i * 24, 35, 8, 0, 7);
      ctx.fillStyle = i < level ? '#fde047' : 'rgba(255,255,255,0.22)';
      ctx.fill();
    }
    ctx.restore();
  }

  function review(t, from, to, { stars, lines, who, note, icon, tilt = -0.012 }) {
    const a = env(t, from, to, 0.12, 0.16);
    if (a <= 0) return;
    const u = outCubic((t - from) / 0.3);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(10,6,18,0.42)';
    ctx.fillRect(0, 44, W, H - 88);
    ctx.translate(W / 2, H / 2 + (1 - u) * 60);
    ctx.rotate(tilt * u);
    ctx.scale(0.94 + 0.06 * u, 0.94 + 0.06 * u);
    const w = 980;
    const h = 300;
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 30;
    ctx.shadowOffsetY = 10;
    rr(-w / 2, -h / 2, w, h, 18);
    ctx.fillStyle = '#fff8ee';
    ctx.fill();
    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#c81e2f';
    ctx.stroke();
    // Portrait coin
    ctx.beginPath();
    ctx.arc(-w / 2 + 118, -8, 78, 0, 7);
    ctx.fillStyle = '#1e1430';
    ctx.fill();
    ctx.strokeStyle = '#f5b935';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `86px ${BODY}`;
    ctx.fillStyle = '#000';
    ctx.fillText(icon, -w / 2 + 118, -2);
    const x = -w / 2 + 226;
    ctx.textAlign = 'left';
    ctx.font = `900 40px ${BODY}`;
    for (let i = 0; i < 5; i++) {
      const pop = outCubic((t - from - 0.18 - i * 0.07) / 0.12);
      if (pop <= 0) continue;
      ctx.globalAlpha = a * pop;
      ctx.fillStyle = i < stars ? '#f59e0b' : '#d8cbbb';
      ctx.fillText('★', x + i * 44, -h / 2 + 50);
    }
    ctx.globalAlpha = a;
    ctx.fillStyle = '#231436';
    let size = 37;
    ctx.font = `900 ${size}px ${BODY}`;
    while (Math.max(...lines.map((l) => ctx.measureText(l).width)) > w - 262) ctx.font = `900 ${--size}px ${BODY}`;
    lines.forEach((l, i) => ctx.fillText(l, x, -32 + i * 47 + (lines.length === 1 ? 22 : 0)));
    ctx.font = `900 23px ${DISPLAY}`;
    ctx.fillStyle = '#b3122e';
    ctx.fillText(who, x, 82);
    ctx.font = `800 18px ${BODY}`;
    ctx.fillStyle = '#6b5a70';
    ctx.fillText(note, x, 112);
    ctx.restore();

    ctx.save();
    ctx.globalAlpha = a * 0.9;
    ctx.textAlign = 'center';
    ctx.font = `800 15px ${BODY}`;
    ctx.fillStyle = '#e9d5ff';
    ctx.fillText('* Review is fake. The feelings are real.', W / 2, H - 64);
    ctx.restore();
  }

  function crewCard(t, from, to, { name, job, gag, left = true }) {
    const a = env(t, from, to, 0.05, 0.05);
    if (a <= 0) return;
    const u = outCubic((t - from) / 0.16);
    ctx.save();
    ctx.globalAlpha = a;
    // Comic-book freeze: color wash + slanted plate
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = 'rgba(251,146,60,0.55)';
    ctx.fillRect(0, 44, W, H - 88);
    ctx.globalCompositeOperation = 'source-over';
    const dir = left ? -1 : 1;
    ctx.translate(left ? 70 - (1 - u) * 260 : W - 590 + (1 - u) * 260, H - 236);
    ctx.transform(1, 0, -0.12, 1, 0, 0);
    ctx.fillStyle = '#c81e2f';
    ctx.fillRect(12, 12, 520, 150);
    ctx.fillStyle = '#160c20';
    ctx.fillRect(0, 0, 520, 150);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(0, 0, 12, 150);
    ctx.textAlign = 'left';
    ctx.textBaseline = 'alphabetic';
    ctx.font = `900 52px ${DISPLAY}`;
    ctx.fillStyle = gold(14, 62);
    ctx.fillText(name, 38, 60);
    ctx.font = `900 22px ${BODY}`;
    ctx.fillStyle = '#86efac';
    ctx.fillText(job, 38, 94);
    ctx.font = `800 21px ${BODY}`;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(gag, 38, 126);
    ctx.restore();
  }

  const coins = Array.from({ length: 70 }, (_, i) => ({ x: Math.random() * W, d: Math.random() * 2.4, v: 330 + Math.random() * 260, r: 11 + Math.random() * 12, p: i }));
  function bank(t, from, to) {
    const a = env(t, from, to, 0.15, 0.18);
    if (a <= 0) return;
    const q = t - from;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = 'rgba(8,20,16,0.5)';
    ctx.fillRect(0, 44, W, H - 88);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 44, W, H - 88);
    ctx.clip();
    for (const c of coins) {
      const y = -30 + (q - c.d * 0.8) * c.v;
      if (y < -30 || y > H) continue;
      const sq = Math.abs(Math.cos(q * 5 + c.p));
      ctx.beginPath();
      ctx.ellipse(c.x, y, Math.max(2, c.r * sq), c.r, 0, 0, 7);
      ctx.fillStyle = c.p % 3 ? '#fbbf24' : '#f87171';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = c.p % 3 ? '#b45309' : '#fff1f2';
      ctx.stroke();
    }
    ctx.restore();
    ctx.translate(W / 2, H / 2 - 22);
    rr(-330, -128, 660, 256, 24);
    ctx.fillStyle = 'rgba(11,22,44,0.94)';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#86efac';
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = `900 34px ${DISPLAY}`;
    ctx.fillStyle = gold(-110, -70);
    ctx.fillText('The Candy Bank', 0, -88);
    // 1,000 gold saved, 8% paid at each wave clear
    const beats = [0, 1, 2, 3].map((i) => 0.75 + i * (BAR / 2.35));
    const bal = [1000, 1080, 1166, 1259, 1359];
    let n = 0;
    beats.forEach((b) => { if (q > b) n++; });
    const since = n ? q - beats[n - 1] : 9;
    const shown = n ? Math.round(lerp(bal[n - 1], bal[n], outCubic(since / 0.3))) : 1000;
    const pop = 1 + 0.16 * Math.max(0, 1 - since / 0.25);
    ctx.save();
    ctx.translate(0, -12);
    ctx.scale(pop, pop);
    ctx.font = `900 84px ${BODY}`;
    ctx.fillStyle = '#fde047';
    ctx.fillText(`🍬 ${shown.toLocaleString('en-US')}`, 0, 0);
    ctx.restore();
    ctx.font = `900 26px ${BODY}`;
    ctx.fillStyle = '#86efac';
    ctx.fillText(n ? `WAVE CLEARED!  +${bal[n] - bal[n - 1]} INTEREST` : 'Leave it in the bank...', 0, 62);
    ctx.font = `800 20px ${BODY}`;
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText('Saved Candy Gold earns 8% every wave', 0, 100);
    ctx.restore();
  }

  function lockup(t, from, to, end) {
    const a = env(t, from, to, 0.16, end ? 0.01 : 0.14);
    if (a <= 0) return;
    const s = 1 + (1 - outCubic((t - from) / 0.3)) * 0.5 + (t - from) * 0.008;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.translate(W / 2, end ? H * 0.36 : H * 0.49);
    const rg = ctx.createRadialGradient(0, 20, 60, 0, 20, 620);
    rg.addColorStop(0, 'rgba(14,6,22,0.86)');
    rg.addColorStop(1, 'rgba(14,6,22,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-W, -H, W * 2, H * 2);
    ctx.scale(s, s);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.font = `900 92px ${DISPLAY}`;
    ctx.lineWidth = 18;
    ctx.strokeStyle = '#4a1208';
    ctx.strokeText("Santa's Workshop", 0, -24);
    ctx.fillStyle = gold(-70, 22);
    ctx.fillText("Santa's Workshop", 0, -24);
    ctx.font = `900 36px ${DISPLAY}`;
    ctx.lineWidth = 9;
    ctx.strokeStyle = '#2a0610';
    ctx.strokeText('Siege of Krampus', 0, 50);
    ctx.fillStyle = '#fca5a5';
    ctx.fillText('Siege of Krampus', 0, 50);
    ctx.font = `900 21px ${BODY}`;
    ctx.fillStyle = '#86efac';
    ctx.fillText('MEET THE NEW TOWER CREWS', 0, -102);
    ctx.restore();
  }

  function endSlate(t) {
    const a = env(t, T(40), 999, 0.2, 0.1);
    if (a <= 0) return;
    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const items = ['⛄ SNOWMAN MORTARS', '🍬 ELF BALLISTAS', '🥁 TWIN GUNS', '🚙 NUTCRAWLER', '❄️ 1 REAL YETI'];
    items.forEach((s, i) => {
      const u = outCubic((t - T(40.5) - i * (BAR / 10)) / 0.2);
      if (u <= 0) return;
      ctx.globalAlpha = u;
      const x = W / 2 + (i - 2) * 244;
      rr(x - 116, 392 + (1 - u) * 30, 232, 48, 24);
      ctx.fillStyle = 'rgba(20,9,26,0.9)';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#f5b935';
      ctx.stroke();
      ctx.font = `900 17px ${BODY}`;
      ctx.fillStyle = '#fff';
      ctx.fillText(s, x, 417 + (1 - u) * 30);
    });
    const c = outCubic((t - T(41.2)) / 0.25);
    if (c > 0) {
      ctx.globalAlpha = c;
      const beat = 1 + 0.035 * Math.max(0, 1 - ((t % (BAR / 4)) / 0.16));
      ctx.translate(W / 2, 516);
      ctx.scale(beat, beat);
      rr(-250, -36, 500, 72, 36);
      ctx.fillStyle = '#c81e2f';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fde047';
      ctx.stroke();
      ctx.font = `900 30px ${BODY}`;
      ctx.fillStyle = '#fff';
      ctx.fillText('🎄 DEFEND THE WORKSHOP', 0, 2);
      ctx.setTransform(OUT_W / W, 0, 0, OUT_H / H, 0, 0);
      ctx.font = `800 22px ${BODY}`;
      ctx.lineWidth = 6;
      ctx.strokeStyle = 'rgba(10,6,18,0.85)';
      ctx.strokeText('rrmudry.github.io/Santas_Workshop', W / 2, 580);
      ctx.fillStyle = '#e0f2fe';
      ctx.fillText('rrmudry.github.io/Santas_Workshop', W / 2, 580);
      ctx.font = `800 16px ${BODY}`;
      ctx.fillStyle = '#e9d5ff';
      ctx.fillText('No carrots were harmed in this trailer. Several were launched.', W / 2, H - 22);
    }
    ctx.restore();
  }

  function drawPopups() {
    for (let i = popups.length - 1; i >= 0; i--) {
      const p = popups[i];
      const age = now - p.born;
      if (age > 1) { popups.splice(i, 1); continue; }
      const q = p.pos.clone();
      q.y += 2.4 + age * 1.6;
      q.project(game.camera);
      if (q.z > 1) continue;
      ctx.save();
      ctx.globalAlpha = 1 - clamp01((age - 0.65) / 0.35);
      ctx.translate((q.x * 0.5 + 0.5) * W, (-q.y * 0.5 + 0.5) * H);
      ctx.rotate(-0.07);
      const s = 1 + (1 - outCubic(age / 0.14)) * 0.9;
      ctx.scale(s, s);
      ctx.textAlign = 'center';
      ctx.font = `900 36px ${BODY}`;
      ctx.lineWidth = 9;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1a0d22';
      ctx.strokeText(p.text, 0, 0);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, 0, 0);
      ctx.restore();
    }
  }

  function drawOverlay(t) {
    if (t < T(38) && (t < T(4) || t > T(6))) drawPopups();
    slam(t, T(0.2), T(1.0), 'It started with one elf.', { y: 600, size: 44, color: '#fff7ed' });
    slam(t, T(1.1), T(1.95), 'And one very pointy candy cane.', { y: 600, size: 44, color: '#fff7ed' });
    slam(t, T(2.08), T(3.05), 'Krampus brought friends.', { y: 590, size: 54, color: '#fca5a5' });
    slam(t, T(3.15), T(3.98), 'So the elf called for backup.', { y: 600, size: 48 });
    lockup(t, T(4.1), T(5.72), false);

    feature(t, T(6.1), T(7.95), '⛄ NEW CREW', 'Snowman Mortar Team', 'Cold hands. Warm hearts. Very loud hobby.');
    levelTag(t, T(6.05), T(7), 1, '2 snowmen');
    levelTag(t, T(7), T(8), 2, '3 snowmen + a radio');
    levelTag(t, T(8), T(9.95), 3, '3 snowmen + a yeti');
    slam(t, T(8.55), T(9.2), "Yes, that's a yeti.", { y: 596, size: 60, tilt: -0.02 });
    slam(t, T(9.3), T(9.95), 'Yes, the bombs have noses.', { y: 596, size: 50, color: '#fdba74' });
    review(t, T(10.05), T(11.95), { stars: 2, lines: ['"I trained for YEARS.', 'They hired a yeti."'], who: 'Gary', note: 'Abominable Snowman (not the yeti they hired)', icon: '⛄' });

    feature(t, T(12.1), T(13.95), '🍬 NEW CREW', 'Elf Ballista Squad', 'Small. Sticky. Surprisingly accurate.');
    levelTag(t, T(12.05), T(13), 1, '1 elf');
    levelTag(t, T(13), T(14), 2, '2 elves, 2 bows');
    levelTag(t, T(14), T(15.95), 3, '4 elves, 6 barrels');
    slam(t, T(14.1), T(14.95), 'The Royal Candy Gatling', { y: 596, size: 64, tilt: 0.02 });
    slam(t, T(15.05), T(15.92), 'The sky is not safe either.', { y: 596, size: 50, color: '#bae6fd' });
    review(t, T(16.05), T(17.95), { stars: 1, lines: ['"I have WINGS. That used', 'to be the whole plan."'], who: 'A Snow Bat', note: 'Now 40% peppermint', icon: '🦇', tilt: 0.012 });

    feature(t, T(18.1), T(19.95), '🥁 NEW CREW', 'Nutcracker Twin Guns', 'As seen on a boat. Now seen on a snowbank.');
    levelTag(t, T(18.05), T(19), 1, '2 nutcrackers');
    levelTag(t, T(19), T(20), 2, '3 nutcrackers');
    levelTag(t, T(20), T(21.95), 3, '5 nutcrackers');
    slam(t, T(20.1), T(20.95), 'Twice the barrels.', { y: 596, size: 60, tilt: -0.02 });
    slam(t, T(21.05), T(21.92), 'Zero indoor voices.', { y: 596, size: 60, tilt: 0.02 });
    review(t, T(22.05), T(23.95), { stars: 1, lines: ['"Every time I come back,', 'there are MORE of them."'], who: 'Krampus', note: 'Local menace, would not siege again', icon: '👹' });

    crewCard(t, T(24), T(24.5), { name: 'Snowflake', job: 'HEAVY LIFTING', gag: 'Thinks this is a snowball fight.' });
    crewCard(t, T(25), T(25.5), { name: 'Cpt. Walnut', job: 'YELLING', gag: 'The microphone is not plugged in.' });
    crewCard(t, T(26), T(26.5), { name: 'Pepper', job: 'LOOKOUT', gag: 'Has only ever spotted cookies.' });
    slam(t, T(27.05), T(27.8), 'Wait. Who did we forget?', { y: 600, size: 50, color: '#fff7ed' });
    slam(t, T(28.02), T(29.3), 'The Nutcrawler Crew!', { y: 556, size: 84, sub: 'NOBODY FORGETS THEM TWICE.', tilt: -0.03 });
    crewCard(t, T(29.5), T(30), { name: 'Pip', job: 'DRIVER', gag: 'Still no license. Still no brakes.' });
    crewCard(t, T(30.5), T(31), { name: 'Nutmeg', job: 'CANDY CANE BAZOOKA', gag: 'Has never once missed the ground.', left: false });
    crewCard(t, T(31.5), T(32), { name: 'Dash', job: 'GUMDROP GATLING', gag: 'Ate the other half of the ammo.' });
    slam(t, T(33.05), T(33.7), 'NOW is everybody ready?', { y: 590, size: 60 });

    slam(t, T(34.05), T(34.95), '2 Krampuses.', { y: 580, size: 84, tilt: -0.02 });
    slam(t, T(35.02), T(35.95), '14 towers.', { y: 580, size: 84, tilt: 0.02 });
    slam(t, T(36.02), T(36.95), '44 crew members.', { y: 580, size: 84, tilt: -0.02 });
    slam(t, T(37.02), T(37.95), '0 lunch breaks.', { y: 580, size: 84, tilt: 0.02 });
    review(t, T(38.15), T(39.9), { stars: 5, lines: ['"They told me it was', 'a salad."'], who: 'A Carrot', note: 'Nose of a snow bomb. Great view, would fly again', icon: '🥕', tilt: 0.01 });
    lockup(t, T(40), 999, true);
    endSlate(t);
  }

  /** YouTube thumbnail: hero yeti on the right, big type on the left */
  function thumbnail() {
    const keep = [game.camera.position.clone(), game.camera.quaternion.clone(), game.camera.fov];
    // Borrow the yeti portrait, swung left so the yeti fills the right half
    shakeAmt = 0;
    game.camera.fov = 43;
    game.camera.updateProjectionMatrix();
    game.camera.rotateY(0.27);
    game.renderer.render(game.scene, game.camera);
    const c = document.createElement('canvas');
    c.width = 1280;
    c.height = 720;
    const g = c.getContext('2d');
    g.drawImage(game.canvas, 0, 0, 1280, 720);
    const lg = g.createLinearGradient(0, 0, 820, 0);
    lg.addColorStop(0, 'rgba(22,6,24,0.9)');
    lg.addColorStop(0.6, 'rgba(22,6,24,0.5)');
    lg.addColorStop(1, 'rgba(22,6,24,0)');
    g.fillStyle = lg;
    g.fillRect(0, 0, 1280, 720);
    g.lineJoin = 'round';
    const big = (s, x, y, size, rot = 0, font = DISPLAY) => {
      g.save();
      g.translate(x, y);
      g.rotate(rot);
      g.font = `900 ${size}px ${font}`;
      g.lineWidth = size * 0.2;
      g.strokeStyle = '#2a0810';
      g.strokeText(s, 0, 0);
      const gr = g.createLinearGradient(0, -size * 0.75, 0, 0);
      gr.addColorStop(0, '#fffbeb');
      gr.addColorStop(0.5, '#fde047');
      gr.addColorStop(1, '#f59e0b');
      g.fillStyle = gr;
      g.fillText(s, 0, 0);
      g.restore();
    };
    big('They Hired', 48, 186, 92, -0.03);
    big('A Yeti', 48, 326, 142, -0.03);
    g.font = `900 34px ${BODY}`;
    [['⛄ SNOWMAN MORTARS', '#1d4ed8'], ['🍬 ELF CANDY GATLING', '#9d174d'], ['🥁 TWIN DECK GUNS', '#8a4a22']].forEach(([s, bg], i) => {
      g.fillStyle = bg;
      g.strokeStyle = '#fde047';
      g.lineWidth = 4;
      g.beginPath();
      g.roundRect(48, 388 + i * 76, 544, 62, 16);
      g.fill();
      g.stroke();
      g.fillStyle = '#fff';
      g.textBaseline = 'middle';
      g.fillText(s, 70, 421 + i * 76);
      g.textBaseline = 'alphabetic';
    });
    g.font = `900 25px ${BODY}`;
    g.fillStyle = '#fff';
    g.fillText("SANTA'S WORKSHOP  ·  NEW TOWER CREWS", 50, 664);
    g.strokeStyle = '#dc2626';
    g.lineWidth = 12;
    g.strokeRect(6, 6, 1268, 708);
    game.camera.position.copy(keep[0]);
    game.camera.quaternion.copy(keep[1]);
    game.camera.fov = keep[2];
    game.camera.updateProjectionMatrix();
    return c.toDataURL('image/jpeg', 0.94).slice(23);
  }

  /* ---------- Opening set ---------- */
  // Seeded randomness, switched on only while a frame is being simulated, so previews and the
  // final render show the same battle no matter what background timers do between frames.
  const nativeRandom = Math.random;
  let seed = 1224;
  const seededRandom = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  Math.random = seededRandom;
  game.elapsedTime = 0;
  clearStage({ towers: true });
  star(0, 'candycane', 0);
  for (let i = 0; i < 90; i++) game.animate();
  recording = true;

  const wanted = new Set(preview.map((s) => Math.round(s * fps)));
  const draw = game.renderer.render.bind(game.renderer);
  let visible = true;
  game.renderer.render = (s, c) => visible && draw(s, c);

  const total = totalFrames * DT;
  let cue = 0;
  let lastShot = null;
  let thumbDone = false;
  for (let f = 0; f < totalFrames; f++) {
    const t = f * DT;
    now = t;
    Math.random = seededRandom;
    visible = !preview.length || wanted.has(f);
    while (cue < CUES.length && t >= T(CUES[cue][0]) - 1e-6) CUES[cue++][1]();

    const bar = t / BAR;
    const shot = SHOTS.find((s) => bar >= s[0] - 1e-6 && bar < s[1] - 1e-6) || SHOTS.at(-1);
    simDt = DT * shot[3];
    shakeAmt = 0;
    for (const [b, amp, dur] of SHAKES) {
      const d = t - T(b);
      if (d >= 0 && d < dur) shakeAmt = Math.max(shakeAmt, amp * (1 - d / dur));
    }
    // Opening beauty shot: the elf holds still for the lens
    if (bar < 2) game.towers[0].modelParts.turret.rotation.set(0, AIM[0] + Math.sin(t * 0.9) * 0.12, 0);

    // Garage door rattles before it blows open
    game.world.garageDoor.rotation.z = bar > 27.1 && bar < 27.86 ? Math.sin(t * 70) * 0.04 : 0;

    // Camera first so billboards and popups use this frame's view
    const drawNow = visible;
    visible = false;
    game.health = 99;
    game.shakeIntensity = 0;
    game.animate();
    visible = drawNow;
    // Health bars block faces in the hero close-ups
    const closeup = bar < 4 || (bar >= 24 && bar < 27) || (bar >= 34 && bar < 35);
    for (const e of game.enemies) e.hpBar.visible = !closeup && e.hp < e.maxHp;
    const end = shot[1] > 90 ? total / BAR : shot[1];
    shot[2]((bar - shot[0]) / (end - shot[0]), shot !== lastShot);
    lastShot = shot;

    const driving = (bar >= 27.93 && bar < 33) || (bar >= 36.8 && bar < 43);
    if (bar >= 27.1 && bar < 27.93) events.push([t, 'updateEngine', [0.12 + 0.75 * Math.abs(Math.sin((bar - 27) * Math.PI * 2.4)), false]]);
    else if (!driving) events.push([t, 'updateEngine', [0, false]]);
    else events.push([t, 'updateEngine', [shot[3] === 0 ? 0 : game.nutcrawler.speedNorm * (0.5 + shot[3] * 0.5), game.nutcrawler.active && !game.nutcrawler.grounded]]);

    Math.random = nativeRandom;
    if (!thumbDone && bar >= 24.2) {
      thumbDone = true;
      visible = true;
      await window.__saveThumbnail(thumbnail());
      visible = drawNow;
    }
    if (!visible) continue;

    game.renderer.render(game.scene, game.camera);
    ctx.setTransform(OUT_W / W, 0, 0, OUT_H / H, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(game.canvas, 0, 0, W, H);
    drawSnow();
    drawFrameBars();
    drawOverlay(t);
    for (const b of FLASHES) {
      const d = t - T(b);
      if (d >= 0 && d < 0.28) {
        ctx.fillStyle = `rgba(255,251,235,${(1 - d / 0.28) * 0.6})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
    for (const b of LEVEL_UPS) {
      const d = t - T(b);
      if (d >= 0 && d < 0.18) {
        ctx.fillStyle = `rgba(255,251,235,${(1 - d / 0.18) * 0.32})`;
        ctx.fillRect(0, 0, W, H);
      }
    }
    // Hard blackout: the held breath right before each drop
    for (const [b0, b1] of [[5.78, 6], [27.86, 27.97], [33.78, 34]]) {
      if (bar >= b0 && bar < b1) { ctx.fillStyle = '#070610'; ctx.fillRect(0, 0, W, H); }
    }
    const fade = Math.max(1 - t / 0.4, (t - (total - 0.7)) / 0.65);
    if (fade > 0) {
      ctx.fillStyle = `rgba(7,6,16,${clamp01(fade)})`;
      ctx.fillRect(0, 0, W, H);
    }
    await window.__writeFrame(comp.toDataURL('image/jpeg', 0.92).slice(23), f);
  }
  return events;
}

async function main() {
  const { server, url } = await startStaticServer(DIST_DIR);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'santas-trailer-'));
  const silentPath = path.join(tmp, 'picture.mp4');
  const wavPath = path.join(tmp, 'mix.wav');
  const outPath = path.join(__dirname, 'santas-workshop-trailer-new-crews.mp4');
  const thumbPath = path.join(PREVIEW.length ? PREVIEW_DIR : __dirname, 'youtube-thumbnail-new-crews.jpg');
  if (PREVIEW.length) fs.mkdirSync(PREVIEW_DIR, { recursive: true });

  const runFfmpeg = async (args, stdin) => {
    const p = spawn(ffmpegPath, ['-y', '-loglevel', 'error', ...args], { stdio: [stdin ? 'pipe' : 'ignore', 'ignore', 'inherit'] });
    return { p, done: once(p, 'close').then(([code]) => { if (code) throw new Error(`ffmpeg exited with ${code}`); }) };
  };

  const browser = await puppeteer.launch({
    headless: 'new',
    protocolTimeout: 7200000,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--autoplay-policy=no-user-gesture-required', '--enable-webgl', '--ignore-gpu-blocklist', '--window-size=1920,1080']
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
    page.on('pageerror', (err) => console.error('[PAGE ERROR]', err.message));
    page.on('console', (m) => /mix/.test(m.text()) && console.log('  ', m.text()));
    // Freeze the page until filming starts (no live frames, fixed random scenery), so every run
    // begins from exactly the same snowfall and smoke
    await page.evaluateOnNewDocument(() => {
      window.requestAnimationFrame = () => 0;
      let s = 7;
      Math.random = () => {
        s = (Math.imul(s, 1664525) + 1013904223) | 0;
        return (s >>> 0) / 4294967296;
      };
    });
    // The trailer never needs the leaderboard
    await page.setRequestInterception(true);
    page.on('request', (r) => (/firestore\.googleapis/.test(r.url()) ? r.abort() : r.continue()));
    await page.goto(`${url}?map=thu`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => Boolean(window.__game), { timeout: 20000 });

    const { DAILY_MAPS, GAME_CONFIG } = await import(path.join(PROJECT_DIR, 'src/game/Config.js'));
    await page.evaluate((r, n) => { window.__route = r; window.__nutTiers = n; }, DAILY_MAPS.thu.waypoints, GAME_CONFIG.nutcrawler.tiers);

    let enc = null;
    if (!PREVIEW.length) {
      enc = await runFfmpeg(['-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(FPS), '-i', 'pipe:0',
        '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-maxrate', '9500k', '-bufsize', '19000k', '-preset', 'medium', silentPath], true);
    }
    const start = Date.now();
    await page.exposeFunction('__saveThumbnail', (b64) => fs.writeFileSync(thumbPath, Buffer.from(b64, 'base64')));
    await page.exposeFunction('__writeFrame', async (b64, f) => {
      const buf = Buffer.from(b64, 'base64');
      if (!enc) return fs.writeFileSync(path.join(PREVIEW_DIR, `f${(f / FPS).toFixed(2).padStart(5, '0')}.jpg`), buf);
      if (!enc.p.stdin.write(buf)) await once(enc.p.stdin, 'drain');
      if (f % 360 === 0) console.log(`   frame ${f}/${TOTAL_FRAMES} (${((Date.now() - start) / 1000).toFixed(0)}s)`);
    });
    const events = await page.evaluate(renderFrames, { fps: FPS, totalFrames: TOTAL_FRAMES, preview: PREVIEW, BAR });
    console.log(`Picture done in ${((Date.now() - start) / 1000).toFixed(0)}s, ${events.length} sound events logged`);
    if (!enc && !process.env.AUDIO) return;
    if (enc) {
      enc.p.stdin.end();
      await enc.done;
    }

    const wav = await page.evaluate(renderSoundtrackWav, { totalDuration: TOTAL_DURATION, events, stem: process.env.STEM || '' });
    fs.writeFileSync(wavPath, Buffer.from(wav, 'base64'));
    if (!enc) {
      fs.copyFileSync(wavPath, path.join(PREVIEW_DIR, 'mix.wav'));
      return;
    }
    await (await runFfmpeg(['-i', silentPath, '-i', wavPath, '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=11,volume=-1.5dB,alimiter=limit=0.75:level=false:attack=3:release=60', '-ar', '48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', outPath])).done;
    console.log(`Saved ${outPath} (${(fs.statSync(outPath).size / 1048576).toFixed(1)} MB, ${TOTAL_DURATION.toFixed(1)}s)`);
  } finally {
    await browser.close();
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

main().catch((err) => {
  console.error('Trailer generation failed:', err);
  process.exit(1);
});
