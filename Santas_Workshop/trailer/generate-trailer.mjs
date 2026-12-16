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
const PREVIEWS_DIR = path.join(OUTPUT_DIR, 'previews');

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
// PHASE 1: OFFLINE FESTIVAL EDM / TECHNO CAROL OF THE BELLS (48kHz WAV)
// Trolls World Tour style: HUGE accelerating build, dramatic held-beat
// suspension ("WAIT FOR IT..."), then clean euphoric 128 BPM festival drop!
// Zero "womp-womp" dubstep wobble — pure crisp four-on-the-floor energy!
// ============================================================
async function renderDubstepWavInBrowser(totalDuration) {
  const sampleRate = 48000;
  const totalSamples = Math.ceil(sampleRate * totalDuration);
  const audioCtx = new OfflineAudioContext(2, totalSamples, sampleRate);

  const masterGain = audioCtx.createGain();
  masterGain.gain.setValueAtTime(0.92, 0);

  const compressor = audioCtx.createDynamicsCompressor();
  compressor.threshold.setValueAtTime(-11, 0);
  compressor.knee.setValueAtTime(10, 0);
  compressor.ratio.setValueAtTime(5.0, 0);
  compressor.attack.setValueAtTime(0.003, 0);
  compressor.release.setValueAtTime(0.11, 0);

  masterGain.connect(compressor);
  compressor.connect(audioCtx.destination);

  // Sidechain-pumped bus (pumps cleanly on every four-on-the-floor kick!)
  const sidechainBus = audioCtx.createGain();
  sidechainBus.gain.setValueAtTime(1.0, 0);
  sidechainBus.connect(masterGain);

  function duckSidechain(time, depth = 0.24, release = 0.16) {
    sidechainBus.gain.cancelScheduledValues(time);
    sidechainBus.gain.setValueAtTime(1.0, Math.max(0, time - 0.002));
    sidechainBus.gain.linearRampToValueAtTime(depth, time + 0.006);
    sidechainBus.gain.exponentialRampToValueAtTime(1.0, time + release);
  }

  // Concert Hall Shimmer Reverb Bus
  const reverbLen = Math.floor(sampleRate * 1.5);
  const reverbBuf = audioCtx.createBuffer(2, reverbLen, sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = reverbBuf.getChannelData(ch);
    for (let i = 0; i < reverbLen; i++) {
      const decay = Math.pow(1 - i / reverbLen, 2.7);
      data[i] = (Math.random() * 2 - 1) * decay * 0.42;
    }
  }
  const convolver = audioCtx.createConvolver();
  convolver.buffer = reverbBuf;
  const reverbSend = audioCtx.createGain();
  reverbSend.gain.setValueAtTime(0.24, 0);
  reverbSend.connect(convolver);
  convolver.connect(sidechainBus);

  // Shared white noise buffer
  const noiseLen = sampleRate * 2;
  const noiseBuf = audioCtx.createBuffer(1, noiseLen, sampleRate);
  const nd = noiseBuf.getChannelData(0);
  for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;

  function playCarillonBell(time, freq, dur, vol, bright = false) {
    const partials = [
      [1.0, 1.0, 1.0],
      [2.0, 0.48, 0.55],
      [3.0, 0.18, 0.32]
    ];
    for (const [ratio, rg, df] of partials) {
      const osc = audioCtx.createOscillator();
      osc.type = bright && ratio === 1.0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * ratio, time);
      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * rg, time + 0.004);
      g.gain.exponentialRampToValueAtTime(0.0002, time + dur * df);
      osc.connect(g);
      g.connect(masterGain);
      g.connect(reverbSend);
      osc.start(time);
      osc.stop(time + dur * df + 0.03);
    }
  }

  // Clean, punchy EDM driving bassline (NO wobble / NO womp!)
  function playFestivalBass(time, freq, dur, vol = 0.36) {
    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(freq * 0.5, time);
    const subG = audioCtx.createGain();
    subG.gain.setValueAtTime(0.0001, time);
    subG.gain.linearRampToValueAtTime(vol * 0.9, time + 0.008);
    subG.gain.exponentialRampToValueAtTime(0.0004, time + dur);
    sub.connect(subG);
    subG.connect(sidechainBus);
    sub.start(time);
    sub.stop(time + dur + 0.02);

    // Crisp detuned saw pluck bass (classic Techno / Progressive House)
    for (const det of [-6, 6]) {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(det, time);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1650, time);
      lp.frequency.exponentialRampToValueAtTime(280, time + dur * 0.85);
      lp.Q.setValueAtTime(1.4, time);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * 0.36, time + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0004, time + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(sidechainBus);
      osc.start(time);
      osc.stop(time + dur + 0.02);
    }
  }

  // Soaring euphoric festival synth lead (Trolls Techno Reef / Daft Punk sparkle!)
  function playFestivalLead(time, freq, dur, vol = 0.14) {
    for (const det of [-9, 0, 9]) {
      const osc = audioCtx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, time);
      osc.detune.setValueAtTime(det, time);

      const lp = audioCtx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(4800, time);
      lp.frequency.exponentialRampToValueAtTime(1800, time + dur);

      const g = audioCtx.createGain();
      g.gain.setValueAtTime(0.0001, time);
      g.gain.linearRampToValueAtTime(vol * 0.42, time + 0.008);
      g.gain.setValueAtTime(vol * 0.36, time + dur * 0.65);
      g.gain.exponentialRampToValueAtTime(0.0003, time + dur);

      osc.connect(lp);
      lp.connect(g);
      g.connect(sidechainBus);
      g.connect(reverbSend);
      osc.start(time);
      osc.stop(time + dur + 0.03);
    }
  }

  function playSupersawPad(time, freqs, dur, vol, bright = 2200) {
    for (const freq of freqs) {
      for (const det of [-12, 12]) {
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq, time);
        osc.detune.setValueAtTime(det, time);
        const filt = audioCtx.createBiquadFilter();
        filt.type = 'lowpass';
        filt.frequency.setValueAtTime(bright * 0.55, time);
        filt.frequency.linearRampToValueAtTime(bright, time + Math.min(0.22, dur * 0.3));
        filt.frequency.linearRampToValueAtTime(bright * 0.75, time + dur);
        const g = audioCtx.createGain();
        g.gain.setValueAtTime(0.0001, time);
        g.gain.linearRampToValueAtTime(vol, time + 0.04);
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

  // Punchy 4-on-the-floor Festival Kick
  function playFestivalKick(time, vol = 0.72, duck = true) {
    if (duck) duckSidechain(time, 0.22, 0.16);
    const osc = audioCtx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(165, time);
    osc.frequency.exponentialRampToValueAtTime(44, time + 0.11);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0004, time + 0.26);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.28);

    const click = audioCtx.createBufferSource();
    click.buffer = noiseBuf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3200, time);
    const cg = audioCtx.createGain();
    cg.gain.setValueAtTime(vol * 0.32, time);
    cg.gain.exponentialRampToValueAtTime(0.0004, time + 0.018);
    click.connect(bp);
    bp.connect(cg);
    cg.connect(masterGain);
    click.start(time, 0.1, 0.025);
  }

  // Crisp layered Festival Clap + Snare
  function playFestivalClap(time, vol = 0.42, isBuild = false) {
    const offsets = isBuild ? [0] : [0, 0.011, 0.022];
    for (const off of offsets) {
      const src = audioCtx.createBufferSource();
      src.buffer = noiseBuf;
      const bp = audioCtx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(isBuild ? 1800 : 1550, time + off);
      bp.Q.setValueAtTime(1.1, time + off);
      const ng = audioCtx.createGain();
      ng.gain.setValueAtTime(0.0001, time + off);
      ng.gain.linearRampToValueAtTime(vol * (isBuild ? 0.8 : 0.62), time + off + 0.003);
      ng.gain.exponentialRampToValueAtTime(0.0004, time + off + (isBuild ? 0.14 : 0.22));
      src.connect(bp);
      bp.connect(ng);
      ng.connect(masterGain);
      ng.connect(reverbSend);
      src.start(time + off, Math.random() * 0.8, 0.25);
    }

    const body = audioCtx.createOscillator();
    body.type = 'triangle';
    body.frequency.setValueAtTime(220, time);
    body.frequency.exponentialRampToValueAtTime(140, time + 0.06);
    const bg = audioCtx.createGain();
    bg.gain.setValueAtTime(vol * 0.5, time);
    bg.gain.exponentialRampToValueAtTime(0.0004, time + 0.09);
    body.connect(bg);
    bg.connect(masterGain);
    body.start(time);
    body.stop(time + 0.11);
  }

  function playHatOrSleigh(time, vol = 0.09, isSleigh = false) {
    const src = audioCtx.createBufferSource();
    src.buffer = noiseBuf;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(isSleigh ? 7200 : 10200, time);
    bp.Q.setValueAtTime(isSleigh ? 2.6 : 1.5, time);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.0001, time);
    g.gain.linearRampToValueAtTime(vol, time + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0003, time + (isSleigh ? 0.12 : 0.05));
    src.connect(bp);
    bp.connect(g);
    g.connect(masterGain);
    src.start(time, Math.random() * 1.1, isSleigh ? 0.14 : 0.06);
  }

  function playDropImpact(time, vol = 0.82) {
    const sub = audioCtx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(115, time);
    sub.frequency.exponentialRampToValueAtTime(30, time + 0.85);
    const sg = audioCtx.createGain();
    sg.gain.setValueAtTime(vol, time);
    sg.gain.exponentialRampToValueAtTime(0.0003, time + 1.15);
    sub.connect(sg);
    sg.connect(masterGain);
    sub.start(time);
    sub.stop(time + 1.2);

    const crash = audioCtx.createBufferSource();
    crash.buffer = noiseBuf;
    const hp = audioCtx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2600, time);
    const cg = audioCtx.createGain();
    cg.gain.setValueAtTime(vol * 0.44, time);
    cg.gain.exponentialRampToValueAtTime(0.0003, time + 1.1);
    crash.connect(hp);
    hp.connect(cg);
    cg.connect(masterGain);
    cg.connect(reverbSend);
    crash.start(time, 0, 1.15);
  }

  function playRiser(time, dur = 3.2, vol = 0.28) {
    // Rising shimmer synth pitch sweep
    const osc = audioCtx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(146.83, time);
    osc.frequency.exponentialRampToValueAtTime(1174.66, time + dur);
    const filt = audioCtx.createBiquadFilter();
    filt.type = 'bandpass';
    filt.frequency.setValueAtTime(360, time);
    filt.frequency.exponentialRampToValueAtTime(5400, time + dur);
    filt.Q.setValueAtTime(2.6, time);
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

    // Sweeping white-noise uplifter
    const n = audioCtx.createBufferSource();
    n.buffer = noiseBuf;
    n.loop = true;
    const bp = audioCtx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(450, time);
    bp.frequency.exponentialRampToValueAtTime(7000, time + dur);
    bp.Q.setValueAtTime(2.0, time);
    const ng = audioCtx.createGain();
    ng.gain.setValueAtTime(0.0001, time);
    ng.gain.exponentialRampToValueAtTime(vol * 0.72, time + dur - 0.03);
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
    osc.frequency.setValueAtTime(220, time);
    osc.frequency.exponentialRampToValueAtTime(32, time + 0.38);
    const lp = audioCtx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1400, time);
    lp.frequency.exponentialRampToValueAtTime(120, time + 0.38);
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.36, time);
    g.gain.exponentialRampToValueAtTime(0.0004, time + 0.42);
    osc.connect(lp);
    lp.connect(g);
    g.connect(masterGain);
    osc.start(time);
    osc.stop(time + 0.45);
  }

  // Schedule 128 BPM Festival EDM / Trolls-Style Held-Beat Carol of the Bells!
  const BPM = 128;
  const BEAT = 60 / BPM;       // 0.46875s
  const EIGHTH = BEAT / 2;     // 0.234375s
  const BAR = BEAT * 4;        // 1.875s

  const PROG = [
    { root: 73.42, chord: [146.83, 220.0, 293.66, 349.23] },  // Dm
    { root: 65.41, chord: [130.81, 196.0, 261.63, 329.63] },  // C
    { root: 58.27, chord: [116.54, 174.61, 233.08, 293.66] }, // Bb
    { root: 55.00, chord: [110.0, 164.81, 220.0, 277.18] }    // A
  ];
  const CAROL_LOW = [587.33, 523.25, 587.33, 440.0];
  const CAROL_MID = [698.46, 659.25, 698.46, 587.33];
  const CAROL_HIGH = [880.0, 783.99, 880.0, 698.46];
  const CAROL_PEAK = [1046.5, 987.77, 880.0, 783.99];

  // ================================================================
  // 1) COLD OPEN & HUGE TROLLS-STYLE HELD BUILDUP (0.0s - 10.5s)
  // ================================================================
  // 0.0s - 5.2s: Shimmering Carol of the Bells intro
  playSupersawPad(0.02, [146.83, 220.0, 293.66], 5.15, 0.045, 720);
  for (let i = 0; i < 16; i++) {
    const at = 0.20 + i * 0.31;
    if (at < 5.15) playCarillonBell(at, CAROL_LOW[i % 4], 1.25, 0.095, false);
  }

  // 5.2s - 8.6s: MASSIVE accelerating festival buildup (1/4 -> 1/8 -> 1/16 -> 1/32!)
  playRiser(5.2, 3.4, 0.34);
  playSupersawPad(5.2, [146.83, 220.0, 293.66, 349.23], 3.38, 0.06, 2600);
  // Quarter-note kicks + claps (5.2 - 6.6)
  for (let i = 0; i < 4; i++) {
    playFestivalKick(5.2 + i * 0.35, 0.56, false);
    playFestivalClap(5.2 + i * 0.35, 0.24 + i * 0.03, true);
  }
  // Eighth-note roll (6.6 - 7.6)
  for (let i = 0; i < 6; i++) {
    playFestivalClap(6.6 + i * 0.165, 0.32 + i * 0.02, true);
    playCarillonBell(6.6 + i * 0.165, CAROL_HIGH[i % 4], 0.45, 0.085, true);
  }
  // Rapid 16th/32nd frenzy right into the cutoff at 8.60s!
  for (let i = 0; i < 12; i++) {
    playFestivalClap(7.6 + i * 0.082, 0.38 + i * 0.014, true);
  }

  // 8.60s - 10.50s: THE LEGENDARY 1.9-SECOND "WAIT FOR IT..." HELD BEAT!
  // Total silence except a tiny shimmering high music-box sparkle + heartbeat tick!
  playCarillonBell(8.95, 1174.66, 1.1, 0.075, false);  // single delicate high D6 twinkle
  playHatOrSleigh(9.55, 0.065, true);                  // tiny sleigh-bell shimmer
  playCarillonBell(9.95, 1318.51, 0.5, 0.06, false);   // tiny E6 sparkle
  // Quick crisp "1-2-3" pickup right before 10.50s!
  playFestivalClap(10.22, 0.42, true);
  playFestivalClap(10.36, 0.48, true);

  // ================================================================
  // 2) EUPHORIC 128 BPM FESTIVAL EDM DROPS (10.5s - 43.9s)
  // ================================================================
  playDropImpact(10.5, 0.88);

  // Second Trolls-style HELD BUILDUP before Boss & Sleigh Strike Drop #2 (32.5s - 36.5s)!
  playRiser(32.5, 2.35, 0.36);
  for (let i = 0; i < 6; i++) playFestivalClap(32.5 + i * 0.22, 0.28 + i * 0.025, true);
  for (let i = 0; i < 10; i++) playFestivalClap(33.82 + i * 0.098, 0.36 + i * 0.015, true);
  // 34.85s - 36.50s: 1.65s SUSPENDED HOLD!
  playCarillonBell(35.15, 1174.66, 1.0, 0.08, false);
  playHatOrSleigh(35.75, 0.075, true);
  playFestivalClap(36.22, 0.46, true);
  playFestivalClap(36.36, 0.54, true);
  playDropImpact(36.5, 0.94);

  let step = 0;
  for (let relT = 10.5; relT < 43.9; relT += EIGHTH) {
    const barIdx = Math.floor(step / 8) % 4;
    const sub = step % 8;
    const prog = PROG[barIdx];

    // Breakdown during Review 1 (18.0 - 22.8) and Held Buildup 2 (32.5 - 36.5)
    const isBreakdown1 = relT >= 18.0 && relT < 22.8;
    const isHeldBuild2 = relT >= 32.5 && relT < 36.5;
    const isDrop2 = relT >= 22.8 && relT < 32.5;
    const isFinaleDrop = relT >= 36.5;

    if (isHeldBuild2) {
      // Leave clean space for the accelerating build & 1.65s silent hold above!
      step++;
      continue;
    }

    if (!isBreakdown1) {
      // FOUR-ON-THE-FLOOR Festival Kick (every quarter note: sub 0, 2, 4, 6!)
      if (sub % 2 === 0) {
        playFestivalKick(relT, isFinaleDrop ? 0.76 : 0.70, true);
      }
      // Crisp Festival Clap on beats 2 & 4 (sub 2, 6)
      if (sub === 2 || sub === 6) {
        playFestivalClap(relT, isFinaleDrop ? 0.48 : 0.42, false);
      }
      // Sparkling offbeat open hi-hat / sleigh bells (sub 1, 3, 5, 7!)
      if (sub % 2 === 1) {
        playHatOrSleigh(relT, 0.11, true);
      } else {
        playHatOrSleigh(relT, 0.05, false);
      }

      // Driving offbeat octave-bouncing Festival Bassline (clean, zero womp!)
      const bassNote = sub % 2 === 1 ? prog.root * 2.0 : prog.root;
      playFestivalBass(relT, bassNote, EIGHTH * 0.92, isFinaleDrop ? 0.40 : 0.35);

      // Euphoric pumping supersaw chords on bar downbeat + beat 3
      if (sub === 0 || (isFinaleDrop && sub === 4)) {
        playSupersawPad(
          relT,
          prog.chord,
          isFinaleDrop ? BEAT * 1.95 : BAR * 0.96,
          isFinaleDrop ? 0.068 : 0.055,
          isFinaleDrop ? 3200 : 2400
        );
      }

      // Soaring Carol of the Bells Festival Synth Lead + Carillon Bells!
      const motif = isFinaleDrop
        ? (barIdx === 3 ? CAROL_PEAK : CAROL_HIGH)
        : isDrop2
        ? (barIdx >= 2 ? CAROL_HIGH : CAROL_MID)
        : CAROL_MID;
      const leadFreq = motif[sub % 4];
      playFestivalLead(relT, leadFreq, EIGHTH * 0.92, isFinaleDrop ? 0.15 : 0.12);
      playCarillonBell(relT, leadFreq, 0.45, 0.085, true);
    } else {
      // Breezy half-time festival breakdown for Review 1 (18.0 - 22.8)
      if (sub === 0) {
        playSupersawPad(relT, prog.chord, BAR * 0.96, 0.045, 1100);
        playFestivalKick(relT, 0.42, true);
      }
      if (sub === 4) playHatOrSleigh(relT, 0.09, true);
      const bellFreq = CAROL_MID[sub % 4];
      playCarillonBell(relT, bellFreq, 0.9, 0.085, false);
    }

    step++;
  }

  // Mini clap pickup into Drop 2 (22.8s)
  playFestivalClap(22.35, 0.34, true);
  playFestivalClap(22.58, 0.42, true);
  playDropImpact(22.8, 0.78);

  // ================================================================
  // 3) COMEDIC STINGER (44.0s - 49.0s)
  // ================================================================
  playVinylStop(44.0);
  playCarillonBell(44.55, 587.33, 0.9, 0.095, false);
  playCarillonBell(45.10, 523.25, 0.9, 0.095, false);
  playCarillonBell(45.65, 587.33, 0.9, 0.095, false);
  playCarillonBell(46.20, 440.0, 1.3, 0.10, false);
  playRiser(47.4, 1.55, 0.30);

  // ================================================================
  // 4) EUPHORIC D-MAJOR FESTIVAL FINALE (49.0s - 54.5s)
  // ================================================================
  playDropImpact(49.0, 0.74);
  playSupersawPad(49.0, [146.83, 185.0, 220.0, 293.66, 369.99], 4.8, 0.072, 3000);
  for (let i = 0; i < 8; i++) {
    const at = 49.0 + i * BEAT;
    if (at < 52.8) {
      playFestivalKick(at, 0.66, true);
      if (i % 2 === 1) playFestivalClap(at, 0.40, false);
      playFestivalBass(at, 73.42, BEAT * 0.9, 0.34);
    }
  }

  const finaleNotes = [587.33, 739.99, 880.0, 1174.66, 1479.98, 1174.66, 880.0, 1174.66];
  finaleNotes.forEach((f, idx) => {
    const at = 49.15 + idx * 0.26;
    playCarillonBell(at, f, 2.1, 0.10, false);
    playFestivalLead(at, f, 0.24, 0.11);
    playHatOrSleigh(at, 0.085, true);
  });
  playCarillonBell(51.6, 587.33, 2.8, 0.11, false);
  playCarillonBell(51.6, 1174.66, 2.8, 0.08, false);

  masterGain.gain.setValueAtTime(0.92, 53.2);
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
  view.setUint16(20, 1, true); // PCM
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
// PHASE 2: DETERMINISTIC FRAME-BY-FRAME VIDEO RENDERER
// Steps Three.js at exact fixed dt = 1/FPS -> ZERO lag, ZERO dropped frames!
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

  // Clear attract-mode demo entities cleanly so trailer choreography has full control
  if (typeof game.clearAttractMode === 'function') {
    game.clearAttractMode();
  }

  // Stop the real-time rAF loop completely so we control every frame deterministically!
  window.requestAnimationFrame = () => 0;
  game.clock.getDelta = () => FIXED_DT;

  // Hide all DOM HUD / modal overlays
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
    'floating-layer'
  ];
  for (const id of hideIds) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  // Lock high visual fidelity & exact 1280x720 viewport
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

  function buildTower(padId, typeId) {
    const padData = padsById.get(padId);
    if (!padData || game.padOccupied.has(padId)) return null;
    game.gold = 99999;
    game.tryBuildTower(typeId, padData);
    game.clearInspection();
    game.hideRangeRing();
    return game.padOccupied.get(padId) || null;
  }

  function upgradeTower(padId, targetTierIndex, overclockRanks = 0) {
    const tower = game.padOccupied.get(padId);
    if (!tower) return;
    while (tower.tierIndex < targetTierIndex && tower.nextTier) {
      game.gold = 99999;
      game.inspectedTower = tower;
      game.upgradeInspectedTower();
    }
    for (let r = 0; r < overclockRanks && tower.canOverclock; r++) {
      game.gold = 99999;
      game.inspectedTower = tower;
      game.upgradeInspectedTower();
    }
    game.clearInspection();
    game.hideRangeRing();
  }

  function fireSleighStrike(x, z, level = 2) {
    if (typeof game.castSleighStrike !== 'function') return;
    game.sleighLevel = level;
    game.sleighCooldown = 0;
    const pt = game.camera.position.clone();
    pt.set(x, 0, z);
    game.castSleighStrike(pt);
  }

  function queueEnemies(groups, waveNum = 6) {
    game.waveManager.active = true;
    game.waveManager.waveNumber = waveNum;
    if (!Number.isFinite(game.waveManager.spawnTimer) || game.waveManager.spawnTimer > 0.4) {
      game.waveManager.spawnTimer = 0.05;
    }
    for (const g of groups) {
      if (g.delay) {
        game.waveManager.spawnQueue.push({ wait: g.delay });
      }
      for (let i = 0; i < g.count; i++) {
        game.waveManager.spawnQueue.push({
          type: g.type,
          interval: g.interval || 0.45
        });
      }
    }
  }

  // 2D Compositor Canvas
  const compCanvas = document.createElement('canvas');
  compCanvas.width = W;
  compCanvas.height = H;
  const ctx = compCanvas.getContext('2d');

  const overlayFlakes = Array.from({ length: 48 }, () => ({
    x: Math.random() * W,
    y: Math.random() * H,
    r: 1.2 + Math.random() * 2.6,
    vx: -18 - Math.random() * 24,
    vy: 24 + Math.random() * 36,
    alpha: 0.25 + Math.random() * 0.55
  }));

  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const easeOutCubic = (x) => 1 - Math.pow(1 - clamp01(x), 3);
  const easeInOutSine = (x) => -(Math.cos(Math.PI * clamp01(x)) - 1) / 2;
  const lerp = (a, b, t) => a + (b - a) * t;

  function envFade(t, start, end, fadeIn = 0.45, fadeOut = 0.45) {
    if (t < start || t > end) return 0;
    return Math.min(clamp01((t - start) / fadeIn), clamp01((end - t) / fadeOut));
  }

  const CAM_SHOTS = [
    [0.0, 5.5, [25, 9.5, 17], [15, 11.5, 16], [18.5, 2.8, 6], [17.5, 2.2, 5]],
    [5.5, 10.5, [2, 23, 27], [-8, 17, 21], [1, 0.5, -1], [-3, 0.5, -2]],
    [10.5, 18.0, [-19, 12.5, 12], [-5, 10.5, 14], [-10, 1.0, -3], [-4, 1.0, 0]],
    [18.0, 23.0, [-4, 13.5, 15], [6, 12.5, 13], [-3, 1.0, -1], [1, 1.0, -2]],
    [23.0, 31.5, [1, 10.5, 14.5], [12, 12.0, 14], [3, 1.6, -2], [8, 1.4, 1]],
    [31.5, 36.5, [8, 15.5, 15], [-2, 14.0, 16], [2, 1.0, -1], [-1, 1.0, -1]],
    [36.5, 44.0, [-15, 8.8, 8], [3, 13.0, 17], [-9, 1.8, -3], [1, 1.5, -1]],
    [44.0, 49.0, [4, 11.5, 13], [11, 12.5, 15], [3, 1.5, -1], [7, 1.5, 1]],
    [49.0, 55.0, [10, 16.5, 22], [1, 22.0, 28], [6, 1.8, 1], [1, 1.0, -1]]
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

    // Smooth deterministic festival-drop camera shake on 10.5s, 22.8s, 36.5s
    let shake = 0;
    for (const hitT of [10.5, 22.8, 36.5]) {
      const dt = t - hitT;
      if (dt >= 0 && dt < 0.48) {
        shake = Math.max(shake, (1 - dt / 0.48) * 0.42);
      }
    }
    const sx = shake ? Math.sin(t * 75) * shake : 0;
    const sy = shake ? Math.cos(t * 92) * shake * 0.7 : 0;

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
    runEvent('wave1_start', t, 5.2, () => {
      queueEnemies([
        { type: 'imp', count: 14, interval: 0.35 },
        { type: 'gingerbread', count: 8, interval: 0.55 },
        { type: 'snowBat', count: 10, interval: 0.38 }
      ], 5);
    });
    runEvent('build_0', t, 10.6, () => buildTower(0, 'snowball'));
    runEvent('build_3', t, 11.3, () => buildTower(3, 'candycane'));
    runEvent('build_4', t, 12.0, () => buildTower(4, 'tinsel'));
    runEvent('build_1', t, 12.7, () => buildTower(1, 'snowglobe'));
    runEvent('build_5', t, 13.6, () => buildTower(5, 'nutcracker'));

    runEvent('wave2_feed', t, 14.2, () => {
      queueEnemies([
        { type: 'gingerbread', count: 10, interval: 0.45 },
        { type: 'wraith', count: 10, interval: 0.38 },
        { type: 'snowBat', count: 12, interval: 0.32 },
        { type: 'coalGolem', count: 6, interval: 0.75 }
      ], 8);
    });

    runEvent('build_m2_a', t, 23.1, () => {
      buildTower(8, 'nutcracker');
      buildTower(7, 'tinsel');
    });
    runEvent('build_m2_b', t, 23.8, () => {
      buildTower(9, 'snowglobe');
      buildTower(11, 'candycane');
      buildTower(12, 'snowball');
    });
    runEvent('upg_tier2', t, 24.6, () => {
      upgradeTower(4, 1);
      upgradeTower(8, 1);
      upgradeTower(3, 1);
      upgradeTower(0, 1);
    });
    runEvent('upg_tier3_a', t, 26.0, () => {
      upgradeTower(4, 2, 3);
      upgradeTower(8, 2, 2);
      upgradeTower(7, 2, 3);
    });
    // Live 3D Santa's Sleigh Strike bombing run synced to Drop #2!
    runEvent('sleigh_strike_1', t, 24.0, () => {
      fireSleighStrike(-2.0, -2.0, 2);
    });
    runEvent('upg_tier3_b', t, 27.6, () => {
      upgradeTower(9, 2, 1);
      upgradeTower(12, 2, 2);
      upgradeTower(11, 2, 2);
      upgradeTower(3, 2, 3);
      upgradeTower(0, 2, 1);
    });
    runEvent('wave3_heavy', t, 22.8, () => {
      queueEnemies([
        { type: 'coalGolem', count: 10, interval: 0.55 },
        { type: 'krampusCrow', count: 14, interval: 0.32 },
        { type: 'evilSnowman', count: 8, interval: 0.6 },
        { type: 'acolyte', count: 10, interval: 0.42 }
      ], 14);
    });

    runEvent('boss_wave', t, 33.2, () => {
      game.waveManager.spawnQueue = [];
      game.waveManager.spawnTimer = 0.05;
      queueEnemies([
        { type: 'krampus', count: 1, interval: 1.0 },
        { type: 'evilSnowman', count: 6, interval: 0.45 },
        { type: 'krampusCrow', count: 12, interval: 0.28 },
        { type: 'coalGolem', count: 6, interval: 0.55 },
        { type: 'krampus', count: 1, interval: 1.5 },
        { type: 'acolyte', count: 10, interval: 0.35 },
        { type: 'snowBat', count: 14, interval: 0.25 },
        { type: 'krampus', count: 1, interval: 2.0 }
      ], 18);
    });

    runEvent('max_all_towers', t, 37.2, () => {
      buildTower(2, 'nutcracker');
      buildTower(10, 'tinsel');
      upgradeTower(1, 2, 2);
      upgradeTower(5, 2, 3);
      upgradeTower(2, 2, 5);
      upgradeTower(10, 2, 5);
    });
    // Second maxed Sleigh Strike blasting the Krampus Boss Siege!
    runEvent('sleigh_strike_2', t, 38.4, () => {
      fireSleighStrike(4.5, -2.0, 2);
    });
  }

  function drawLetterboxAndVignette() {
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.32, W / 2, H / 2, W * 0.68);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(4,10,24,0.56)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = '#050811';
    ctx.fillRect(0, 0, W, 54);
    ctx.fillRect(0, H - 54, W, 54);

    ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
    ctx.fillRect(0, 54, W, 1.5);
    ctx.fillRect(0, H - 55.5, W, 1.5);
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

    const grad = ctx.createLinearGradient(-480, 0, 480, 0);
    grad.addColorStop(0, 'rgba(6, 12, 26, 0)');
    grad.addColorStop(0.2, 'rgba(6, 12, 26, 0.72)');
    grad.addColorStop(0.8, 'rgba(6, 12, 26, 0.72)');
    grad.addColorStop(1, 'rgba(6, 12, 26, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(-520, -64, 1040, 128);

    ctx.shadowColor = 'rgba(0,0,0,0.9)';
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

    const rg = ctx.createRadialGradient(0, 0, 40, 0, 0, 520);
    rg.addColorStop(0, 'rgba(7, 14, 30, 0.82)');
    rg.addColorStop(0.6, 'rgba(7, 14, 30, 0.38)');
    rg.addColorStop(1, 'rgba(7, 14, 30, 0)');
    ctx.fillStyle = rg;
    ctx.fillRect(-W, -H, W * 2, H * 2);

    ctx.font = '900 16px "Nunito", sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.shadowColor = 'rgba(0,0,0,0.9)';
    ctx.shadowBlur = 10;
    ctx.fillText('★  MIDNIGHT EDITION v1.1  •  NEW MAP EVERY NIGHT  ★', 0, -76);

    const tg = ctx.createLinearGradient(0, -52, 0, 14);
    tg.addColorStop(0, '#fffbeb');
    tg.addColorStop(0.45, '#fde047');
    tg.addColorStop(1, '#f59e0b');
    ctx.font = '900 68px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = tg;
    ctx.shadowColor = 'rgba(245, 158, 11, 0.45)';
    ctx.shadowBlur = 24;
    ctx.fillText("SANTA'S WORKSHOP", 0, -18);

    ctx.shadowBlur = 0;
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-210, 30);
    ctx.lineTo(210, 30);
    ctx.stroke();

    ctx.font = '900 32px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = '#fca5a5';
    ctx.shadowColor = 'rgba(220, 38, 38, 0.7)';
    ctx.shadowBlur = 16;
    ctx.fillText('SIEGE OF KRAMPUS', 0, 66);

    if (showCTA) {
      ctx.shadowBlur = 8;
      ctx.shadowColor = 'rgba(0,0,0,0.85)';
      ctx.font = '800 17px "Nunito", sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('🏆 TOP-10 ARCADE LEADERBOARD     •     🗺️ NEW MAP EVERY MIDNIGHT     •     🛷 3D SLEIGH STRIKE', 0, 126);

      drawRoundedRect(-210, 154, 420, 52, 26);
      const btnGrad = ctx.createLinearGradient(-210, 154, 210, 206);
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
      ctx.fillText('🎄  PLAY FREE IN YOUR BROWSER', 0, 181);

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
    ctx.translate(64 + slideX, H - 156);

    drawRoundedRect(0, 0, 620, 82, 12);
    ctx.fillStyle = isBoss ? 'rgba(69, 10, 10, 0.84)' : 'rgba(10, 18, 36, 0.82)';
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

    const cardW = 860;
    const cardH = quoteLine2 ? 248 : 216;
    drawRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 20);
    ctx.fillStyle = isComedic ? 'rgba(30, 10, 18, 0.88)' : 'rgba(9, 17, 34, 0.86)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = isComedic ? '#f87171' : '#fbbf24';
    ctx.stroke();

    drawRoundedRect(-145, -cardH / 2 - 17, 290, 34, 17);
    ctx.fillStyle = isComedic ? '#991b1b' : '#b45309';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = isComedic ? '#fca5a5' : '#fde047';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '900 14px "Nunito", sans-serif';
    ctx.fillStyle = '#fffbeb';
    ctx.fillText(badge || 'CRITIC REVIEW', 0, -cardH / 2);

    let starStr = '';
    for (let i = 0; i < maxStars; i++) starStr += i < stars ? '★' : '☆';
    ctx.font = '900 34px "Nunito", sans-serif';
    ctx.fillStyle = isComedic ? '#f87171' : '#fde047';
    ctx.shadowColor = isComedic ? 'rgba(248,113,113,0.55)' : 'rgba(253,224,71,0.55)';
    ctx.shadowBlur = 14;
    ctx.fillText(starStr.split('').join(' '), 0, -cardH / 2 + 48);

    ctx.shadowBlur = 6;
    ctx.shadowColor = 'rgba(0,0,0,0.8)';
    ctx.font = '800 32px "Nunito", sans-serif';
    ctx.fillStyle = '#ffffff';
    if (quoteLine2) {
      ctx.fillText(quoteLine1, 0, -6);
      ctx.fillText(quoteLine2, 0, 34);
    } else {
      ctx.fillText(quoteLine1, 0, 10);
    }

    ctx.shadowBlur = 0;
    ctx.font = '900 19px "Cinzel Decorative", Georgia, serif';
    ctx.fillStyle = isComedic ? '#fca5a5' : '#7dd3fc';
    ctx.fillText(`—  ${source}  —`, 0, cardH / 2 - 34);
    ctx.restore();
  }

  const totalDuration = totalFrames / fps;

  // Step & stream every single frame deterministically!
  for (let f = 0; f < totalFrames; f++) {
    const t = f * FIXED_DT;

    processGameplayChoreography(t);
    updateCinematicCamera(t);

    // Advance Three.js simulation + render exactly 1 fixed frame!
    game.animate();

    // Composite 3D WebGL frame + cinematic overlays onto 2D canvas
    ctx.drawImage(game.canvas, 0, 0, W, H);
    drawSnowOverlay(FIXED_DT);
    drawLetterboxAndVignette();

    if (t < 5.2) {
      const a1 = envFade(t, 0.6, 2.7, 0.45, 0.4);
      if (a1 > 0) drawCenterCaption('EVERY NIGHT AT MIDNIGHT...', 'A BRAND-NEW NORTH POLE MAP DROPS', a1, 0.96 + 0.04 * (t / 3), '#7dd3fc');
      const a2 = envFade(t, 2.9, 5.1, 0.35, 0.25);
      if (a2 > 0) drawCenterCaption('CAN YOU BREAK WAVE 23?', 'ARCADE EDITION v1.1', a2, 0.96 + 0.06 * ((t - 2.9) / 2.2), '#fca5a5');
    }

    // Title Lockup builds during the accelerating snare roll (5.2s - 8.55s)
    const titleA = envFade(t, 5.25, 8.55, 0.35, 0.22);
    if (titleA > 0) {
      drawTitleLockup(titleA, 0.92 + 0.10 * easeOutCubic((t - 5.25) / 3.3), false);
    }

    // THE TROLLS-STYLE HELD BEAT! (8.60s - 10.48s)
    if (t >= 8.6 && t < 10.48) {
      const holdA = envFade(t, 8.6, 10.48, 0.18, 0.12);
      ctx.fillStyle = `rgba(4, 8, 20, ${holdA * 0.36})`;
      ctx.fillRect(0, 0, W, H);
      const subHold = t < 9.55 ? 'HOLD...' : 'GET READY TO DROP IT!';
      drawCenterCaption('WAIT FOR IT...', subHold, holdA, 0.96 + 0.08 * ((t - 8.6) / 1.9), '#fde047');
    }

    // Second held-beat tension cue right before the Boss/Sleigh Strike Drop (34.85s - 36.48s)
    if (t >= 34.85 && t < 36.48) {
      const hold2A = envFade(t, 34.85, 36.48, 0.18, 0.12);
      ctx.fillStyle = `rgba(18, 4, 12, ${hold2A * 0.32})`;
      ctx.fillRect(0, 0, W, H);
      drawCenterCaption('HOLD IT...', 'KRAMPUS IS INCOMING', hold2A, 0.96 + 0.08 * ((t - 34.85) / 1.63), '#fca5a5');
    }

    // Crisp white impact flash on the 3 festival drops!
    for (const hitT of [10.5, 22.8, 36.5]) {
      const dtHit = t - hitT;
      if (dtHit >= 0 && dtHit < 0.28) {
        ctx.fillStyle = `rgba(255, 251, 235, ${(1 - dtHit / 0.28) * 0.48})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    const m1A = envFade(t, 11.0, 17.6, 0.4, 0.45);
    if (m1A > 0) {
      drawLowerThird('NEW MAP EVERY MIDNIGHT', 'Candy Cane Switchback  •  Frostbite Spiral  •  Krampus Gauntlet', m1A, false);
    }

    const r1A = envFade(t, 18.0, 22.8, 0.4, 0.45);
    if (r1A > 0) {
      drawReviewCard({
        stars: 5,
        quoteLine1: '"Finally broke past Wave 23 with Overclock.',
        quoteLine2: 'My initials are #1 and I\'m never leaving."',
        source: 'THE SCIENCE DEPT. (CERTIFIED SWEAT)',
        badge: '★  ARCADE HALL OF FAME REVIEW  ★',
        alpha: r1A
      });
    }

    const m2A = envFade(t, 23.6, 31.0, 0.4, 0.45);
    if (m2A > 0) {
      drawLowerThird('3D SLEIGH STRIKE & OVERCLOCK', 'Upgradeable Present Bombing Runs  •  Endless Overclock Halos  •  3x Speed', m2A, false);
    }

    const r2A = envFade(t, 31.2, 34.7, 0.35, 0.35);
    if (r2A > 0) {
      drawReviewCard({
        stars: 5,
        quoteLine1: '"Santa carpet-bombed our squad in glitter.',
        quoteLine2: '10/10 — would get sleigh-struck again."',
        source: 'NORTH POLE FAA',
        badge: '★  AIRSPACE VIOLATION OF THE YEAR  ★',
        alpha: r2A
      });
    }

    const bossA = envFade(t, 36.6, 43.2, 0.3, 0.45);
    if (bossA > 0) {
      drawLowerThird('TOP-10 ARCADE LEADERBOARD', 'Claim Your 3-Letter Initials  •  Rebalanced Economy  •  Endless Siege', bossA, true);
    }

    const r3A = envFade(t, 44.0, 48.8, 0.28, 0.45);
    if (r3A > 0) {
      drawReviewCard({
        stars: 1,
        quoteLine1: '"Tried to enter my naughty 3-letter initials.',
        quoteLine2: 'The board banned me AND changed the map."',
        source: 'KRAMPUS  (BANNED FROM TOP 10)',
        badge: '1 STAR  •  REJECTED INITIALS REPORT',
        alpha: r3A,
        isComedic: true
      });
    }

    const endA = envFade(t, 49.0, totalDuration, 0.5, 0.9);
    if (endA > 0) {
      drawTitleLockup(endA, 0.96, true);
    }

    if (t < 0.65) {
      ctx.fillStyle = `rgba(4, 8, 18, ${1 - t / 0.65})`;
      ctx.fillRect(0, 0, W, H);
    } else if (t > totalDuration - 0.9) {
      ctx.fillStyle = `rgba(4, 8, 18, ${clamp01((t - (totalDuration - 0.9)) / 0.9)})`;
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
    console.log('🎬 Launching Chrome for deterministic offline render...');
    browser = await puppeteer.launch({
      headless: 'new',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--autoplay-policy=no-user-gesture-required',
        '--use-gl=angle',
        '--use-angle=d3d11',
        '--enable-webgl',
        '--ignore-gpu-blocklist',
        '--window-size=1280,720'
      ]
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1280, height: 720, deviceScaleFactor: 1 });
    page.on('pageerror', (err) => console.error('[PAGE ERROR]', err.message));

    console.log('🎮 Loading Santa\'s Workshop (Tuesday Map: Candy Cane Switchback)...');
    await page.goto(`${url}?map=tue`, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForFunction(() => Boolean(window.__game), { timeout: 20000 });

    // 1. Render offline studio-grade 48kHz stereo Dubstep WAV
    console.log('🎵 Rendering 54.5s 140 BPM Carol of the Bells Dubstep Remix (OfflineAudioContext)...');
    const wavBase64 = await page.evaluate(renderDubstepWavInBrowser, TOTAL_DURATION);
    const wavPath = path.join(OUTPUT_DIR, 'dubstep-score.wav');
    fs.writeFileSync(wavPath, Buffer.from(wavBase64, 'base64'));
    console.log(`   ✅ Audio rendered: ${(fs.statSync(wavPath).size / (1024 * 1024)).toFixed(2)} MB WAV`);

    // 2. Spawn FFmpeg muxer accepting piped JPEG frames at locked constant FPS + WAV audio
    const outPath = path.join(OUTPUT_DIR, 'santas-workshop-trailer-v1.1.mp4');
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
    console.log(`✅ Butter-smooth ${FPS}fps HD trailer saved to: ${outPath}`);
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
