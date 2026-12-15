// Coaster Forge 3D — Real 3D roller coaster physics (g = 10 m/s²), normal G-force, Trim Brakes, derailment checks, Thrill Score & 6 Engineering Contracts.
(function (root) {
  const G = 10;

  const CHALLENGES = [
    { id: 'loop_master',   name: 'Loop Master',    icon: '⭕', desc: 'Clear a vertical loop safely (≤ 5.5 G) & stop on a Brake Run.' },
    { id: 'airtime_king',  name: 'Airtime King',   icon: '🪶', desc: 'Log ≥ 1.2 s of low-G airtime on a safe complete run.' },
    { id: 'energy_purist', name: 'Gravity Purist', icon: '⛰️', desc: 'Hit ≥ 22 m/s without using any LSM Boost.' },
    { id: 'thrill_85',     name: 'Coaster Legend', icon: '🏆', desc: 'Finish safely on a Brake Run with a Thrill Score of 85+.' }
  ];

  // 6 Structured Engineering Contracts (100 base pts + 25 pts 2★ + 25 pts 3★ = 150 pts each, 900 pts total)
  const CONTRACTS = [
    {
      id: 'c1_staller',
      num: 1,
      name: 'Fix the Staller',
      icon: '🔧',
      concept: 'Conservation of Energy & Friction Loss',
      brief: 'This prototype stalls before the 14 m Big Camelback! Modify the track so the train clears the Big Camelback, stays ≤ 5.5 G, and stops cleanly on a Brake Run.',
      friction: 0.01,
      budget: 110,
      banned: [],
      starter: ['liftSm', 'dropSm', 'hillTall', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'Make sure the train reaches and stops on a Brake Run at the end.' },
        { id: 'camelback', label: 'Include & clear a Big Camelback (+14 m)', check: (r, t) => (t.counts.hillTall || 0) >= 1 && r.phase === 'finished', hint: 'Keep at least one Big Camelback (+14 m) and give the train enough PEg or boost to clear it.' },
        { id: 'safe_g', label: 'Safe G-Force (−1.5 G to 5.8 G)', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'Peak G-force exceeded safety limits — use a Trim Brake or smaller drop.' },
        { id: 'budget', label: 'Stay within $110k budget', check: (r, t) => t.totalCost <= 110, hint: 'Remove extra pieces to bring total cost to $110k or less.' }
      ],
      star2: { label: '2★ Bonus: Budget ≤ $75k', check: (r, t) => t.totalCost <= 75 },
      star3: { label: '3★ Bonus: Zero LSM Boosts (pure gravity)', check: (r, t) => (t.counts.boost || 0) === 0 }
    },
    {
      id: 'c2_gravity_loop',
      num: 2,
      name: 'Gravity Purist Loop',
      icon: '⭕',
      concept: 'Minimum Drop Height > Loop Height',
      brief: 'No LSM Boosts allowed! Build a gravity-powered coaster that clears at least 1 Vertical Loop, reaches ≥ 19.5 m/s, stays ≤ 5.8 G, and stops on a Brake Run.',
      friction: 0.01,
      budget: 120,
      banned: ['boost'],
      starter: ['lift', 'drop', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'End your layout with a Brake Run and ensure the train does not stall.' },
        { id: 'loop', label: 'Clear ≥ 1 Vertical Loop', check: (r) => r.inversions >= 1, hint: 'Add a Vertical Loop after a Tall Lift + Steep Drop so the train has enough KE to stay pressed to the rail.' },
        { id: 'speed', label: 'Reach peak speed ≥ 19.5 m/s', check: (r) => r.maxV >= 19.5, hint: 'Drop from a taller height to convert more PEg into KE.' },
        { id: 'safe_g', label: 'Safe G-Force (−1.5 G to 5.8 G)', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'Too many Gs! Trim speed with a Trim Brake before the loop.' },
        { id: 'budget', label: 'Stay within $120k budget', check: (r, t) => t.totalCost <= 120, hint: 'Keep total piece cost at $120k or below.' }
      ],
      star2: { label: '2★ Bonus: Budget ≤ $95k', check: (r, t) => t.totalCost <= 95 },
      star3: { label: '3★ Bonus: Include an Airtime Hill after the loop', check: (r, t) => (t.counts.hill || 0) >= 1 && r.airtime >= 0.4 }
    },
    {
      id: 'c3_airtime',
      num: 3,
      name: 'Airtime Architect',
      icon: '🪶',
      concept: 'Crest Speed & Normal Force (gN < 0.35 G)',
      brief: 'Design a floating-airtime coaster! Log at least 1.2 s of low-G airtime while keeping riders safely inside −1.5 G to 5.8 G and stopping on a Brake Run.',
      friction: 0.01,
      budget: 125,
      banned: [],
      starter: ['lift', 'drop', 'hill', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'Finish cleanly on a Brake Run without stalling.' },
        { id: 'airtime', label: 'Log ≥ 1.2 s of weightless airtime', check: (r) => r.airtime >= 1.2, hint: 'Chain 2–3 Airtime Hills (or a Big Camelback) at moderate-high speed to rack up floating airtime.' },
        { id: 'safe_g', label: 'Safe G-Force (−1.5 G to 5.8 G)', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'If negative G drops below −1.5 G over a crest, add a Trim Brake or lower the drop.' },
        { id: 'budget', label: 'Stay within $125k budget', check: (r, t) => t.totalCost <= 125, hint: 'Keep total piece cost at $125k or below.' }
      ],
      star2: { label: '2★ Bonus: Log ≥ 1.8 s of airtime', check: (r) => r.airtime >= 1.8 },
      star3: { label: '3★ Bonus: Budget ≤ $95k', check: (r, t) => t.totalCost <= 95 }
    },
    {
      id: 'c4_gforce_tamer',
      num: 4,
      name: 'Too Hot to Handle',
      icon: '🟧',
      concept: 'Negative Work (−W) & G-Force Control',
      brief: 'This double-lift monster slams into the loop at over 9.0 G! Keep the 2 Tall Lifts, 2 Steep Drops, and Vertical Loop, but use Trim Brakes to bring peak G ≤ 5.8 G.',
      friction: 0.005,
      budget: 150,
      banned: ['boost'],
      starter: ['lift', 'lift', 'drop', 'drop', 'loop', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'Ensure the train still has enough KE to clear the loop and stop on the Brake Run.' },
        { id: 'keep_core', label: 'Keep 2 Tall Lifts, 2 Steep Drops & 1 Loop', check: (r, t) => (t.counts.lift || 0) >= 2 && (t.counts.drop || 0) >= 2 && r.inversions >= 1, hint: 'Do not delete the double lift/drop or loop — tame the speed using Trim Brakes!' },
        { id: 'tame_g', label: 'Tame Peak G-Force to ≤ 5.8 G', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'Insert 2 Trim Brakes between the Steep Drops and the Vertical Loop to bleed excess KE into heat.' },
        { id: 'budget', label: 'Stay within $150k budget', check: (r, t) => t.totalCost <= 150, hint: 'Keep total piece cost at $150k or below.' }
      ],
      star2: { label: '2★ Bonus: Tame Peak G-Force to ≤ 5.5 G', check: (r) => r.maxG <= 5.5 },
      star3: { label: '3★ Bonus: Keep Peak Speed ≥ 26 m/s', check: (r) => r.maxV >= 26 }
    },
    {
      id: 'c5_rough_rails',
      num: 5,
      name: 'Rough-Rails Freight',
      icon: '🔥',
      concept: 'Thermal Energy Loss (E_thermal) Under High Friction',
      brief: 'Rough rails (2.5× friction!) drain mechanical energy fast and stall this prototype. Engineer a track that clears BOTH a Vertical Loop AND a Big Camelback (+14 m) and stops on a Brake Run.',
      friction: 0.025,
      budget: 165,
      banned: [],
      starter: ['lift', 'drop', 'loop', 'hill', 'hillTall', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'High friction steals KE! Add an LSM Boost before the Big Camelback, or reorder elements so less energy is lost.' },
        { id: 'both', label: 'Clear a Vertical Loop AND a Big Camelback', check: (r, t) => r.inversions >= 1 && (t.counts.hillTall || 0) >= 1, hint: 'Both a Vertical Loop and a Big Camelback (+14 m) must be cleared on the same run.' },
        { id: 'safe_g', label: 'Safe G-Force (−1.5 G to 5.8 G)', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'Keep G-forces within −1.5 G to 5.8 G.' },
        { id: 'budget', label: 'Stay within $165k budget', check: (r, t) => t.totalCost <= 165, hint: 'Keep total piece cost at $165k or below.' }
      ],
      star2: { label: '2★ Bonus: Use at most 1 LSM Boost', check: (r, t) => (t.counts.boost || 0) <= 1 },
      star3: { label: '3★ Bonus: Budget ≤ $135k', check: (r, t) => t.totalCost <= 135 }
    },
    {
      id: 'c6_flagship',
      num: 6,
      name: 'Signature Coaster Finale',
      icon: '🏆',
      concept: 'Multi-Constraint System Engineering (HS-ETS1-3)',
      brief: 'Build the park’s flagship ride! Combine ≥ 1 Vertical Loop, ≥ 1 Airtime Hill, ≥ 2 Banked Turns, ≥ 1.0 s airtime, safe G-forces (≤ 5.8 G), and a Brake Run within $155k.',
      friction: 0.01,
      budget: 155,
      banned: [],
      starter: ['lift', 'drop', 'brake'],
      specs: [
        { id: 'finish', label: 'Stop safely on a Brake Run', check: (r) => r.phase === 'finished' && r.stoppedOnBrake, hint: 'Complete the ride cleanly on a Brake Run.' },
        { id: 'elements', label: '≥ 1 Loop, ≥ 1 Airtime Hill, ≥ 2 Banked Turns', check: (r, t) => r.inversions >= 1 && ((t.counts.hill || 0) + (t.counts.hillTall || 0)) >= 1 && ((t.counts.turnL || 0) + (t.counts.turnR || 0)) >= 2, hint: 'Include at least 1 Vertical Loop, 1 Airtime/Camelback Hill, and 2 Banked Turns.' },
        { id: 'airtime', label: 'Log ≥ 1.0 s of weightless airtime', check: (r) => r.airtime >= 1.0, hint: 'Add a second Airtime Hill or enter your hill with a bit more speed.' },
        { id: 'safe_g', label: 'Safe G-Force (−1.5 G to 5.8 G)', check: (r) => r.maxG <= 5.8 && r.minG >= -1.5, hint: 'Use a Trim Brake if G-forces spike above 5.8 G.' },
        { id: 'budget', label: 'Stay within $155k budget', check: (r, t) => t.totalCost <= 155, hint: 'Trim unnecessary pieces to stay at or under $155k.' }
      ],
      star2: { label: '2★ Bonus: Thrill Score ≥ 80', check: (r, t, sc) => sc.thrill >= 80 },
      star3: { label: '3★ Bonus: Thrill Score ≥ 86', check: (r, t, sc) => sc.thrill >= 86 }
    }
  ];

  function createRun(track, opts = {}) {
    const cars = Math.max(1, Math.min(4, Number(opts.cars) || 3));
    const riders = opts.riders !== false;
    const friction = opts.friction !== undefined ? Number(opts.friction) : 0.01;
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
      phase: 'running', // running | finished | stalled | derailed
      stoppedOnBrake: false,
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
      let trimHeat = 0;

      // Powered & braking track zones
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
      } else if (pt.zone === 'trim') {
        if (vNext > 13.5) {
          const vBefore = vNext;
          vNext = Math.max(13.5, vNext - 5.8 * hDt);
          trimHeat = Math.max(0, 0.5 * run.mass * (vBefore * vBefore - vNext * vNext));
        }
      } else if (pt.zone === 'brake') {
        const vBefore = vNext;
        if (vNext > 3.6) vNext = Math.max(3.6, vNext - 18 * hDt);
        else if (run.s >= track.totalLength - 5.5) vNext = Math.max(0, vNext - 10 * hDt);
        if (vBefore > vNext) {
          trimHeat = Math.max(0, 0.5 * run.mass * (vBefore * vBefore - vNext * vNext));
        }
      }

      const vAvg = 0.5 * (run.v + vNext);
      const ds = vAvg * hDt;
      run.s = Math.max(0, run.s + ds);
      run.v = vNext;

      if (pt.zone === 'brake' && run.v <= 0.2 && run.s >= track.totalLength - 6.0) {
        run.v = 0;
        run.phase = 'finished';
        run.stoppedOnBrake = true;
        run.reason = 'Smooth magnetic brake finish!';
        break;
      }

      // Thermal dissipation from rail friction, drag, and magnetic brakes
      if (pt.zone !== 'lift' && pt.zone !== 'station') {
        run.eThermal += Math.abs(aFric) * run.mass * Math.abs(ds) + trimHeat;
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
        run.reason = 'Train rolled backward or stalled! Add a taller Lift, remove friction drag, or place an LSM Boost before the high hill/loop.';
        break;
      }

      if (run.s >= track.totalLength - 0.8) {
        run.s = track.totalLength - 0.8;
        if (pt.zone === 'brake') {
          run.v = 0;
          run.phase = 'finished';
          run.stoppedOnBrake = true;
          run.reason = 'Smooth magnetic brake finish!';
        } else if (Math.abs(run.v) <= 5.0) {
          run.v = 0;
          run.phase = 'finished';
          run.stoppedOnBrake = false;
          run.reason = 'Rolled to a stop — add a Brake Run for certified safety!';
        } else {
          run.phase = 'derailed';
          run.reason = `Train flew off the open track at ${run.v.toFixed(1)} m/s! Add a Brake Run at the end to stop safely.`;
        }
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
    const safeG = run.maxG <= 5.8 && run.minG >= -1.5;
    const turns = (track.counts.turnL || 0) + (track.counts.turnR || 0);

    let raw = 0;
    raw += Math.min(34, run.maxV * 1.38);
    raw += Math.min(22, Math.max(0, run.maxH - 3.2) * 0.9);
    raw += Math.min(20, run.airtime * 10);
    raw += Math.min(24, run.inversions * 13);
    raw += Math.min(12, turns * 4 + (run.stoppedOnBrake ? 4 : 0));

    if (!finished) raw *= 0.35;
    if (!safeG) raw -= Math.min(24, Math.max(0, run.maxG - 5.8) * 8 + Math.max(0, -1.5 - run.minG) * 8);

    const thrill = Math.max(0, Math.min(100, Math.round(raw)));
    const unlocked = {
      loop_master:   finished && run.stoppedOnBrake && run.inversions >= 1 && safeG,
      airtime_king:  finished && run.stoppedOnBrake && run.airtime >= 1.2 && safeG,
      energy_purist: finished && run.stoppedOnBrake && run.boostsUsed === 0 && run.maxV >= 22 && safeG,
      thrill_85:     finished && run.stoppedOnBrake && safeG && thrill >= 85
    };

    const verdict = run.phase === 'derailed'
      ? '🚨 Derailed (No Brake Run!)'
      : !finished
        ? '⚠️ Stalled on Track'
        : !safeG
          ? (run.maxG > 5.8 ? `⚠️ Extreme G-Force (${run.maxG.toFixed(1)} G)` : `⚠️ Ejector Neg-G (${run.minG.toFixed(1)} G)`)
          : !run.stoppedOnBrake
            ? '⚠️ Missing Brake Run'
            : (thrill >= 85 ? 'Coaster Legend!' : thrill >= 65 ? 'Crowd Favorite!' : 'Smooth Cruiser');

    return { thrill, finished, safeG, verdict, unlocked };
  }

  function evaluateContract(contract, run, track) {
    const score = scoreRide(run, track);
    const bannedUsed = (contract.banned || []).filter(id => (track.counts[id] || 0) > 0);
    const results = contract.specs.map(sp => {
      const ok = bannedUsed.length === 0 ? !!sp.check(run, track, score) : !!sp.check(run, track, score);
      return { id: sp.id, label: sp.label, ok, hint: sp.hint };
    });
    if (bannedUsed.length > 0) {
      results.push({
        id: 'banned',
        label: 'No banned pieces used',
        ok: false,
        hint: 'Remove locked-out pieces for this contract.'
      });
    }
    const passed = results.every(x => x.ok);
    const s2 = passed && !!contract.star2.check(run, track, score);
    const s3 = passed && !!contract.star3.check(run, track, score);
    const stars = passed ? (1 + (s2 ? 1 : 0) + (s3 ? 1 : 0)) : 0;
    const points = passed ? (100 + (s2 ? 25 : 0) + (s3 ? 25 : 0)) : 0;

    return {
      passed,
      stars,
      points,
      score,
      specs: results,
      star2: { label: contract.star2.label, ok: s2 },
      star3: { label: contract.star3.label, ok: s3 }
    };
  }

  const Sim = { G, CHALLENGES, CONTRACTS, createRun, stepRun, simulateToEnd, scoreRide, evaluateContract };
  root.CoasterSim = Sim;
  if (typeof module !== 'undefined' && module.exports) module.exports = Sim;
})(typeof window !== 'undefined' ? window : globalThis);
