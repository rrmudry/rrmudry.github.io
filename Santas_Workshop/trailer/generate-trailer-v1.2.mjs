import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { once } from 'events';
import { fileURLToPath } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(PROJECT_DIR, 'dist');
const OUTPUT_DIR = __dirname;
const PREVIEWS_DIR = path.join(OUTPUT_DIR, 'previews_v1.2');

const rootRequire = createRequire(path.resolve(PROJECT_DIR, '..', 'package.json'));
const localRequire = createRequire(path.join(OUTPUT_DIR, 'package.json'));
const puppeteer = rootRequire('puppeteer');
const ffmpegPath = localRequire('ffmpeg-static');

const FPS = Number(process.env.TRAILER_FPS || 60);
const TOTAL_DURATION = 54.5; // seconds
const TOTAL_FRAMES = Math.round(TOTAL_DURATION * FPS);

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
// PHASE 1: HIGH-INTENSITY 140 BPM FESTIVAL ELECTRO-HOUSE /
// BIG-ROOM CAROL OF THE BELLS SOUNDTRACK (48kHz STEREO WAV)
// Features:
// - Soft-clip analog saturator bus for huge mainstage punch
// - Pitch-rising festival snare rolls into dramatic held beats
// - Cinematic D-minor brass stabs + double-time 16th-note arps
// - Deep sidechain-pumped sub-bass & screaming supersaw leads
// ============================================================
async function renderIntenseSoundtrackWav(totalDuration) {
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
  // 140 BPM HIGH-OCTANE CAROL OF THE BELLS ELECTRO-FESTIVAL SCORE!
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

  // 1) COLD OPEN + ACCELERATING PITCH-RISING BUILDUP (0.0s - 10.5s)
  playBrassStab(0.05, [73.42, 146.83, 220.0], 2.2, 0.08);
  playSupersawPad(0.05, [146.83, 220.0, 293.66], 5.1, 0.055, 950);
  for (let i = 0; i < 18; i++) {
    const at = 0.18 + i * 0.28;
    if (at < 5.1) {
      playCarillonBell(at, CAROL_LOW[i % 4], 1.1, 0.10, false);
      if (i % 4 === 0) playFestivalKick(at, 0.55, false);
    }
  }

  // 5.15s - 8.65s: HUGE pitch-rising snare roll + screaming riser!
  playRiser(5.15, 3.5, 0.38);
  playSupersawPad(5.15, [146.83, 220.0, 293.66, 349.23], 3.45, 0.075, 3200);
  for (let i = 0; i < 4; i++) {
    playFestivalKick(5.15 + i * 0.34, 0.68, false);
    playFestivalClap(5.15 + i * 0.34, 0.30 + i * 0.03, true, 0.95 + i * 0.06);
  }
  for (let i = 0; i < 8; i++) {
    const at = 6.51 + i * 0.15;
    playFestivalClap(at, 0.38 + i * 0.02, true, 1.15 + i * 0.06);
    playCarillonBell(at, CAROL_HIGH[i % 4], 0.40, 0.095, true);
  }
  for (let i = 0; i < 14; i++) {
    playFestivalClap(7.71 + i * 0.068, 0.44 + i * 0.012, true, 1.5 + i * 0.05);
  }

  // 8.65s - 10.50s: TROLLS-STYLE HELD SUSPENSION ("WAIT FOR IT...")
  playCarillonBell(8.98, 1174.66, 1.0, 0.085, false);
  playHatOrSleigh(9.55, 0.08, true);
  playCarillonBell(9.92, 1318.51, 0.48, 0.07, false);
  playFestivalClap(10.18, 0.52, true, 1.25);
  playFestivalClap(10.34, 0.60, true, 1.45);

  // 2) MAIN 140 BPM HIGH-INTENSITY DROPS (10.5s - 43.8s)
  playDropImpact(10.5, 0.96);

  // Second pitch-rising build into Boss/Sleigh Finale Drop (34.4s - 36.5s)
  playRiser(33.2, 2.0, 0.40);
  for (let i = 0; i < 8; i++) {
    playFestivalClap(33.2 + i * 0.16, 0.34 + i * 0.025, true, 1.0 + i * 0.07);
  }
  for (let i = 0; i < 10; i++) {
    playFestivalClap(34.48 + i * 0.072, 0.44 + i * 0.015, true, 1.45 + i * 0.05);
  }
  // 35.25s - 36.50s: 1.25s razor-sharp silent hold!
  playCarillonBell(35.48, 1174.66, 0.85, 0.09, false);
  playFestivalClap(36.18, 0.55, true, 1.3);
  playFestivalClap(36.34, 0.64, true, 1.55);
  playDropImpact(36.5, 1.0);

  let step = 0;
  for (let relT = 10.5; relT < 43.8; relT += EIGHTH) {
    const barIdx = Math.floor(step / 8) % 4;
    const sub = step % 8;
    const prog = PROG[barIdx];

    const isBreakdown1 = relT >= 17.8 && relT < 22.5;
    const isBreakdown2 = relT >= 31.0 && relT < 33.2;
    const isHeldBuild2 = relT >= 33.2 && relT < 36.5;
    const isDrop2 = relT >= 22.5 && relT < 31.0;
    const isFinaleDrop = relT >= 36.5;

    if (isHeldBuild2) {
      step++;
      continue;
    }

    if (!isBreakdown1 && !isBreakdown2) {
      // SLAMMING 4-on-the-floor kick (every quarter note)
      if (sub % 2 === 0) {
        playFestivalKick(relT, isFinaleDrop ? 0.90 : 0.82, true);
      }
      // Huge snare/clap on beats 2 & 4
      if (sub === 2 || sub === 6) {
        playFestivalClap(relT, isFinaleDrop ? 0.56 : 0.48, false);
      }
      // Rapid 16th-note hats & sparkling sleigh bells
      playHatOrSleigh(relT, sub % 2 === 1 ? 0.13 : 0.06, sub % 2 === 1);
      if (isDrop2 || isFinaleDrop) {
        playHatOrSleigh(relT + SIXTEENTH, 0.055, false);
      }

      // Driving gritty octave bassline
      const bassNote = sub % 2 === 1 ? prog.root * 2.0 : prog.root;
      playAggressiveBass(relT, bassNote, EIGHTH * 0.92, isFinaleDrop ? 0.48 : 0.42, isFinaleDrop ? 1.35 : 1.1);

      // Massive cinematic brass power-stabs on downbeats!
      if (sub === 0 || (isFinaleDrop && sub === 4)) {
        playBrassStab(relT, prog.chord, isFinaleDrop ? BEAT * 1.6 : BEAT * 2.2, isFinaleDrop ? 0.105 : 0.085);
      }

      // Screaming Carol of the Bells supersaw lead + bells!
      const motif = isFinaleDrop
        ? (barIdx === 3 ? CAROL_PEAK : CAROL_HIGH)
        : isDrop2
        ? (barIdx >= 2 ? CAROL_HIGH : CAROL_MID)
        : CAROL_MID;
      const leadFreq = motif[sub % 4];
      playScreamingLead(relT, leadFreq, EIGHTH * 0.94, isFinaleDrop ? 0.185 : 0.15);
      playCarillonBell(relT, leadFreq, 0.42, 0.09, true);

      // Double-time 16th-note hyper-arpeggio during Drop #2 & Finale Drop!
      if (isDrop2 || isFinaleDrop) {
        const arpA = prog.arp[sub % 4];
        const arpB = prog.arp[(sub + 1) % 4];
        playArpPluck(relT, arpA, SIXTEENTH * 0.85, isFinaleDrop ? 0.115 : 0.085);
        playArpPluck(relT + SIXTEENTH, arpB, SIXTEENTH * 0.85, isFinaleDrop ? 0.115 : 0.085);
      }
    } else {
      // Energetic half-time groove during Leaderboard Troll Review cards
      if (sub === 0) {
        playSupersawPad(relT, prog.chord, BAR * 0.96, 0.055, 1300);
        playFestivalKick(relT, 0.52, true);
      }
      if (sub === 4) {
        playFestivalClap(relT, 0.34, false);
        playHatOrSleigh(relT, 0.10, true);
      }
      playCarillonBell(relT, CAROL_MID[sub % 4], 0.85, 0.09, false);
    }

    step++;
  }

  // Punchy pickup into Drop 2 (22.5s)
  playFestivalClap(22.10, 0.42, true, 1.2);
  playFestivalClap(22.30, 0.52, true, 1.45);
  playDropImpact(22.5, 0.88);

  // 3) COMEDIC VINYL-STOP STINGER FOR "MUD" REVIEW (43.8s - 48.8s)
  playVinylStop(43.8);
  playCarillonBell(44.35, 587.33, 0.85, 0.10, false);
  playCarillonBell(44.90, 523.25, 0.85, 0.10, false);
  playCarillonBell(45.45, 587.33, 0.85, 0.10, false);
  playCarillonBell(46.00, 440.0, 1.25, 0.11, false);
  playRiser(47.2, 1.55, 0.36);

  // 4) EUPHORIC D-MAJOR ANTHEM FINALE (48.8s - 54.5s)
  playDropImpact(48.8, 0.90);
  playBrassStab(48.8, [146.83, 185.0, 220.0, 293.66, 369.99], 4.6, 0.095);
  for (let i = 0; i < 10; i++) {
    const at = 48.8 + i * BEAT;
    if (at < 52.9) {
      playFestivalKick(at, 0.78, true);
      if (i % 2 === 1) playFestivalClap(at, 0.48, false);
      playAggressiveBass(at, 73.42, BEAT * 0.9, 0.40, 1.1);
    }
  }
  const finaleNotes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1174.66, 880.0, 1174.66];
  finaleNotes.forEach((f, idx) => {
    const at = 48.95 + idx * 0.24;
    playCarillonBell(at, f, 2.0, 0.11, false);
    playScreamingLead(at, f, 0.22, 0.13);
    playHatOrSleigh(at, 0.10, true);
  });
  playCarillonBell(51.4, 587.33, 2.8, 0.12, false);
  playCarillonBell(51.4, 1174.66, 2.8, 0.09, false);

  masterGain.gain.setValueAtTime(0.95, 53.2);
  masterGain.gain.linearRampToValueAtTime(0.0001, 54.45);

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
// PHASE 2: HIGH-ACTION DETERMINISTIC v1.2 GAMEPLAY RENDERER
// Showcases:
// 1) New Frostbite Canyon path (?map=wed) with LOW, dramatic hero shots
// 2) Grounded 3D Power-Up Accessories (Peppermint swirl, Clockwork Gear,
//    Yule Core, Cryo-Lens, North Star Prism, Rangefinder)
// 3) Dancing ROYGBIV Aurora Borealis Overclock Spectrum Auras + Decay
// 4) New Fiery Scorched-Earth King Nutcracker Blast Craters
// 5) Lv.4 Hyper-Sleigh Bombing Runs & Krampus Boss Siege
// 6) Hilarious Fake Reviews trolling real Top-10 Leaders (JAV, BEL, PIE, MUD!)
// ============================================================
async function renderFramesDeterministically({ fps, totalFrames }) {
  const W = 1280;
  const H = 720;
  const FIXED_DT = 1 / fps;

  while (!window.__game) {
    await new Promise((r) => setTimeout(r, 50));
  }
  if (document.fonts && document.fonts.ready) {
    await document.fonts.ready;
  }

  const game = window.__game;
  if (typeof game.clearAttractMode === 'function') {
    game.clearAttractMode();
  }

  // Stop real-time rAF loop so every single frame steps deterministically
  window.requestAnimationFrame = () => 0;
  game.clock.getDelta = () => FIXED_DT;

  const hideIds = [
    'start-overlay',
    'leaderboard-overlay',
    'top-hud',
    'build-dock',
    'wave-intel',
    'inspector-panel',
    'banner-toast',
    'victory-overlay',
    'gameover-overlay',
    'preview-overlay',
    'powerup-overlay',
    'floating-layer'
  ];
  for (const id of hideIds) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  // Force Ultra High Quality for trailer capture (shadows on, full effects, crisp 1280x720)
  game.applyQualityMode(false, false);
  game.perfLowFrames = -999999;
  game.perfDegraded = false;
  game.renderer.setSize(W, H, false);
  game.renderer.setPixelRatio(1);
  game.camera.aspect = W / H;
  game.camera.updateProjectionMatrix();

  game.controls.enabled = false;
  game.controls.update = () => {};
  game.sound.muted = true;

  game.started = true;
  game.paused = false;
  game.gameOver = false;
  game.gold = 99999;
  game.health = 99;
  game.gameSpeed = 1.0;

  const padsById = new Map();
  for (const pm of game.padMeshes) {
    padsById.set(pm.userData.padId, pm.userData.padData);
  }

  function buildTower(padId, typeId, tier = 0, overclockRanks = 0, accessories = []) {
    const padData = padsById.get(padId);
    if (!padData) return null;
    let tower = game.padOccupied.get(padId);
    if (!tower) {
      game.gold = 99999;
      game.tryBuildTower(typeId, padData);
      tower = game.padOccupied.get(padId);
    }
    if (!tower) return null;
    while (tower.tierIndex < tier && tower.nextTier) {
      game.gold = 99999;
      game.inspectedTower = tower;
      game.upgradeInspectedTower();
    }
    for (let r = 0; r < overclockRanks && tower.canOverclock; r++) {
      game.gold = 99999;
      game.inspectedTower = tower;
      game.upgradeInspectedTower();
    }
    for (const accId of accessories) {
      if (tower.canAddAccessory() && !tower.accessories.includes(accId)) {
        tower.addAccessory(accId);
      }
    }
    game.clearInspection();
    game.hideRangeRing();
    return tower;
  }

  function boostTower(padId, targetRank) {
    const tower = game.padOccupied.get(padId);
    if (!tower) return;
    while (tower.overclockLevel < targetRank - 0.1 && tower.canOverclock) {
      game.gold = 99999;
      game.inspectedTower = tower;
      game.upgradeInspectedTower();
    }
    game.clearInspection();
    game.hideRangeRing();
  }

  function equipAccessory(padId, accId) {
    const tower = game.padOccupied.get(padId);
    if (!tower || !tower.canAddAccessory()) return;
    game.pendingAccessories.push(accId);
    game.tryEquipAccessoryOnTower(tower, accId);
    game.clearInspection();
    game.hideRangeRing();
  }

  function fireSleighStrike(x, z, level = 3) {
    if (typeof game.castSleighStrike !== 'function') return;
    game.sleighLevel = level;
    game.sleighCooldown = 0;
    const pt = game.camera.position.clone();
    pt.set(x, 0, z);
    game.castSleighStrike(pt);
  }

  function queueEnemies(groups, waveNum = 10) {
    game.waveManager.active = true;
    game.waveManager.waveNumber = waveNum;
    if (!Number.isFinite(game.waveManager.spawnTimer) || game.waveManager.spawnTimer > 0.25) {
      game.waveManager.spawnTimer = 0.04;
    }
    for (const g of groups) {
      if (g.delay) {
        game.waveManager.spawnQueue.push({ wait: g.delay });
      }
      for (let i = 0; i < g.count; i++) {
        game.waveManager.spawnQueue.push({
          type: g.type,
          interval: g.interval || 0.35
        });
      }
    }
  }

  // PRE-WARM SCENE BEFORE FRAME 0 so there is ZERO dead empty time!
  // Frostbite Canyon pads:
  // 0(-17,0.5), 1(-17,-5.5), 2(-9,-5.5), 3(-1.5,-5.5), 4(5.5,-5.5),
  // 5(-9,2), 6(-1,2), 7(5.5,2), 8(12,2), 9(-9,9.8), 10(0.5,10), 11(8,10), 12(14.2,-5.5), 13(-1.5,-12.8)
  buildTower(2, 'nutcracker', 2, 1, ['yuleCore']);
  buildTower(5, 'candycane', 2, 2, ['mintMagnet', 'rapidGear']);
  buildTower(3, 'tinsel', 2, 3, ['starAmplifier']);
  buildTower(6, 'snowglobe', 2, 2, ['frostCrystal']);
  queueEnemies([
    { type: 'imp', count: 14, interval: 0.28 },
    { type: 'gingerbread', count: 8, interval: 0.42 },
    { type: 'snowBat', count: 10, interval: 0.30 },
    { type: 'coalGolem', count: 5, interval: 0.65 }
  ], 10);
  // Step 4.5s of pre-warm simulation so enemies are ALREADY marching into the canyon & towers are firing on Frame 0!
  for (let w = 0; w < Math.round(4.5 * fps); w++) {
    game.animate();
  }

  // 2D Compositor Canvas
  const compCanvas = document.createElement('canvas');
  compCanvas.width = W;
  compCanvas.height = H;
  const ctx = compCanvas.getContext('2d');

  const overlayFlakes = Array.from({ length: 56 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.2 + Math.random() * 2.5,
    vx: -22 - Math.random() * 26,
    vy: 28 + Math.random() * 38,
    alpha: 0.25 + Math.random() * 0.55
  }));

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOutSine = (x) => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;

  function envFade(t, start, end, fadeIn = 0.4, fadeOut = 0.4) {
    if (t < start || t > end) return 0;
    return Math.min(clamp01((t - start) / fadeIn), clamp01((end - t) / fadeOut));
  }

  // DRAMATIC LOW-ANGLE, CLOSE-UP & DYNAMIC CAMERA CHOREOGRAPHY ON FROSTBITE CANYON!
  // [tStart, tEnd, [p0x,p0y,p0z], [p1x,p1y,p1z], [l0x,l0y,l0z], [l1x,l1y,l1z]]
  const CAM_SHOTS = [
    // 0.0-5.2: Low sweeping fly-in over the Frostbite Canyon portal & frontline battle
    [0.0, 5.2, [-23, 8.5, 14], [-11, 11.5, 13], [-12, 1.4, -2], [-5, 1.4, -3]],
    // 5.2-10.5: Tight hero close-up diving down onto base-rim Power-Up Accessories & Aurora towers!
    [5.2, 10.5, [-11, 7.2, 9.2], [-3.5, 5.8, 6.2], [-8.5, 1.3, 1.2], [-7.5, 1.3, -1.5]],
    // 10.5-17.8: DROP #1 — Low kinetic tracking shot across King Nutcracker craters & chain lightning!
    [10.5, 17.8, [-14, 9.2, 8.5], [4, 8.8, 11.5], [-6, 1.2, -4], [2, 1.2, -2]],
    // 17.8-22.5: Review #1 (JAV vs BEL) — Smooth orbiting mid-shot over active canyon combat
    [17.8, 22.5, [2, 11.5, 13.5], [10, 10.5, 12.5], [-1, 1.4, -1], [4, 1.4, 1]],
    // 22.5-31.0: DROP #2 — Close-up Aurora Borealis Spectrum Surge (Red -> Green -> Violet) + Sleigh Strike!
    [22.5, 31.0, [-3, 6.8, 9.5], [11.5, 9.5, 12.5], [1.5, 1.6, -2.5], [5.5, 1.4, 0.5]],
    // 31.0-36.5: Review #2 (PIE) + Held Beat — Dramatic pan toward Krampus Portal as bosses emerge!
    [31.0, 36.5, [-2, 12.5, 15.5], [-14, 9.0, 11.5], [-6, 1.6, -2], [-13, 1.8, 1]],
    // 36.5-43.8: FINAL DROP — Ultra-intense low boss battle + Lv.4 Hyper-Sleigh + Violet Aurora fortress!
    [36.5, 43.8, [-15, 7.6, 8.5], [6, 10.8, 14.5], [-7, 1.8, -2], [3, 1.5, 1]],
    // 43.8-48.8: Comedic Review #3 (MUD) — Close hero shot of maxed King Nutcracker blasting craters
    [43.8, 48.8, [3, 7.4, 10.0], [10.5, 8.2, 10.8], [1.5, 1.4, -1.0], [5.5, 1.4, 1.5]],
    // 48.8-55.0: Grand sweeping drone pullback over the entire glowing Aurora Borealis Frostbite Canyon!
    [48.8, 55.0, [8, 14.5, 20], [0, 22.5, 26.5], [2, 1.4, 0], [0, 0.8, -1]]
  ];

  function updateCinematicCamera(t) {
    let shot = CAM_SHOTS[CAM_SHOTS.length - 1];
    for (const s of CAM_SHOTS) {
      if (t >= s[0] && t < s[1]) { shot = s; break; }
    }
    const u = easeInOutSine((t - shot[0]) / Math.max(0.01, shot[1] - shot[0]));
    const px = lerp(shot[2][0], shot[3][0], u);
    const py = lerp(shot[2][1], shot[3][1], u);
    const pz = lerp(shot[2][2], shot[3][2], u);
    const lx = lerp(shot[4][0], shot[5][0], u);
    const ly = lerp(shot[4][1], shot[5][1], u);
    const lz = lerp(shot[4][2], shot[5][2], u);

    // Punchy camera shake on the 3 festival drops + Sleigh Strike impacts!
    let shake = 0;
    for (const hitT of [10.5, 22.5, 25.4, 36.5, 38.6]) {
      const dt = t - hitT;
      if (dt >= 0 && dt < 0.52) {
        shake = Math.max(shake, (1 - dt / 0.52) * 0.48);
      }
    }
    const sx = shake ? Math.sin(t * 82) * shake : 0;
    const sy = shake ? Math.cos(t * 96) * shake * 0.72 : 0;

    game.camera.position.set(px + sx, py + sy, pz);
    game.camera.lookAt(lx, ly, lz);
  }

  const firedEvents = new Set();
  function runEvent(key, t, triggerAt, fn) {
    if (t >= triggerAt && !firedEvents.has(key)) {
      firedEvents.add(key);
      fn();
    }
  }

  function processGameplayChoreography(t) {
    // 5.8s-8.4s: Bolt 3D Power-Up Accessories live onto frontline towers during the close-up!
    runEvent('acc_hero_1', t, 6.1, () => equipAccessory(2, 'rapidGear'));
    runEvent('acc_hero_2', t, 7.0, () => equipAccessory(5, 'scope'));
    runEvent('acc_hero_3', t, 7.8, () => equipAccessory(2, 'mintMagnet'));

    // 10.5s: DROP #1 — Expand central Frostbite Canyon fortress + heavy enemy swarm!
    runEvent('drop1_build', t, 10.5, () => {
      buildTower(4, 'nutcracker', 2, 4, ['yuleCore', 'rapidGear', 'scope']);
      buildTower(7, 'tinsel', 2, 5, ['starAmplifier', 'frostCrystal']);
      buildTower(0, 'snowball', 2, 2, ['frostCrystal', 'starAmplifier']);
      queueEnemies([
        { type: 'coalGolem', count: 8, interval: 0.45 },
        { type: 'wraith', count: 14, interval: 0.25 },
        { type: 'krampusCrow', count: 14, interval: 0.26 },
        { type: 'evilSnowman', count: 7, interval: 0.52 }
      ], 14);
    });

    // 22.5s: DROP #2 — Aurora Borealis Spectrum Surge! Boost towers sequentially Red -> Green -> Blue -> VIOLET!
    runEvent('drop2_aurora_1', t, 22.5, () => {
      buildTower(8, 'nutcracker', 2, 2, ['yuleCore', 'mintMagnet']);
      buildTower(10, 'candycane', 2, 4, ['rapidGear', 'scope']);
      buildTower(11, 'tinsel', 2, 6, ['starAmplifier', 'yuleCore']);
      queueEnemies([
        { type: 'evilSnowman', count: 8, interval: 0.45 },
        { type: 'coalGolem', count: 10, interval: 0.42 },
        { type: 'acolyte', count: 12, interval: 0.30 },
        { type: 'krampusCrow', count: 16, interval: 0.24 }
      ], 18);
    });
    runEvent('drop2_aurora_surge_a', t, 24.0, () => {
      boostTower(4, 6);
      boostTower(6, 5);
    });
    runEvent('drop2_sleigh', t, 24.8, () => {
      fireSleighStrike(-2.0, -5.5, 3); // Lv.4 Hyper-Sleigh!
    });
    runEvent('drop2_aurora_surge_b', t, 26.2, () => {
      boostTower(4, 8);
      boostTower(7, 8);
      boostTower(3, 7);
      boostTower(8, 6);
    });

    // 32.8s: Massive Krampus Boss Siege marching out of the portal!
    runEvent('boss_wave', t, 32.8, () => {
      game.waveManager.spawnQueue = [];
      game.waveManager.spawnTimer = 0.04;
      queueEnemies([
        { type: 'krampus', count: 1, interval: 0.8 },
        { type: 'evilSnowman', count: 8, interval: 0.36 },
        { type: 'krampusCrow', count: 14, interval: 0.22 },
        { type: 'krampus', count: 1, interval: 1.2 },
        { type: 'coalGolem', count: 8, interval: 0.40 },
        { type: 'acolyte', count: 12, interval: 0.28 },
        { type: 'snowBat', count: 16, interval: 0.20 },
        { type: 'krampus', count: 1, interval: 1.5 }
      ], 22);
    });

    // 36.5s: FINAL DROP — Maxed Violet Aurora Fortress + Second Lv.4 Hyper-Sleigh!
    runEvent('final_drop_fortress', t, 36.5, () => {
      buildTower(1, 'nutcracker', 2, 7, ['yuleCore', 'rapidGear', 'mintMagnet']);
      buildTower(9, 'snowball', 2, 5, ['frostCrystal', 'starAmplifier']);
      buildTower(12, 'tinsel', 2, 8, ['starAmplifier', 'scope']);
      buildTower(13, 'candycane', 2, 6, ['rapidGear', 'mintMagnet']);
      boostTower(2, 8);
      boostTower(5, 8);
      boostTower(8, 8);
    });
    runEvent('final_sleigh', t, 38.0, () => {
      fireSleighStrike(-4.0, -2.0, 3);
    });
  }

  function drawLetterboxAndVignette() {
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.34, W / 2, H / 2, W * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,10,24,0.52)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, W, 50);
    ctx.fillRect(0, H - 50, W, 50);

    ctx.fillStyle = 'rgba(56, 189, 248, 0.32)';
    ctx.fillRect(0, 50, W, 1.5);
    ctx.fillRect(0, H - 51.5, W, 1.5);
  }

  function drawSnowOverlay(dt) {
    ctx.save();
    for (const f of overlayFlakes) {
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      if (f.y > H) { f.y = -5; f.x = Math.random() * W; }
      if (f.x < -5) f.x = W + 5;
      ctx.fillStyle = `rgba(240, 249, 255, ${f.alpha})`;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRoundedRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawCenterCaption(text, subtext, alpha, scale = 1, accent = '#fde047') {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H / 2);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const grad = ctx.createLinearGradient(-500, 0, 500, 0);
    grad.addColorStop(0, 'rgba(6, 12, 26, 0)');
    grad.addColorStop(0.2, 'rgba(6, 12, 26, 0.76)');
    grad.addColorStop(0.8, 'rgba(6, 12, 26, 0.76)');
    grad.addColorStop(1, 'rgba(6, 12, 26, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-540, -64, 1080, 128);

    ctx.shadowColor = 'rgba(0,0,0,0.92)';
    ctx.shadowBlur = 18;
    ctx.font = '900 44px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(text, 0, subtext ? -12 : 0);

    if (subtext) {
      ctx.font = '800 20px "Nunito", sans-serif';
      ctx.fillStyle = accent;
      ctx.fillText(subtext, 0, 32);
    }
    ctx.restore();
  }

  function drawTitleLockup(alpha, scale = 1, showCTA = false) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, showCTA ? H * 0.42 : H * 0.48);
    ctx.scale(scale, scale);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    const rg = ctx.createRadialGradient(0, 0, 40, 0, 0, 540);
    rg.addColorStop(0, 'rgba(7, 14, 30, 0.84)');
    rg.addColorStop(0.6, 'rgba(7, 14, 30, 0.40)');
    rg.addColorStop(1, 'rgba(7, 14, 30, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-W, -H, W * 2, H * 2);

    ctx.font = '900 16px "Nunito", sans-serif';
    ctx.fillStyle = '#67e8f9';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 10;
    ctx.fillText('★  MIDNIGHT DROP #2 (v1.2)  •  FROSTBITE CANYON  ★', 0, -76);

    const tg = ctx.createLinearGradient(0, -52, 0, 14);
    tg.addColorStop(0, '#fffbeb');
    tg.addColorStop(0.45, '#fde047');
    tg.addColorStop(1, '#f59e0b');
    ctx.font = '900 68px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(245, 158, 11, 0.48)';
    ctx.shadowBlur = 24;
    ctx.fillText("SANTA'S WORKSHOP", 0, -18);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-220, 30);
    ctx.lineTo(220, 30);
    ctx.stroke();

    ctx.font = '900 32px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = '#fca5a5';
    ctx.shadowColor = 'rgba(220, 38, 38, 0.7)';
    ctx.shadowBlur = 16;
    ctx.fillText('SIEGE OF KRAMPUS', 0, 66);

    if (showCTA) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.font = '800 16px "Nunito", sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('🗺️ FROSTBITE CANYON    •    🎁 3D POWER-UP RELICS    •    🌈 AURORA OVERCLOCK DECAY', 0, 126);

      drawRoundedRect(-215, 154, 430, 52, 26);
      const btnGrad = ctx.createLinearGradient(-215, 154, 215, 206);
      btnGrad.addColorStop(0, '#dc2626');
      btnGrad.addColorStop(1, '#b91c1c');
      ctx.fillStyle = btnGrad;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#fde047';
      ctx.stroke();

      ctx.font = '900 22px "Nunito", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowBlur = 0;
      ctx.fillText('🎄  DETHRONE JAV AT MIDNIGHT!', 0, 181);

      drawRoundedRect(-175, 214, 350, 30, 15);
      ctx.fillStyle = 'rgba(5, 10, 24, 0.78)';
      ctx.fill();
      ctx.font = '700 17px "Nunito", sans-serif';
      ctx.fillStyle = '#bae6fd';
      ctx.fillText('rrmudry.github.io/Santas_Workshop', 0, 229);
    }

    ctx.restore();
  }

  function drawLowerThird(title, subtitle, alpha, isBoss = false) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const slideX = (1 - easeOutCubic(alpha)) * -36;
    ctx.translate(64 + slideX, H - 152);

    drawRoundedRect(0, 0, 670, 82, 12);
    ctx.fillStyle = isBoss ? 'rgba(69, 10, 10, 0.86)' : 'rgba(10, 18, 36, 0.84)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = isBoss ? '#f87171' : '#38bdf8';
    ctx.stroke();

    drawRoundedRect(0, 0, 8, 82, 4);
    ctx.fillStyle = isBoss ? '#ef4444' : '#fde047';
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.font = '900 26px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = isBoss ? '#fecaca' : '#fde047';
    ctx.fillText(title, 26, 30);

    ctx.font = '800 16px "Nunito", sans-serif';
    ctx.fillStyle = '#f1f5f9';
    ctx.fillText(subtitle, 26, 59);
    ctx.restore();
  }

  function drawReviewCard({ stars, maxStars = 5, quoteLine1, quoteLine2, source, badge, alpha, isComedic = false }) {
    if (alpha <= 0.005) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const popScale = 0.92 + 0.08 * easeOutCubic(alpha);
    ctx.translate(W / 2, H / 2);
    ctx.scale(popScale, popScale);

    const cardW = 900;
    const cardH = quoteLine2 ? 252 : 216;
    drawRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    ctx.fillStyle = isComedic ? 'rgba(30, 10, 18, 0.90)' : 'rgba(9, 17, 34, 0.88)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isComedic ? '#f87171' : '#fbbf24';
    ctx.stroke();

    drawRoundedRect(-185, -cardH / 2 - 17, 370, 34, 17);
    ctx.fillStyle = isComedic ? '#991b1b' : '#b45309';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isComedic ? '#fca5a5' : '#fde047';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 14px "Nunito", sans-serif';
    ctx.fillStyle = '#fffbeb';
    ctx.fillText(badge || 'LEADERBOARD REPORT', 0, -cardH / 2);

    let starStr = '';
    for (let i = 0; i < maxStars; i++) starStr += i < stars ? '★' : '☆';
    ctx.font = '900 34px "Nunito", sans-serif';
    ctx.fillStyle = isComedic ? '#f87171' : '#fde047';
    ctx.shadowColor = isComedic ? 'rgba(248,113,113,0.55)' : 'rgba(253,224,71,0.55)';
    ctx.shadowBlur = 14;
    ctx.fillText(starStr.split('').join(' '), 0, -cardH / 2 + 48);

    ctx.shadowBlur = 6;
    ctx.shadowColor = 'rgba(0,0,0,0.85)';
    ctx.font = '800 30px "Nunito", sans-serif';
    ctx.fillStyle = '#ffffff';
    if (quoteLine2) {
      ctx.fillText(quoteLine1, 0, -6);
      ctx.fillText(quoteLine2, 0, 34);
    } else {
      ctx.fillText(quoteLine1, 0, 10);
    }

    ctx.shadowBlur = 0;
    ctx.font = '900 18px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = isComedic ? '#fca5a5' : '#7dd3fc';
    ctx.fillText(`—  ${source}  —`, 0, cardH / 2 - 34);
    ctx.restore();
  }

  // Dedicated high-click-through YouTube Thumbnail composer (captured at peak action!)
  function renderYouTubeThumbnail() {
    const tCanvas = document.createElement('canvas');
    tCanvas.width = W;
    tCanvas.height = H;
    const tctx = tCanvas.getContext('2d');

    // Draw the peak-action 3D WebGL frame
    tctx.drawImage(game.canvas, 0, 0, W, H);

    // Dramatic dark edge vignette + bottom-left readability gradient
    const leftGrad = tctx.createLinearGradient(0, 0, W * 0.72, 0);
    leftGrad.addColorStop(0, 'rgba(4, 10, 24, 0.88)');
    leftGrad.addColorStop(0.55, 'rgba(4, 10, 24, 0.52)');
    leftGrad.addColorStop(1, 'rgba(4, 10, 24, 0.08)');
    tctx.fillStyle = leftGrad;
    tctx.fillRect(0, 0, W, H);

    // Bright golden outer border frame
    tctx.strokeStyle = '#fde047';
    tctx.lineWidth = 10;
    tctx.strokeRect(5, 5, W - 10, H - 10);

    // Top-left bright red/gold "v1.2 MIDNIGHT UPDATE" burst badge
    tctx.save();
    tctx.translate(48, 42);
    tctx.fillStyle = '#dc2626';
    tctx.strokeStyle = '#fde047';
    tctx.lineWidth = 4;
    tctx.beginPath();
    tctx.roundRect(0, 0, 380, 56, 14);
    tctx.fill();
    tctx.stroke();
    tctx.font = '900 28px "Nunito", sans-serif';
    tctx.fillStyle = '#ffffff';
    tctx.textAlign = 'center';
    tctx.textBaseline = 'middle';
    tctx.fillText('🔥 v1.2 MIDNIGHT UPDATE', 190, 29);
    tctx.restore();

    // Giant stacked YouTube title
    tctx.save();
    tctx.textAlign = 'left';
    tctx.textBaseline = 'alphabetic';
    tctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
    tctx.shadowBlur = 18;
    tctx.shadowOffsetY = 6;

    tctx.font = '900 76px "Cinzel Decorative", Georgia, serif';
    tctx.lineWidth = 10;
    tctx.strokeStyle = '#0f172a';
    tctx.strokeText("SANTA'S", 48, 200);
    const g1 = tctx.createLinearGradient(0, 120, 0, 210);
    g1.addColorStop(0, '#ffffff');
    g1.addColorStop(0.5, '#fde047');
    g1.addColorStop(1, '#f59e0b');
    tctx.fillStyle = g1;
    tctx.fillText("SANTA'S", 48, 200);

    tctx.strokeText('WORKSHOP', 48, 282);
    tctx.fillText('WORKSHOP', 48, 282);

    // 3 bold feature pills on the left
    const pills = [
      { text: '🗺️ NEW PATH: FROSTBITE CANYON', bg: '#0284c7', border: '#67e8f9' },
      { text: '🎁 3D TOWER POWER-UP RELICS', bg: '#9333ea', border: '#f472b6' },
      { text: '🌈 AURORA OVERCLOCK + DECAY', bg: '#b45309', border: '#fde047' }
    ];
    pills.forEach((p, i) => {
      const py = 326 + i * 68;
      tctx.shadowBlur = 12;
      tctx.fillStyle = p.bg;
      tctx.strokeStyle = p.border;
      tctx.lineWidth = 3.5;
      tctx.beginPath();
      tctx.roundRect(48, py, 515, 52, 14);
      tctx.fill();
      tctx.stroke();

      tctx.shadowBlur = 4;
      tctx.font = '900 24px "Nunito", sans-serif';
      tctx.fillStyle = '#ffffff';
      tctx.textBaseline = 'middle';
      tctx.fillText(p.text, 70, py + 27);
    });

    // Bottom-right Leaderboard Troll Stamp!
    tctx.save();
    tctx.translate(W - 385, H - 150);
    tctx.rotate(-0.05);
    tctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
    tctx.strokeStyle = '#fde047';
    tctx.lineWidth = 4;
    tctx.beginPath();
    tctx.roundRect(0, 0, 340, 108, 16);
    tctx.fill();
    tctx.stroke();

    tctx.textAlign = 'center';
    tctx.font = '900 20px "Nunito", sans-serif';
    tctx.fillStyle = '#fde047';
    tctx.fillText('👑 CAN YOU BEAT JAV?', 170, 34);
    tctx.font = '900 26px "Nunito", sans-serif';
    tctx.fillStyle = '#fca5a5';
    tctx.fillText('WAVE 32 • 293,435 PTS', 170, 74);
    tctx.restore();

    tctx.restore();
    return tCanvas.toDataURL('image/jpeg', 0.95).slice(23);
  }

  const totalDuration = totalFrames / fps;
  let thumbnailSaved = false;

  for (let f = 0; f < totalFrames; f++) {
    const t = f * FIXED_DT;

    processGameplayChoreography(t);
    updateCinematicCamera(t);

    game.animate();

    // Capture peak-action YouTube thumbnail during the Final Drop (39.1s: Violet Aurora + Hyper-Sleigh + Craters + Krampus!)
    if (!thumbnailSaved && t >= 39.1) {
      thumbnailSaved = true;
      const thumbB64 = renderYouTubeThumbnail();
      await window.__saveThumbnail(thumbB64);
    }

    ctx.drawImage(game.canvas, 0, 0, W, H);
    drawSnowOverlay(FIXED_DT);
    drawLetterboxAndVignette();

    // Cold Open captions
    if (t < 5.15) {
      const a1 = envFade(t, 0.45, 2.55, 0.38, 0.35);
      if (a1 > 0) drawCenterCaption('THINK WAVE 32 WAS EASY?', 'MIDNIGHT UPDATE v1.2 IS HERE', a1, 0.96 + 0.04 * (t / 2.6), '#67e8f9');
      const a2 = envFade(t, 2.75, 5.05, 0.35, 0.25);
      if (a2 > 0) drawCenterCaption('NEW PATH. NEW RELICS.', 'AND OVERCLOCK NOW DECAYS.', a2, 0.96 + 0.06 * ((t - 2.75) / 2.2), '#fca5a5');
    }

    // Title Lockup during accelerating buildup (5.2s - 8.6s)
    const titleA = envFade(t, 5.2, 8.6, 0.32, 0.20);
    if (titleA > 0) {
      drawTitleLockup(titleA, 0.92 + 0.10 * easeOutCubic((t - 5.2) / 3.4), false);
    }

    // Held Beat #1 (8.65s - 10.48s)
    if (t >= 8.65 && t < 10.48) {
      const holdA = envFade(t, 8.65, 10.48, 0.16, 0.12);
      ctx.fillStyle = `rgba(4, 8, 20, ${holdA * 0.34})`;
      ctx.fillRect(0, 0, W, H);
      const subHold = t < 9.55 ? 'BOLT ON YOUR RELICS...' : 'DROP THE AURORA!';
      drawCenterCaption('WAIT FOR IT...', subHold, holdA, 0.96 + 0.08 * ((t - 8.65) / 1.8), '#fde047');
    }

    // Held Beat #2 (35.25s - 36.48s)
    if (t >= 35.25 && t < 36.48) {
      const hold2A = envFade(t, 35.25, 36.48, 0.14, 0.10);
      ctx.fillStyle = `rgba(18, 4, 12, ${hold2A * 0.32})`;
      ctx.fillRect(0, 0, W, H);
      drawCenterCaption('RE-BOOST NOW...', 'KRAMPUS WAVE INCOMING!', hold2A, 0.96 + 0.08 * ((t - 35.25) / 1.23), '#fca5a5');
    }

    // Crisp white flash on the 3 festival drops!
    for (const hitT of [10.5, 22.5, 36.5]) {
      const dtHit = t - hitT;
      if (dtHit >= 0 && dtHit < 0.26) {
        ctx.fillStyle = `rgba(255, 251, 235, ${(1 - dtHit / 0.26) * 0.50})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    // Feature Callout #1: New Path + 3D Power-Up Accessories + Fiery Craters
    const m1A = envFade(t, 10.9, 17.4, 0.35, 0.40);
    if (m1A > 0) {
      drawLowerThird('NEW PATH & 3D POWER-UP RELICS', 'Frostbite Canyon  •  Draft 1 of 3 Accessories Every 3rd Wave  •  Up to 3 Per Tower', m1A, false);
    }

    // LEADERBOARD TROLL REVIEW #1: JAV vs BEL (175-point gap!)
    const r1A = envFade(t, 17.8, 22.4, 0.35, 0.35);
    if (r1A > 0) {
      drawReviewCard({
        stars: 5,
        quoteLine1: '"Beat BEL by 175 points on Wave 32.',
        quoteLine2: 'Wait—Overclock DECAYS now?! My #1 crown is cooked."',
        source: 'JAV  (#1 ON LEADERBOARD • CURRENTLY SWEATING)',
        badge: '★  TOP-10 LEADERBOARD ALERT  ★',
        alpha: r1A
      });
    }

    // Feature Callout #2: Aurora Borealis Overclock Spectrum + Decay + Re-Boost
    const m2A = envFade(t, 23.0, 30.6, 0.35, 0.40);
    if (m2A > 0) {
      drawLowerThird('AURORA BOREALIS OVERCLOCK', 'Red → Violet Light Spectrum Energy  •  Gradual Combat Decay  •  Re-Boost Anytime!', m2A, false);
    }

    // LEADERBOARD TROLL REVIEW #2: PIE (holds 3 of the Top 10 spots!)
    const r2A = envFade(t, 31.0, 35.1, 0.30, 0.30);
    if (r2A > 0) {
      drawReviewCard({
        stars: 5,
        quoteLine1: '"I own THREE spots in the Top 10 and still lost to JAV & BEL.',
        quoteLine2: 'Time to bolt 3 relics onto King Nutcracker."',
        source: 'PIE  (#3, #7 & #9 • CERTIFIED NO-LIFER)',
        badge: '★  HALL OF FAME GRINDER REVIEW  ★',
        alpha: r2A
      });
    }

    // Feature Callout #3: Rebalanced Boss Siege + Fiery Blast Craters + Chromebook Speed Boost
    const bossA = envFade(t, 36.6, 43.4, 0.30, 0.40);
    if (bossA > 0) {
      drawLowerThird('HARDER WAVES & FIERY CRATERS', 'Rebalanced Endless Siege  •  Scorched-Earth Blasts  •  Chromebook Turbo Mode', bossA, true);
    }

    // COMEDIC VINYL-STOP REVIEW #3: Trolling MUD (#8 & #10) + JOE (#4) + PUP (#5)!
    const r3A = envFade(t, 43.8, 48.6, 0.25, 0.40);
    if (r3A > 0) {
      drawReviewCard({
        stars: 1,
        quoteLine1: '"I literally BUILT this game and I\'m #8 behind JAV, BEL, PIE, JOE & PUP.',
        quoteLine2: 'So I buffed the waves and made Overclock decay. Good luck."',
        source: 'MUD  (#8 & #10 • SALTY GAME DEV)',
        badge: '1 STAR  •  DEVELOPER REVENGE PATCH',
        alpha: r3A,
        isComedic: true
      });
    }

    // End Slate
    const endA = envFade(t, 48.8, totalDuration, 0.45, 0.85);
    if (endA > 0) {
      drawTitleLockup(endA, 0.96, true);
    }

    if (t < 0.55) {
      ctx.fillStyle = `rgba(4, 8, 18, ${1 - t / 0.55})`;
      ctx.fillRect(0, 0, W, H);
    } else if (t > totalDuration - 0.85) {
      ctx.fillStyle = `rgba(4, 8, 18, ${clamp01((t - (totalDuration - 0.85)) / 0.85)})`;
      ctx.fillRect(0, 0, W, H);
    }

    const jpgDataUrl = compCanvas.toDataURL('image/jpeg', 0.93);
    await window.__writeFrame(jpgDataUrl.slice(23), f);
  }
}

async function main() {
  if (!fs.existsSync(DIST_DIR)) {
    throw new Error(`dist directory not found at ${DIST_DIR}. Run npm run build in Santas_Workshop first.`);
  }
  fs.mkdirSync(PREVIEWS_DIR, { recursive: true });

  console.log(`🎄 Starting local static server for Santas_Workshop/dist...`);
  const { server, url } = await startStaticServer(DIST_DIR);
  console.log(`   Serving at ${url}`);

  let browser;
  let ffmpeg;
  try {
    console.log('🎬 Launching Chrome for deterministic v1.2 offline render...');
    browser = await puppeteer.launch({
      headless: 'new',
      protocolTimeout: 900000,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--autoplay-policy=no-user-gesture-required',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--window-size=1280,720'
      ]
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    page.on('pageerror', (err) => console.error('[PAGE ERROR]', err.message));

    console.log('🎮 Loading Santa\'s Workshop v1.2 (Wednesday Map: Frostbite Canyon)...');
    await page.goto(`${url}?map=wed`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => Boolean(window.__game), { timeout: 20000 });

    // 1. Render offline 140 BPM high-intensity stereo WAV
    console.log('🎵 Rendering 54.5s 140 BPM High-Intensity Carol of the Bells Electro-Festival Remix...');
    const wavBase64 = await page.evaluate(renderIntenseSoundtrackWav, TOTAL_DURATION);
    const wavPath = path.join(OUTPUT_DIR, 'soundtrack-v1.2.wav');
    fs.writeFileSync(wavPath, Buffer.from(wavBase64, 'base64'));
    console.log(`   ✅ Audio rendered: ${(fs.statSync(wavPath).size / (1024 * 1024)).toFixed(2)} MB WAV`);

    // 2. Spawn FFmpeg muxer accepting piped JPEG frames at locked constant FPS + WAV audio
    const outPath = path.join(OUTPUT_DIR, 'santas-workshop-trailer-v1.2.mp4');
    const thumbPath = path.join(OUTPUT_DIR, 'youtube-thumbnail-v1.2.jpg');
    console.log(`🎥 Rendering ${TOTAL_FRAMES} deterministic frames at locked ${FPS} fps -> H.264 MP4...`);

    ffmpeg = spawn(ffmpegPath, [
      '-y',
      '-f', 'image2pipe',
      '-vcodec', 'mjpeg',
      '-framerate', String(FPS),
      '-i', 'pipe:0',
      '-i', wavPath,
      '-c:v', 'libx264',
      '-pix_fmt', 'yuv420p',
      '-crf', '17',
      '-preset', 'fast',
      '-r', String(FPS),
      '-c:a', 'aac',
      '-b:a', '256k',
      '-movflags', '+faststart',
      '-shortest',
      outPath
    ], { stdio: ['pipe', 'ignore', 'pipe'] });

    let ffmpegErr = '';
    ffmpeg.stderr.on('data', (d) => { ffmpegErr += d.toString(); });

    const startTime = Date.now();
    let lastPct = -1;

    await page.exposeFunction('__saveThumbnail', async (b64) => {
      fs.writeFileSync(thumbPath, Buffer.from(b64, 'base64'));
      console.log(`   🖼️ YouTube Thumbnail saved: ${thumbPath}`);
    });

    await page.exposeFunction('__writeFrame', async (b64, frameIdx) => {
      const buf = Buffer.from(b64, 'base64');
      if (!ffmpeg.stdin.write(buf)) {
        await once(ffmpeg.stdin, 'drain');
      }
      const pct = Math.floor(((frameIdx + 1) / TOTAL_FRAMES) * 10) * 10;
      if (pct !== lastPct && pct > 0) {
        lastPct = pct;
        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`   [${pct}%] Frame ${frameIdx + 1}/${TOTAL_FRAMES} (${elapsed}s elapsed)`);
      }
    });

    await page.evaluate(renderFramesDeterministically, { fps: FPS, totalFrames: TOTAL_FRAMES });

    ffmpeg.stdin.end();
    const [code] = await once(ffmpeg, 'close');
    if (code !== 0) {
      throw new Error(`FFmpeg exited with code ${code}:\n${ffmpegErr.slice(-1200)}`);
    }

    const sizeMB = (fs.statSync(outPath).size / (1024 * 1024)).toFixed(2);
    const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`✅ Butter-smooth ${FPS}fps HD v1.2 trailer saved to: ${outPath}`);
    console.log(`   Duration: ${TOTAL_DURATION}s | Locked CFR: ${FPS} fps | Size: ${sizeMB} MB | Render time: ${totalSec}s`);
  } finally {
    if (browser) await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ Trailer generation failed:', err);
  process.exit(1);
});
