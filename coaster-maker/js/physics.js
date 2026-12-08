// Coaster Forge 3D — Real 3D roller coaster physics (g = 10 m/s²), normal G-force, airtime, stalls & Thrill Score.
(function (root) {
  const G = 10;

  const CHALLENGES = [
    { id: 'loop_master',   name: 'Loop Master',    icon: '⭕', desc: 'Clear a vertical loop safely (≤ 5.8 G).' },
    { id: 'airtime_king',  name: 'Airtime King',   icon: '🪶', desc: 'Log ≥ 1.2 s of low-G airtime on a complete run.' },
    { id: 'energy_purist', name: 'Gravity Purist', icon: '⛰️', desc: 'Hit ≥ 24 m/s without using any LSM Boost.' },
    { id: 'thrill_85',     name: 'Coaster Legend', icon: '🏆', desc: 'Finish safely with a Thrill Score of 85+.' }
  ];

  function createRun(track, opts = {}) {
    const cars = Math.max(1, Math.min(4, Number(opts.cars) || 3));
    const riders = opts.riders !== false;
    const friction = opts.friction !== undefined ? Number(opts.friction) : 0.012;
    const mass = cars * (riders ? 500 : 250);
    const p0 = track.sampleAt(0);
    const pe0 = mass * G * p0.y;
    const v0 = 5.5;
    const ke0 = 0.5 * mass * v0 * v0;

    return {
      s: 0,
      v: v0,
      mass,
      cars,
      riders,
      friction,
      phase: 'running', // running | finished | stalled
      elapsed: 0,
      reverseTime: 0,
      peakProgressS: 0,
      stagnantTime: 0,
      maxV: v0,
      maxH: p0.y,
      maxG: 1.0,
      minG: 1.0,
      airtime: 0,
      inversions: 0,
      invertedPieces: {},
      boostPieces: {},
      boostsUsed: 0,
      pe: Math.round(pe0),
      ke: Math.round(ke0),
      eThermal: 0,
      eTotal: Math.round(pe0 + ke0),
      gForce: 1.0,
      zone: p0.zone,
      h: p0.y,
      reason: ''
    };
  }

  function stepRun(run, track, rawDt) {
    if (!run || run.phase !== 'running') return run;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));
    const subSteps = Math.max(1, Math.ceil(dt / 0.01));
    const hDt = dt / subSteps;

    for (let i = 0; i < subSteps; i++) {
      if (run.phase !== 'running') break;
      const pt = track.sampleAt(run.s);
      run.elapsed += hDt;
      run.zone = pt.zone;
      run.h = pt.y;

      const sign = run.v >= 0 ? 1 : -1;
      const gN = pt.uy + (run.v * run.v * pt.curvUp) / G;
      run.gForce = gN;

      // Tangential gravity + rolling friction + quadratic air drag (zero when friction = 0)
      const aGrav = -G * pt.ty;
      const fRoll = run.friction * G * Math.max(0.2, Math.abs(gN));
      const fDrag = run.friction > 0 ? 0.00032 * run.v * run.v : 0;
      const aFric = Math.abs(run.v) > 0.05 ? -sign * (fRoll + fDrag) : 0;

      let vNext = run.v + (aGrav + aFric) * hDt;

      // Powered track zones
      if (pt.zone === 'station') {
        vNext = Math.max(5.5, vNext);
      } else if (pt.zone === 'lift') {
        if (vNext < 7.5) vNext = 7.5;
      } else if (pt.zone === 'boost') {
        vNext = Math.min(20.8, Math.max(vNext, 6) + 8.5 * hDt);
        if (!run.boostPieces[pt.pieceIndex]) {
          run.boostPieces[pt.pieceIndex] = true;
          run.boostsUsed += 1;
        }
      } else if (pt.zone === 'brake') {
        if (vNext > 3.6) vNext = Math.max(3.6, vNext - 12 * hDt);
        else if (run.s >= track.totalLength - 4.0) vNext = Math.max(0, vNext - 8 * hDt);
      }

      const vAvg = 0.5 * (run.v + vNext);
      const ds = vAvg * hDt;
      run.s = Math.max(0, run.s + ds);
      run.v = vNext;

      if (pt.zone === 'brake' && run.v <= 0.18 && run.s >= track.totalLength - 5.0) {
        run.v = 0;
        run.phase = 'finished';
        run.reason = 'Smooth magnetic brake finish!';
        break;
      }

      // Thermal dissipation outside powered/brake zones or while coasting
      if (pt.zone !== 'lift' && pt.zone !== 'station') {
        run.eThermal += Math.abs(aFric) * run.mass * Math.abs(ds);
      }

      // Inversion detection (clear upside-down crest in a loop)
      if (pt.zone === 'loop' && pt.uy < -0.5) {
        if (gN < 0.02 && run.v < 6) {
          run.phase = 'stalled';
          run.v = 0;
          run.reason = 'Lost upside-down momentum inside the loop! Add a taller Chain Lift or an LSM Boost before the loop.';
          break;
        }
        if (!run.invertedPieces[pt.pieceIndex]) {
          run.invertedPieces[pt.pieceIndex] = true;
          run.inversions += 1;
        }
      }

      // Telemetry peaks
      if (run.v > run.maxV) run.maxV = run.v;
      if (pt.y > run.maxH) run.maxH = pt.y;
      if (gN > run.maxG) run.maxG = gN;
      if (gN < run.minG) run.minG = gN;

      if (pt.zone !== 'station' && pt.zone !== 'lift' && pt.zone !== 'brake' && Math.abs(run.v) > 4.0 && gN < 0.35) {
        run.airtime += hDt;
      }

      // Progress & stall/rollback detection
      if (run.s > run.peakProgressS + 0.15) {
        run.peakProgressS = run.s;
        run.stagnantTime = 0;
      } else if (pt.zone !== 'station' && pt.zone !== 'lift') {
        run.stagnantTime += hDt;
      }

      if (run.v < -0.35 && pt.zone !== 'station') {
        run.reverseTime += hDt;
      } else if (run.v > 0.6) {
        run.reverseTime = Math.max(0, run.reverseTime - hDt * 2);
      }

      if (run.reverseTime > 1.8 || run.stagnantTime > 4.2 || (run.s <= 0.5 && run.v < -0.2 && run.elapsed > 1.5)) {
        run.phase = 'stalled';
        run.reason = 'Train rolled backward or stalled! Add a taller Chain Lift or an LSM Boost before the high hill/loop.';
        break;
      }

      if (run.s >= track.totalLength - 0.8) {
        run.s = track.totalLength - 0.8;
        run.phase = 'finished';
        run.reason = 'Complete ride!';
        break;
      }
    }

    const pEnd = track.sampleAt(run.s);
    run.h = pEnd.y;
    run.zone = pEnd.zone;
    run.pe = Math.round(run.mass * G * pEnd.y);
    run.ke = Math.round(0.5 * run.mass * run.v * run.v);
    run.eTotal = Math.round(run.pe + run.ke + run.eThermal);
    return run;
  }

  function simulateToEnd(track, opts = {}, maxSecs = 60) {
    const run = createRun(track, opts);
    const step = 0.04;
    let t = 0;
    while (run.phase === 'running' && t < maxSecs) {
      stepRun(run, track, step);
      t += step;
    }
    return run;
  }

  function scoreRide(run, track) {
    const finished = run.phase === 'finished';
    const safeG = run.maxG <= 5.8;
    const turns = (track.counts.turnL || 0) + (track.counts.turnR || 0);

    let raw = 0;
    raw += Math.min(34, run.maxV * 1.38);
    raw += Math.min(22, Math.max(0, run.maxH - 3.2) * 0.9);
    raw += Math.min(20, run.airtime * 10);
    raw += Math.min(24, run.inversions * 13);
    raw += Math.min(12, turns * 4 + (track.counts.brake ? 4 : 0));

    if (!finished) raw *= 0.38;
    if (!safeG) raw -= Math.min(20, (run.maxG - 5.8) * 6);

    const thrill = Math.max(0, Math.min(100, Math.round(raw)));
    const unlocked = {
      loop_master:   finished && run.inversions >= 1 && safeG,
      airtime_king:  finished && run.airtime >= 1.2 && safeG,
      energy_purist: finished && run.boostsUsed === 0 && run.maxV >= 24 && safeG,
      thrill_85:     finished && safeG && thrill >= 85
    };

    return {
      thrill,
      finished,
      safeG,
      verdict: !finished
        ? 'Stalled on Track'
        : (!safeG ? '⚠️ Extreme G-Force (> 5.8 G)' : (thrill >= 85 ? 'Coaster Legend!' : thrill >= 65 ? 'Crowd Favorite!' : 'Smooth Cruiser')),
      unlocked
    };
  }

  const Sim = { G, CHALLENGES, createRun, stepRun, simulateToEnd, scoreRide };
  root.CoasterSim = Sim;
  if (typeof module !== 'undefined' && module.exports) module.exports = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
