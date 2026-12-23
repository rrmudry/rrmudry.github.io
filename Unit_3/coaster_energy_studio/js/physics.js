// Roller Coaster Energy Lab — pure physics (g = 10 m/s²), coaster track kinematics, friction heat, student rigs & grading.
(function (root) {
  const G = 10;

  // Normalized track profile (u in [0, 1]) passing cleanly through 4 stations:
  // A (u=0.04, Start Hill hA), B (u=0.34, Valley hB=0), C (u=0.64, Mid Hill hC), D (u=0.92, Finish Hill hD)
  const STATION_U = { A: 0.04, B: 0.34, C: 0.64, D: 0.92 };

  function parseNum(raw) {
    if (typeof raw === 'number') return Number.isFinite(raw) ? raw : null;
    const s = String(raw === null || raw === undefined ? '' : raw).trim().replace(/,/g, '').replace(/−/g, '-');
    if (!s || !/^-?(\d+(\.\d*)?|\.\d+)$/.test(s)) return null;
    const n = Number(s);
    return Number.isFinite(n) ? n : null;
  }

  function fmt(n, digits = 1) {
    if (n === null || n === undefined || !Number.isFinite(Number(n))) return '';
    const v = Number(Number(n).toFixed(digits));
    return String(Object.is(v, -0) ? 0 : v);
  }

  function fmtInt(n) {
    if (!Number.isFinite(Number(n))) return '';
    return Math.round(Number(n)).toLocaleString('en-US');
  }

  function close(got, want, rel = 0.03, abs = 0.5) {
    if (!Number.isFinite(got) || !Number.isFinite(want)) return false;
    return Math.abs(got - want) <= Math.max(abs, Math.abs(want) * rel);
  }

  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

  // Core energy formulas (g = 10 m/s², Joules)
  const peG = (m, h) => m * G * h;
  const keOf = (m, v) => 0.5 * m * v * v;
  const speedFromKE = (m, ke) => (m > 0 && ke > 0 ? Math.sqrt((2 * ke) / m) : 0);
  const speedFromDrop = (hStart, hNow) => (hStart > hNow ? Math.sqrt(2 * G * (hStart - hNow)) : 0);

  // Smooth C1 cosine-blended height profile h(u) hitting exact heights at A, B, C, D
  function trackHeight(u, hA, hC, hD) {
    const pts = [
      [0.00, hA],
      [STATION_U.A, hA],
      [STATION_U.B, 0],
      [STATION_U.C, hC],
      [STATION_U.D, hD],
      [1.00, hD * 0.72]
    ];
    const clamped = Math.max(0, Math.min(1, u));
    for (let i = 0; i < pts.length - 1; i++) {
      const [u0, y0] = pts[i], [u1, y1] = pts[i + 1];
      if (clamped >= u0 && clamped <= u1) {
        const t = u1 > u0 ? (clamped - u0) / (u1 - u0) : 0;
        const s = 0.5 - 0.5 * Math.cos(Math.PI * t);
        return y0 + (y1 - y0) * s;
      }
    }
    return hD * 0.72;
  }

  // How much of the friction loss has happened by u: 0 at A, 1 at D, steady along the track. On the first drop it grows with
  // the drop itself. The top of hill A is nearly flat, so a steady loss there would stop the coaster before it started down.
  function frictionFrac(u) {
    const A = STATION_U.A, B = STATION_U.B, steady = x => Math.max(0, Math.min(1.1, (x - A) / (STATION_U.D - A)));
    if (u <= A || u >= B) return steady(u);
    return steady(B) * (0.5 - 0.5 * Math.cos(Math.PI * (u - A) / (B - A)));
  }

  // Compute exact energy breakdown at station u (optional friction loss = m * g * fricDrop * progress from A to D)
  function energyAt(u, { m, hA, hC, hD, friction = false, fricDrop = 6 }) {
    const h = trackHeight(u, hA, hC, hD);
    const eTotal = peG(m, hA);
    const eThermRaw = friction ? peG(m, fricDrop * frictionFrac(u)) : 0;
    const eThermal = Math.min(eTotal, eThermRaw);
    const pe = peG(m, h);
    const ke = Math.max(0, eTotal - pe - eThermal);
    const v = speedFromKE(m, ke);
    const canReach = (eTotal - eThermal) >= pe - 1e-6;
    return {
      u, h: Number(h.toFixed(2)), m,
      eTotal: Math.round(eTotal),
      pe: Math.round(pe),
      ke: Math.round(ke),
      eThermal: Math.round(eThermal),
      v: Number(v.toFixed(1)),
      canReach
    };
  }

  // Does a coaster released from hA clear every point up to Station D?
  function clearsTrack({ m, hA, hC, hD, friction = false, fricDrop = 6 }) {
    for (let i = 0; i <= 100; i++) {
      const u = STATION_U.A + (i / 100) * (STATION_U.D - STATION_U.A);
      const st = energyAt(u, { m, hA, hC, hD, friction, fricDrop });
      if (!st.canReach) return { clears: false, stallU: u, stallH: st.h };
    }
    const atD = energyAt(STATION_U.D, { m, hA, hC, hD, friction, fricDrop });
    return { clears: true, stallU: null, atD };
  }

  // Per-student randomized coaster setup so answers depend on each student's own numbers
  function newRig() {
    const m = pick([400, 500, 600, 800]);
    const hA = pick([20, 25]);
    const hC = hA === 20 ? pick([8, 10, 12]) : pick([10, 15]);
    const hD = hA === 20 ? pick([15, 16]) : pick([18, 20]);
    const targetHillD = pick([24, 26, 28, 30]);
    const fricDrop = pick([4, 6]);
    return { m, hA, hC, hD, targetHillD, fricDrop };
  }

  function stack(lines) {
    return `<div class="calc-stack">${lines.map(([sym, rhs]) => `<span class="calc-sym">${sym}</span><span>=</span><span>${rhs}</span>`).join('')}</div>`;
  }

  function grade(q, raw) {
    const v = parseNum(raw);
    if (v === null) return { ok: false, mistake: 'blank', retry: true, msg: 'Enter a number first.' };
    const want = q.want;
    const rel = q.rel !== undefined ? q.rel : 0.03;
    const abs = q.abs !== undefined ? q.abs : 0.5;
    if (close(v, want, rel, abs)) return { ok: true, msg: q.okMsg || `Correct — ${fmt(want, q.digits ?? 1)} ${q.unit || ''}.` };
    if (q.traps) {
      for (const tr of q.traps) {
        if (tr.test(v)) return { ok: false, mistake: tr.id, retry: !!tr.retry, msg: tr.msg };
      }
    }
    return { ok: false, mistake: q.mistake || 'calc', retry: !!q.retry, msg: q.badMsg || 'Check your formula and numbers, then try again.' };
  }

  // Work split over several calculator lines: an earlier line counts when its answer is carried into a later line
  // (typed in, or via "ans"). Compatible with window.Engine.parseCalc ({ value, nums, fns, latex }).
  function chainWork(lines) {
    const ok = (lines || []).filter(Boolean);
    if (!ok.length) return { value: NaN, nums: [], fns: [], hasOp: false, hasSqrt: false };
    const last = ok[ok.length - 1], used = [last];
    const same = (a, b) => Math.abs(a - b) <= Math.max(Math.abs(b) * 1e-6, 1e-9);
    for (let i = ok.length - 2; i >= 0; i--) {
      if (used.some(u => (u.nums || []).some(n => same(n, Math.abs(ok[i].value))))) used.push(ok[i]);
    }
    const nums = [].concat(...used.map(u => u.nums || []));
    const fns = [].concat(...used.map(u => u.fns || []));
    const hasOp = fns.length > 0 || nums.length > 1 || used.some(u => u.hasOp);
    const hasSqrt = fns.includes('sqrt') || used.some(u => u.hasSqrt || /\^\{?(?:0\.5|1\/2)\}?/.test(u.latex || ''));
    return { value: last.value, nums, fns, hasOp, hasSqrt, lines: used.length };
  }

  function workProblem(work, needs = {}) {
    if (!work || !Number.isFinite(work.value)) return 'Type a calculation into the calculator first.';
    if (needs.op !== false && !work.hasOp) return 'Show your calculation step in the calculator (not just a single number).';
    if (needs.sqrt && !work.hasSqrt) return 'Use the square root (√) button in the calculator for this speed step.';
    return null;
  }

  const CE = {
    G, STATION_U, parseNum, fmt, fmtInt, close, pick,
    peG, keOf, speedFromKE, speedFromDrop,
    trackHeight, energyAt, clearsTrack, newRig,
    stack, grade, chainWork, workProblem
  };

  root.CE = CE;
  if (typeof module !== 'undefined' && module.exports) module.exports = CE;
})(typeof window !== 'undefined' ? window : globalThis);
